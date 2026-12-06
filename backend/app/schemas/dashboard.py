from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, Field

from app.schemas.auth import UserResponse


class StudentProfileUpdate(BaseModel):
    target_role: str = Field(default="Software Engineer", max_length=150)
    headline: str = Field(default="", max_length=255)
    bio: str = Field(default="", max_length=2000)
    skills: list[str] = Field(default_factory=list)
    cgpa: float | None = Field(default=None, ge=0.0, le=10.0)
    graduation_year: int | None = Field(default=None, ge=2020, le=2035)
    github_url: str = Field(default="", max_length=500)
    linkedin_url: str = Field(default="", max_length=500)
    portfolio_url: str = Field(default="", max_length=500)
    preferred_locations: list[str] = Field(default_factory=list)


class StudentProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    target_role: str
    headline: str
    bio: str
    skills: list[str]
    cgpa: float | None
    graduation_year: int | None
    github_url: str
    linkedin_url: str
    portfolio_url: str
    preferred_locations: list[str]
    updated_at: datetime


class ResumeOverview(BaseModel):
    latest_score: int | None = None
    analyses_count: int = 0
    latest_filename: str | None = None
    top_skills: list[str] = Field(default_factory=list)
    missing_skills: list[str] = Field(default_factory=list)
    last_analyzed_at: datetime | None = None


class InterviewOverview(BaseModel):
    total_sessions: int = 0
    completed_sessions: int = 0
    average_score: int | None = None
    latest_mode: str | None = None
    latest_domain: str | None = None


class CodingOverview(BaseModel):
    solved_count: int = 0
    total_submissions: int = 0
    average_pass_rate: int | None = None


class SkillOverview(BaseModel):
    latest_target_role: str | None = None
    readiness_score: int | None = None
    missing_count: int = 0
    completed_count: int = 0


class RoadmapOverview(BaseModel):
    active_career: str | None = None
    progress_percent: int = 0
    completed_milestones: int = 0
    total_milestones: int = 0


class UpcomingDeadlineItem(BaseModel):
    id: int
    company: str
    role: str
    deadline: date
    status: str


class InternshipOverview(BaseModel):
    total_count: int = 0
    saved_count: int = 0
    applied_count: int = 0
    interview_count: int = 0
    offer_count: int = 0
    upcoming_deadlines: list[UpcomingDeadlineItem] = Field(default_factory=list)


class ProgressActivityItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    category: str
    title: str
    score: int | None = None
    created_at: datetime


class DashboardSummaryResponse(BaseModel):
    user: UserResponse
    profile: StudentProfileResponse
    resume: ResumeOverview
    interviews: InterviewOverview
    coding: CodingOverview
    skills: SkillOverview
    roadmap: RoadmapOverview
    internships: InternshipOverview
    recent_activity: list[ProgressActivityItem] = Field(default_factory=list)
