from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.skill_assessment import SkillAssessment
from app.models.student_progress import StudentProgress
from app.models.user import User
from app.schemas.skills import (
    SkillAnalyzeRequest,
    SkillAssessmentResponse,
    SkillToggleRequest,
)
from app.services.auth_service import get_current_user
from app.services.gemini_service import GeminiService

router = APIRouter(prefix="/skills", tags=["skills"])


def _compute_readiness(required: list[str], covered: set[str]) -> int:
    if not required:
        return 0
    matched = sum(1 for req in required if req.lower() in covered)
    return max(0, min(100, round((matched / len(required)) * 100)))


@router.post("/analyze", response_model=SkillAssessmentResponse)
def analyze_skill_gap(
    payload: SkillAnalyzeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SkillAssessmentResponse:
    cleaned_skills = list(
        dict.fromkeys(s.strip() for s in payload.current_skills if s.strip())
    )
    gemini = GeminiService()
    prompt = f"""
You are a technical career advisor for engineering students.

Analyze the skill gap for:
- Target Role: {payload.target_role}
- Student Branch: {current_user.branch}, Semester {current_user.semester}
- Student's Current Skills: {cleaned_skills}

Rules:
- Identify 8-12 core `required_skills` expected for entry-level/internship hiring in "{payload.target_role}".
- Compare against `current_skills` (case-insensitive) to determine `missing_skills`.
- Provide prioritized `recommendations` (with `skill`, `priority` [High|Medium|Low], `why`).
- Provide concrete `learning_resources` (with `skill`, `title`, `provider`, `type` [Course|Docs|Practice], `url`).
- Return ONLY valid JSON.

Exact JSON structure:
{{
  "required_skills": [],
  "missing_skills": [],
  "recommendations": [
    {{"skill": "", "priority": "High", "why": ""}}
  ],
  "learning_resources": [
    {{"skill": "", "title": "", "provider": "", "type": "Docs", "url": "https://..."}}
  ]
}}
"""
    try:
        ai_data = gemini.generate_json(prompt)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Skill gap analysis failed: {exc}",
        ) from exc

    required = [str(s).strip() for s in ai_data.get("required_skills", []) if str(s).strip()]
    current_lower = {s.lower() for s in cleaned_skills}
    missing = [s for s in required if s.lower() not in current_lower]
    if not missing and ai_data.get("missing_skills"):
        missing = [str(s).strip() for s in ai_data.get("missing_skills", []) if str(s).strip()]

    readiness = _compute_readiness(required, current_lower)
    recommendations = [
        item for item in (ai_data.get("recommendations") or []) if isinstance(item, dict)
    ]
    resources = [
        item for item in (ai_data.get("learning_resources") or []) if isinstance(item, dict)
    ]

    record = SkillAssessment(
        user_id=current_user.id,
        target_role=payload.target_role.strip(),
        current_skills=cleaned_skills,
        required_skills=required,
        missing_skills=missing,
        completed_skills=[],
        readiness_score=readiness,
        recommendations=recommendations,
        learning_resources=resources,
    )
    db.add(record)
    db.add(
        StudentProgress(
            user_id=current_user.id,
            category="skills",
            title=f"Analyzed skill gap for {record.target_role}",
            score=readiness,
            metadata_json={"missing_count": len(missing)},
        )
    )
    db.commit()
    db.refresh(record)
    return SkillAssessmentResponse.model_validate(record)


@router.get("/assessments", response_model=list[SkillAssessmentResponse])
def list_skill_assessments(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[SkillAssessmentResponse]:
    items = (
        db.query(SkillAssessment)
        .filter(SkillAssessment.user_id == current_user.id)
        .order_by(SkillAssessment.updated_at.desc())
        .all()
    )
    return [SkillAssessmentResponse.model_validate(item) for item in items]


@router.patch("/assessments/{assessment_id}/toggle", response_model=SkillAssessmentResponse)
def toggle_skill_completion(
    assessment_id: int,
    payload: SkillToggleRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SkillAssessmentResponse:
    record = (
        db.query(SkillAssessment)
        .filter(
            SkillAssessment.id == assessment_id,
            SkillAssessment.user_id == current_user.id,
        )
        .first()
    )
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Skill assessment not found.",
        )

    skill_name = payload.skill.strip()
    completed = list(record.completed_skills or [])
    if skill_name in completed:
        completed.remove(skill_name)
    else:
        completed.append(skill_name)

    covered = {s.lower() for s in (record.current_skills or [])} | {
        s.lower() for s in completed
    }
    required = list(record.required_skills or [])
    record.completed_skills = completed
    record.missing_skills = [s for s in required if s.lower() not in covered]
    record.readiness_score = _compute_readiness(required, covered)

    db.commit()
    db.refresh(record)
    return SkillAssessmentResponse.model_validate(record)


@router.delete("/assessments/{assessment_id}")
def delete_skill_assessment(
    assessment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    record = (
        db.query(SkillAssessment)
        .filter(
            SkillAssessment.id == assessment_id,
            SkillAssessment.user_id == current_user.id,
        )
        .first()
    )
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Skill assessment not found.",
        )
    db.delete(record)
    db.commit()
    return {"message": "Skill assessment deleted."}
