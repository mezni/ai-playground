from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")
    database_url: str = "postgresql+psycopg://app:app@localhost:5432/project_manager"
    cors_origins: str = "http://localhost:5173"
    secret_key: str = Field(min_length=32)


settings = Settings()
