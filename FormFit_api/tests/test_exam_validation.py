from uuid import uuid4

import pytest
from pydantic import ValidationError

from app.core.security import hash_password
from app.models.admin import Admin
from app.schemas.exam import DocumentRequirementCreate, ExaminationCreate, ExamNotificationCreate


@pytest.mark.parametrize('url', ['javascript:alert(1)', 'https://', 'https://user:password@example.test/notice'])
def test_notification_rejects_unsafe_or_incomplete_urls(url):
    with pytest.raises(ValidationError):
        ExamNotificationCreate(examination_id=uuid4(), recruitment_cycle='Test only', official_source_url=url)


@pytest.mark.parametrize('values', [[], ['exe'], ['jpg', 'svg']])
def test_requirements_reject_unsupported_formats(values):
    with pytest.raises(ValidationError):
        DocumentRequirementCreate(notification_id=uuid4(), document_type='photograph', max_file_size_bytes=20000, allowed_formats=values)


def test_requirements_normalize_formats_and_reject_infinity():
    values = dict(notification_id=uuid4(), document_type='photograph', max_file_size_bytes=20000, allowed_formats=[' JPG ', 'jpg', 'PNG'])
    assert DocumentRequirementCreate(**values).allowed_formats == ['jpg', 'png']
    with pytest.raises(ValidationError):
        DocumentRequirementCreate(**values, min_width=float('inf'))


@pytest.mark.asyncio
async def test_editor_invalid_json_returns_validation_error(review_client, db_session):
    db_session.add(Admin(full_name='Test editor', email='validation@example.com', password_hash=hash_password('test-password-only'), role='editor'))
    await db_session.commit()
    login = await review_client.post('/api/v1/admin/auth/login', json={'email': 'validation@example.com', 'password': 'test-password-only'})
    headers = {'Authorization': 'Bearer ' + login.json()['data']['access_token'], 'Content-Type': 'application/json'}
    for body in ['[]', 'null', '{invalid']:
        result = await review_client.post('/api/v1/admin/exam-categories', headers=headers, content=body)
        assert result.status_code == 422


@pytest.mark.asyncio
async def test_category_patch_cannot_null_required_fields(review_client, db_session):
    db_session.add(Admin(full_name='Test owner', email='owner-validation@example.com', password_hash=hash_password('test-password-only'), role='super_admin'))
    await db_session.commit()
    login = await review_client.post('/api/v1/admin/auth/login', json={'email': 'owner-validation@example.com', 'password': 'test-password-only'})
    headers = {'Authorization': 'Bearer ' + login.json()['data']['access_token']}
    created = await review_client.post('/api/v1/admin/exam-categories', headers=headers, json={'name': 'Test category', 'slug': 'test-validation'})
    category_id = created.json()['data']['id']
    for field in ['name', 'slug', 'is_active']:
        response = await review_client.patch(f'/api/v1/admin/exam-categories/{category_id}', headers=headers, json={field: None})
        assert response.status_code == 422
    listing = await review_client.get('/api/v1/admin/exam-categories', headers=headers)
    assert listing.json()['items'][0]['name'] == 'Test category'
