from datetime import datetime
from typing import Any, Dict, List, Optional

from sqlalchemy import Column
from sqlmodel import Field, SQLModel

from app.database import get_json_column_type


class User(SQLModel, table=True):
    __tablename__ = "users"

    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(index=True)
    role: str = Field(default="student")  # student | parent
    grade: int = Field(default=9, ge=5, le=12)
    version: str = Field(default="bn")  # bn | en
    phone: Optional[str] = Field(default=None, index=True)
    parent_phone: Optional[str] = Field(default=None)
    streak_days: int = Field(default=5)
    exam_name: str = Field(default="SSC 2027")
    exam_date: str = Field(default="2027-02-15")
    created_at: datetime = Field(default_factory=datetime.utcnow)


class ModuleDeck(SQLModel, table=True):
    __tablename__ = "module_decks"

    id: Optional[int] = Field(default=None, primary_key=True)
    slug: str = Field(index=True, unique=True)
    grade: int = Field(index=True, ge=5, le=12)
    subject_en: str = Field(index=True)
    subject_bn: str
    chapter_no: int = Field(default=1)
    title_en: str
    title_bn: str
    subtitle_en: str
    subtitle_bn: str
    board_weight_marks: int = Field(default=10)
    estimated_minutes: int = Field(default=8)
    difficulty: str = Field(default="core")  # foundation | core | board-challenge
    is_free_preview: bool = Field(default=False)
    slides_payload: Dict[str, Any] = Field(
        default_factory=dict,
        sa_column=Column(get_json_column_type(), nullable=False),
    )
    created_at: datetime = Field(default_factory=datetime.utcnow)


class StudentAttempt(SQLModel, table=True):
    __tablename__ = "student_attempts"

    id: Optional[int] = Field(default=None, primary_key=True)
    student_id: int = Field(index=True, foreign_key="users.id")
    module_slug: str = Field(index=True)
    score_percent: int = Field(ge=0, le=100)
    mastery_level: str = Field(default="developing")  # needs-focus | developing | board-ready
    unit_errors: int = Field(default=0)
    concept_errors: int = Field(default=0)
    formula_errors: int = Field(default=0)
    primary_weakness: str = Field(default="none")  # unit | concept | formula | none
    time_spent_seconds: int = Field(default=360)
    answers_json: List[Dict[str, Any]] = Field(
        default_factory=list,
        sa_column=Column(get_json_column_type(), nullable=False),
    )
    created_at: datetime = Field(default_factory=datetime.utcnow)


class Subscription(SQLModel, table=True):
    __tablename__ = "subscriptions"

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(index=True, foreign_key="users.id")
    plan_code: str = Field(default="monthly_199")  # monthly_199 | yearly_999
    amount_bdt: int = Field(default=199)
    gateway: str = Field(default="sslcommerz")  # sslcommerz | aamarpay
    payment_method: str = Field(default="bkash")  # bkash | nagad | rocket
    tran_id: str = Field(index=True, unique=True)
    val_id: Optional[str] = Field(default=None)
    status: str = Field(default="pending")  # pending | active | failed | cancelled
    valid_until: Optional[datetime] = Field(default=None)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
