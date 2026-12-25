from fastapi import FastAPI
from fastapi.testclient import TestClient

from enterprise_agent_platform.api.health import router

app = FastAPI()
app.include_router(router)


def test_liveness_does_not_require_database():
    response = TestClient(app).get("/health/live")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
