from fastapi import APIRouter

from app.api.v1.endpoints import admin_auth, admin_crud, health, public

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(public.router)
api_router.include_router(admin_auth.router)
api_router.include_router(admin_crud.router)
