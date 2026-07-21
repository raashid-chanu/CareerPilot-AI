from fastapi import APIRouter, File, HTTPException, UploadFile

from app.schemas.resume import ResumeAnalysisResponse, ResumeUploadResponse
from app.services.resume_service import save_uploaded_resume

router = APIRouter(tags=["resume"])


@router.post("/upload", response_model=ResumeAnalysisResponse)
async def upload_resume(file: UploadFile = File(...)) -> ResumeAnalysisResponse:
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")

    result = save_uploaded_resume(file)
    analysis = result.get("analysis", {})

    return ResumeAnalysisResponse(
        ats_score=int(analysis.get("ats_score", 0)),
        resume_summary=str(analysis.get("resume_summary", "")),
        missing_skills=list(analysis.get("missing_skills", [])),
        suggested_improvements=list(analysis.get("suggested_improvements", [])),
        technical_skills=list(analysis.get("technical_skills", [])),
        soft_skills=list(analysis.get("soft_skills", [])),
        recommended_certifications=list(analysis.get("recommended_certifications", [])),
    )
