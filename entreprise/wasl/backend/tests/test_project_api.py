from fastapi.testclient import TestClient

from wasl_backend.main import app

client = TestClient(app)


def test_projects_routes_are_registered():
    response = client.get("/openapi.json")

    assert response.status_code == 200

    paths = response.json()["paths"]

    assert "/api/v1/projects" in paths
    assert "/api/v1/projects/{project_id}" in paths


def test_create_project_requires_name():
    response = client.post(
        "/api/v1/projects",
        json={"owner": "Architecture Team"},
    )

    assert response.status_code == 422


def test_get_project_rejects_invalid_uuid():
    response = client.get("/api/v1/projects/not-a-uuid")

    assert response.status_code == 422
