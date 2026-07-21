import os
from pathlib import Path
from fastapi import HTTPException, UploadFile

from app.services.gemini_service import GeminiService
from app.services.resume_parser import ResumeParser

UPLOAD_DIR = Path(__file__).resolve().parent.parent.parent / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_CONTENT_TYPES = {"application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"}


def save_uploaded_resume(file: UploadFile) -> dict[str, object]:
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are allowed")

    file_path = UPLOAD_DIR / file.filename
    contents = file.file.read()

    if not contents:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    with file_path.open("wb") as buffer:
        buffer.write(contents)

    parser = ResumeParser(UPLOAD_DIR)
    resume_text = parser.extract_text(file.filename)

    gemini_service = GeminiService()
    analysis = gemini_service.analyze_resume(resume_text)

    return {
        "filename": file.filename,
        "size": len(contents),
        "status": "uploaded",
        "analysis": analysis,
    }
