from fastapi import APIRouter, Depends, Request, Response
from app.core.config import get_settings
from app.core.exceptions import ForbiddenException
from app.db.session import get_db
from app.schemas.auth import AdminLoginRequest
from app.schemas.compliance import Command
from app.services.compliance import ComplianceService

router = APIRouter(prefix="/compliance", tags=["Policies"])
cookie = "formfit_policy_session"
cookie_path = get_settings().API_V1_PREFIX + "/compliance/manage"


def service(db=Depends(get_db)):
    return ComplianceService(db)


def csrf(request: Request):
    # Require a non-simple request and a trusted browser origin, including on login.
    if (request.headers.get("origin") not in get_settings().CORS_ORIGINS
            or request.headers.get("x-csrf-token") != "formfit-policy"):
        raise ForbiddenException("Origin or request header rejected")


async def authorized(request: Request, response: Response, svc=Depends(service)):
    response.headers["Cache-Control"] = "no-store"
    return await svc.authenticate(request.cookies.get(cookie))


@router.get("")
async def public_snapshot(response: Response, svc=Depends(service)):
    response.headers["Cache-Control"] = "no-store"
    return await svc.snapshot()


@router.post("/manage/session", dependencies=[Depends(csrf)])
async def login(credentials: AdminLoginRequest, response: Response, svc=Depends(service)):
    token, seconds = await svc.login(credentials)
    response.set_cookie(cookie, token, max_age=seconds, path=cookie_path, httponly=True,
                        secure=get_settings().COOKIE_SECURE, samesite="strict")
    response.headers["Cache-Control"] = "no-store"
    return {"authenticated": True}


@router.delete("/manage/session", dependencies=[Depends(csrf)])
async def logout(response: Response, principal=Depends(authorized), svc=Depends(service)):
    await svc.logout(*principal)
    response.delete_cookie(cookie, path=cookie_path, secure=get_settings().COOKIE_SECURE,
                           httponly=True, samesite="strict")
    return {"authenticated": False}


@router.get("/manage")
async def workspace(principal=Depends(authorized), svc=Depends(service)):
    return await svc.snapshot(public=False)


@router.post("/manage", dependencies=[Depends(csrf)])
async def change(command: Command, principal=Depends(authorized), svc=Depends(service)):
    await svc.change(command, principal[0])
    return await svc.snapshot(public=False)
