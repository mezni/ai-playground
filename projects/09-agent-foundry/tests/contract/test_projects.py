"""Contract tests for agent project management API v1 endpoints."""

import pytest
from fastapi.testclient import TestClient
from main import app  # Assumes main.py creates the FastAPI app

client = TestClient(app)


class TestProjectsPOST:
    """Contract test for POST /api/v1/projects endpoint."""

    def test_create_project_success(self):
        """Test creating a new agent project returns 201."""
        project_data = {
            "title": "Test Agent Project",
            "description": "A test project for validation",
            "agent_spec_id": "spec-test-001",
            "profile_tier": "prototype"
        }
        
        response = client.post("/api/v1/projects", json=project_data)
        
        assert response.status_code == 201, f"Expected 201, got {response.status_code}"
        data = response.json()
        assert data["title"] == "Test Agent Project"
        assert data["description"] == "A test project for validation"
        assert data["status"] == "initializing"
        assert "id" in data


class TestProjectsGET:
    """Contract test for GET /api/v1/projects/{project_id} endpoint."""

    def test_get_project_success(self):
        """Test retrieving a project returns correct data."""
        # First create a project
        project_data = {
            "title": "Test Project",
            "description": "Project for GET test",
            "agent_spec_id": "spec-test-002",
            "profile_tier": "standard"
        }
        
 create_resp = client.post("/api/v1/projects", json=project_data)
        project_id = create_resp.json()["id"]
        
        # Now retrieve it
        response = client.get(f"/api/v1/projects/{project_id}")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert data["title"] == "Test Project"
        assert data["id"] == project_id


class TestProjectsPUT:
    """Contract test for PUT /api/v1/projects/{project_id} endpoint."""

    def test_update_project_success(self):
        """Test updating a project metadata."""
        # First create a project
        project_data = {
            "title": "Updatable Project",
            "description": "Project for PUT test",
            "agent_spec_id": "spec-test-003",
            "profile_tier": "prototype"
        }
        
        create_resp = client.post("/api/v1/projects", json=project_data)
        project_id = create_resp.json()["id"]
        
        # Now update it
        update_data = {
            "title": "Updated Project Title",
            "description": "Updated description"
        }
        
        response = client.put(f"/api/v1/projects/{project_id}", json=update_data)
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert data["title"] == "Updated Project Title"
        assert data["description"] == "Updated description"
