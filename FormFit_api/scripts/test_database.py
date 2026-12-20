"""Never infer a test database from the application environment file."""
from sqlalchemy.engine import make_url


def isolated_url(value: str | None) -> str:
    if not value:
        raise ValueError('Set FORMFIT_TEST_DATABASE_URL explicitly.')
    url = make_url(value)
    if (url.drivername != 'postgresql+psycopg'
            or not (url.database or '').endswith('_test')
            or url.host not in {'127.0.0.1', 'localhost', '::1', 'postgres'}
            or url.query):
        raise ValueError('Use a dedicated local Psycopg database ending in _test without URL options.')
    return value
