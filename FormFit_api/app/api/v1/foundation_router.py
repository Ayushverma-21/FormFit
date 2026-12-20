"""Supported Phase 1 API. Later-phase routers stay unregistered until reviewed."""
from fastapi import APIRouter
from app.api.v1.endpoints import compliance, health

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(compliance.router)
