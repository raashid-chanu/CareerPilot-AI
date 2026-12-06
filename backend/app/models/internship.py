from datetime import datetime, timezone

from sqlalchemy import Column, Date, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database.database import Base


class InternshipApplication(Base):
    __tablename__ = "internship_applications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    company = Column(String(150), nullable=False)
    role = Column(String(150), nullable=False)
    location = Column(String(150), default="Remote", nullable=False)
    stipend = Column(String(100), default="", nullable=False)
    apply_url = Column(String(500), default="", nullable=False)
    status = Column(String(30), default="saved", nullable=False)  # saved|applied|interview|offer|rejected
    deadline = Column(Date, nullable=True)
    applied_date = Column(Date, nullable=True)
    notes = Column(Text, default="", nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    user = relationship("User", back_populates="internships")
