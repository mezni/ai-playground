from functools import lru_cache
from typing import Literal

from pydantic import Field, ValidationError, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Fail-fast application settings loaded from environment or .env."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        env_prefix="TRIAGE_",
        extra="ignore",
    )

    app_env: Literal["dev", "test", "staging", "prod"] = "dev"
    log_level: Literal["DEBUG", "INFO", "WARNING", "ERROR"] = "INFO"
    service_name: str = Field(default="triage-engine", min_length=1, max_length=64)

    # Latency and token budgets
    request_timeout_seconds: float = Field(default=4.0, gt=0.1, le=30.0)
    llm_call_timeout_seconds: float = Field(default=1.8, gt=0.05, le=20.0)
    max_input_tokens: int = Field(default=2500, ge=100, le=32000)
    max_output_tokens: int = Field(default=400, ge=50, le=8192)
    max_cost_per_request_usd: float = Field(default=0.008, gt=0.0, le=1.0)

    # Routing, retrieval, and rollout controls
    escalation_confidence_threshold: float = Field(default=0.75, ge=0.0, le=1.0)
    retrieval_top_k: int = Field(default=5, ge=1, le=20)
    canary_enabled: bool = False
    canary_traffic_percent: int = Field(default=0, ge=0, le=100)
    idempotency_ttl_hours: int = Field(default=24, ge=1, le=168)

    @model_validator(mode="after")
    def validate_cross_field_constraints(self) -> "Settings":
        if self.llm_call_timeout_seconds >= self.request_timeout_seconds:
            msg = "llm_call_timeout_seconds must be strictly less than request_timeout_seconds"
            raise ValueError(msg)

        if not self.canary_enabled and self.canary_traffic_percent > 0:
            msg = "canary_traffic_percent must be 0 when canary_enabled is False"
            raise ValueError(msg)

        if self.canary_enabled and self.canary_traffic_percent == 0:
            msg = "canary_traffic_percent must be greater than 0 when canary_enabled is True"
            raise ValueError(msg)

        if self.app_env == "prod" and self.log_level == "DEBUG":
            msg = "log_level cannot be DEBUG when app_env is prod"
            raise ValueError(msg)

        return self


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Load and validate application settings once, failing fast on invalid config."""
    try:
        return Settings()
    except ValidationError as exc:
        raise RuntimeError(f"Invalid triage-engine configuration: {exc}") from exc
