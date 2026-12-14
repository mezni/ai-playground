from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models import Project, User


def get_or_404(db: Session, project_id: int, user: User, lock: bool = False) -> Project:
    project = db.get(Project, project_id, with_for_update=lock)
    if not project or project.owner_id != user.id:
        raise HTTPException(404, "Project not found")
    return project


def save(db: Session, project: Project) -> Project:
    db.add(project)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "That project code is already used")
    db.refresh(project)
    return project
