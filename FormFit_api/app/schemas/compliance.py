from datetime import date
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

Body = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30000)]
Name = Annotated[str, StringConstraints(pattern=r"^[a-zA-Z0-9_.-]{1,80}$")]


class Change(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    revision: int = Field(ge=0, strict=True)


class Draft(Change):
    action: Literal["draft"]
    slug: Literal["privacy", "terms", "cookie-policy", "disclaimer", "data-retention"]
    id: UUID | None = None
    effective: date
    en: Body
    hi: Body


class Transition(Change):
    action: Literal["publish", "delete"]
    id: UUID


class Registry(Change):
    action: Literal["register"]
    name: Name
    category: Literal["necessary", "preferences", "analytics", "marketing"]
    en: Body
    hi: Body
    lifetime: str = Field(min_length=1, max_length=80)


class Remove(Change):
    action: Literal["unregister"]
    name: Name


class Configure(Change):
    action: Literal["configure"]
    days: int = Field(ge=1, le=365, strict=True)


Command = Annotated[Draft | Transition | Registry | Remove | Configure, Field(discriminator="action")]
