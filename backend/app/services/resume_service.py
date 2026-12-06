from pathlib import Path
import os
import re
import uuid

from fastapi import HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.models.resume_analysis import ResumeAnalysis
from app.models.student_progress import StudentProgress
from app.models.user import User
from app.services.gemini_service import GeminiService
from app.services.resume_parser import ResumeParser

UPLOAD_DIR = (
    Path("/tmp/careerpilot_uploads")
    if os.getenv("VERCEL")
    else Path(__file__).resolve().parent.parent.parent / "uploads"
)
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
ALLOWED_EXTENSIONS = {".pdf", ".docx"}
ALLOWED_CONTENT_TYPES = {
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/octet-stream",
}


def _sanitize_filename(raw_name: str) -> str:
    base = Path(raw_name).name
    cleaned = re.sub(r"[^A-Za-z0-9._-]", "_", base)
    return cleaned or "resume.pdf"


def _normalize_breakdown(raw_breakdown: object) -> tuple[list[dict[str, object]], int]:
    """Ensure ATS score is transparently equal to the clamped sum of rubric criteria."""
    if not isinstance(raw_breakdown, list) or not raw_breakdown:
        return [], 0

    normalized: list[dict[str, object]] = []
    total_score = 0
    for item in raw_breakdown:
        if not isinstance(item, dict):
            continue
        max_score = max(1, int(item.get("max_score", 10)))
        raw_score = int(item.get("score", 0))
        clamped = max(0, min(raw_score, max_score))
        total_score += clamped
        normalized.append(
            {
                "criterion": str(item.get("criterion", "Criterion")),
                "score": clamped,
                "max_score": max_score,
                "reason": str(item.get("reason", "")),
            }
        )

    return normalized, max(0, min(100, total_score))


def save_and_analyze_resume(
    file: UploadFile,
    user: User,
    db: Session,
    target_role: str = "Software Engineer",
    job_description: str = "",
) -> ResumeAnalysis:
    original_name = _sanitize_filename(file.filename or "resume.pdf")
    ext = Path(original_name).suffix.lower()

    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF and DOCX files are allowed.",
        )

    if file.content_type and file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file MIME type. Please upload a valid PDF or DOCX file.",
        )

    contents = file.file.read()
    if not contents:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    if len(contents) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size exceeds the 5 MB limit.",
        )

    stored_name = f"{user.id}_{uuid.uuid4().hex[:12]}_{original_name}"
    file_path = UPLOAD_DIR / stored_name
    with file_path.open("wb") as buffer:
        buffer.write(contents)

    parser = ResumeParser(UPLOAD_DIR)
    try:
        resume_text = parser.extract_text(stored_name)
    except Exception as exc:
        file_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Could not extract text from resume: {exc}",
        ) from exc

    if len(resume_text.strip()) < 40:
        file_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Resume contains insufficient readable text. Please upload a text-based PDF or DOCX.",
        )

    signals = parser.extract_deterministic_signals(resume_text)
    gemini_service = GeminiService()
    try:
        analysis = gemini_service.analyze_resume(
            resume_text=resume_text,
            target_role=target_role.strip() or "Software Engineer",
            job_description=job_description.strip(),
            deterministic_signals=signals,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"AI resume analysis failed: {exc}",
        ) from exc

    breakdown, computed_score = _normalize_breakdown(analysis.get("score_breakdown"))
    if not breakdown:
        computed_score = max(0, min(100, int(analysis.get("ats_score", 0))))

    kw_raw = analysis.get("keyword_match_details") or {}
    matched_kw = [str(x) for x in kw_raw.get("matched_keywords", [])]
    missing_kw = [str(x) for x in kw_raw.get("missing_keywords", [])]
    total_kw = len(matched_kw) + len(missing_kw)
    match_pct = (
        round((len(matched_kw) / total_kw) * 100)
        if total_kw > 0
        else max(0, min(100, int(kw_raw.get("match_percentage", 0))))
    )

    record = ResumeAnalysis(
        user_id=user.id,
        original_filename=original_name,
        stored_filename=stored_name,
        file_size=len(contents),
        target_role=target_role.strip() or "Software Engineer",
        job_description=job_description.strip(),
        extracted_text=resume_text[:20000],
        ats_score=computed_score,
        score_breakdown=breakdown,
        resume_summary=str(analysis.get("resume_summary", "")),
        technical_skills=[str(x) for x in analysis.get("technical_skills", [])],
        soft_skills=[str(x) for x in analysis.get("soft_skills", [])],
        missing_skills=[str(x) for x in analysis.get("missing_skills", [])],
        suggested_improvements=[str(x) for x in analysis.get("suggested_improvements", [])],
        recommended_certifications=[str(x) for x in analysis.get("recommended_certifications", [])],
        keyword_match_details={
            "matched_keywords": matched_kw,
            "missing_keywords": missing_kw,
            "match_percentage": match_pct,
        },
    )
    db.add(record)
    db.add(
        StudentProgress(
            user_id=user.id,
            category="resume",
            title=f"Analyzed resume ({original_name}) for {record.target_role}",
            score=computed_score,
            metadata_json={"ats_score": computed_score},
        )
    )
    db.commit()
    db.refresh(record)
    return record
