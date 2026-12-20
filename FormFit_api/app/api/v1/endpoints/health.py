from datetime import datetime, timezone
import asyncio

from fastapi import APIRouter, Depends, Response
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.db.session import get_db

router = APIRouter(tags=["Health"])


@router.get("/health", summary="API and database health check")
async def health_check(response: Response, db: AsyncSession = Depends(get_db)):
    settings = get_settings()
    db_status = "healthy"
    try:
        await asyncio.wait_for(db.execute(text("SELECT 1")), timeout=3)
    except Exception:
        db_status = "unhealthy"
        response.status_code = 503

    return {
        "success": db_status == "healthy",
        "status": "ok" if db_status == "healthy" else "degraded",
        "service": settings.APP_NAME,
        "environment": settings.APP_ENV,
        "database": db_status,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@router.get('/live', summary='Process liveness (independent of database)')
async def liveness():
    return {'status': 'ok', 'service': get_settings().APP_NAME}
