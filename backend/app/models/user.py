from sqlalchemy import Boolean, Column, Integer, String
from sqlalchemy.orm import relationship

from app.database.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    full_name = Column(String(150), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)

    college = Column(String(255), nullable=False)
    branch = Column(String(150), nullable=False)
    semester = Column(Integer, nullable=False)

    hashed_password = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True)

    profile = relationship(
        "StudentProfile",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
    )
    resume_analyses = relationship(
        "ResumeAnalysis",
        back_populates="user",
        cascade="all, delete-orphan",
    )
    interview_sessions = relationship(
        "InterviewSession",
        back_populates="user",
        cascade="all, delete-orphan",
    )
    coding_submissions = relationship(
        "CodingSubmission",
        back_populates="user",
        cascade="all, delete-orphan",
    )
    skill_assessments = relationship(
        "SkillAssessment",
        back_populates="user",
        cascade="all, delete-orphan",
    )
    career_roadmaps = relationship(
        "CareerRoadmap",
        back_populates="user",
        cascade="all, delete-orphan",
    )
    internships = relationship(
        "InternshipApplication",
        back_populates="user",
        cascade="all, delete-orphan",
    )
    progress_logs = relationship(
        "StudentProgress",
        back_populates="user",
        cascade="all, delete-orphan",
    )
