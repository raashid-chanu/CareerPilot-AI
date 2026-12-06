from datetime import datetime, timezone
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.interview import InterviewFeedback, InterviewSession
from app.models.student_progress import StudentProgress
from app.models.user import User
from app.services.gemini_service import GeminiService


def start_interview_session(
    user: User,
    db: Session,
    mode: str,
    domain: str,
    difficulty: str,
    question_count: int = 5,
) -> InterviewSession:
    gemini = GeminiService()
    prompt = f"""
You are a senior technical interviewer at a top software company.

Generate {question_count} realistic interview questions for an engineering student.
- Interview Mode: {mode}
- Domain: {domain}
- Difficulty: {difficulty}
- Student Background: {user.branch}, Semester {user.semester}

Rules:
- Questions must progress naturally from foundational to deeper problem-solving or scenario questions.
- If mode is audio or video, include clear verbal/behavioral or conceptual questions suitable for spoken answers.
- Return ONLY valid JSON.

Return this exact JSON structure:
{{
  "questions": [
    {{
      "index": 0,
      "question": "",
      "topic": "",
      "expected_focus": ["", ""]
    }}
  ]
}}
"""
    try:
        result = gemini.generate_json(prompt)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Could not generate interview questions: {exc}",
        ) from exc

    raw_questions = result.get("questions", [])
    if not isinstance(raw_questions, list) or not raw_questions:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="AI returned an empty question set. Please retry.",
        )

    normalized_questions: list[dict[str, Any]] = []
    for idx, q in enumerate(raw_questions[:question_count]):
        if not isinstance(q, dict):
            continue
        normalized_questions.append(
            {
                "index": idx,
                "question": str(q.get("question", "")).strip(),
                "topic": str(q.get("topic", domain)).strip(),
                "expected_focus": [str(x) for x in q.get("expected_focus", [])],
            }
        )

    session = InterviewSession(
        user_id=user.id,
        mode=mode,
        domain=domain.strip(),
        difficulty=difficulty,
        status="in_progress",
        questions=normalized_questions,
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


def submit_interview_answer(
    session: InterviewSession,
    user: User,
    db: Session,
    question_index: int,
    answer_text: str,
    delivery_metrics: dict[str, Any] | None = None,
) -> InterviewSession:
    if session.status == "completed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This interview session is already completed.",
        )

    questions = session.questions or []
    if question_index < 0 or question_index >= len(questions):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid question index.",
        )

    existing = (
        db.query(InterviewFeedback)
        .filter(
            InterviewFeedback.session_id == session.id,
            InterviewFeedback.question_index == question_index,
        )
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This question has already been answered.",
        )

    target_q = questions[question_index]
    gemini = GeminiService()
    eval_prompt = f"""
You are a senior technical interviewer evaluating a student's interview answer.

Interview Mode: {session.mode}
Domain: {session.domain}
Difficulty: {session.difficulty}
Question: {target_q.get("question")}
Expected Focus Areas: {target_q.get("expected_focus", [])}
Candidate Answer: {answer_text}
Delivery Metrics (if audio/video): {delivery_metrics or {}}

Evaluate fairly and constructively:
- Score 0 to 100 based on technical correctness, clarity, depth, and completeness.
- Provide specific feedback, strengths, and concrete improvements.
- Return ONLY valid JSON.

Return this exact JSON structure:
{{
  "score": 0,
  "feedback": "",
  "strengths": ["", ""],
  "improvements": ["", ""]
}}
"""
    try:
        eval_result = gemini.generate_json(eval_prompt)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"AI evaluation failed: {exc}",
        ) from exc

    score = max(0, min(100, int(eval_result.get("score", 0))))
    fb = InterviewFeedback(
        session_id=session.id,
        question_index=question_index,
        question_text=str(target_q.get("question", "")),
        answer_text=answer_text.strip(),
        score=score,
        feedback=str(eval_result.get("feedback", "")),
        strengths=[str(x) for x in eval_result.get("strengths", [])],
        improvements=[str(x) for x in eval_result.get("improvements", [])],
        delivery_metrics=delivery_metrics or {},
    )
    db.add(fb)
    db.commit()
    db.refresh(session)

    # Auto-complete if all questions have been answered
    if len(session.feedback_items) >= len(questions):
        finalize_interview_session(session, user, db)

    db.refresh(session)
    return session


def finalize_interview_session(
    session: InterviewSession,
    user: User,
    db: Session,
) -> InterviewSession:
    items = session.feedback_items
    if not items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Answer at least one question before completing the interview.",
        )

    avg_score = round(sum(item.score for item in items) / len(items))

    # Build concise summary using Gemini
    qa_summary = [
        {
            "question": item.question_text,
            "score": item.score,
            "strengths": item.strengths,
            "improvements": item.improvements,
        }
        for item in items
    ]
    gemini = GeminiService()
    report_prompt = f"""
Summarize this completed {session.mode} mock interview in {session.domain} ({session.difficulty}).
Average Question Score: {avg_score}/100
Question Results: {qa_summary}

Return ONLY valid JSON:
{{
  "summary_feedback": "",
  "strengths": ["", ""],
  "weaknesses": ["", ""]
}}
"""
    try:
        report = gemini.generate_json(report_prompt)
        summary_feedback = str(report.get("summary_feedback", ""))
        strengths = [str(x) for x in report.get("strengths", [])]
        weaknesses = [str(x) for x in report.get("weaknesses", [])]
    except Exception:
        summary_feedback = f"Completed {len(items)} questions with an average score of {avg_score}/100."
        strengths = [s for item in items for s in (item.strengths or [])][:4]
        weaknesses = [w for item in items for w in (item.improvements or [])][:4]

    session.status = "completed"
    session.overall_score = avg_score
    session.summary_feedback = summary_feedback
    session.strengths = strengths
    session.weaknesses = weaknesses
    session.completed_at = datetime.now(timezone.utc)

    db.add(
        StudentProgress(
            user_id=user.id,
            category="interview",
            title=f"Completed {session.mode.title()} Interview ({session.domain})",
            score=avg_score,
            metadata_json={
                "mode": session.mode,
                "domain": session.domain,
                "difficulty": session.difficulty,
                "questions_answered": len(items),
            },
        )
    )
    db.commit()
    db.refresh(session)
    return session
