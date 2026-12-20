from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from wasl_backend.api.v1.endpoints.projects import router as projects_router
from wasl_backend.db.session import get_db

api_router = APIRouter()

api_router.include_router(projects_router)


@api_router.get("/health", tags=["Health"])
async def health_check() -> dict[str, str]:
    return {
        "status": "healthy",
        "service": "wasl-api",
    }


@api_router.get("/health/ready", tags=["Health"])
def readiness_check(
    db: Session = Depends(get_db),
) -> dict[str, str]:
    try:
        db.execute(text("SELECT 1"))
    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=503,
            detail="Database is unavailable",
        ) from exc

    return {
        "status": "ready",
        "database": "connected",
    }
