import os
import uuid

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

# Integration tests run against a Postgres test database.
# Set TEST_DATABASE_URL to an isolated database. Falls back to DATABASE_URL only
# when explicitly allowed; by default we skip to avoid touching dev data.
TEST_DATABASE_URL = os.getenv("TEST_DATABASE_URL")
ALLOW_DEV_DB = os.getenv("ALLOW_INTEGRATION_TESTS_ON_DEV_DB") == "1"
DATABASE_URL = TEST_DATABASE_URL or (os.getenv("DATABASE_URL") if ALLOW_DEV_DB else None)

if not DATABASE_URL:
    pytest.skip(
        "Set TEST_DATABASE_URL (isolated Postgres DB) or ALLOW_INTEGRATION_TESTS_ON_DEV_DB=1 to run integration tests.",
        allow_module_level=True,
    )

# Ensure app settings see the selected DB before importing app modules.
os.environ["DATABASE_URL"] = DATABASE_URL

from wasl_backend.core.config import get_settings  # noqa: E402
from wasl_backend.db.session import get_db  # noqa: E402
from wasl_backend.main import create_application  # noqa: E402

get_settings.cache_clear()


@pytest.fixture()
def client():
    engine = create_engine(DATABASE_URL)
    # Verify connectivity / schema exists.
    try:
        with engine.begin() as conn:
            conn.execute(text("DELETE FROM projects"))
    except Exception as exc:
        engine.dispose()
        pytest.skip(f"Integration test database unavailable or missing schema: {exc}")

    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    app = create_application()

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    with engine.begin() as conn:
        conn.execute(text("DELETE FROM projects"))
    engine.dispose()


def _payload(**overrides):
    data = {
        "name": "Integration Project",
        "description": "Created by integration test",
        "status": "draft",
        "priority": "medium",
        "owner": "QA",
        "sponsor": "PMO",
        "start_date": "2026-01-01",
        "target_date": "2026-06-30",
    }
    data.update(overrides)
    return data


def test_list_projects(client):
    response = client.get("/api/v1/projects")
    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 0
    assert body["items"] == []


def test_create_project(client):
    response = client.post("/api/v1/projects", json=_payload())
    assert response.status_code == 201
    body = response.json()
    assert body["name"] == "Integration Project"
    assert body["code"].startswith("PRJ-")
    assert body["status"] == "draft"
    assert "id" in body


def test_get_project(client):
    created = client.post("/api/v1/projects", json=_payload(name="Get Me")).json()
    response = client.get(f"/api/v1/projects/{created['id']}")
    assert response.status_code == 200
    body = response.json()
    assert body["id"] == created["id"]
    assert body["name"] == "Get Me"


def test_update_project(client):
    created = client.post("/api/v1/projects", json=_payload(name="Before")).json()
    response = client.patch(
        f"/api/v1/projects/{created['id']}",
        json={"name": "After", "status": "active", "description": "Updated"},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["name"] == "After"
    assert body["status"] == "active"
    assert body["description"] == "Updated"


def test_delete_project(client):
    created = client.post("/api/v1/projects", json=_payload(name="Delete Me")).json()
    response = client.delete(f"/api/v1/projects/{created['id']}")
    assert response.status_code == 204

    get_response = client.get(f"/api/v1/projects/{created['id']}")
    assert get_response.status_code == 404


def test_create_project_validation(client):
    # missing required name
    response = client.post("/api/v1/projects", json={"owner": "QA"})
    assert response.status_code == 422

    # invalid date range
    bad_dates = client.post(
        "/api/v1/projects",
        json=_payload(start_date="2026-06-30", target_date="2026-01-01"),
    )
    assert bad_dates.status_code == 422


def test_get_nonexistent_project(client):
    missing_id = uuid.uuid4()
    response = client.get(f"/api/v1/projects/{missing_id}")
    assert response.status_code == 404
