from fastapi import APIRouter, Response, status
from sqlalchemy.exc import SQLAlchemyError

from enterprise_agent_platform.db.session import check_database_connection

router = APIRouter(tags=["health"])


@router.get("/health/live", summary="Process liveness")
def liveness() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/health", summary="Service health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "api"}


@router.get("/health/ready", summary="Application and database readiness")
def readiness(response: Response) -> dict[str, str]:
    try:
        check_database_connection()
    except SQLAlchemyError:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        return {"status": "not_ready", "database": "unavailable"}

    return {"status": "ready", "database": "available"}
