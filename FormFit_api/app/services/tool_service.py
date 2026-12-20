from datetime import date
from typing import Any, Dict, List, Optional
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictException, NotFoundException
from app.models.content import AuditLog
from app.models.tool import Tool
from app.repositories.tool_repo import ToolRepository, ToolUsageRepository
from app.schemas.tool import ToolCreate


class ToolService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.tool_repo = ToolRepository(session)
        self.usage_repo = ToolUsageRepository(session)

    async def list_public_tools(
        self,
        *,
        category: Optional[str] = None,
        featured: Optional[bool] = None,
        search: Optional[str] = None,
        page: int = 1,
        page_size: int = 50,
    ):
        filters = [Tool.is_active.is_(True)]
        if category:
            filters.append(Tool.category == category)
        if featured is not None:
            filters.append(Tool.is_featured.is_(featured))
        return await self.tool_repo.list_paginated(
            page=page,
            page_size=page_size,
            filters=filters,
            search_columns=[Tool.name, Tool.description, Tool.slug],
            search_query=search,
            sort_by="name",
            sort_order="asc",
        )

    async def get_public_tool(self, slug: str) -> Tool:
        tool = await self.tool_repo.get_by_slug(slug, active_only=True)
        if not tool:
            raise NotFoundException(f"Tool '{slug}' not found")
        return tool

    async def track_usage(self, tool_slug: str, success: bool) -> Dict[str, Any]:
        tool = await self.tool_repo.get_by_slug(tool_slug)
        if not tool:
            # Do not crash client UX if a new tool slug hasn't been seeded yet
            return {"recorded": False, "tool_slug": tool_slug}
        row = await self.usage_repo.increment_daily(tool.id, date.today(), success)
        await self.session.commit()
        return {
            "recorded": True,
            "tool_slug": tool_slug,
            "usage_date": row.usage_date.isoformat(),
            "total_usage": row.total_usage,
        }

    # ---------- Admin CRUD ----------
    async def list_all_tools(self, page: int, page_size: int, search: Optional[str]):
        return await self.tool_repo.list_paginated(
            page=page,
            page_size=page_size,
            search_columns=[Tool.name, Tool.slug],
            search_query=search,
        )

    async def create_tool(self, admin_id: UUID, data: Dict[str, Any]) -> Tool:
        if await self.tool_repo.get_by_slug(data["slug"]):
            raise ConflictException(f"Tool slug '{data['slug']}' already exists")
        obj = await self.tool_repo.create(Tool(**data))
        self.session.add(
            AuditLog(
                admin_id=admin_id,
                action="CREATE",
                entity_type="tool",
                entity_id=obj.id,
                changes={"slug": obj.slug},
            )
        )
        await self.session.commit()
        return obj

    async def update_tool(self, admin_id: UUID, tool_id: UUID, data: Dict[str, Any]) -> Tool:
        obj = await self.tool_repo.get_by_id(tool_id)
        if not obj:
            raise NotFoundException("Tool not found")
        merged = {key: getattr(obj, key) for key in ToolCreate.model_fields}
        merged.update(data)
        validated = ToolCreate.model_validate(merged).model_dump()
        data = {key: validated[key] for key in data}
        if 'slug' in data and data['slug'] != obj.slug and await self.tool_repo.get_by_slug(data['slug']):
            raise ConflictException('Tool slug already exists')
        obj = await self.tool_repo.update(obj, data)
        self.session.add(
            AuditLog(
                admin_id=admin_id,
                action="UPDATE",
                entity_type="tool",
                entity_id=obj.id,
                changes=data,
            )
        )
        await self.session.commit()
        return obj

    async def delete_tool(self, admin_id: UUID, tool_id: UUID) -> None:
        obj = await self.tool_repo.get_by_id(tool_id)
        if not obj:
            raise NotFoundException("Tool not found")
        self.session.add(
            AuditLog(
                admin_id=admin_id,
                action="DELETE",
                entity_type="tool",
                entity_id=obj.id,
                changes={"slug": obj.slug},
            )
        )
        await self.tool_repo.delete(obj)
        await self.session.commit()

    async def get_usage_analytics(self, days: int = 30) -> List[dict]:
        return await self.usage_repo.get_usage_summary(days=days)
