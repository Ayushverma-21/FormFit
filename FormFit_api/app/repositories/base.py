from typing import Any, Dict, Generic, List, Optional, Sequence, Tuple, Type, TypeVar
from uuid import UUID

from sqlalchemy import asc, desc, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.base import Base

ModelT = TypeVar("ModelT", bound=Base)


class BaseRepository(Generic[ModelT]):
    """Reusable async SQLAlchemy repository with pagination, sorting, and filtering."""

    def __init__(self, model: Type[ModelT], session: AsyncSession) -> None:
        self.model = model
        self.session = session

    async def get_by_id(self, entity_id: UUID) -> Optional[ModelT]:
        stmt = select(self.model).where(self.model.id == entity_id)
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def list_paginated(
        self,
        *,
        page: int = 1,
        page_size: int = 20,
        filters: Optional[Sequence[Any]] = None,
        search_columns: Optional[Sequence[Any]] = None,
        search_query: Optional[str] = None,
        sort_by: Optional[str] = None,
        sort_order: str = "desc",
        options: Optional[Sequence[Any]] = None,
    ) -> Tuple[List[ModelT], int]:
        stmt = select(self.model)
        count_stmt = select(func.count()).select_from(self.model)

        if options:
            for opt in options:
                stmt = stmt.options(opt)

        if filters:
            for cond in filters:
                stmt = stmt.where(cond)
                count_stmt = count_stmt.where(cond)

        if search_query and search_columns:
            pattern = f"%{search_query.strip()}%"
            search_clause = or_(*(col.ilike(pattern) for col in search_columns))
            stmt = stmt.where(search_clause)
            count_stmt = count_stmt.where(search_clause)

        total = (await self.session.execute(count_stmt)).scalar_one()

        # Only mapped columns can be used for ordering, never arbitrary attributes.
        sort_col = self.model.__table__.columns.get(sort_by) if sort_by else None
        if sort_col is None:
            sort_col = getattr(self.model, "created_at", self.model.id)
        order_fn = asc if sort_order.lower() == "asc" else desc
        stmt = stmt.order_by(order_fn(sort_col), asc(self.model.id))

        offset = (max(1, page) - 1) * page_size
        stmt = stmt.offset(offset).limit(page_size)
        rows = (await self.session.execute(stmt)).scalars().all()
        return list(rows), int(total)

    async def create(self, obj: ModelT) -> ModelT:
        self.session.add(obj)
        await self.session.flush()
        await self.session.refresh(obj)
        return obj

    async def update(self, obj: ModelT, values: Dict[str, Any]) -> ModelT:
        for key, val in values.items():
            if hasattr(obj, key):
                setattr(obj, key, val)
        await self.session.flush()
        await self.session.refresh(obj)
        return obj

    async def delete(self, obj: ModelT) -> None:
        await self.session.delete(obj)
        await self.session.flush()
