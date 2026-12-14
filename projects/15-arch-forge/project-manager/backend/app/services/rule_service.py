from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Rule, User
from app.schemas.rule import RuleCreate
from app.services.project_service import get_or_404


def create(db: Session, project_id: int, data: RuleCreate, user: User) -> Rule:
    get_or_404(db, project_id, user, lock=True)  # one numbering at a time per project
    last = db.scalar(select(func.max(Rule.number)).where(Rule.project_id == project_id, Rule.type == data.type))
    rule = Rule(project_id=project_id, number=(last or 0) + 1, **data.model_dump())
    db.add(rule)
    db.commit()
    db.refresh(rule)
    return rule
