from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.career_roadmap import CareerRoadmap
from app.models.coding_submission import CodingSubmission
from app.models.internship import InternshipApplication
from app.models.interview import InterviewSession
from app.models.resume_analysis import ResumeAnalysis
from app.models.skill_assessment import SkillAssessment
from app.models.student_profile import StudentProfile
from app.models.student_progress import StudentProgress
from app.models.user import User
from app.schemas.auth import UserResponse
from app.schemas.dashboard import (
    CodingOverview,
    DashboardSummaryResponse,
    InternshipOverview,
    InterviewOverview,
    ProgressActivityItem,
    ResumeOverview,
    RoadmapOverview,
    SkillOverview,
    StudentProfileResponse,
    StudentProfileUpdate,
    UpcomingDeadlineItem,
)
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


def _get_or_create_profile(db: Session, user: User) -> StudentProfile:
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == user.id).first()
    if profile:
        return profile

    profile = StudentProfile(
        user_id=user.id,
        target_role="Software Engineer",
        headline=f"{user.branch} Student • Semester {user.semester}",
        bio="",
        skills=[],
        preferred_locations=[],
    )
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile


@router.get("/profile", response_model=StudentProfileResponse)
def get_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> StudentProfileResponse:
    profile = _get_or_create_profile(db, current_user)
    return StudentProfileResponse.model_validate(profile)


@router.put("/profile", response_model=StudentProfileResponse)
def update_profile(
    payload: StudentProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> StudentProfileResponse:
    profile = _get_or_create_profile(db, current_user)
    profile.target_role = payload.target_role.strip() or "Software Engineer"
    profile.headline = payload.headline.strip()
    profile.bio = payload.bio.strip()
    profile.skills = [s.strip() for s in payload.skills if s.strip()]
    profile.cgpa = payload.cgpa
    profile.graduation_year = payload.graduation_year
    profile.github_url = payload.github_url.strip()
    profile.linkedin_url = payload.linkedin_url.strip()
    profile.portfolio_url = payload.portfolio_url.strip()
    profile.preferred_locations = [loc.strip() for loc in payload.preferred_locations if loc.strip()]

    db.add(
        StudentProgress(
            user_id=current_user.id,
            category="profile",
            title=f"Updated career profile ({profile.target_role})",
            metadata_json={"skills_count": len(profile.skills)},
        )
    )
    db.commit()
    db.refresh(profile)
    return StudentProfileResponse.model_validate(profile)


@router.get("/summary", response_model=DashboardSummaryResponse)
def get_dashboard_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DashboardSummaryResponse:
    profile = _get_or_create_profile(db, current_user)

    resumes = (
        db.query(ResumeAnalysis)
        .filter(ResumeAnalysis.user_id == current_user.id)
        .order_by(ResumeAnalysis.created_at.desc())
        .all()
    )
    latest_resume = resumes[0] if resumes else None
    resume_overview = ResumeOverview(
        latest_score=latest_resume.ats_score if latest_resume else None,
        analyses_count=len(resumes),
        latest_filename=latest_resume.original_filename if latest_resume else None,
        top_skills=(latest_resume.technical_skills or [])[:6] if latest_resume else [],
        missing_skills=(latest_resume.missing_skills or [])[:5] if latest_resume else [],
        last_analyzed_at=latest_resume.created_at if latest_resume else None,
    )

    sessions = (
        db.query(InterviewSession)
        .filter(InterviewSession.user_id == current_user.id)
        .order_by(InterviewSession.created_at.desc())
        .all()
    )
    completed = [s for s in sessions if s.status == "completed" and s.overall_score is not None]
    avg_interview = (
        round(sum(s.overall_score for s in completed) / len(completed))
        if completed
        else None
    )
    interview_overview = InterviewOverview(
        total_sessions=len(sessions),
        completed_sessions=len(completed),
        average_score=avg_interview,
        latest_mode=sessions[0].mode if sessions else None,
        latest_domain=sessions[0].domain if sessions else None,
    )

    submissions = (
        db.query(CodingSubmission)
        .filter(CodingSubmission.user_id == current_user.id)
        .order_by(CodingSubmission.created_at.desc())
        .all()
    )
    solved_problem_ids = {s.problem_id for s in submissions if s.status == "passed"}
    pass_rates = [
        round((s.passed_tests / s.total_tests) * 100)
        for s in submissions
        if s.total_tests > 0
    ]
    coding_overview = CodingOverview(
        solved_count=len(solved_problem_ids),
        total_submissions=len(submissions),
        average_pass_rate=round(sum(pass_rates) / len(pass_rates)) if pass_rates else None,
    )

    latest_skill = (
        db.query(SkillAssessment)
        .filter(SkillAssessment.user_id == current_user.id)
        .order_by(SkillAssessment.updated_at.desc())
        .first()
    )
    skill_overview = SkillOverview(
        latest_target_role=latest_skill.target_role if latest_skill else None,
        readiness_score=latest_skill.readiness_score if latest_skill else None,
        missing_count=len(latest_skill.missing_skills or []) if latest_skill else 0,
        completed_count=len(latest_skill.completed_skills or []) if latest_skill else 0,
    )

    latest_roadmap = (
        db.query(CareerRoadmap)
        .filter(CareerRoadmap.user_id == current_user.id)
        .order_by(CareerRoadmap.updated_at.desc())
        .first()
    )
    total_milestones = 0
    completed_milestones = 0
    if latest_roadmap and isinstance(latest_roadmap.stages, list):
        for stage in latest_roadmap.stages:
            milestones = stage.get("milestones", []) if isinstance(stage, dict) else []
            total_milestones += len(milestones)
            completed_milestones += sum(1 for m in milestones if isinstance(m, dict) and m.get("completed"))

    roadmap_overview = RoadmapOverview(
        active_career=latest_roadmap.target_career if latest_roadmap else None,
        progress_percent=latest_roadmap.progress_percent if latest_roadmap else 0,
        completed_milestones=completed_milestones,
        total_milestones=total_milestones,
    )

    internships = (
        db.query(InternshipApplication)
        .filter(InternshipApplication.user_id == current_user.id)
        .order_by(InternshipApplication.updated_at.desc())
        .all()
    )
    today = date.today()
    upcoming = [
        UpcomingDeadlineItem(
            id=item.id,
            company=item.company,
            role=item.role,
            deadline=item.deadline,
            status=item.status,
        )
        for item in sorted(
            [i for i in internships if i.deadline and i.deadline >= today and i.status not in {"offer", "rejected"}],
            key=lambda x: x.deadline,
        )[:4]
    ]
    internship_overview = InternshipOverview(
        total_count=len(internships),
        saved_count=sum(1 for i in internships if i.status == "saved"),
        applied_count=sum(1 for i in internships if i.status == "applied"),
        interview_count=sum(1 for i in internships if i.status == "interview"),
        offer_count=sum(1 for i in internships if i.status == "offer"),
        upcoming_deadlines=upcoming,
    )

    activities = (
        db.query(StudentProgress)
        .filter(StudentProgress.user_id == current_user.id)
        .order_by(StudentProgress.created_at.desc())
        .limit(8)
        .all()
    )

    return DashboardSummaryResponse(
        user=UserResponse.model_validate(current_user),
        profile=StudentProfileResponse.model_validate(profile),
        resume=resume_overview,
        interviews=interview_overview,
        coding=coding_overview,
        skills=skill_overview,
        roadmap=roadmap_overview,
        internships=internship_overview,
        recent_activity=[ProgressActivityItem.model_validate(a) for a in activities],
    )
