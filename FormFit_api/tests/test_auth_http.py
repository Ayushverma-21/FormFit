import pytest
from app.models.admin import Admin
from app.core.security import hash_password


@pytest.mark.asyncio
async def test_http_csrf_rotation_replay_and_roles(review_client, db_session):
    db_session.add(Admin(full_name='Test editor', email='editor@example.com', password_hash=hash_password('local-test-password'), role='editor'))
    await db_session.commit()
    client = review_client
    login = await client.post('/api/v1/admin/auth/login', json={'email':'editor@example.com', 'password':'local-test-password'})
    assert login.status_code == 200
    access = login.json()['data']['access_token']
    first_refresh = client.cookies['formfit_refresh_token']
    csrf = client.cookies['formfit_csrf']
    headers = {'Authorization': f'Bearer {access}'}
    assert (await client.get('/api/v1/admin/auth/me', headers=headers)).status_code == 200
    assert (await client.post('/api/v1/admin/auth/refresh')).status_code == 403
    assert (await client.post('/api/v1/admin/notifications', headers=headers, json={'verification_status':'verified'})).status_code == 403
    assert (await client.put('/api/v1/admin/settings/announcement', headers=headers, json={})).status_code == 403
    refresh = await client.post('/api/v1/admin/auth/refresh', headers={'X-CSRF-Token':csrf})
    assert refresh.status_code == 200
    latest_access = refresh.json()['data']['access_token']
    assert (await client.get('/api/v1/admin/auth/me', headers=headers)).status_code == 401
    replay = await client.post('/api/v1/admin/auth/refresh', headers={
        'X-CSRF-Token':csrf, 'Cookie':f'formfit_refresh_token={first_refresh}; formfit_csrf={csrf}',
    })
    assert replay.status_code == 401
    assert (await client.get('/api/v1/admin/auth/me', headers={'Authorization':f'Bearer {latest_access}'})).status_code == 401
