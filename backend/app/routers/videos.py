import json
import re
from datetime import datetime
from pathlib import Path
from typing import Dict, List

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/videos", tags=["videos"])
feedback_router = APIRouter(prefix="/api/feedback", tags=["feedback"])

BASE_DIR = Path(__file__).resolve().parents[2]
UPLOADS_DIR = BASE_DIR / "uploads"
MANIFEST_PATH = UPLOADS_DIR / "manifest.json"
FEEDBACK_PATH = UPLOADS_DIR / "feedback.json"
ALLOWED_EXTENSIONS = {".mp4", ".webm", ".mov", ".m4v", ".ogg"}

UPLOADS_DIR.mkdir(parents=True, exist_ok=True)


class FeedbackInput(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    topic_request: str = Field(..., min_length=2, max_length=300)
    lesson_id: str = Field(default="")


@feedback_router.get("")
async def list_feedback() -> List[dict]:
    if not FEEDBACK_PATH.exists():
        return []
    try:
        return json.loads(FEEDBACK_PATH.read_text(encoding="utf-8"))
    except Exception:
        return []


@feedback_router.post("")
async def submit_feedback(payload: FeedbackInput) -> dict:
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    items: List[dict] = []
    if FEEDBACK_PATH.exists():
        try:
            items = json.loads(FEEDBACK_PATH.read_text(encoding="utf-8"))
        except Exception:
            items = []

    entry = {
        "rating": payload.rating,
        "topic_request": payload.topic_request.strip(),
        "lesson_id": payload.lesson_id,
        "created_at": datetime.utcnow().isoformat() + "Z",
    }
    items.append(entry)
    FEEDBACK_PATH.write_text(json.dumps(items, indent=2, ensure_ascii=False), encoding="utf-8")
    return {"ok": True, "entry": entry}


def _load_manifest() -> Dict[str, dict]:
    if not MANIFEST_PATH.exists():
        return {}
    try:
        return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    except Exception:
        return {}


def _save_manifest(data: Dict[str, dict]) -> None:
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(json.dumps(data, indent=2), encoding="utf-8")


def _safe_topic_id(topic_id: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9_-]", "", topic_id)
    if not cleaned:
        raise HTTPException(status_code=400, detail="Invalid topic_id.")
    return cleaned


@router.get("")
async def list_uploaded_videos() -> Dict[str, dict]:
    return _load_manifest()


@router.post("/upload")
async def upload_topic_video(
    topic_id: str = Form(...),
    file: UploadFile = File(...),
) -> dict:
    safe_id = _safe_topic_id(topic_id)
    orig_name = file.filename or "video.mp4"
    ext = Path(orig_name).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported video format '{ext}'. Use MP4, WebM, MOV, or OGG.",
        )

    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    manifest = _load_manifest()

    # Remove previous file for the same topic if present
    prev = manifest.get(safe_id)
    if prev and prev.get("filename"):
        old_path = UPLOADS_DIR / prev["filename"]
        if old_path.exists():
            old_path.unlink()

    saved_name = f"{safe_id}{ext}"
    dest = UPLOADS_DIR / saved_name

    content = await file.read()
    dest.write_bytes(content)

    entry = {
        "topic_id": safe_id,
        "filename": saved_name,
        "original_name": orig_name,
        "size_bytes": len(content),
        "url": f"/uploads/{saved_name}",
    }
    manifest[safe_id] = entry
    _save_manifest(manifest)
    return entry


@router.delete("/{topic_id}")
async def delete_topic_video(topic_id: str) -> dict:
    safe_id = _safe_topic_id(topic_id)
    manifest = _load_manifest()
    entry = manifest.pop(safe_id, None)
    if entry and entry.get("filename"):
        path = UPLOADS_DIR / entry["filename"]
        if path.exists():
            path.unlink()
    _save_manifest(manifest)
    return {"ok": True, "topic_id": safe_id}
