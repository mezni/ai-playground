from functools import lru_cache

from pydantic import AliasChoices, Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    app_name: str = "Enterprise Agent Platform API"
    environment: str = Field(
        default="local", validation_alias=AliasChoices("environment", "app_env")
    )
    debug: bool = False
    api_v1_prefix: str = "/api/v1"
    database_url: SecretStr = Field(
        default=SecretStr("postgresql+psycopg://eap:eap-local-only@localhost:5432/eap")
    )
    database_pool_size: int = 5
    database_max_overflow: int = 5
    database_pool_timeout_seconds: int = 10
    database_pool_recycle_seconds: int = 1800
    sql_echo: bool = False
    session_cookie_name: str = "eap_session"
    csrf_cookie_name: str = "eap_csrf"
    session_ttl_hours: int = 8
    cookie_secure: bool = False
    cookie_samesite: str = "strict"
    cors_origins: str = "http://localhost:5173"

    @property
    def cors_origin_list(self) -> list[str]:
        return [item.strip() for item in self.cors_origins.split(",") if item.strip()]

    @property
    def sync_database_url(self) -> str:
        url = self.database_url.get_secret_value()
        if url.startswith("postgresql+asyncpg://"):
            return url.replace("postgresql+asyncpg://", "postgresql+psycopg://", 1)
        if url.startswith("postgres://"):
            return url.replace("postgres://", "postgresql+psycopg://", 1)
        if url.startswith("postgresql://"):
            return url.replace("postgresql://", "postgresql+psycopg://", 1)
        return url


@lru_cache
def get_settings() -> Settings:
    return Settings()
