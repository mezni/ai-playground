from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import current_user
from app.db.session import get_db
from app.models import Rule, User
from app.schemas.rule import RuleCreate, RuleOut, RuleType, RuleUpdate
from app.services import rule_service
from app.services.project_service import get_or_404

router = APIRouter(prefix="/api", tags=["rules"])


def find(db: Session, rule_id: int, user: User) -> Rule:
    rule = db.get(Rule, rule_id)
    if not rule:
        raise HTTPException(404, "Rule not found")
    get_or_404(db, rule.project_id, user)  # ownership check
    return rule


@router.get("/projects/{project_id}/rules", response_model=list[RuleOut])
def list_rules(project_id: int, type: RuleType | None = None, db: Session = Depends(get_db), user: User = Depends(current_user)):
    get_or_404(db, project_id, user)
    query = select(Rule).where(Rule.project_id == project_id).order_by(Rule.type, Rule.number)
    if type:
        query = query.where(Rule.type == type)
    return db.scalars(query).all()


@router.post("/projects/{project_id}/rules", response_model=RuleOut, status_code=201)
def create_rule(project_id: int, data: RuleCreate, db: Session = Depends(get_db), user: User = Depends(current_user)):
    return rule_service.create(db, project_id, data, user)


@router.patch("/rules/{rule_id}", response_model=RuleOut)
def update_rule(rule_id: int, data: RuleUpdate, db: Session = Depends(get_db), user: User = Depends(current_user)):
    rule = find(db, rule_id, user)
    rule.text = data.text
    db.commit()
    db.refresh(rule)
    return rule


@router.delete("/rules/{rule_id}", status_code=204)
def delete_rule(rule_id: int, db: Session = Depends(get_db), user: User = Depends(current_user)):
    db.delete(find(db, rule_id, user))
    db.commit()
