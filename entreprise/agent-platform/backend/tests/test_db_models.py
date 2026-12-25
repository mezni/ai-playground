from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from enterprise_agent_platform.db.base import Base
from enterprise_agent_platform.models import Team, TeamMembership, Tenant, User


def test_initial_identity_model_relationships_and_constraints():
    engine = create_engine("sqlite://")
    Base.metadata.create_all(engine)

    with Session(engine) as session:
        tenant = Tenant(name="Example Tenant", slug="example")
        user = User(email="developer@example.com", display_name="Developer")
        session.add_all([tenant, user])
        session.flush()

        team = Team(tenant_id=tenant.id, name="Platform", slug="platform")
        session.add(team)
        session.flush()
        session.add(TeamMembership(team_id=team.id, user_id=user.id, role="team_owner"))
        session.commit()

        assert team.tenant.slug == "example"
        assert len(team.memberships) == 1
        assert team.memberships[0].user.email == "developer@example.com"

    engine.dispose()
