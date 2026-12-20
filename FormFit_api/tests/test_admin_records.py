import pytest
from app.models.admin import Admin
from app.core.security import hash_password


@pytest.mark.asyncio
async def test_tool_seo_ad_crud_validation_and_pagination(review_client, db_session):
    db_session.add(Admin(full_name='Fixture admin', email='records@example.com', password_hash=hash_password('fixture-password-only'), role='super_admin'))
    await db_session.commit()
    client = review_client
    login = await client.post('/api/v1/admin/auth/login', json={'email': 'records@example.com', 'password': 'fixture-password-only'})
    headers = {'Authorization': 'Bearer ' + login.json()['data']['access_token']}
    cases = [
        ('tools', {'name': 'Fixture tool', 'slug': 'fixture-tool', 'category': 'image'}, 'name', {'description': 'Updated description'}),
        ('seo', {'page_slug': 'fixture-page', 'meta_title': 'Fixture page title', 'meta_description': 'Fixture description for tests only'}, 'meta_title', {'canonical_url': 'https://example.test/fixture-page'}),
        ('ads', {'slot_name': 'Fixture slot', 'page_location': 'footer'}, 'slot_name', {'provider_slot_id': None}),
    ]
    for resource, values, required, changes in cases:
        created = await client.post(f'/api/v1/admin/{resource}', headers=headers, json=values)
        assert created.status_code == 201, created.text
        row = created.json()['data']
        if resource == 'ads':
            assert row['is_active'] is False
        path = f"/api/v1/admin/{resource}/{row['id']}"
        invalid = await client.patch(path, headers=headers, json={required: None})
        assert invalid.status_code == 422, invalid.text
        changed = await client.patch(path, headers=headers, json=changes)
        assert changed.status_code == 200, changed.text
        for key, value in changes.items():
            assert changed.json()['data'][key] == value
        listing = await client.get(f'/api/v1/admin/{resource}?page=1&page_size=1', headers=headers)
        assert listing.status_code == 200
        assert listing.json()['meta']['total_items'] == 1
        assert listing.json()['items'][0]['id'] == row['id']
        if resource == 'seo':
            for url in ['javascript:alert(1)', 'https://user:password@example.test']:
                assert (await client.patch(path, headers=headers, json={'canonical_url': url})).status_code == 422
        assert (await client.delete(path, headers=headers)).status_code == 200
        assert (await client.get(f'/api/v1/admin/{resource}', headers=headers)).json()['items'] == []


@pytest.mark.asyncio
async def test_reviewer_cannot_edit_content_or_create_records(review_client, db_session):
    db_session.add(Admin(full_name='Fixture reviewer', email='reviewer@example.com', password_hash=hash_password('fixture-password-only'), role='reviewer'))
    await db_session.commit()
    login = await review_client.post('/api/v1/admin/auth/login', json={'email': 'reviewer@example.com', 'password': 'fixture-password-only'})
    headers = {'Authorization': 'Bearer ' + login.json()['data']['access_token']}
    for resource in ['exam-categories', 'exams', 'requirements', 'tools', 'seo', 'ads']:
        assert (await review_client.post(f'/api/v1/admin/{resource}', headers=headers, json={})).status_code == 403
