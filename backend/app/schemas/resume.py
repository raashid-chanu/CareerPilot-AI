from pydantic import BaseModel


class ResumeUploadResponse(BaseModel):
    filename: str
    size: int
    status: str


class ResumeAnalysisResponse(BaseModel):
    ats_score: int
    resume_summary: str
    missing_skills: list[str]
    suggested_improvements: list[str]
    technical_skills: list[str]
    soft_skills: list[str]
    recommended_certifications: list[str]
