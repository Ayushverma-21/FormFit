from datetime import date, timedelta
from typing import List, Optional
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.tool import Tool, ToolUsageDaily
from app.repositories.base import BaseRepository


class ToolRepository(BaseRepository[Tool]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(Tool, session)

    async def get_by_slug(self, slug: str, *, active_only: bool = False) -> Optional[Tool]:
        stmt = select(Tool).where(Tool.slug == slug)
        if active_only:
            stmt = stmt.where(Tool.is_active.is_(True))
        return (await self.session.execute(stmt)).scalar_one_or_none()


class ToolUsageRepository(BaseRepository[ToolUsageDaily]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(ToolUsageDaily, session)

    async def increment_daily(self, tool_id: UUID, usage_date: date, success: bool) -> ToolUsageDaily:
        stmt = select(ToolUsageDaily).where(
            ToolUsageDaily.tool_id == tool_id,
            ToolUsageDaily.usage_date == usage_date,
        )
        row = (await self.session.execute(stmt)).scalar_one_or_none()
        if row is None:
            row = ToolUsageDaily(
                tool_id=tool_id,
                usage_date=usage_date,
                total_usage=1,
                successful_processing=1 if success else 0,
                failed_processing=0 if success else 1,
            )
            self.session.add(row)
        else:
            row.total_usage += 1
            if success:
                row.successful_processing += 1
            else:
                row.failed_processing += 1
        await self.session.flush()
        await self.session.refresh(row)
        return row

    async def get_usage_summary(self, days: int = 30) -> List[dict]:
        since = date.today() - timedelta(days=days)
        stmt = (
            select(
                Tool.slug,
                Tool.name,
                func.sum(ToolUsageDaily.total_usage).label("total_usage"),
                func.sum(ToolUsageDaily.successful_processing).label("successful_processing"),
                func.sum(ToolUsageDaily.failed_processing).label("failed_processing"),
            )
            .join(Tool, Tool.id == ToolUsageDaily.tool_id)
            .where(ToolUsageDaily.usage_date >= since)
            .group_by(Tool.id, Tool.slug, Tool.name)
            .order_by(func.sum(ToolUsageDaily.total_usage).desc())
        )
        rows = (await self.session.execute(stmt)).all()
        return [
            {
                "tool_slug": r.slug,
                "tool_name": r.name,
                "total_usage": int(r.total_usage or 0),
                "successful_processing": int(r.successful_processing or 0),
                "failed_processing": int(r.failed_processing or 0),
            }
            for r in rows
        ]
