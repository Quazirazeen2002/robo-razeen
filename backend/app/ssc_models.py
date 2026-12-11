from datetime import datetime
from typing import Any, Dict, List, Optional

from sqlalchemy import Column
from sqlmodel import Field, SQLModel

from app.database import get_json_column_type


class Course(SQLModel, table=True):
    __tablename__ = "courses"

    id: str = Field(primary_key=True)
    title: str
    curriculum_year: int = Field(default=2026)
    price_bdt: int = Field(default=999)
    created_at: datetime = Field(default_factory=datetime.utcnow)


class Chapter(SQLModel, table=True):
    __tablename__ = "chapters"

    id: str = Field(primary_key=True)  # e.g. ssc-math-c03
    course_id: str = Field(index=True, foreign_key="courses.id")
    number: int = Field(index=True)
    title: str
    phase: int = Field(default=1, ge=1, le=4)


class Lesson(SQLModel, table=True):
    __tablename__ = "lessons"

    id: str = Field(primary_key=True)  # e.g. ssc-math-c03-l01
    chapter_id: str = Field(index=True, foreign_key="chapters.id")
    order: int = Field(default=1)
    title: str
    status: str = Field(default="planned", index=True)  # planned | draft | scheduled | published
    publish_at: Optional[str] = Field(default=None)
    video_asset_id: Optional[str] = Field(default=None)
    video_url: Optional[str] = Field(default=None)
    duration_sec: int = Field(default=180)
    captions_url: Optional[str] = Field(default=None)
    notes_url: Optional[str] = Field(default=None)
    is_free_preview: bool = Field(default=False)
    curriculum_year: int = Field(default=2026)
    quiz_json: List[Dict[str, Any]] = Field(
        default_factory=list,
        sa_column=Column(get_json_column_type(), nullable=False),
    )


class LessonProgress(SQLModel, table=True):
    __tablename__ = "lesson_progress"

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(default=1, index=True)
    lesson_id: str = Field(index=True, foreign_key="lessons.id")
    watched_sec: int = Field(default=0)
    completed: bool = Field(default=False)
    quiz_score: Optional[int] = Field(default=None)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class Doubt(SQLModel, table=True):
    __tablename__ = "doubts"

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(default=1, index=True)
    lesson_id: str = Field(index=True, foreign_key="lessons.id")
    text: str
    image_url: Optional[str] = Field(default=None)
    answer: Optional[str] = Field(default=None)
    status: str = Field(default="open")  # open | answered
    created_at: datetime = Field(default_factory=datetime.utcnow)
