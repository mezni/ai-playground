import sys
from pathlib import Path

from fastapi import FastAPI

# Allow `uvicorn app.main:app` from backend/ without requiring an editable install.
_SRC = Path(__file__).resolve().parents[1] / "src"
if str(_SRC) not in sys.path:
    sys.path.insert(0, str(_SRC))

from enterprise_agent_platform.api.auth import router as auth_router
from enterprise_agent_platform.api.health import router as health_router
from enterprise_agent_platform.core.config import get_settings

settings = get_settings()
app = FastAPI(title=settings.app_name, version="0.1.0", debug=settings.debug)

# Keep the historical root health endpoint stable for local checks.
app.include_router(health_router)
app.include_router(health_router, prefix=settings.api_v1_prefix)
app.include_router(auth_router, prefix=settings.api_v1_prefix)
