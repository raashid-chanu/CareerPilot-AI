import os
from typing import Generator

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()


def _resolve_database_url() -> str:
    raw = (
        os.getenv("DATABASE_URL_POOLED")
        or os.getenv("DATABASE_URL")
        or os.getenv("POSTGRES_URL")
        or ""
    ).strip()
    if not raw:
        if os.getenv("VERCEL"):
            return ""
        return "postgresql+psycopg2://postgres:postgres@localhost:5432/careerpilot"
    if raw.startswith("postgres://"):
        return raw.replace("postgres://", "postgresql+psycopg2://", 1)
    if raw.startswith("postgresql://") and "+psycopg2" not in raw:
        return raw.replace("postgresql://", "postgresql+psycopg2://", 1)
    return raw


DATABASE_URL = _resolve_database_url()

engine = (
    create_engine(DATABASE_URL, pool_pre_ping=True)
    if DATABASE_URL
    else None
)
SessionLocal = (
    sessionmaker(autocommit=False, autoflush=False, bind=engine)
    if engine
    else None
)
Base = declarative_base()


def get_db() -> Generator:
    if SessionLocal is None:
        from fastapi import HTTPException, status

        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database is not configured. Connect PostgreSQL (DATABASE_URL) in environment settings.",
        )
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
