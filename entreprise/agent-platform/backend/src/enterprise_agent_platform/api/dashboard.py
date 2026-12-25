from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from enterprise_agent_platform.api.auth import get_current_user
from enterprise_agent_platform.db.session import get_db_session
from enterprise_agent_platform.models import Team, TeamMembership, User

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


class DashboardTeam(BaseModel):
    id: UUID
    name: str
    slug: str
    role: str
    model_config = ConfigDict(from_attributes=True)


class DashboardSummary(BaseModel):
    user_display_name: str
    active_team_count: int
    active_membership_count: int
    teams: list[DashboardTeam]
    unavailable_modules: list[str]


@router.get("/summary", response_model=DashboardSummary)
def get_dashboard_summary(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db_session)],
) -> DashboardSummary:
    """Return only teams reachable through the current user's active memberships.

    Tenant IDs and user IDs are derived from the authenticated principal and
    database relationships; the caller cannot request another tenant's data.
    """
    rows = db.execute(
        select(Team, TeamMembership.role)
        .join(TeamMembership, TeamMembership.team_id == Team.id)
        .where(
            TeamMembership.user_id == current_user.id,
            TeamMembership.status == "active",
            Team.is_active.is_(True),
        )
        .order_by(Team.name.asc(), Team.id.asc())
    ).all()

    teams = [
        DashboardTeam(
            id=team.id,
            name=team.name,
            slug=team.slug,
            role=role,
        )
        for team, role in rows
    ]

    membership_count = (
        db.scalar(
            select(func.count(TeamMembership.id))
            .join(Team, Team.id == TeamMembership.team_id)
            .where(
                TeamMembership.user_id == current_user.id,
                TeamMembership.status == "active",
                Team.is_active.is_(True),
            )
        )
        or 0
    )

    return DashboardSummary(
        user_display_name=current_user.display_name,
        active_team_count=len(teams),
        active_membership_count=int(membership_count),
        teams=teams,
        unavailable_modules=["agent_registry", "executions", "approvals", "activity_feed"],
    )
