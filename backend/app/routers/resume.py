from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.resume_analysis import ResumeAnalysis
from app.models.user import User
from app.schemas.resume import ResumeAnalysisResponse, ResumeHistoryItem
from app.services.auth_service import get_current_user
from app.services.resume_service import UPLOAD_DIR, save_and_analyze_resume

router = APIRouter()


@router.post("/upload", response_model=ResumeAnalysisResponse)
async def upload_resume(
    file: UploadFile = File(...),
    target_role: str = Form(default="Software Engineer"),
    job_description: str = Form(default=""),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ResumeAnalysisResponse:
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")

    record = save_and_analyze_resume(
        file=file,
        user=current_user,
        db=db,
        target_role=target_role,
        job_description=job_description,
    )
    return ResumeAnalysisResponse.model_validate(record)


@router.get("/history", response_model=list[ResumeHistoryItem])
def get_resume_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[ResumeHistoryItem]:
    records = (
        db.query(ResumeAnalysis)
        .filter(ResumeAnalysis.user_id == current_user.id)
        .order_by(ResumeAnalysis.created_at.desc())
        .all()
    )
    return [ResumeHistoryItem.model_validate(item) for item in records]


@router.get("/{analysis_id}", response_model=ResumeAnalysisResponse)
def get_resume_analysis(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ResumeAnalysisResponse:
    record = (
        db.query(ResumeAnalysis)
        .filter(
            ResumeAnalysis.id == analysis_id,
            ResumeAnalysis.user_id == current_user.id,
        )
        .first()
    )
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume analysis not found.",
        )
    return ResumeAnalysisResponse.model_validate(record)


@router.delete("/{analysis_id}")
def delete_resume_analysis(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    record = (
        db.query(ResumeAnalysis)
        .filter(
            ResumeAnalysis.id == analysis_id,
            ResumeAnalysis.user_id == current_user.id,
        )
        .first()
    )
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume analysis not found.",
        )

    file_path = UPLOAD_DIR / record.stored_filename
    file_path.unlink(missing_ok=True)

    db.delete(record)
    db.commit()
    return {"message": "Resume analysis deleted."}
