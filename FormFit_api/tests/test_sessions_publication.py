from datetime import date
from uuid import uuid4
import pytest
from sqlalchemy import select

from app.core.exceptions import UnauthorizedException
from app.core.security import hash_password, decode_access_token
from app.db.types import utc_now
from app.models.admin import Admin, AdminSession
from app.models.exam import ExamCategory, Examination, ExamNotification, DocumentRequirement
from app.repositories.session_repo import SessionRepository
from app.repositories.exam_repo import ExamNotificationRepository, DocumentRequirementRepository
from app.services.auth_service import AuthService


@pytest.mark.asyncio
async def test_rotation_replay_and_logout_revoke_access(db_session):
    admin = Admin(full_name='Test reviewer', email='session@example.test', password_hash=hash_password('test-password-only'), role='reviewer')
    db_session.add(admin)
    await db_session.commit()
    service = AuthService(db_session)
    first = await service.login(admin.email, 'test-password-only')
    second = await service.refresh(first['refresh_token'])
    assert first['refresh_token'] != second['refresh_token']
    records = list((await db_session.scalars(select(AdminSession))).all())
    assert len(records) == 2
    assert all(len(record.refresh_token_hash) == 64 for record in records)
    from uuid import UUID
    sessions = SessionRepository(db_session)
    assert await sessions.get_active(UUID(decode_access_token(first['access_token'])['sid']), admin.id) is None
    assert await sessions.get_active(UUID(decode_access_token(second['access_token'])['sid']), admin.id)
    with pytest.raises(UnauthorizedException, match='replay'):
        await service.refresh(first['refresh_token'])
    assert await sessions.get_active(UUID(decode_access_token(second['access_token'])['sid']), admin.id) is None
    third = await service.login(admin.email, 'test-password-only')
    await service.logout(third['refresh_token'])
    assert await sessions.get_active(UUID(decode_access_token(third['access_token'])['sid']), admin.id) is None


@pytest.mark.asyncio
async def test_publication_and_inactive_parent_hide_requirements(db_session):
    category = ExamCategory(name='Test category', slug='test-category')
    db_session.add(category)
    await db_session.flush()
    exam = Examination(category_id=category.id, name='Test exam', slug='test-exam', organization='Test only')
    db_session.add(exam)
    await db_session.flush()
    notification = ExamNotification(examination_id=exam.id, recruitment_cycle='Test cycle', official_source_url='https://example.test/notice', verification_status='verified', last_verified_at=utc_now(), notification_date=date.today())
    db_session.add(notification)
    await db_session.flush()
    requirement = DocumentRequirement(notification_id=notification.id, document_type='photograph', max_file_size_bytes=20000, allowed_formats=['jpg'])
    db_session.add(requirement)
    await db_session.commit()
    notifications = ExamNotificationRepository(db_session)
    requirements = DocumentRequirementRepository(db_session)
    assert await notifications.list_verified_for_exam(exam.id) == []
    assert await requirements.list_verified_for_notification(notification.id) == []
    notification.publication_status = 'published'
    await db_session.commit()
    assert len(await notifications.list_verified_for_exam(exam.id)) == 1
    assert len(await requirements.list_verified_for_notification(notification.id)) == 1
    category.is_active = False
    await db_session.commit()
    assert await notifications.list_verified_for_exam(exam.id) == []
    assert await requirements.list_verified_for_notification(notification.id) == []
    category.is_active = True
    exam.is_active = False
    await db_session.commit()
    assert await notifications.list_verified_for_exam(exam.id) == []


@pytest.mark.asyncio
async def test_published_draft_rejected_by_database(db_session):
    from sqlalchemy.exc import IntegrityError
    category = ExamCategory(name='Test category', slug='constraint-category')
    db_session.add(category)
    await db_session.flush()
    exam = Examination(category_id=category.id, name='Test exam', slug='constraint-exam', organization='Test only')
    db_session.add(exam)
    await db_session.flush()
    db_session.add(ExamNotification(examination_id=exam.id, recruitment_cycle='Test', official_source_url='https://example.test', verification_status='draft', publication_status='published'))
    with pytest.raises(IntegrityError):
        await db_session.flush()
    await db_session.rollback()
