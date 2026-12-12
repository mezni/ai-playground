from wasl.core.config import Settings


def test_settings_default_values():
    settings = Settings(_env_file=None)

    assert settings.app_name == "Wasl API"
    assert settings.environment == "local"
    assert settings.debug is False
    assert settings.log_level == "INFO"


def test_settings_custom_values():
    settings = Settings(
        _env_file=None,
        app_name="Wasl Test API",
        environment="development",
        debug=True,
        log_level="DEBUG",
    )

    assert settings.app_name == "Wasl Test API"
    assert settings.environment == "development"
    assert settings.debug is True
    assert settings.log_level == "DEBUG"
