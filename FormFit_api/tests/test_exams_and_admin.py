from datetime import date
import pytest
import pytest_asyncio
from sqlalchemy.exc import IntegrityError

from app.core.security import hash_password
from app.models.admin import Admin
from app.models.exam import DocumentRequirement, ExamCategory, Examination, ExamNotification
from app.models.tool import Tool


@pytest_asyncio.fixture
async def client(review_client):
    return review_client


@pytest.mark.asyncio
async def test_unauthenticated_admin_routes_rejected(client):
    res = await client.get("/api/v1/admin/dashboard")
    assert res.status_code == 401

    res2 = await client.post("/api/v1/admin/exam-categories", json={"name": "X", "slug": "x"})
    assert res2.status_code == 401


@pytest.mark.asyncio
async def test_admin_login_crud_verification_and_draft_filtering(client, db_session):
    admin = Admin(
        full_name="Test Admin",
        email="admin@example.com",
        password_hash=hash_password("StrongPass123!"),
        role="super_admin",
        is_active=True,
    )
    db_session.add(admin)
    await db_session.commit()

    # Wrong password rejected
    bad_login = await client.post(
        "/api/v1/admin/auth/login",
        json={"email": "admin@example.com", "password": "wrong-password"},
    )
    assert bad_login.status_code == 401

    # Valid login returns access token + cookies
    login_res = await client.post(
        "/api/v1/admin/auth/login",
        json={"email": "admin@example.com", "password": "StrongPass123!"},
    )
    assert login_res.status_code == 200
    token = login_res.json()["data"]["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Create category
    cat_res = await client.post(
        "/api/v1/admin/exam-categories",
        headers=headers,
        json={"name": "SSC", "slug": "ssc", "description": "Staff Selection Commission"},
    )
    assert cat_res.status_code == 201
    cat_id = cat_res.json()["data"]["id"]

    # Create exam
    exam_res = await client.post(
        "/api/v1/admin/exams",
        headers=headers,
        json={
            "category_id": cat_id,
            "name": "SSC CGL",
            "slug": "ssc-cgl",
            "organization": "Staff Selection Commission",
            "official_website": "https://ssc.gov.in",
        },
    )
    assert exam_res.status_code == 201
    exam_id = exam_res.json()["data"]["id"]

    # Create DRAFT notification -> must NOT appear publicly
    draft_res = await client.post(
        "/api/v1/admin/notifications",
        headers=headers,
        json={
            "examination_id": exam_id,
            "recruitment_cycle": "2026 Draft",
            "notification_date": "2026-01-10",
            "official_source_url": "https://ssc.gov.in/draft",
            "verification_status": "draft",
        },
    )
    assert draft_res.status_code == 201
    draft_id = draft_res.json()["data"]["id"]

    pub_notifs = await client.get("/api/v1/exams/ssc-cgl/notifications")
    assert pub_notifs.status_code == 200
    assert pub_notifs.json()["data"] == []

    # Requirements on draft notification must return 404 publicly
    pub_reqs_draft = await client.get(f"/api/v1/notifications/{draft_id}/requirements")
    assert pub_reqs_draft.status_code == 404

    # Verify notification & add requirement -> now appears publicly
    verify_res = await client.patch(
        f"/api/v1/admin/notifications/{draft_id}",
        headers=headers,
        json={"verification_status": "verified"},
    )
    assert verify_res.status_code == 200
    assert verify_res.json()["data"]["last_verified_at"] is not None

    req_res = await client.post(
        "/api/v1/admin/requirements",
        headers=headers,
        json={
            "notification_id": draft_id,
            "document_type": "photograph",
            "min_file_size_bytes": 20480,
            "max_file_size_bytes": 51200,
            "min_width": 3.5,
            "max_width": 3.5,
            "min_height": 4.5,
            "max_height": 4.5,
            "dimension_unit": "cm",
            "dpi": 200,
            "allowed_formats": ["jpg", "jpeg"],
            "upload_method": "live_camera",
        },
    )
    assert req_res.status_code == 201

    # Requirement changes invalidate review. Verification alone is not publication.
    assert (await client.get('/api/v1/exams/ssc-cgl/notifications')).json()['data'] == []
    publish_res = await client.patch(
        f'/api/v1/admin/notifications/{draft_id}', headers=headers,
        json={'verification_status': 'verified', 'publication_status': 'published'},
    )
    assert publish_res.status_code == 200

    pub_notifs2 = await client.get("/api/v1/exams/ssc-cgl/notifications")
    assert len(pub_notifs2.json()["data"]) == 1

    pub_reqs = await client.get(f"/api/v1/notifications/{draft_id}/requirements")
    assert pub_reqs.status_code == 200
    assert pub_reqs.json()["data"][0]["upload_method"] == "live_camera"

    # Dashboard & Audit logs recorded
    dash = await client.get("/api/v1/admin/dashboard", headers=headers)
    assert dash.status_code == 200
    assert dash.json()["data"]["verified_notifications"] == 1

    audits = await client.get("/api/v1/admin/audit-logs", headers=headers)
    assert audits.status_code == 200
    assert audits.json()["meta"]["total_items"] >= 4


@pytest.mark.asyncio
async def test_feedback_and_anonymous_tool_usage_analytics(client, db_session):
    db_session.add(
        Tool(
            name="Photo Resizer",
            slug="photo-resizer",
            category="image",
            is_featured=True,
            is_active=True,
        )
    )
    await db_session.commit()

    fb_res = await client.post(
        "/api/v1/feedback",
        json={
            "name": "Asha",
            "email": "asha@example.com",
            "subject": "Great tool",
            "message": "Resized my SSC signature to 15 KB cleanly!",
        },
    )
    assert fb_res.status_code == 201

    usage_res = await client.post(
        "/api/v1/analytics/tool-usage",
        json={"tool_slug": "photo-resizer", "success": True},
    )
    assert usage_res.status_code == 200
    assert usage_res.json()["data"]["recorded"] is True
    assert usage_res.json()["data"]["total_usage"] == 1


@pytest.mark.asyncio
async def test_database_check_constraints_enforced(db_session):
    cat = ExamCategory(name="RRB", slug="rrb-ck")
    db_session.add(cat)
    await db_session.flush()
    exam = Examination(category_id=cat.id, name="RRB", slug="rrb-exam", organization="RRB")
    db_session.add(exam)
    await db_session.flush()
    notif = ExamNotification(
        examination_id=exam.id,
        recruitment_cycle="2026",
        notification_date=date(2026, 1, 1),
        official_source_url="https://rrbcdg.gov.in",
        verification_status="draft",
    )
    db_session.add(notif)
    await db_session.flush()

    # Invalid max_file_size_bytes < min_file_size_bytes must fail DB check constraint
    bad_req = DocumentRequirement(
        notification_id=notif.id,
        document_type="photograph",
        min_file_size_bytes=50000,
        max_file_size_bytes=10000,
        dimension_unit="px",
        allowed_formats=["jpg"],
    )
    db_session.add(bad_req)
    with pytest.raises(IntegrityError):
        await db_session.flush()
    await db_session.rollback()
