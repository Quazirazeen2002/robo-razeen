from typing import Any, Dict, List

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.database import get_session
from app.models import ModuleDeck, StudentAttempt, Subscription, User

router = APIRouter(prefix="/api/parent", tags=["parent"])


@router.get("/summary/{student_id}")
async def get_parent_summary(
    student_id: int,
    session: Session = Depends(get_session),
) -> Dict[str, Any]:
    student = session.exec(select(User).where(User.id == student_id)).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found.")

    attempts = session.exec(
        select(StudentAttempt)
        .where(StudentAttempt.student_id == student_id)
        .order_by(StudentAttempt.created_at.desc())
    ).all()

    decks = session.exec(select(ModuleDeck)).all()
    deck_map = {d.slug: d for d in decks}

    # Latest attempt per module
    latest_by_slug: Dict[str, StudentAttempt] = {}
    for att in attempts:
        if att.module_slug not in latest_by_slug:
            latest_by_slug[att.module_slug] = att

    total_unit_err = sum(a.unit_errors for a in attempts)
    total_concept_err = sum(a.concept_errors for a in attempts)
    total_formula_err = sum(a.formula_errors for a in attempts)

    if latest_by_slug:
        avg_score = round(
            sum(a.score_percent for a in latest_by_slug.values()) / len(latest_by_slug)
        )
    else:
        avg_score = 0

    mastered_topics: List[Dict[str, Any]] = []
    focus_topics: List[Dict[str, Any]] = []

    for slug, att in latest_by_slug.items():
        deck = deck_map.get(slug)
        item = {
            "slug": slug,
            "title_en": deck.title_en if deck else slug,
            "title_bn": deck.title_bn if deck else slug,
            "subject_en": deck.subject_en if deck else "General",
            "subject_bn": deck.subject_bn if deck else "সাধারণ",
            "score_percent": att.score_percent,
            "mastery_level": att.mastery_level,
            "primary_weakness": att.primary_weakness,
            "board_weight_marks": deck.board_weight_marks if deck else 10,
        }
        if att.score_percent >= 80:
            mastered_topics.append(item)
        else:
            focus_topics.append(item)

    sub = session.exec(
        select(Subscription)
        .where(Subscription.user_id == student_id)
        .order_by(Subscription.created_at.desc())
    ).first()

    # Determine top weakness label
    err_totals = {
        "unit": total_unit_err,
        "concept": total_concept_err,
        "formula": total_formula_err,
    }
    top_weakness = max(err_totals, key=err_totals.get) if any(err_totals.values()) else "none"

    weakness_label_en = {
        "unit": "SI Unit Conversions (g→kg, km/h→m/s)",
        "concept": "Core Concept & Direction Logic",
        "formula": "Formula Rearrangement",
        "none": "None — Consistent Board Accuracy",
    }[top_weakness]
    weakness_label_bn = {
        "unit": "SI একক রূপান্তর (g→kg, km/h→m/s)",
        "concept": "মূল ধারণা ও দিক নির্ণয়",
        "formula": "সূত্র রূপান্তর",
        "none": "কোনোটিই নয় — ধারাবাহিক বোর্ড নির্ভুলতা",
    }[top_weakness]

    whatsapp_en = (
        f"NCTB Academy Weekly Report — {student.name} (Class {student.grade}, {student.exam_name})\n"
        f"• Board Readiness: {avg_score}%\n"
        f"• Study Streak: {student.streak_days} days\n"
        f"• Topics Mastered: {len(mastered_topics)} | Needs 90s Drill: {len(focus_topics)}\n"
        f"• Priority Focus: {weakness_label_en}\n"
        f"Zero-video, data-light learning."
    )
    whatsapp_bn = (
        f"এনসিটিবি একাডেমি সাপ্তাহিক রিপোর্ট — {student.name} (শ্রেণি {student.grade}, {student.exam_name})\n"
        f"• বোর্ড প্রস্তুতি: {avg_score}%\n"
        f"• ধারাবাহিক অধ্যয়ন: {student.streak_days} দিন\n"
        f"• আয়ত্তকৃত অধ্যায়: {len(mastered_topics)}টি | অনুশীলন প্রয়োজন: {len(focus_topics)}টি\n"
        f"• মূল মনোযোগের ক্ষেত্র: {weakness_label_bn}\n"
        f"ভিডিও-মুক্ত, স্বল্প ডাটা ইন্টারেক্টিভ শিক্ষা।"
    )

    return {
        "student": {
            "id": student.id,
            "name": student.name,
            "grade": student.grade,
            "exam_name": student.exam_name,
            "exam_date": student.exam_date,
            "streak_days": student.streak_days,
        },
        "board_readiness_percent": avg_score,
        "total_attempts": len(attempts),
        "topics_mastered_count": len(mastered_topics),
        "topics_in_progress_count": len(focus_topics),
        "error_profile": {
            "unit": total_unit_err,
            "concept": total_concept_err,
            "formula": total_formula_err,
            "top_weakness": top_weakness,
            "label_en": weakness_label_en,
            "label_bn": weakness_label_bn,
        },
        "mastered_topics": mastered_topics,
        "focus_topics": focus_topics,
        "subscription": {
            "plan_code": sub.plan_code if sub else "free",
            "amount_bdt": sub.amount_bdt if sub else 0,
            "payment_method": sub.payment_method if sub else "none",
            "status": sub.status if sub else "free",
            "valid_until": sub.valid_until.isoformat() if sub and sub.valid_until else None,
        },
        "whatsapp_summary": {
            "en": whatsapp_en,
            "bn": whatsapp_bn,
        },
    }
