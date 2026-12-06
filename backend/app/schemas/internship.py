from datetime import date, datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

InternshipStatus = Literal["saved", "applied", "interview", "offer", "rejected"]


class InternshipCreate(BaseModel):
    company: str = Field(min_length=1, max_length=150)
    role: str = Field(min_length=1, max_length=150)
    location: str = Field(default="Remote", max_length=150)
    stipend: str = Field(default="", max_length=100)
    apply_url: str = Field(default="", max_length=500)
    status: InternshipStatus = "saved"
    deadline: date | None = None
    applied_date: date | None = None
    notes: str = Field(default="", max_length=3000)


class InternshipUpdate(BaseModel):
    company: str | None = Field(default=None, min_length=1, max_length=150)
    role: str | None = Field(default=None, min_length=1, max_length=150)
    location: str | None = Field(default=None, max_length=150)
    stipend: str | None = Field(default=None, max_length=100)
    apply_url: str | None = Field(default=None, max_length=500)
    status: InternshipStatus | None = None
    deadline: date | None = None
    applied_date: date | None = None
    notes: str | None = Field(default=None, max_length=3000)


class InternshipResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    company: str
    role: str
    location: str
    stipend: str
    apply_url: str
    status: str
    deadline: date | None
    applied_date: date | None
    notes: str
    created_at: datetime
    updated_at: datetime
