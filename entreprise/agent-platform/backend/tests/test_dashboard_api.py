from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from enterprise_agent_platform.api.auth import get_current_user
from enterprise_agent_platform.api.dashboard import router as dashboard_router
from enterprise_agent_platform.db.base import Base
from enterprise_agent_platform.db.session import get_db_session
from enterprise_agent_platform.models import Team, TeamMembership, Tenant, User


def test_dashboard_summary_is_limited_to_active_user_memberships():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSession = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
    Base.metadata.create_all(engine)

    with TestingSession() as db:
        user = User(email="dev@example.test", display_name="Dev", is_active=True)
        other_user = User(email="other@example.test", display_name="Other", is_active=True)
        tenant_a = Tenant(name="Tenant A", slug="tenant-a")
        tenant_b = Tenant(name="Tenant B", slug="tenant-b")
        db.add_all([user, other_user, tenant_a, tenant_b])
        db.flush()

        team_a = Team(tenant_id=tenant_a.id, name="Alpha", slug="alpha", is_active=True)
        team_b = Team(tenant_id=tenant_b.id, name="Beta", slug="beta", is_active=True)
        team_inactive = Team(
            tenant_id=tenant_a.id, name="Inactive", slug="inactive", is_active=False
        )
        team_pending = Team(tenant_id=tenant_a.id, name="Pending", slug="pending", is_active=True)
        db.add_all([team_a, team_b, team_inactive, team_pending])
        db.flush()
        db.add_all(
            [
                TeamMembership(team_id=team_a.id, user_id=user.id, role="member", status="active"),
                TeamMembership(
                    team_id=team_b.id, user_id=other_user.id, role="owner", status="active"
                ),
                TeamMembership(
                    team_id=team_inactive.id, user_id=user.id, role="member", status="active"
                ),
                TeamMembership(
                    team_id=team_pending.id, user_id=user.id, role="member", status="pending"
                ),
            ]
        )
        db.commit()
        user_id = user.id

    app = FastAPI()
    app.include_router(dashboard_router, prefix="/api/v1")

    def override_user():
        with TestingSession() as db:
            return db.get(User, user_id)

    def override_db():
        with TestingSession() as db:
            yield db

    app.dependency_overrides[get_current_user] = override_user
    app.dependency_overrides[get_db_session] = override_db

    try:
        response = TestClient(app).get("/api/v1/dashboard/summary")
        assert response.status_code == 200
        payload = response.json()
        assert payload["active_team_count"] == 1
        assert payload["active_membership_count"] == 1
        assert [team["slug"] for team in payload["teams"]] == ["alpha"]
        assert payload["user_display_name"] == "Dev"
        assert "executions" in payload["unavailable_modules"]
    finally:
        Base.metadata.drop_all(engine)
        engine.dispose()


def test_dashboard_requires_authenticated_user():
    app = FastAPI()
    app.include_router(dashboard_router, prefix="/api/v1")
    response = TestClient(app).get("/api/v1/dashboard/summary")
    assert response.status_code == 401
