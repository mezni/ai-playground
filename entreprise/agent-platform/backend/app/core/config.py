"""Backward-compatible shim. Prefer enterprise_agent_platform.core.config."""

from enterprise_agent_platform.core.config import Settings, get_settings

__all__ = ["Settings", "get_settings"]
