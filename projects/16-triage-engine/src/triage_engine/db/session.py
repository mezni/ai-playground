# src/triage_engine/db/session.py
from collections.abc import Generator
from functools import lru_cache

from sqlalchemy import Engine, create_engine
from sqlalchemy.orm import Session, sessionmaker

DEFAULT_DATABASE_URL = (
    "postgresql+psycopg://triage_user:triage_password@localhost:5432/triage_engine"
)


@lru_cache(maxsize=4)
def get_engine(database_url: str = DEFAULT_DATABASE_URL) -> Engine:
    """Create a SQLAlchemy engine with pool pre-ping health checks."""
    return create_engine(database_url, pool_pre_ping=True)


def create_session_factory(database_url: str = DEFAULT_DATABASE_URL) -> sessionmaker[Session]:
    """Build a configured Session factory bound to the target database URL."""
    engine = get_engine(database_url)
    return sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def get_db_session(database_url: str = DEFAULT_DATABASE_URL) -> Generator[Session, None, None]:
    """Yield a transactional database session for FastAPI dependencies or scripts."""
    session_factory = create_session_factory(database_url)
    with session_factory() as session:
        yield session
