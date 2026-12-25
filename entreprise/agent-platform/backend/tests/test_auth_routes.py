from fastapi import FastAPI
from fastapi.testclient import TestClient

from enterprise_agent_platform.api.auth import router

app = FastAPI()
app.include_router(router)


def test_me_without_session_is_unauthorized():
    response = TestClient(app).get("/auth/me")
    assert response.status_code == 401
