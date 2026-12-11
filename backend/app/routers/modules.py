from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlmodel import Session, select

from app.database import get_session
from app.models import ModuleDeck
from app.schemas import EightSlideDeckPayload, ModuleDetailResponse, ModuleSummaryResponse

router = APIRouter(prefix="/api/modules", tags=["modules"])


@router.get("", response_model=List[ModuleSummaryResponse])
async def list_modules(
    grade: Optional[int] = Query(default=None, ge=5, le=12),
    subject: Optional[str] = Query(default=None),
    free_only: Optional[bool] = Query(default=None),
    session: Session = Depends(get_session),
) -> List[ModuleSummaryResponse]:
    statement = select(ModuleDeck)
    if grade is not None:
        statement = statement.where(ModuleDeck.grade == grade)
    if free_only is True:
        statement = statement.where(ModuleDeck.is_free_preview == True)  # noqa: E712

    decks = session.exec(statement.order_by(ModuleDeck.grade, ModuleDeck.chapter_no)).all()

    if subject:
        needle = subject.strip().lower()
        decks = [
            d
            for d in decks
            if needle in d.subject_en.lower() or needle in d.subject_bn.lower()
        ]

    return [
        ModuleSummaryResponse(
            slug=d.slug,
            grade=d.grade,
            subject_en=d.subject_en,
            subject_bn=d.subject_bn,
            chapter_no=d.chapter_no,
            title_en=d.title_en,
            title_bn=d.title_bn,
            subtitle_en=d.subtitle_en,
            subtitle_bn=d.subtitle_bn,
            board_weight_marks=d.board_weight_marks,
            estimated_minutes=d.estimated_minutes,
            difficulty=d.difficulty,
            is_free_preview=d.is_free_preview,
        )
        for d in decks
    ]


@router.get("/{slug}", response_model=ModuleDetailResponse)
async def get_module_by_slug(
    slug: str,
    session: Session = Depends(get_session),
) -> ModuleDetailResponse:
    deck = session.exec(select(ModuleDeck).where(ModuleDeck.slug == slug)).first()
    if not deck:
        raise HTTPException(status_code=404, detail=f"Module '{slug}' not found.")

    validated = EightSlideDeckPayload.model_validate(deck.slides_payload)
    return ModuleDetailResponse(
        slug=deck.slug,
        grade=deck.grade,
        subject_en=deck.subject_en,
        subject_bn=deck.subject_bn,
        chapter_no=deck.chapter_no,
        title_en=deck.title_en,
        title_bn=deck.title_bn,
        subtitle_en=deck.subtitle_en,
        subtitle_bn=deck.subtitle_bn,
        board_weight_marks=deck.board_weight_marks,
        estimated_minutes=deck.estimated_minutes,
        difficulty=deck.difficulty,
        is_free_preview=deck.is_free_preview,
        slides_payload=validated,
    )
