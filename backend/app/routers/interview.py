from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.interview import InterviewSession
from app.models.user import User
from app.schemas.interview import (
    InterviewAnswerRequest,
    InterviewSessionResponse,
    InterviewSessionSummary,
    InterviewStartRequest,
)
from app.services.auth_service import get_current_user
from app.services.interview_service import (
    finalize_interview_session,
    start_interview_session,
    submit_interview_answer,
)

router = APIRouter(prefix="/interviews", tags=["interviews"])


def _get_owned_session(db: Session, session_id: int, user: User) -> InterviewSession:
    session = (
        db.query(InterviewSession)
        .filter(
            InterviewSession.id == session_id,
            InterviewSession.user_id == user.id,
        )
        .first()
    )
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview session not found.",
        )
    return session


@router.post("/start", response_model=InterviewSessionResponse)
def start_interview(
    payload: InterviewStartRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> InterviewSessionResponse:
    session = start_interview_session(
        user=current_user,
        db=db,
        mode=payload.mode,
        domain=payload.domain,
        difficulty=payload.difficulty,
        question_count=payload.question_count,
    )
    return InterviewSessionResponse.model_validate(session)


@router.get("/history", response_model=list[InterviewSessionSummary])
def list_interviews(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[InterviewSessionSummary]:
    sessions = (
        db.query(InterviewSession)
        .filter(InterviewSession.user_id == current_user.id)
        .order_by(InterviewSession.created_at.desc())
        .all()
    )
    return [InterviewSessionSummary.model_validate(s) for s in sessions]


@router.get("/{session_id}", response_model=InterviewSessionResponse)
def get_interview(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> InterviewSessionResponse:
    session = _get_owned_session(db, session_id, current_user)
    return InterviewSessionResponse.model_validate(session)


@router.post("/{session_id}/answer", response_model=InterviewSessionResponse)
def answer_question(
    session_id: int,
    payload: InterviewAnswerRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> InterviewSessionResponse:
    session = _get_owned_session(db, session_id, current_user)
    updated = submit_interview_answer(
        session=session,
        user=current_user,
        db=db,
        question_index=payload.question_index,
        answer_text=payload.answer_text,
        delivery_metrics=payload.delivery_metrics,
    )
    return InterviewSessionResponse.model_validate(updated)


@router.post("/{session_id}/complete", response_model=InterviewSessionResponse)
def complete_interview(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> InterviewSessionResponse:
    session = _get_owned_session(db, session_id, current_user)
    if session.status == "completed":
        return InterviewSessionResponse.model_validate(session)
    completed = finalize_interview_session(session=session, user=current_user, db=db)
    return InterviewSessionResponse.model_validate(completed)
