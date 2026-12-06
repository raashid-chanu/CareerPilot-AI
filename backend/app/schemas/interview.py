from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


class InterviewStartRequest(BaseModel):
    mode: Literal["text", "audio", "video"]
    domain: str = Field(min_length=2, max_length=150)
    difficulty: Literal["Beginner", "Intermediate", "Advanced"] = "Intermediate"
    question_count: int = Field(default=5, ge=3, le=8)


class InterviewAnswerRequest(BaseModel):
    question_index: int = Field(ge=0)
    answer_text: str = Field(min_length=5, max_length=10000)
    delivery_metrics: dict[str, object] = Field(default_factory=dict)


class InterviewQuestionItem(BaseModel):
    index: int
    question: str
    topic: str = ""
    expected_focus: list[str] = Field(default_factory=list)


class InterviewFeedbackItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    question_index: int
    question_text: str
    answer_text: str
    score: int
    feedback: str
    strengths: list[str]
    improvements: list[str]
    delivery_metrics: dict[str, object]
    created_at: datetime


class InterviewSessionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    mode: str
    domain: str
    difficulty: str
    status: str
    questions: list[dict[str, object]]
    overall_score: int | None = None
    summary_feedback: str = ""
    strengths: list[str] = Field(default_factory=list)
    weaknesses: list[str] = Field(default_factory=list)
    feedback_items: list[InterviewFeedbackItemResponse] = Field(default_factory=list)
    created_at: datetime
    completed_at: datetime | None = None


class InterviewSessionSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    mode: str
    domain: str
    difficulty: str
    status: str
    overall_score: int | None = None
    created_at: datetime
    completed_at: datetime | None = None
