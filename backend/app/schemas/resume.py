from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class ScoreCriterion(BaseModel):
    criterion: str
    score: int
    max_score: int
    reason: str = ""


class KeywordMatchDetails(BaseModel):
    matched_keywords: list[str] = Field(default_factory=list)
    missing_keywords: list[str] = Field(default_factory=list)
    match_percentage: int = 0


class ResumeUploadResponse(BaseModel):
    filename: str
    size: int
    status: str


class ResumeAnalysisResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int | None = None
    original_filename: str = ""
    target_role: str = "Software Engineer"
    job_description: str = ""
    ats_score: int
    score_breakdown: list[ScoreCriterion] = Field(default_factory=list)
    resume_summary: str
    missing_skills: list[str] = Field(default_factory=list)
    suggested_improvements: list[str] = Field(default_factory=list)
    technical_skills: list[str] = Field(default_factory=list)
    soft_skills: list[str] = Field(default_factory=list)
    recommended_certifications: list[str] = Field(default_factory=list)
    keyword_match_details: KeywordMatchDetails = Field(default_factory=KeywordMatchDetails)
    created_at: datetime | None = None


class ResumeHistoryItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    original_filename: str
    target_role: str
    ats_score: int
    created_at: datetime
