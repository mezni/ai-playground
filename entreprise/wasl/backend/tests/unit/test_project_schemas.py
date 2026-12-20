import pytest
from pydantic import ValidationError

from wasl_backend.schemas.project import ProjectCreate, ProjectUpdate


def test_create_project_with_valid_data():
    project = ProjectCreate(
        name="Customer Portal",
        owner="Architecture Team",
        priority="high",
    )

    assert project.name == "Customer Portal"
    assert project.owner == "Architecture Team"


def test_create_project_requires_name():
    with pytest.raises(ValidationError):
        ProjectCreate(owner="Architecture Team")


def test_create_project_rejects_invalid_date_range():
    with pytest.raises(ValidationError):
        ProjectCreate(
            name="Customer Portal",
            owner="Architecture Team",
            start_date="2027-06-30",
            target_date="2027-01-01",
        )


def test_update_project_accepts_partial_data():
    update = ProjectUpdate(name="Updated Customer Portal")

    changes = update.model_dump(exclude_unset=True)

    assert changes == {"name": "Updated Customer Portal"}


def test_update_project_preserves_explicit_null():
    update = ProjectUpdate(description=None)

    changes = update.model_dump(exclude_unset=True)

    assert "description" in changes
    assert changes["description"] is None
