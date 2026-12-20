from unittest.mock import AsyncMock

import pytest
from pydantic import ValidationError

from app.core.config import Settings
from app.db.session import get_db
from app.main import app


@pytest.mark.asyncio
async def test_liveness_does_not_need_database(client):
    response = await client.get('/api/v1/live')
    assert response.status_code == 200
    assert response.json()['status'] == 'ok'


@pytest.mark.asyncio
async def test_readiness_reports_database_failure(client):
    async def failed_database():
        database = AsyncMock()
        database.execute.side_effect = RuntimeError('sensitive connection details')
        yield database
    app.dependency_overrides[get_db] = failed_database
    response = await client.get('/api/v1/health')
    assert response.status_code == 503
    assert response.json()['success'] is False
    assert response.json()['database'] == 'unhealthy'
    assert 'sensitive' not in response.text


@pytest.mark.asyncio
async def test_later_phase_endpoints_are_not_exposed(client):
    for path in ['/api/v1/admin/dashboard', '/api/v1/exams']:
        assert (await client.get(path)).status_code == 404
    assert (await client.post('/api/v1/admin/auth/login', json={})).status_code == 404


@pytest.mark.asyncio
async def test_cors_allows_configured_frontend(client):
    response = await client.options('/api/v1/health', headers={
        'Origin': 'http://localhost:3000', 'Access-Control-Request-Method': 'GET',
    })
    assert response.status_code == 200
    assert response.headers['access-control-allow-origin'] == 'http://localhost:3000'


@pytest.mark.asyncio
async def test_cors_rejects_unconfigured_origin(client):
    response = await client.options('/api/v1/health', headers={
        'Origin': 'https://untrusted.invalid', 'Access-Control-Request-Method': 'GET',
    })
    assert response.status_code == 400
    assert 'access-control-allow-origin' not in response.headers


def test_production_rejects_example_secrets():
    with pytest.raises(ValidationError):
        Settings(APP_ENV='production', _env_file=None)


def test_openapi_contains_only_foundation_endpoints():
    assert set(app.openapi()['paths']) == {
        '/api/v1/health', '/api/v1/live', '/api/v1/compliance',
        '/api/v1/compliance/manage', '/api/v1/compliance/manage/session',
    }


def test_windows_launcher_configures_loop_before_uvicorn(monkeypatch):
    from scripts import run_server
    events = []
    monkeypatch.setattr(run_server, 'configure_event_loop', lambda: events.append('configure'))
    monkeypatch.setattr(run_server.uvicorn, 'run', lambda *args, **kwargs: events.append('run'))
    monkeypatch.setattr('sys.argv', ['run_server'])
    run_server.main()
    assert events == ['configure', 'run']


@pytest.mark.parametrize('raw', [
    'http://localhost:3000, http://127.0.0.1:3000',
    '["http://localhost:3000", "http://127.0.0.1:3000"]',
])
def test_cors_origins_load_from_environment(monkeypatch, raw):
    monkeypatch.setenv('CORS_ORIGINS', raw)
    settings = Settings(_env_file=None)
    assert settings.CORS_ORIGINS == ['http://localhost:3000', 'http://127.0.0.1:3000']


@pytest.mark.parametrize('origin', [
    '*', 'https://example.com/path', 'https://user:secret@example.com',
    'https://example.com?query=1', 'https://example.com#fragment',
    'file://localhost', 'http://localhost:99999',
])
def test_invalid_cors_origins_rejected(origin):
    with pytest.raises(ValidationError):
        Settings(CORS_ORIGINS=[origin], _env_file=None)


@pytest.mark.parametrize('values', [
    {'APP_ENV': 'prodution'}, {'COOKIE_SAMESITE': 'invalid'},
    {'RATE_LIMIT_REQUESTS_PER_MINUTE': 0}, {'AUTH_RATE_LIMIT_PER_MINUTE': -1},
])
def test_invalid_configuration_fails_at_startup(values):
    with pytest.raises(ValidationError):
        Settings(**values, _env_file=None)


def test_rate_limit_does_not_trust_arbitrary_forwarded_header():
    from starlette.requests import Request
    from app.middleware.rate_limit import RateLimitMiddleware
    middleware = RateLimitMiddleware(app)
    request = Request({'type': 'http', 'path': '/api/v1/example', 'headers': [(b'x-forwarded-for', b'forged')], 'client': ('127.0.0.1', 1234)})
    assert middleware._client_key(request) == 'api:127.0.0.1'


@pytest.mark.asyncio
async def test_rate_limit_returns_429(monkeypatch):
    from types import SimpleNamespace
    from fastapi import FastAPI
    from httpx import AsyncClient, ASGITransport
    from app.middleware.rate_limit import RateLimitMiddleware
    import app.middleware.rate_limit as limiter
    monkeypatch.setattr(limiter, 'get_settings', lambda: SimpleNamespace(AUTH_RATE_LIMIT_PER_MINUTE=1, RATE_LIMIT_REQUESTS_PER_MINUTE=1))
    limited_app = FastAPI()
    limited_app.add_middleware(RateLimitMiddleware)
    @limited_app.get('/test')
    async def example():
        return {'ok': True}
    async with AsyncClient(transport=ASGITransport(app=limited_app), base_url='http://test') as client:
        assert (await client.get('/test')).status_code == 200
        response = await client.get('/test', headers={'X-Forwarded-For': 'another-client'})
        assert response.status_code == 429
        assert response.headers['retry-after'] == '60'
