from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import relationship

from app.database.database import Base


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True,
    )
    target_role = Column(String(150), default="Software Engineer", nullable=False)
    headline = Column(String(255), default="", nullable=False)
    bio = Column(Text, default="", nullable=False)
    skills = Column(JSON, default=list, nullable=False)
    cgpa = Column(Float, nullable=True)
    graduation_year = Column(Integer, nullable=True)
    github_url = Column(String(500), default="", nullable=False)
    linkedin_url = Column(String(500), default="", nullable=False)
    portfolio_url = Column(String(500), default="", nullable=False)
    preferred_locations = Column(JSON, default=list, nullable=False)
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    user = relationship("User", back_populates="profile")
