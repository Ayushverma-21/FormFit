"""Read-only database connectivity check; never prints connection credentials."""
import asyncio
import sys

from sqlalchemy import text
from app.db.session import engine
from app.core.runtime import configure_event_loop


async def main():
    try:
        async with engine.connect() as connection:
            assert await connection.scalar(text('SELECT 1')) == 1
        print('PostgreSQL connection successful.')
        return 0
    except Exception:
        print('Database connection failed. Check DATABASE_URL, credentials and service readiness.')
        return 1
    finally:
        await engine.dispose()


if __name__ == '__main__':
    configure_event_loop()
    sys.exit(asyncio.run(main()))
