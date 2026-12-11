from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field, field_validator


class BilingualText(BaseModel):
    model_config = ConfigDict(extra="forbid")

    en: str = Field(..., min_length=1)
    bn: str = Field(..., min_length=1)


class RevealStep(BaseModel):
    model_config = ConfigDict(extra="forbid")

    label: BilingualText
    content: BilingualText
    formula_latex: Optional[str] = None
    marks_badge: Optional[str] = None


class SliderParam(BaseModel):
    model_config = ConfigDict(extra="forbid")

    key: str = Field(..., min_length=1)
    label: BilingualText
    unit: str
    min_val: float
    max_val: float
    step: float
    default_val: float


class LabConfig(BaseModel):
    model_config = ConfigDict(extra="forbid")

    lab_type: Literal["newton_second_law", "ohms_law", "linear_equation", "projectile_motion"]
    formula_template: str
    output_label: BilingualText
    output_unit: str
    sliders: List[SliderParam] = Field(..., min_length=1, max_length=3)
    insight_prompt: BilingualText


class TrapCard(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str
    mistake_type: Literal["unit", "concept", "formula"]
    student_work: BilingualText
    formula_latex: Optional[str] = None
    is_trap: bool
    explanation: BilingualText


class DiagnosticQuestion(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str
    error_category: Literal["unit", "concept", "formula"]
    prompt: BilingualText
    formula_latex: Optional[str] = None
    options: List[BilingualText] = Field(..., min_length=2, max_length=4)
    correct_index: int = Field(..., ge=0, le=3)
    explanation: BilingualText


class SlideItem(BaseModel):
    model_config = ConfigDict(extra="forbid")

    index: int = Field(..., ge=1, le=8)
    slide_type: Literal[
        "hook",
        "concept_core",
        "interactive_lab",
        "weapon_decode",
        "weapon_law",
        "weapon_execute",
        "trap_shield",
        "board_checkpoint",
    ]
    kicker: BilingualText
    title: BilingualText
    body: BilingualText
    formula_latex: Optional[str] = None
    key_takeaway: Optional[BilingualText] = None
    reveal_steps: Optional[List[RevealStep]] = None
    lab_config: Optional[LabConfig] = None
    trap_cards: Optional[List[TrapCard]] = None
    checkpoint_questions: Optional[List[DiagnosticQuestion]] = None


class EightSlideDeckPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")

    framework_name: BilingualText
    exam_tip: BilingualText
    slides: List[SlideItem] = Field(..., min_length=8, max_length=8)
    weakness_drills: Dict[Literal["unit", "concept", "formula"], List[DiagnosticQuestion]]

    @field_validator("slides")
    @classmethod
    def validate_slide_indices(cls, slides: List[SlideItem]) -> List[SlideItem]:
        indices = [s.index for s in slides]
        if indices != [1, 2, 3, 4, 5, 6, 7, 8]:
            raise ValueError("Slides must be strictly ordered 1 through 8.")
        return slides


class ModuleSummaryResponse(BaseModel):
    slug: str
    grade: int
    subject_en: str
    subject_bn: str
    chapter_no: int
    title_en: str
    title_bn: str
    subtitle_en: str
    subtitle_bn: str
    board_weight_marks: int
    estimated_minutes: int
    difficulty: str
    is_free_preview: bool


class ModuleDetailResponse(ModuleSummaryResponse):
    slides_payload: EightSlideDeckPayload


class ReflectAnswerInput(BaseModel):
    question_id: str
    error_category: Literal["unit", "concept", "formula"]
    selected_index: int
    correct_index: int


class ReflectRequest(BaseModel):
    student_id: int = Field(default=1)
    module_slug: str
    time_spent_seconds: int = Field(default=320, ge=10)
    answers: List[ReflectAnswerInput] = Field(..., min_length=1)


class ReflectResponse(BaseModel):
    attempt_id: int
    module_slug: str
    score_percent: int
    mastery_level: Literal["needs-focus", "developing", "board-ready"]
    breakdown: Dict[str, int]
    primary_weakness: Literal["unit", "concept", "formula", "none"]
    diagnosis_en: str
    diagnosis_bn: str
    drill_duration_seconds: int = 90
    targeted_drill: List[DiagnosticQuestion]


class PaymentInitRequest(BaseModel):
    user_id: int = Field(default=1)
    plan_code: Literal["monthly_199", "yearly_999"]
    gateway: Literal["sslcommerz", "aamarpay"] = "sslcommerz"
    payment_method: Literal["bkash", "nagad", "rocket"] = "bkash"
    customer_phone: str = Field(default="01711000000")


class PaymentInitResponse(BaseModel):
    tran_id: str
    gateway: str
    payment_method: str
    amount_bdt: int
    currency: str = "BDT"
    status: str
    checkout_url: str
    sandbox_mode: bool = True
    message_en: str
    message_bn: str


class PaymentIPNPayload(BaseModel):
    tran_id: str
    val_id: str
    status: Literal["VALID", "VALIDATED", "FAILED", "CANCELLED"]
    amount: float
    store_passwd_hash: Optional[str] = None
    card_type: Optional[str] = None
