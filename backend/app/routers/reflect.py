from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.database import get_session
from app.models import ModuleDeck, StudentAttempt, User
from app.schemas import EightSlideDeckPayload, ReflectRequest, ReflectResponse

router = APIRouter(prefix="/api/reflect", tags=["reflect"])

DIAGNOSIS_MESSAGES = {
    "unit": (
        "SI Unit Conversion Gap Detected: You understand the law, but missed grams→kg, km/h→m/s, or mA→A conversions. Complete this 90-second SI Speed Drill to lock in full board marks.",
        "SI একক রূপান্তরে দুর্বলতা শনাক্ত হয়েছে: তুমি সূত্র বুঝতে পারছো, কিন্তু g→kg, km/h→m/s বা mA→A রূপান্তরে ভুল হয়েছে। পূর্ণ নম্বর নিশ্চিত করতে এই ৯০ সেকেন্ডের অনুশীলন শেষ করো।",
    ),
    "concept": (
        "Conceptual Direction / Logic Gap Detected: Review how opposing forces or circuit branches behave physically before plugging into equations.",
        "ধারণাগত যুক্তিতে দুর্বলতা শনাক্ত হয়েছে: সমীকরণে মান বসানোর আগে বিপরীত বল বা বর্তনীর শাখা কীভাবে কাজ করে তা ঝালিয়ে নাও।",
    ),
    "formula": (
        "Formula Rearrangement Gap Detected: Practice isolating the target variable cleanly before substituting numbers in Creative Questions.",
        "সূত্র রূপান্তরে দুর্বলতা শনাক্ত হয়েছে: সৃজনশীলে মান বসানোর আগে মূল সূত্র সাজিয়ে নেওয়ার এই ৯০ সেকেন্ডের অনুশীলন করো।",
    ),
    "none": (
        "Board-Ready Mastery! Zero unit, concept, or formula traps caught you. Try a quick bonus sharpness drill to lock it into exam memory.",
        "বোর্ড পরীক্ষার জন্য প্রস্তুত! একক, ধারণা বা সূত্রের কোনো ফাঁদেই তুমি পড়োনি। স্মৃতিতে স্থায়ী করতে বোনাস অনুশীলনটি করে নাও।",
    ),
}


@router.post("", response_model=ReflectResponse)
async def submit_reflection(
    payload: ReflectRequest,
    session: Session = Depends(get_session),
) -> ReflectResponse:
    deck = session.exec(
        select(ModuleDeck).where(ModuleDeck.slug == payload.module_slug)
    ).first()
    if not deck:
        raise HTTPException(status_code=404, detail="Module deck not found.")

    total = len(payload.answers)
    correct_count = 0
    errors = {"unit": 0, "concept": 0, "formula": 0}

    for ans in payload.answers:
        if ans.selected_index == ans.correct_index:
            correct_count += 1
        else:
            errors[ans.error_category] += 1

    score_percent = round((correct_count / total) * 100)
    if score_percent >= 85:
        mastery_level = "board-ready"
    elif score_percent >= 60:
        mastery_level = "developing"
    else:
        mastery_level = "needs-focus"

    max_err = max(errors.values())
    if max_err == 0:
        primary_weakness = "none"
    else:
        # Prioritize unit > concept > formula on ties (most common NCTB mark-loss order)
        for cat in ("unit", "concept", "formula"):
            if errors[cat] == max_err:
                primary_weakness = cat
                break

    attempt = StudentAttempt(
        student_id=payload.student_id,
        module_slug=payload.module_slug,
        score_percent=score_percent,
        mastery_level=mastery_level,
        unit_errors=errors["unit"],
        concept_errors=errors["concept"],
        formula_errors=errors["formula"],
        primary_weakness=primary_weakness,
        time_spent_seconds=payload.time_spent_seconds,
        answers_json=[a.model_dump() for a in payload.answers],
    )
    session.add(attempt)

    student = session.exec(select(User).where(User.id == payload.student_id)).first()
    if student:
        student.streak_days = max(student.streak_days, 1)
        session.add(student)

    session.commit()
    session.refresh(attempt)

    validated_deck = EightSlideDeckPayload.model_validate(deck.slides_payload)
    drill_key = primary_weakness if primary_weakness != "none" else "unit"
    targeted_drill = validated_deck.weakness_drills.get(drill_key, [])

    diag_en, diag_bn = DIAGNOSIS_MESSAGES[primary_weakness]

    return ReflectResponse(
        attempt_id=attempt.id or 0,
        module_slug=payload.module_slug,
        score_percent=score_percent,
        mastery_level=mastery_level,
        breakdown=errors,
        primary_weakness=primary_weakness,
        diagnosis_en=diag_en,
        diagnosis_bn=diag_bn,
        drill_duration_seconds=90,
        targeted_drill=targeted_drill,
    )
