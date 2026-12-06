from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.student_profile import StudentProfile
from app.models.user import User
from app.services.auth_service import get_current_user
from app.services.gemini_service import GeminiService

router = APIRouter(prefix="/assistant", tags=["assistant"])


class AssistantChatRequest(BaseModel):
    message: str = Field(min_length=2, max_length=3000)
    history: list[dict[str, str]] = Field(default_factory=list)


class AssistantChatResponse(BaseModel):
    reply: str


@router.post("/chat", response_model=AssistantChatResponse)
def chat_with_assistant(
    payload: AssistantChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> AssistantChatResponse:
    profile = (
        db.query(StudentProfile)
        .filter(StudentProfile.user_id == current_user.id)
        .first()
    )
    target_role = profile.target_role if profile else "Software Engineer"
    skills = profile.skills if profile else []

    history_text = "\n".join(
        f"{item.get('role', 'user')}: {item.get('content', '')}"
        for item in payload.history[-6:]
    )

    gemini = GeminiService()
    prompt = f"""
You are CareerPilot AI, a concise, practical career & placement mentor for engineering students.

Student Profile:
- Name: {current_user.full_name}
- Branch: {current_user.branch}, Semester {current_user.semester}
- College: {current_user.college}
- Target Role: {target_role}
- Known Skills: {skills}

Recent Conversation:
{history_text}

Student Question:
{payload.message}

Return ONLY valid JSON:
{{"reply": "Your clear, actionable response here."}}
"""
    try:
        res = gemini.generate_json(prompt)
        return AssistantChatResponse(reply=str(res.get("reply", "")).strip())
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"AI assistant unavailable: {exc}",
        ) from exc
