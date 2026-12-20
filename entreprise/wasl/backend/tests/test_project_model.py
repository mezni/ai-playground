from wasl_backend.models.project import Project, ProjectPriority, ProjectStatus


def test_project_model_defaults():
    project = Project(
        code="PRJ-001",
        name="Customer Portal",
        owner="Architecture Team",
    )

    assert project.code == "PRJ-001"
    assert project.name == "Customer Portal"
    assert project.owner == "Architecture Team"


def test_project_enum_values():
    assert ProjectStatus.DRAFT.value == "draft"
    assert ProjectPriority.HIGH.value == "high"
