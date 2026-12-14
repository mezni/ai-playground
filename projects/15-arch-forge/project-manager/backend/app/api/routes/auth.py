from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import create_token, hasher
from app.db.session import get_db
from app.models import Project, User
from app.schemas.auth import Credentials, Token

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=Token, status_code=201)
def register(data: Credentials, db: Session = Depends(get_db)):
    user = User(email=data.email, password_hash=hasher.hash(data.password))
    db.add(user)
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "That email is already registered")
    if db.scalar(select(func.count(User.id))) == 1:  # first user takes over pre-login projects
        db.execute(update(Project).where(Project.owner_id.is_(None)).values(owner_id=user.id))
    db.commit()
    return Token(access_token=create_token(user.id))


@router.post("/login", response_model=Token)
def login(data: Credentials, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == data.email))
    if not user or not hasher.verify(data.password, user.password_hash):
        raise HTTPException(401, "Wrong email or password")
    return Token(access_token=create_token(user.id))
