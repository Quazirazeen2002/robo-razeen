from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlmodel import Session

from app.database import engine, init_db
from app.routers import modules, parent, payments, reflect, ssc_course, videos
from app.services.seed_data import seed_database
from app.services.ssc_seed import seed_ssc_math_course
from app import ssc_models  # noqa: F401 — register SSC tables before create_all

FRONTEND_DIR = Path(__file__).resolve().parents[2] / "frontend"
UPLOADS_DIR = Path(__file__).resolve().parents[1] / "uploads"
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    with Session(engine) as session:
        seed_database(session)
        seed_ssc_math_course(session)
    yield


app = FastAPI(
    title="NCTB Slide-First Interactive Academy API",
    version="1.0.0",
    description="Zero-video interactive 8-slide NCTB learning platform (Class 5–12, Bangla & English).",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(modules.router)
app.include_router(reflect.router)
app.include_router(parent.router)
app.include_router(payments.router)
app.include_router(videos.router)
app.include_router(videos.feedback_router)
app.include_router(ssc_course.router)


@app.get("/api/health")
async def health_check():
    return {"status": "ok", "service": "nctb-academy"}


app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")

if FRONTEND_DIR.exists():
    @app.get("/")
    async def serve_index():
        return FileResponse(FRONTEND_DIR / "index.html")

    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
