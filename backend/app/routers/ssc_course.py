import json
import re
import uuid
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Literal, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from pydantic import BaseModel, Field
from sqlmodel import Session, select

from app.database import get_session
from app.ssc_models import Chapter, Course, Doubt, Lesson, LessonProgress

router = APIRouter(prefix="/api/course", tags=["ssc-course"])

BASE_DIR = Path(__file__).resolve().parents[2]
MEDIA_DIR = BASE_DIR / "uploads" / "ssc"
DOUBT_IMG_DIR = BASE_DIR / "uploads" / "doubts"
MEDIA_DIR.mkdir(parents=True, exist_ok=True)
DOUBT_IMG_DIR.mkdir(parents=True, exist_ok=True)

VIDEO_EXTS = {".mp4", ".webm", ".mov", ".m4v"}
SUBTITLE_EXTS = {".vtt"}
META_EXTS = {".json"}
LESSON_ID_RE = re.compile(r"^ssc-math-c\d{2}-l\d{2}$")


class QuizItemSchema(BaseModel):
    prompt: str = Field(..., min_length=1)
    options: List[str] = Field(..., min_length=2, max_length=6)
    correctIndex: int = Field(..., ge=0)
    explanation: str = Field(default="")


class LessonMetadataJSON(BaseModel):
    lessonId: Optional[str] = None
    title: Optional[str] = None
    durationSec: Optional[int] = Field(default=None, ge=1)
    isFreePreview: Optional[bool] = None
    curriculumYear: Optional[int] = None
    quiz: Optional[List[QuizItemSchema]] = None


class AdminLessonPatch(BaseModel):
    status: Optional[Literal["planned", "draft", "scheduled", "published"]] = None
    publish_at: Optional[str] = None
    is_free_preview: Optional[bool] = None
    title: Optional[str] = None
    video_url: Optional[str] = None


class ProgressInput(BaseModel):
    user_id: int = Field(default=1)
    lesson_id: str
    watched_sec: int = Field(default=0, ge=0)
    completed: bool = Field(default=False)
    quiz_score: Optional[int] = Field(default=None, ge=0, le=100)


class DoubtAnswerInput(BaseModel):
    answer: str = Field(..., min_length=1)


@router.get("")
async def get_full_course(
    user_id: int = 1,
    session: Session = Depends(get_session),
) -> Dict[str, Any]:
    course = session.exec(select(Course).where(Course.id == "ssc-general-math")).first()
    chapters = session.exec(
        select(Chapter)
        .where(Chapter.course_id == "ssc-general-math")
        .order_by(Chapter.number)
    ).all()
    lessons = session.exec(
        select(Lesson).order_by(Lesson.chapter_id, Lesson.order)
    ).all()
    progress_rows = session.exec(
        select(LessonProgress).where(LessonProgress.user_id == user_id)
    ).all()

    progress_map = {
        p.lesson_id: {
            "watched_sec": p.watched_sec,
            "completed": p.completed,
            "quiz_score": p.quiz_score,
        }
        for p in progress_rows
    }

    lessons_by_ch: Dict[str, List[dict]] = {}
    for l in lessons:
        lessons_by_ch.setdefault(l.chapter_id, []).append(
            {
                "id": l.id,
                "chapter_id": l.chapter_id,
                "order": l.order,
                "title": l.title,
                "status": l.status,
                "publish_at": l.publish_at,
                "video_url": l.video_url,
                "duration_sec": l.duration_sec,
                "captions_url": l.captions_url,
                "notes_url": l.notes_url,
                "is_free_preview": l.is_free_preview,
                "curriculum_year": l.curriculum_year,
                "quiz": l.quiz_json,
                "progress": progress_map.get(l.id),
            }
        )

    return {
        "course": course.model_dump() if course else None,
        "chapters": [
            {
                "id": ch.id,
                "number": ch.number,
                "title": ch.title,
                "phase": ch.phase,
                "lessons": lessons_by_ch.get(ch.id, []),
            }
            for ch in chapters
        ],
    }


@router.post("/admin/batch-upload")
async def batch_upload_lesson_files(
    files: List[UploadFile] = File(...),
    session: Session = Depends(get_session),
) -> Dict[str, Any]:
    """
    Drag-and-drop multiple files (.mp4, .vtt, .json) named by lesson ID (e.g. ssc-math-c03-l01.mp4).
    Matches valid files to their exact lesson, moves lesson to 'draft', and rejects invalid files with reasons.
    """
    MEDIA_DIR.mkdir(parents=True, exist_ok=True)
    accepted: List[dict] = []
    rejected: List[dict] = []

    for f in files:
        filename = f.filename or ""
        path_obj = Path(filename)
        stem = path_obj.stem.strip().lower()
        ext = path_obj.suffix.lower()

        if ext not in (VIDEO_EXTS | SUBTITLE_EXTS | META_EXTS):
            rejected.append(
                {
                    "filename": filename,
                    "reason": f"অসমর্থিত ফাইল ফরম্যাট ({ext})। শুধু .mp4, .webm, .mov, .vtt বা .json দিন।",
                }
            )
            continue

        if not LESSON_ID_RE.match(stem):
            rejected.append(
                {
                    "filename": filename,
                    "reason": "ফাইলের নাম অবশ্যই পাঠের আইডি (যেমন ssc-math-c03-l01.mp4) অনুযায়ী হতে হবে।",
                }
            )
            continue

        lesson = session.exec(select(Lesson).where(Lesson.id == stem)).first()
        if not lesson:
            rejected.append(
                {
                    "filename": filename,
                    "reason": f"'{stem}' আইডি-র কোনো পাঠ তালিকায় নেই।",
                }
            )
            continue

        raw_bytes = await f.read()

        if ext in META_EXTS:
            try:
                parsed = json.loads(raw_bytes.decode("utf-8"))
                meta = LessonMetadataJSON.model_validate(parsed)
            except Exception as exc:
                rejected.append(
                    {
                        "filename": filename,
                        "reason": f"JSON ফরম্যাট সঠিক নয়: {str(exc)[:120]}",
                    }
                )
                continue

            if meta.lessonId and meta.lessonId.strip().lower() != stem:
                rejected.append(
                    {
                        "filename": filename,
                        "reason": f"JSON-এর lessonId ({meta.lessonId}) ফাইলের নাম ({stem})-এর সাথে মিলছে না।",
                    }
                )
                continue

            if meta.title:
                lesson.title = meta.title
            if meta.durationSec is not None:
                lesson.duration_sec = meta.durationSec
            if meta.isFreePreview is not None:
                lesson.is_free_preview = meta.isFreePreview
            if meta.curriculumYear is not None:
                lesson.curriculum_year = meta.curriculumYear
            if meta.quiz is not None:
                lesson.quiz_json = [q.model_dump() for q in meta.quiz]

            (MEDIA_DIR / f"{stem}.json").write_bytes(raw_bytes)
            if lesson.status == "planned":
                lesson.status = "draft"
            session.add(lesson)
            accepted.append({"filename": filename, "lesson_id": stem, "kind": "metadata"})

        elif ext in VIDEO_EXTS:
            saved_name = f"{stem}{ext}"
            (MEDIA_DIR / saved_name).write_bytes(raw_bytes)
            lesson.video_asset_id = saved_name
            lesson.video_url = f"/uploads/ssc/{saved_name}"
            if lesson.status == "planned":
                lesson.status = "draft"
            session.add(lesson)
            accepted.append({"filename": filename, "lesson_id": stem, "kind": "video"})

        elif ext in SUBTITLE_EXTS:
            saved_name = f"{stem}.vtt"
            (MEDIA_DIR / saved_name).write_bytes(raw_bytes)
            lesson.captions_url = f"/uploads/ssc/{saved_name}"
            if lesson.status == "planned":
                lesson.status = "draft"
            session.add(lesson)
            accepted.append({"filename": filename, "lesson_id": stem, "kind": "subtitles"})

    session.commit()
    return {"accepted": accepted, "rejected": rejected}


@router.patch("/admin/lessons/{lesson_id}")
async def update_lesson_admin(
    lesson_id: str,
    patch: AdminLessonPatch,
    session: Session = Depends(get_session),
) -> dict:
    lesson = session.exec(select(Lesson).where(Lesson.id == lesson_id)).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found.")

    if patch.status is not None:
        lesson.status = patch.status
    if patch.publish_at is not None:
        lesson.publish_at = patch.publish_at
    if patch.is_free_preview is not None:
        lesson.is_free_preview = patch.is_free_preview
    if patch.title is not None:
        lesson.title = patch.title.strip()
    if patch.video_url is not None:
        lesson.video_url = patch.video_url.strip() or None

    session.add(lesson)
    session.commit()
    session.refresh(lesson)
    return {
        "ok": True,
        "id": lesson.id,
        "status": lesson.status,
        "publish_at": lesson.publish_at,
        "is_free_preview": lesson.is_free_preview,
    }


@router.post("/progress")
async def save_lesson_progress(
    payload: ProgressInput,
    session: Session = Depends(get_session),
) -> dict:
    lesson = session.exec(select(Lesson).where(Lesson.id == payload.lesson_id)).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found.")

    prog = session.exec(
        select(LessonProgress).where(
            LessonProgress.user_id == payload.user_id,
            LessonProgress.lesson_id == payload.lesson_id,
        )
    ).first()
    if not prog:
        prog = LessonProgress(user_id=payload.user_id, lesson_id=payload.lesson_id)

    prog.watched_sec = max(prog.watched_sec, payload.watched_sec)
    prog.completed = prog.completed or payload.completed
    if payload.quiz_score is not None:
        prog.quiz_score = payload.quiz_score
    prog.updated_at = datetime.utcnow()

    session.add(prog)
    session.commit()

    recommend_rewatch = (
        payload.quiz_score is not None and payload.quiz_score < 60
    )
    return {
        "ok": True,
        "lesson_id": payload.lesson_id,
        "watched_sec": prog.watched_sec,
        "completed": prog.completed,
        "quiz_score": prog.quiz_score,
        "recommend_rewatch": recommend_rewatch,
    }


@router.get("/doubts")
async def list_doubts(
    lesson_id: Optional[str] = None,
    session: Session = Depends(get_session),
) -> List[dict]:
    stmt = select(Doubt).order_by(Doubt.created_at.desc())
    if lesson_id:
        stmt = stmt.where(Doubt.lesson_id == lesson_id)
    rows = session.exec(stmt).all()
    return [r.model_dump() for r in rows]


@router.post("/doubts")
async def create_doubt(
    lesson_id: str = Form(...),
    text: str = Form(...),
    user_id: int = Form(default=1),
    image: Optional[UploadFile] = File(default=None),
    session: Session = Depends(get_session),
) -> dict:
    lesson = session.exec(select(Lesson).where(Lesson.id == lesson_id)).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found.")

    image_url = None
    if image and image.filename:
        ext = Path(image.filename).suffix.lower()
        if ext in {".png", ".jpg", ".jpeg", ".webp"}:
            saved = f"{uuid.uuid4().hex[:10]}{ext}"
            (DOUBT_IMG_DIR / saved).write_bytes(await image.read())
            image_url = f"/uploads/doubts/{saved}"

    doubt = Doubt(
        user_id=user_id,
        lesson_id=lesson_id,
        text=text.strip(),
        image_url=image_url,
        status="open",
    )
    session.add(doubt)
    session.commit()
    session.refresh(doubt)
    return {"ok": True, "doubt": doubt.model_dump()}


@router.patch("/admin/doubts/{doubt_id}")
async def answer_doubt(
    doubt_id: int,
    payload: DoubtAnswerInput,
    session: Session = Depends(get_session),
) -> dict:
    doubt = session.exec(select(Doubt).where(Doubt.id == doubt_id)).first()
    if not doubt:
        raise HTTPException(status_code=404, detail="Doubt not found.")

    doubt.answer = payload.answer.strip()
    doubt.status = "answered"
    session.add(doubt)
    session.commit()
    session.refresh(doubt)
    return {"ok": True, "doubt": doubt.model_dump()}
