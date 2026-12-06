from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import relationship

from app.database.database import Base


class ResumeAnalysis(Base):
    __tablename__ = "resume_analyses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    original_filename = Column(String(255), nullable=False)
    stored_filename = Column(String(255), nullable=False)
    file_size = Column(Integer, nullable=False)
    target_role = Column(String(150), default="Software Engineer", nullable=False)
    job_description = Column(Text, default="", nullable=False)
    extracted_text = Column(Text, default="", nullable=False)
    ats_score = Column(Integer, nullable=False)
    score_breakdown = Column(JSON, default=list, nullable=False)
    resume_summary = Column(Text, default="", nullable=False)
    technical_skills = Column(JSON, default=list, nullable=False)
    soft_skills = Column(JSON, default=list, nullable=False)
    missing_skills = Column(JSON, default=list, nullable=False)
    suggested_improvements = Column(JSON, default=list, nullable=False)
    recommended_certifications = Column(JSON, default=list, nullable=False)
    keyword_match_details = Column(JSON, default=dict, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    user = relationship("User", back_populates="resume_analyses")
