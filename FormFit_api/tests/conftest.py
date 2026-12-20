import os
import asyncio
import sys
from uuid import uuid4
import pytest
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncConnection
from typing import AsyncGenerator

import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool

# Ensure test environment before importing app modules
from scripts.test_database import isolated_url

os.environ["APP_ENV"] = "test"
test_url = os.environ.get("FORMFIT_TEST_DATABASE_URL")
os.environ["DATABASE_URL"] = isolated_url(test_url) if test_url else "sqlite+aiosqlite:///:memory:"
os.environ.setdefault("JWT_SECRET_KEY", "test-jwt-secret-key-32-chars-minimum")
os.environ.setdefault("JWT_REFRESH_SECRET_KEY", "test-refresh-secret-key-32-chars-min")

from app.db.base import Base
from app.db.session import get_db
from app.main import app


@pytest.fixture(scope='session')
def event_loop_policy():
    return asyncio.WindowsSelectorEventLoopPolicy() if sys.platform == 'win32' else asyncio.DefaultEventLoopPolicy()


@pytest_asyncio.fixture
async def review_client(db_session):
    """Exercise retained routers in an isolated app without enabling the release surface."""
    from app.main import create_app
    from app.api.v1.endpoints import admin_auth, admin_crud, public
    review_app = create_app()
    for router in (admin_auth.router, admin_crud.router, public.router):
        review_app.include_router(router, prefix='/api/v1')
    async def override_db():
        yield db_session
    review_app.dependency_overrides[get_db] = override_db
    async with AsyncClient(transport=ASGITransport(app=review_app), base_url='http://test') as client:
        yield client


@pytest_asyncio.fixture(scope="function")
async def test_engine(tmp_path):
    postgres_url = os.environ.get('FORMFIT_TEST_DATABASE_URL')
    if postgres_url:
        isolated_url(postgres_url)
        schema = 'formfit_test_' + uuid4().hex
        engine = create_async_engine(postgres_url, poolclass=NullPool, execution_options={'schema_translate_map': {None: schema}})
        try:
            async with engine.connect() as connection:
                transaction = await connection.begin()
                try:
                    await connection.execute(text(f'CREATE SCHEMA "{schema}"'))
                    await connection.run_sync(Base.metadata.create_all)
                    yield connection
                finally:
                    # Only this uncommitted, randomly named test schema is rolled back.
                    await transaction.rollback()
        finally:
            await engine.dispose()
        return
    db_file = tmp_path / "test_formfit.db"
    engine = create_async_engine(
        f"sqlite+aiosqlite:///{db_file}",
        echo=False,
        poolclass=NullPool,
    )
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield engine
    await engine.dispose()


@pytest_asyncio.fixture(scope="function")
async def db_session(test_engine) -> AsyncGenerator[AsyncSession, None]:
    session_factory = async_sessionmaker(
        bind=test_engine,
        class_=AsyncSession,
        expire_on_commit=False,
        autoflush=False,
        autocommit=False,
        join_transaction_mode='create_savepoint' if isinstance(test_engine, AsyncConnection) else 'conditional_savepoint',
    )
    async with session_factory() as session:
        yield session
        await session.close()


@pytest_asyncio.fixture(scope="function")
async def client(db_session: AsyncSession) -> AsyncGenerator[AsyncClient, None]:
    async def override_get_db() -> AsyncGenerator[AsyncSession, None]:
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as async_client:
        yield async_client
    app.dependency_overrides.clear()
