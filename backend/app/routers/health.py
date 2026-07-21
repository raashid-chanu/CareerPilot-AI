from fastapi import APIRouter

from app.schemas.health import HealthResponse

router = APIRouter()


@router.get("/", response_model=HealthResponse)
def read_root() -> HealthResponse:
    return {"message": "CareerPilot AI Backend Running"}


@router.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    return {"message": "CareerPilot AI Backend Running"}
