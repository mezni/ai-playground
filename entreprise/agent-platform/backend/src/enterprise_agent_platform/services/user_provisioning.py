from sqlalchemy import select
from sqlalchemy.orm import Session

from enterprise_agent_platform.core.security import hash_password
from enterprise_agent_platform.models import User


def create_local_user(db: Session, *, email: str, display_name: str, password: str) -> User:
    normalized_email = email.strip().lower()
    existing = db.scalar(select(User).where(User.email == normalized_email))
    if existing is not None:
        raise ValueError("A user with this email already exists")

    user = User(
        email=normalized_email,
        display_name=display_name.strip(),
        password_hash=hash_password(password),
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user
