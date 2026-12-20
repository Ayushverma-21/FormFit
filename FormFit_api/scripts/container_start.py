"""Wait for PostgreSQL, migrate without seeding, then start the API."""
import asyncio
import os
import subprocess
import sys
from sqlalchemy import URL, text

if not os.environ.get('DATABASE_URL'):
    os.environ['DATABASE_URL'] = URL.create(
        'postgresql+psycopg', username=os.environ['POSTGRES_USER'],
        password=os.environ['POSTGRES_PASSWORD'], host=os.environ['POSTGRES_HOST'],
        port=5432, database=os.environ['POSTGRES_DB'],
    ).render_as_string(hide_password=False)

from app.db.session import engine


async def wait_for_database():
    for attempt in range(30):
        try:
            async with engine.connect() as connection:
                await connection.execute(text('SELECT 1'))
            await engine.dispose()
            return
        except Exception:
            if attempt == 29:
                raise RuntimeError('Database unavailable after readiness retries') from None
            await asyncio.sleep(2)


if __name__ == '__main__':
    asyncio.run(wait_for_database())
    subprocess.run([sys.executable, '-m', 'alembic', 'upgrade', 'head'], check=True)
    os.execvp(sys.executable, [sys.executable, '-m', 'uvicorn', 'app.main:app', '--host', '0.0.0.0', '--port', '8000'])
