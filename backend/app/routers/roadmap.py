from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.career_roadmap import CareerRoadmap
from app.models.student_progress import StudentProgress
from app.models.user import User
from app.schemas.roadmap import CareerRoadmapResponse, RoadmapGenerateRequest
from app.services.auth_service import get_current_user
from app.services.gemini_service import GeminiService

router = APIRouter(prefix="/roadmaps", tags=["roadmaps"])


def _calculate_progress(stages: list[dict[str, object]]) -> int:
    total = 0
    done = 0
    for st in stages:
        milestones = st.get("milestones", []) if isinstance(st, dict) else []
        if isinstance(milestones, list):
            total += len(milestones)
            done += sum(1 for m in milestones if isinstance(m, dict) and m.get("completed"))
    if total == 0:
        return 0
    return round((done / total) * 100)


@router.post("/generate", response_model=CareerRoadmapResponse)
def generate_roadmap(
    payload: RoadmapGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CareerRoadmapResponse:
    gemini = GeminiService()
    prompt = f"""
Create a personalized {payload.timeframe_weeks}-week engineering career roadmap.
Target Career: {payload.target_career}
Experience Level: {payload.experience_level}
Student Context: {current_user.branch}, Semester {current_user.semester}

Rules:
- Divide the roadmap into 4 or 5 logical progressive stages.
- Each stage must include `id`, `title`, `duration`, `description`, `skills` (list), `resources` (list of {{title, url, type}}), and 3-4 actionable `milestones` (each with unique `id` like "s1-m1", `title`, and `completed`: false).
- Return ONLY valid JSON.

Exact JSON structure:
{{
  "summary": "",
  "stages": [
    {{
      "id": "stage-1",
      "title": "",
      "duration": "Weeks 1-3",
      "description": "",
      "skills": ["", ""],
      "resources": [{{"title": "", "url": "https://...", "type": "Course"}}],
      "milestones": [
        {{"id": "s1-m1", "title": "", "completed": false}}
      ]
    }}
  ]
}}
"""
    try:
        ai_data = gemini.generate_json(prompt)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Career roadmap generation failed: {exc}",
        ) from exc

    raw_stages = ai_data.get("stages", [])
    if not isinstance(raw_stages, list) or not raw_stages:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="AI returned an empty roadmap. Please try again.",
        )

    normalized_stages: list[dict[str, object]] = []
    for s_idx, stage in enumerate(raw_stages, start=1):
        if not isinstance(stage, dict):
            continue
        raw_milestones = stage.get("milestones", [])
        milestones = []
        for m_idx, m in enumerate(raw_milestones if isinstance(raw_milestones, list) else [], start=1):
            if isinstance(m, dict):
                milestones.append(
                    {
                        "id": str(m.get("id") or f"s{s_idx}-m{m_idx}"),
                        "title": str(m.get("title", "")).strip(),
                        "completed": bool(m.get("completed", False)),
                    }
                )
        normalized_stages.append(
            {
                "id": str(stage.get("id") or f"stage-{s_idx}"),
                "title": str(stage.get("title", f"Stage {s_idx}")).strip(),
                "duration": str(stage.get("duration", "")).strip(),
                "description": str(stage.get("description", "")).strip(),
                "skills": [str(x) for x in (stage.get("skills") or [])],
                "resources": [r for r in (stage.get("resources") or []) if isinstance(r, dict)],
                "milestones": milestones,
            }
        )

    roadmap = CareerRoadmap(
        user_id=current_user.id,
        target_career=payload.target_career.strip(),
        experience_level=payload.experience_level,
        summary=str(ai_data.get("summary", "")).strip(),
        stages=normalized_stages,
        progress_percent=0,
    )
    db.add(roadmap)
    db.add(
        StudentProgress(
            user_id=current_user.id,
            category="roadmap",
            title=f"Generated {roadmap.target_career} roadmap ({roadmap.experience_level})",
            score=0,
            metadata_json={"stages": len(normalized_stages)},
        )
    )
    db.commit()
    db.refresh(roadmap)
    return CareerRoadmapResponse.model_validate(roadmap)


@router.get("", response_model=list[CareerRoadmapResponse])
def list_roadmaps(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[CareerRoadmapResponse]:
    items = (
        db.query(CareerRoadmap)
        .filter(CareerRoadmap.user_id == current_user.id)
        .order_by(CareerRoadmap.updated_at.desc())
        .all()
    )
    return [CareerRoadmapResponse.model_validate(r) for r in items]


@router.patch("/{roadmap_id}/milestones/{milestone_id}", response_model=CareerRoadmapResponse)
def toggle_milestone(
    roadmap_id: int,
    milestone_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CareerRoadmapResponse:
    roadmap = (
        db.query(CareerRoadmap)
        .filter(
            CareerRoadmap.id == roadmap_id,
            CareerRoadmap.user_id == current_user.id,
        )
        .first()
    )
    if not roadmap:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Career roadmap not found.",
        )

    found = False
    updated_stages = []
    for stage in roadmap.stages or []:
        if not isinstance(stage, dict):
            continue
        stage_copy = dict(stage)
        new_milestones = []
        for m in stage_copy.get("milestones", []):
            if isinstance(m, dict):
                m_copy = dict(m)
                if m_copy.get("id") == milestone_id:
                    m_copy["completed"] = not bool(m_copy.get("completed", False))
                    found = True
                new_milestones.append(m_copy)
        stage_copy["milestones"] = new_milestones
        updated_stages.append(stage_copy)

    if not found:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Milestone not found.",
        )

    roadmap.stages = updated_stages
    roadmap.progress_percent = _calculate_progress(updated_stages)
    db.commit()
    db.refresh(roadmap)
    return CareerRoadmapResponse.model_validate(roadmap)


@router.delete("/{roadmap_id}")
def delete_roadmap(
    roadmap_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    roadmap = (
        db.query(CareerRoadmap)
        .filter(
            CareerRoadmap.id == roadmap_id,
            CareerRoadmap.user_id == current_user.id,
        )
        .first()
    )
    if not roadmap:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Career roadmap not found.",
        )
    db.delete(roadmap)
    db.commit()
    return {"message": "Roadmap deleted."}
