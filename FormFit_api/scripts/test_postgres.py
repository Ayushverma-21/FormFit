"""Run tests inside rolled-back isolated PostgreSQL schemas, without altering public data."""
import os
import sys
from scripts.test_database import isolated_url
from app.core.runtime import configure_event_loop


if __name__ == '__main__':
    os.environ['DATABASE_URL'] = isolated_url(os.environ.get('FORMFIT_TEST_DATABASE_URL'))
    os.environ['APP_ENV'] = 'test'
    configure_event_loop()
    import pytest
    sys.exit(pytest.main(['tests', '-q', '--tb=short']))
