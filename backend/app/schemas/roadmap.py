from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


class RoadmapGenerateRequest(BaseModel):
    target_career: str = Field(min_length=2, max_length=150)
    experience_level: Literal["Beginner", "Intermediate", "Advanced"] = "Beginner"
    timeframe_weeks: int = Field(default=12, ge=4, le=52)


class CareerRoadmapResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    target_career: str
    experience_level: str
    summary: str
    stages: list[dict[str, object]]
    progress_percent: int
    created_at: datetime
    updated_at: datetime
