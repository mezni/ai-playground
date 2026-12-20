import os
import uuid

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

from wasl_backend.main import create_application
from wasl_backend.db.session import get_db
from wasl_backend.core.config import get_settings


# Ensure app settings see the selected DB before importing app modules.
TEST_DATABASE_URL = os.getenv("TEST_DATABASE_URL")
ALLOW_DEV_DB = os.getenv("ALLOW_INTEGRATION_TESTS_ON_DEV_DB") == "1"
DATABASE_URL = TEST_DATABASE_URL or (os.getenv("DATABASE_URL") if ALLOW_DEV_DB else None)

if not DATABASE_URL:
    pytest.skip(
        "Set TEST_DATABASE_URL (isolated Postgres DB) or ALLOW_INTEGRATION_TESTS_ON_DEV_DB=1 to run integration tests.",
        allow_module_level=True,
    )


os.environ["DATABASE_URL"] = DATABASE_URL

get_settings.cache_clear()

engine = create_engine(DATABASE_URL)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
app = create_application()


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture()
def client():
    with TestClient(app) as test_client:
        yield test_client


def test_get_project_success(client):
    """Test getting a project that exists."""
    create_response = client.post("/api/v1/projects", json={
        "name": "Customer Portal",
        "description": "Customer-facing digital platform",
        "status": "draft",
        "priority": "medium",
        "owner": "Acme Corp",
    })
    assert create_response.status_code == 201
    project_id = create_response.json()["id"]

    response = client.get(f"/api/v1/projects/{project_id}")
    assert response.status_code == 200
    body = response.json()
    assert body["id"] == str(project_id)
    assert body["name"] == "Customer Portal"
    assert body["description"] == "Customer-facing digital platform"
    assert body["status"] == "draft"
    assert "id" in body
    assert "created_at" in body
    assert "updated_at" in body


def test_get_project_not_found(client):
    """Test getting a project that does not exist returns 404."""
    missing_id = str(uuid.uuid4())
    response = client.get(f"/api/v1/projects/{missing_id}")
    assert response.status_code == 404


def test_get_project_invalid_id(client):
    """Test getting a project with an invalid UUID returns 422."""
    response = client.get("/api/v1/projects/not-a-uuid")
    assert response.status_code == 422


def test_get_project_returns_expected_schema(client):
    """Test that the response matches the expected schema."""
    create_response = client.post("/api/v1/projects", json={
        "name": "Test Project",
        "description": "A test project",
        "status": "draft",
        "priority": "medium",
        "owner": "Test Owner",
    })
    assert create_response.status_code == 201
    project_id = create_response.json()["id"]

    response = client.get(f"/api/v1/projects/{project_id}")
    assert response.status_code == 200
    body = response.json()

    expected_fields = {"id", "name", "description", "status", "created_at", "updated_at"}
    assert set(body.keys()) >= expected_fields, (
        f"Missing fields: {expected_fields - set(body.keys())}"
    )

    assert isinstance(body["id"], str)
    assert isinstance(body["name"], str)
    assert isinstance(body["description"], str)
    assert isinstance(body["status"], str)
    assert isinstance(body["created_at"], str)
    assert isinstance(body["updated_at"], str)