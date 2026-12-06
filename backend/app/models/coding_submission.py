from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database.database import Base


class CodingSubmission(Base):
    __tablename__ = "coding_submissions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    problem_id = Column(String(100), nullable=False, index=True)
    problem_title = Column(String(200), nullable=False)
    difficulty = Column(String(30), nullable=False)
    language = Column(String(30), nullable=False)
    code = Column(Text, nullable=False)
    passed_tests = Column(Integer, default=0, nullable=False)
    total_tests = Column(Integer, default=0, nullable=False)
    status = Column(String(30), nullable=False)  # passed | failed | reviewed
    ai_feedback = Column(Text, default="", nullable=False)
    time_complexity = Column(String(100), default="", nullable=False)
    space_complexity = Column(String(100), default="", nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    user = relationship("User", back_populates="coding_submissions")
