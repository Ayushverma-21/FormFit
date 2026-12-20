"""Secure initial admin bootstrap script.

Usage:
    python -m scripts.init_admin
"""
import asyncio
import os
import sys

from app.core.security import hash_password
from app.db.session import AsyncSessionLocal
from app.models.admin import Admin
from app.repositories.admin_repo import AdminRepository


async def create_initial_admin() -> None:
    email = os.getenv("INITIAL_ADMIN_EMAIL", "").strip().lower()
    password = os.getenv("INITIAL_ADMIN_PASSWORD", "").strip()
    full_name = os.getenv("INITIAL_ADMIN_NAME", "FormFit Administrator").strip()

    if not email or not password:
        print(
            "INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD environment variables are required.",
            file=sys.stderr,
        )
        sys.exit(1)

    if len(password) < 10:
        print("INITIAL_ADMIN_PASSWORD must be at least 10 characters.", file=sys.stderr)
        sys.exit(1)

    async with AsyncSessionLocal() as session:
        repo = AdminRepository(session)
        existing = await repo.get_by_email(email)
        if existing:
            print(f"Admin '{email}' already exists. Skipping creation.")
            return

        admin = Admin(
            full_name=full_name,
            email=email,
            password_hash=hash_password(password),
            role="super_admin",
            is_active=True,
        )
        session.add(admin)
        await session.commit()
        print(f"Created initial super_admin '{email}'.")


if __name__ == "__main__":
    from app.core.runtime import configure_event_loop
    configure_event_loop()
    asyncio.run(create_initial_admin())
