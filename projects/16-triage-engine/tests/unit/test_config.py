import pytest
from pydantic import ValidationError

from triage_engine.config import Settings, get_settings


@pytest.mark.unit
def test_default_settings_are_valid() -> None:
    cfg = Settings(app_env="test")
    assert cfg.service_name == "triage-engine"
    assert cfg.llm_call_timeout_seconds < cfg.request_timeout_seconds
    assert cfg.canary_traffic_percent == 0


@pytest.mark.unit
def test_rejects_llm_timeout_not_less_than_request_timeout() -> None:
    with pytest.raises(ValidationError, match="llm_call_timeout_seconds"):
        Settings(request_timeout_seconds=2.0, llm_call_timeout_seconds=2.0)


@pytest.mark.unit
def test_rejects_canary_traffic_when_canary_disabled() -> None:
    with pytest.raises(ValidationError, match="canary_traffic_percent must be 0"):
        Settings(canary_enabled=False, canary_traffic_percent=10)


@pytest.mark.unit
def test_rejects_zero_canary_traffic_when_canary_enabled() -> None:
    with pytest.raises(ValidationError, match="greater than 0"):
        Settings(canary_enabled=True, canary_traffic_percent=0)


@pytest.mark.unit
def test_rejects_debug_logging_in_prod() -> None:
    with pytest.raises(ValidationError, match="log_level cannot be DEBUG"):
        Settings(app_env="prod", log_level="DEBUG")


@pytest.mark.unit
def test_get_settings_fails_fast_with_runtime_error(monkeypatch: pytest.MonkeyPatch) -> None:
    get_settings.cache_clear()
    monkeypatch.setenv("TRIAGE_APP_ENV", "prod")
    monkeypatch.setenv("TRIAGE_LOG_LEVEL", "DEBUG")

    with pytest.raises(RuntimeError, match="Invalid triage-engine configuration"):
        get_settings()

    get_settings.cache_clear()
