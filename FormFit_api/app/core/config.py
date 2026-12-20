from functools import lru_cache
import json
from typing import Annotated, List, Literal
from urllib.parse import urlsplit
from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    APP_NAME: str = "FormFit API"
    APP_ENV: Literal['development', 'test', 'production'] = "development"
    DEBUG: bool = False
    API_V1_PREFIX: str = "/api/v1"

    DATABASE_URL: str = (
        "postgresql+psycopg://formfit:formfit_dev_password@localhost:5432/formfit_db"
    )

    JWT_SECRET_KEY: str = "dev-only-jwt-secret-change-in-production-32chars"
    JWT_REFRESH_SECRET_KEY: str = "dev-only-refresh-secret-change-in-production-32chars"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    COOKIE_SECURE: bool = False
    COOKIE_SAMESITE: Literal['lax', 'strict', 'none'] = "lax"

    CORS_ORIGINS: Annotated[List[str], NoDecode] = ["http://localhost:3000", "http://127.0.0.1:3000"]

    RATE_LIMIT_REQUESTS_PER_MINUTE: int = Field(default=120, ge=1)
    AUTH_RATE_LIMIT_PER_MINUTE: int = Field(default=15, ge=1)

    ENABLE_DOCS: bool = True

    @model_validator(mode="after")
    def production_safety(self):
        if self.is_production:
            for secret in (self.JWT_SECRET_KEY, self.JWT_REFRESH_SECRET_KEY):
                if len(secret) < 48 or any(word in secret.lower() for word in ('dev-only', 'replace', 'change-this')):
                    raise ValueError('Production requires strong JWT secrets of at least 48 characters')
            if self.JWT_SECRET_KEY == self.JWT_REFRESH_SECRET_KEY:
                raise ValueError('Access and refresh secrets must differ')
            if not self.COOKIE_SECURE or self.DEBUG:
                raise ValueError('Production requires COOKIE_SECURE=true and DEBUG=false')
        return self

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, value):
        if isinstance(value, str):
            if value.strip().startswith('['):
                return json.loads(value)
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value

    @field_validator('CORS_ORIGINS')
    @classmethod
    def validate_cors_origins(cls, origins):
        for origin in origins:
            parsed = urlsplit(origin)
            if (parsed.scheme not in ('http', 'https') or not parsed.hostname
                    or parsed.username is not None or parsed.password is not None
                    or parsed.path or parsed.query or parsed.fragment):
                raise ValueError('CORS origins must be explicit HTTP(S) origins without paths or credentials')
            try:
                parsed.port
            except ValueError as exc:
                raise ValueError('CORS origin contains an invalid port') from exc
        return list(dict.fromkeys(origins))

    @property
    def is_production(self) -> bool:
        return self.APP_ENV.lower() == "production"


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()
