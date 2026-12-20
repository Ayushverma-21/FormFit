import re
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app.api.v1.endpoints import admin_crud
from app.main import create_app
from scripts.test_database import isolated_url


@pytest.mark.parametrize('url', [None, 'postgresql+psycopg://localhost/formfit',
    'postgresql+psycopg://remote.invalid/formfit_test', 'sqlite:///app_test',
    'postgresql+psycopg://localhost/formfit_test?dbname=app'])
def test_refuse_unsafe_test_target(url):
    with pytest.raises(ValueError):
        isolated_url(url)


def test_liveness_contract():
    with TestClient(create_app()) as client:
        response = client.get('/api/v1/live')
        assert response.status_code == 200
        assert response.json()['status'] == 'ok'
        assert response.headers['x-content-type-options'] == 'nosniff'


@pytest.mark.parametrize('method,path', [
    (method, route.path) for route in admin_crud.router.routes for method in sorted(route.methods)
])
async def test_admin_surface_is_closed(method, path, review_client, client):
    url = '/api/v1' + re.sub(r'\{[^}]+\}', str(uuid4()), path)
    assert (await client.request(method, url)).status_code == 404
    response = await review_client.request(method, url, json={})
    assert response.status_code == 401


@pytest.mark.parametrize('method,path,status', [
    ('GET','/tools?search=example&page=1&page_size=1',200), ('GET','/tools/missing',404),
    ('GET','/tools?page_size=101',422), ('GET','/exam-categories?page=0',422),
    ('GET','/exam-categories',200), ('GET','/exams?sort_order=desc&search=test',200),
    ('GET','/exams?sort_order=bad',422), ('GET','/exams/missing',404),
    ('GET','/exams/missing/notifications',404), ('GET','/notifications/invalid/requirements',422),
    ('GET',f'/notifications/{uuid4()}/requirements',404), ('GET','/settings/public',200),
    ('GET','/seo/no/such/page',404), ('POST','/feedback',422), ('POST','/analytics/tool-usage',422),
    ('POST','/admin/auth/login',422), ('POST','/admin/auth/refresh',403),
    ('POST','/admin/auth/logout',403), ('GET','/admin/auth/me',401),
])
async def test_review_contract(method, path, status, review_client):
    response = await review_client.request(method, '/api/v1'+path, json={} if method=='POST' else None)
    assert response.status_code == status
    if status == 200:
        assert response.json()['success'] is True
        if path.startswith('/settings/'):
            assert isinstance(response.json()['data'], dict)
        else:
            assert response.json()['items'] == []
            assert response.json()['meta']['total_items'] == 0
