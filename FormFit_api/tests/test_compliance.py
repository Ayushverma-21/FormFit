import secrets
from datetime import timedelta

import pytest

from app.core.config import get_settings
from app.core.security import hash_password
from app.db.types import utc_now
from app.models.admin import Admin

pytestmark = pytest.mark.asyncio
public = "/api/v1/compliance"
manage = public + "/manage"
login = manage + "/session"
headers = {"Origin": get_settings().CORS_ORIGINS[0], "X-CSRF-Token": "formfit-policy"}


async def account(db, role="super_admin"):
    password = secrets.token_urlsafe(24)
    admin = Admin(full_name="Test", role=role, email="policy@example.com", password_hash=hash_password(password))
    db.add(admin)
    await db.commit()
    return dict(email=admin.email, password=password)


async def test_policy_access(client, db_session):
    assert (await client.get(manage)).status_code == 401
    assert (await client.post(public, json={})).status_code == 405
    assert (await client.post(manage, headers=headers, json={"action":"configure","revision":0,"days":90})).status_code == 401
    credentials = await account(db_session, "editor")
    assert (await client.post(login, json=credentials)).status_code == 403
    assert (await client.post(login, json=credentials, headers=headers)).status_code == 403


async def test_publish_and_revoke(client, db_session):
    result = await client.post(login, json=await account(db_session), headers=headers)
    assert result.status_code == 200
    assert "httponly" in result.headers["set-cookie"].lower()
    assert "samesite=strict" in result.headers["set-cookie"].lower()
    assert result.json() == {"authenticated": True}
    old = client.cookies.get("formfit_policy_session")
    draft = dict(action="draft", revision=0, slug="privacy", en="Draft text", hi="पाठ", effective="2020-01-01")
    assert (await client.post(manage, json=draft)).status_code == 403
    assert (await client.post(manage, headers={**headers, "Origin":"https://invalid.example"}, json=draft)).status_code == 403
    client.headers.update(headers)
    assert (await client.post(manage, json={**draft, "hi":" "})).status_code == 422
    state = (await client.post(manage, json=draft)).json()
    key = state["versions"][0]["id"]
    assert (await client.get(public)).json()["policies"] == {}
    assert (await client.post(manage, json=draft)).status_code == 409
    assert (await client.post(manage, json={**draft,"id":key,"en":"Reviewed","revision":1})).status_code == 200
    result = await client.post(manage, json=dict(action="publish", id=key, revision=2))
    assert result.status_code == 200
    current = (await client.get(public)).json()
    assert current["policies"]["privacy"]["en"] == "Reviewed"
    assert "audit" not in current and "id" not in current["policies"]["privacy"]
    assert (await client.post(manage, json=dict(action="delete", id=key, revision=3))).status_code == 409
    future = (utc_now().date() + timedelta(days=1)).isoformat()
    new = (await client.post(manage, json={**draft,"revision":3,"effective":future})).json()["versions"][0]
    assert (await client.post(manage, json=dict(action="publish", id=new["id"], revision=4))).status_code == 200
    assert (await client.get(public)).json() == current
    assert (await client.delete(login)).status_code == 200
    client.cookies.set("formfit_policy_session", old)
    assert (await client.get(manage)).status_code == 401


async def test_configuration_registry_and_draft_deletion(client, db_session):
    client.headers.update(headers)
    assert (await client.post(login, json=await account(db_session))).status_code == 200
    assert (await client.post(manage, json=dict(action="configure", days=0, revision=0))).status_code == 422
    assert (await client.post(manage, json=dict(action="configure", days=45, revision=0))).status_code == 200
    entry = dict(action="register", name="sample", category="preferences", en="Language", hi="भाषा", lifetime="session")
    assert (await client.post(manage, json={**entry,"revision":1})).status_code == 200
    result = (await client.get(public)).json()
    assert result["days"] == 45 and result["registry"][0]["name"] == "sample"
    assert (await client.post(manage, json=dict(action="unregister", name="sample", revision=2))).status_code == 200
    assert (await client.get(public)).json()["version"] != result["version"]
    body = dict(action="draft", revision=3, slug="terms", en="Text", hi="पाठ", effective="2020-01-01")
    key = (await client.post(manage, json=body)).json()["versions"][0]["id"]
    assert (await client.post(manage, json=dict(action="delete", id=key, revision=4))).status_code == 200
    state = (await client.get(manage)).json()
    assert not state["versions"] and len(state["audit"]) == 6
