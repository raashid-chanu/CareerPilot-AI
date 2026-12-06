from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.internship import InternshipApplication
from app.models.student_progress import StudentProgress
from app.models.user import User
from app.schemas.internship import (
    InternshipCreate,
    InternshipResponse,
    InternshipUpdate,
)
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/internships", tags=["internships"])


def _get_owned_internship(
    db: Session, internship_id: int, user: User
) -> InternshipApplication:
    item = (
        db.query(InternshipApplication)
        .filter(
            InternshipApplication.id == internship_id,
            InternshipApplication.user_id == user.id,
        )
        .first()
    )
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Internship application not found.",
        )
    return item


@router.get("", response_model=list[InternshipResponse])
def list_internships(
    status_filter: str | None = Query(default=None, alias="status"),
    q: str | None = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[InternshipResponse]:
    query = db.query(InternshipApplication).filter(
        InternshipApplication.user_id == current_user.id
    )
    if status_filter and status_filter in {"saved", "applied", "interview", "offer", "rejected"}:
        query = query.filter(InternshipApplication.status == status_filter)
    if q and q.strip():
        term = f"%{q.strip()}%"
        query = query.filter(
            or_(
                InternshipApplication.company.ilike(term),
                InternshipApplication.role.ilike(term),
                InternshipApplication.location.ilike(term),
            )
        )
    items = query.order_by(InternshipApplication.updated_at.desc()).all()
    return [InternshipResponse.model_validate(i) for i in items]


@router.post("", response_model=InternshipResponse, status_code=status.HTTP_201_CREATED)
def create_internship(
    payload: InternshipCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> InternshipResponse:
    item = InternshipApplication(
        user_id=current_user.id,
        company=payload.company.strip(),
        role=payload.role.strip(),
        location=payload.location.strip() or "Remote",
        stipend=payload.stipend.strip(),
        apply_url=payload.apply_url.strip(),
        status=payload.status,
        deadline=payload.deadline,
        applied_date=payload.applied_date,
        notes=payload.notes.strip(),
    )
    db.add(item)
    db.add(
        StudentProgress(
            user_id=current_user.id,
            category="internship",
            title=f"Added {item.company} — {item.role} ({item.status})",
            metadata_json={"status": item.status},
        )
    )
    db.commit()
    db.refresh(item)
    return InternshipResponse.model_validate(item)


@router.put("/{internship_id}", response_model=InternshipResponse)
def update_internship(
    internship_id: int,
    payload: InternshipUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> InternshipResponse:
    item = _get_owned_internship(db, internship_id, current_user)
    prev_status = item.status

    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        if isinstance(value, str):
            value = value.strip()
        setattr(item, field, value)

    if payload.status and payload.status != prev_status:
        db.add(
            StudentProgress(
                user_id=current_user.id,
                category="internship",
                title=f"Updated {item.company} status to {item.status}",
                metadata_json={"from": prev_status, "to": item.status},
            )
        )

    db.commit()
    db.refresh(item)
    return InternshipResponse.model_validate(item)


@router.delete("/{internship_id}")
def delete_internship(
    internship_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    item = _get_owned_internship(db, internship_id, current_user)
    db.delete(item)
    db.commit()
    return {"message": "Internship application deleted."}
