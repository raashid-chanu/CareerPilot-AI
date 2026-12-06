from datetime import datetime
from typing import Any, Literal
from pydantic import BaseModel, ConfigDict, Field


class CodingProblemSummary(BaseModel):
    id: str
    title: str
    difficulty: Literal["Easy", "Medium", "Hard"]
    category: str
    description: str
    constraints: list[str]
    examples: list[dict[str, Any]]
    starter_code: dict[str, str]
    function_name: str
    test_cases: list[dict[str, Any]]


class CodingSubmitRequest(BaseModel):
    problem_id: str = Field(min_length=1, max_length=100)
    problem_title: str = Field(min_length=1, max_length=200)
    difficulty: Literal["Easy", "Medium", "Hard"]
    language: Literal["javascript", "python"]
    code: str = Field(min_length=5, max_length=30000)
    passed_tests: int = Field(ge=0)
    total_tests: int = Field(ge=0)


class CodingSubmissionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    problem_id: str
    problem_title: str
    difficulty: str
    language: str
    code: str
    passed_tests: int
    total_tests: int
    status: str
    ai_feedback: str
    time_complexity: str
    space_complexity: str
    created_at: datetime


class CodingGenerateRequest(BaseModel):
    difficulty: Literal["Easy", "Medium", "Hard"] = "Medium"
    topic: str = Field(default="Arrays & Hashing", max_length=100)
