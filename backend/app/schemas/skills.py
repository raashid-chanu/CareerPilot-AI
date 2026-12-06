from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class SkillAnalyzeRequest(BaseModel):
    target_role: str = Field(min_length=2, max_length=150)
    current_skills: list[str] = Field(default_factory=list)


class SkillToggleRequest(BaseModel):
    skill: str = Field(min_length=1, max_length=100)


class SkillAssessmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    target_role: str
    current_skills: list[str]
    required_skills: list[str]
    missing_skills: list[str]
    completed_skills: list[str]
    readiness_score: int
    recommendations: list[dict[str, object]]
    learning_resources: list[dict[str, object]]
    created_at: datetime
    updated_at: datetime
