from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import app.models  # noqa: F401
from app.core.config import settings
from app.database.database import Base, engine
from app.routers.assistant import router as assistant_router
from app.routers.auth import router as auth_router
from app.routers.coding import router as coding_router
from app.routers.dashboard import router as dashboard_router
from app.routers.health import router as health_router
from app.routers.internships import router as internships_router
from app.routers.interview import router as interview_router
from app.routers.protected import router as protected_router
from app.routers.resume import router as resume_router
from app.routers.roadmap import router as roadmap_router
from app.routers.skills import router as skills_router

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    if engine is not None:
        try:
            Base.metadata.create_all(bind=engine)
        except Exception as exc:  # noqa: BLE001
            logger.warning("Database table initialization skipped: %s", exc)
    yield


# Initialize FastAPI
app = FastAPI(
    title="CareerPilot AI API",
    description="AI-powered Career and Placement Assistant",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS configuration
default_origins = {"http://localhost:5173", "http://127.0.0.1:5173", *settings.CORS_ORIGINS}
app.add_middleware(
    CORSMiddleware,
    allow_origins=sorted(default_origins),
    allow_origin_regex=settings.CORS_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers (only once)
app.include_router(health_router, prefix="/api", tags=["health"])
app.include_router(auth_router, prefix="/api")
app.include_router(dashboard_router, prefix="/api")
app.include_router(interview_router, prefix="/api")
app.include_router(coding_router, prefix="/api")
app.include_router(skills_router, prefix="/api")
app.include_router(roadmap_router, prefix="/api")
app.include_router(internships_router, prefix="/api")
app.include_router(assistant_router, prefix="/api")
app.include_router(protected_router, prefix="/api")
app.include_router(resume_router, prefix="/api/resume", tags=["resume"])


# Root endpoint
@app.get("/")
def root():
    return {"message": "CareerPilot AI API is running"}
