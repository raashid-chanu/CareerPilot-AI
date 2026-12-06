from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.coding_submission import CodingSubmission
from app.models.student_progress import StudentProgress
from app.models.user import User
from app.schemas.coding import (
    CodingGenerateRequest,
    CodingProblemSummary,
    CodingSubmissionResponse,
    CodingSubmitRequest,
)
from app.services.auth_service import get_current_user
from app.services.coding_problems import CODING_PROBLEMS
from app.services.gemini_service import GeminiService

router = APIRouter(prefix="/coding", tags=["coding"])


@router.get("/problems", response_model=list[CodingProblemSummary])
def list_problems(
    difficulty: str | None = Query(default=None),
    current_user: User = Depends(get_current_user),
) -> list[CodingProblemSummary]:
    items = CODING_PROBLEMS
    if difficulty and difficulty in {"Easy", "Medium", "Hard"}:
        items = [p for p in items if p["difficulty"] == difficulty]
    return [CodingProblemSummary(**p) for p in items]


@router.post("/generate", response_model=CodingProblemSummary)
def generate_custom_problem(
    payload: CodingGenerateRequest,
    current_user: User = Depends(get_current_user),
) -> CodingProblemSummary:
    gemini = GeminiService()
    prompt = f"""
Create a realistic coding interview problem for an engineering student.
Difficulty: {payload.difficulty}
Topic: {payload.topic}

Rules:
- Entry function MUST be named `solve(input)` in JavaScript and `solve(data)` in Python.
- Input must be a single JSON object (dict) with named fields, e.g. {{"nums": [1, 2], "k": 1}}.
- Provide 4 accurate, verified test cases with exact JSON `input` and `expected`.
- Return ONLY valid JSON.

Exact JSON structure:
{{
  "id": "custom-slug",
  "title": "",
  "difficulty": "{payload.difficulty}",
  "category": "{payload.topic}",
  "function_name": "solve",
  "description": "",
  "constraints": ["", ""],
  "examples": [{{"input": {{}}, "output": null}}],
  "starter_code": {{
    "javascript": "function solve(input) {{\\n  return null;\\n}}\\n",
    "python": "def solve(data):\\n    return None\\n"
  }},
  "test_cases": [
    {{"input": {{}}, "expected": null}}
  ]
}}
"""
    try:
        raw = gemini.generate_json(prompt)
        raw["difficulty"] = payload.difficulty
        raw["function_name"] = "solve"
        return CodingProblemSummary(**raw)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Failed to generate coding problem: {exc}",
        ) from exc


@router.post("/submit", response_model=CodingSubmissionResponse)
def submit_solution(
    payload: CodingSubmitRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CodingSubmissionResponse:
    """Evaluate submitted code statically via Gemini AI (never executed on the backend)."""
    gemini = GeminiService()
    prompt = f"""
You are a senior software engineer reviewing a candidate's coding interview submission.
IMPORTANT: Only analyze the code statically; summarize correctness, edge cases, and complexity.

Problem: {payload.problem_title} ({payload.difficulty})
Language: {payload.language}
Client-Side Sandbox Test Result: {payload.passed_tests} / {payload.total_tests} tests passed.

Submitted Code:
{payload.code[:12000]}

Return ONLY valid JSON:
{{
  "ai_feedback": "",
  "time_complexity": "O(...)",
  "space_complexity": "O(...)"
}}
"""
    try:
        review = gemini.generate_json(prompt)
        ai_feedback = str(review.get("ai_feedback", ""))
        time_comp = str(review.get("time_complexity", "Not determined"))
        space_comp = str(review.get("space_complexity", "Not determined"))
    except Exception:
        ai_feedback = (
            f"Passed {payload.passed_tests}/{payload.total_tests} sandbox test cases."
        )
        time_comp = "See implementation"
        space_comp = "See implementation"

    if payload.total_tests > 0 and payload.passed_tests == payload.total_tests:
        status_value = "passed"
    elif payload.total_tests > 0:
        status_value = "failed"
    else:
        status_value = "reviewed"

    submission = CodingSubmission(
        user_id=current_user.id,
        problem_id=payload.problem_id,
        problem_title=payload.problem_title,
        difficulty=payload.difficulty,
        language=payload.language,
        code=payload.code,
        passed_tests=payload.passed_tests,
        total_tests=payload.total_tests,
        status=status_value,
        ai_feedback=ai_feedback,
        time_complexity=time_comp,
        space_complexity=space_comp,
    )
    db.add(submission)

    score_pct = (
        round((payload.passed_tests / payload.total_tests) * 100)
        if payload.total_tests > 0
        else None
    )
    db.add(
        StudentProgress(
            user_id=current_user.id,
            category="coding",
            title=f"Submitted {payload.problem_title} ({payload.language})",
            score=score_pct,
            metadata_json={
                "problem_id": payload.problem_id,
                "status": status_value,
            },
        )
    )
    db.commit()
    db.refresh(submission)
    return CodingSubmissionResponse.model_validate(submission)


@router.get("/submissions", response_model=list[CodingSubmissionResponse])
def list_submissions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[CodingSubmissionResponse]:
    items = (
        db.query(CodingSubmission)
        .filter(CodingSubmission.user_id == current_user.id)
        .order_by(CodingSubmission.created_at.desc())
        .limit(30)
        .all()
    )
    return [CodingSubmissionResponse.model_validate(s) for s in items]
