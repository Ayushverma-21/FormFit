"""Test the Alembic-created tables using two connections. No committed writes."""
import os
from datetime import timedelta
from uuid import uuid4

import pytest
from sqlalchemy import create_engine, insert, select
from sqlalchemy.exc import IntegrityError

from app.models.exam import ExamCategory, Examination
from scripts.test_database import isolated_url


@pytest.mark.skipif(not os.getenv('FORMFIT_TEST_DATABASE_URL'), reason='Requires migrated PostgreSQL test database')
def test_migrated_constraints_utc_and_rollback():
    engine = create_engine(isolated_url(os.environ['FORMFIT_TEST_DATABASE_URL']), hide_parameters=True)
    key = uuid4()
    slug = f'qa-{key}'
    query = select(ExamCategory.created_at).where(ExamCategory.id == key)
    try:
        with engine.connect() as writer, engine.connect() as observer:
            transaction = writer.begin()
            try:
                writer.execute(insert(ExamCategory).values(id=key, slug=slug, name='Synthetic'))
                assert writer.scalar(query).utcoffset() == timedelta(0)
                assert observer.scalar(query) is None
                for statement, sqlstate in [
                    (insert(ExamCategory).values(id=key, slug=slug+'-another', name='Duplicate ID'), '23505'),
                    (insert(ExamCategory).values(slug=slug, name='Duplicate slug'), '23505'),
                    (insert(ExamCategory).values(slug=slug+'-missing', name=None), '23502'),
                    (insert(Examination).values(category_id=uuid4(), name='Synthetic',
                        slug=slug, organization='Test only'), '23503'),
                ]:
                    with pytest.raises(IntegrityError) as error:
                        with writer.begin_nested():
                            writer.execute(statement)
                    assert error.value.orig.sqlstate == sqlstate
                assert writer.scalar(query) is not None
            finally:
                transaction.rollback()
            assert writer.scalar(query) is None
            assert observer.scalar(query) is None
    finally:
        engine.dispose()
