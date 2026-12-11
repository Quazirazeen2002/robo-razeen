from datetime import datetime, timedelta
from typing import Dict, List, Tuple

from sqlmodel import Session, select

from app.ssc_models import Chapter, Course, Lesson

# Official NCTB SSC General Mathematics (Class 9-10) — 17 Chapters, 88 Lessons
SSC_MATH_CHAPTERS: List[Tuple[int, str, int, List[str]]] = [
    (
        1,
        "বাস্তব সংখ্যা",
        2,
        [
            "সংখ্যার প্রকারভেদ",
            "অমূলদ সংখ্যার প্রমাণ",
            "দশমিকের ধরন",
            "আবৃত দশমিক থেকে ভগ্নাংশ",
            "আবৃত দশমিকের যোগ-বিয়োগ",
            "বোর্ড প্রশ্ন",
        ],
    ),
    (
        2,
        "সেট ও ফাংশন",
        2,
        [
            "সেট প্রকাশ",
            "সংযোগ, ছেদ, পূরক",
            "ভেনচিত্রের বাস্তব সমস্যা",
            "অন্বয়, ফাংশন, ডোমেন ও রেঞ্জ",
            "বোর্ড প্রশ্ন",
        ],
    ),
    (
        3,
        "বীজগাণিতিক রাশি",
        1,
        [
            "বর্গের সূত্র (a+b)²",
            "ঘনের সূত্র (a+b)³",
            "মান নির্ণয়ের কৌশল",
            "মিডল টার্ম উৎপাদক",
            "ভাগ না করেই ভাগশেষ",
            "বীজগণিত কোথায় লাগে?",
            "যশোর বোর্ড ২০২৬ সৃজনশীল ১",
            "উৎপাদক ২: সাধারণ উৎপাদক, পূর্ণবর্গ, a² − b²",
            "উৎপাদক ৩: a³ + b³ ও a³ − b³",
            "বাস্তব সমস্যা ২: নল-চৌবাচ্চা, লাভ-ক্ষতি",
            "বাস্তব সমস্যা ৩: শতকরা, সরল ও চক্রবৃদ্ধি মুনাফা",
            "বোর্ড প্রশ্ন ২",
        ],
    ),
    (
        4,
        "সূচক ও লগারিদম",
        2,
        [
            "সূচকের নিয়ম",
            "সূচকের সরলীকরণ",
            "লগারিদম কী",
            "লগের সূত্র",
            "বৈজ্ঞানিক রূপ ও সাধারণ লগ",
        ],
    ),
    (
        5,
        "এক চলকের সমীকরণ",
        2,
        [
            "একঘাত সমীকরণ",
            "একঘাতের বাস্তব সমস্যা",
            "দ্বিঘাত সমীকরণ",
            "দ্বিঘাতের বাস্তব সমস্যা",
        ],
    ),
    (
        6,
        "রেখা, কোণ ও ত্রিভুজ",
        4,
        [
            "মৌলিক ধারণা",
            "সমান্তরাল রেখা ও কোণ",
            "ত্রিভুজের কোণ ও বাহু",
            "সর্বসমতা",
            "পিথাগোরাস",
        ],
    ),
    (
        7,
        "ব্যবহারিক জ্যামিতি",
        4,
        [
            "অঙ্কনের নিয়ম",
            "পরিসীমা দিয়ে ত্রিভুজ",
            "অন্যান্য শর্তে ত্রিভুজ",
            "চতুর্ভুজ অঙ্কন",
        ],
    ),
    (
        8,
        "বৃত্ত",
        3,
        [
            "জ্যা ও কেন্দ্র",
            "কেন্দ্রস্থ ও বৃত্তস্থ কোণ",
            "বৃত্তস্থ চতুর্ভুজ",
            "স্পর্শক",
            "বৃত্ত অঙ্কন",
            "বোর্ড প্রশ্ন",
        ],
    ),
    (
        9,
        "ত্রিকোণমিতিক অনুপাত",
        1,
        [
            "সমকোণী ত্রিভুজের বাহু",
            "ছয়টা অনুপাত",
            "অভেদ",
            "৩০°, ৪৫°, ৬০°",
            "০° ও ৯০°",
            "বোর্ড প্রশ্ন",
        ],
    ),
    (
        10,
        "দূরত্ব ও উচ্চতা",
        4,
        [
            "উন্নতি ও অবনতি কোণ",
            "এক ত্রিভুজের অঙ্ক",
            "দুই কোণের অঙ্ক",
            "বোর্ড প্রশ্ন",
        ],
    ),
    (
        11,
        "বীজগাণিতিক অনুপাত",
        2,
        [
            "অনুপাত",
            "সমানুপাতের ধর্ম",
            "ধারাবাহিক অনুপাত",
            "বাস্তব ভাগ-বাটোয়ারা",
            "বোর্ড প্রশ্ন",
        ],
    ),
    (
        12,
        "দুই চলকের সহসমীকরণ",
        2,
        [
            "সঙ্গতি ও সমাধান",
            "প্রতিস্থাপন",
            "অপনয়ন",
            "আড়গুণন ও লেখচিত্র",
            "বাস্তব সমস্যা",
        ],
    ),
    (
        13,
        "সসীম ধারা",
        3,
        [
            "অনুক্রম ও সমান্তর ধারা",
            "n-তম পদ",
            "সমষ্টি",
            "গুণোত্তর ধারা",
            "বাস্তব সমস্যা",
        ],
    ),
    (
        14,
        "অনুপাত, সদৃশতা, প্রতিসমতা",
        3,
        [
            "ত্রিভুজের অনুপাত উপপাদ্য",
            "সদৃশতা",
            "সদৃশ ত্রিভুজের ক্ষেত্রফল",
            "অনুপাতে রেখাংশ ভাগ",
            "প্রতিসমতা",
        ],
    ),
    (
        15,
        "ক্ষেত্রফল উপপাদ্য ও সম্পাদ্য",
        4,
        [
            "ক্ষেত্রফলের ধারণা",
            "মূল উপপাদ্য",
            "পিথাগোরাসের প্রমাণ",
            "সম্পাদ্য",
        ],
    ),
    (
        16,
        "পরিমিতি",
        3,
        [
            "ত্রিভুজ",
            "চতুর্ভুজ",
            "বহুভুজ",
            "বৃত্ত",
            "আয়তাকার ঘনবস্তু ও ঘনক",
            "বেলন",
            "বোর্ড প্রশ্ন",
        ],
    ),
    (
        17,
        "পরিসংখ্যান",
        1,
        [
            "গণসংখ্যা সারণি",
            "গড়",
            "মধ্যক",
            "প্রচুরক",
            "আয়তলেখ ও অজিভ রেখা",
        ],
    ),
]

# Publication order by phase (Sat, Mon, Wed at 19:00 Asia/Dhaka starting Jan 2, 2027)
PUBLISH_CHAPTER_ORDER = [3, 9, 17, 1, 2, 4, 5, 11, 12, 8, 13, 14, 16, 6, 7, 10, 15]

DEMO_QUIZZES: Dict[str, List[dict]] = {
    "ssc-math-c03-l01": [
        {
            "prompt": "(a + b)² এর সঠিক সূত্র কোনটি?",
            "options": ["a² + b²", "a² + 2ab + b²", "a² - 2ab + b²"],
            "correctIndex": 1,
            "explanation": "মাঝখানের 2ab পদটি কখনোই বাদ দেওয়া যাবে না।",
        },
        {
            "prompt": "a + b = 5 এবং ab = 6 হলে, a² + b² এর মান কত?",
            "options": ["13", "25", "19"],
            "correctIndex": 0,
            "explanation": "a² + b² = (a + b)² - 2ab = 25 - 12 = 13।",
        },
    ],
    "ssc-math-c03-l02": [
        {
            "prompt": "a³ + b³ এর উৎপাদক সূত্র কোনটি?",
            "options": [
                "(a + b)(a² - ab + b²)",
                "(a + b)(a² + ab + b²)",
                "(a - b)(a² + ab + b²)",
            ],
            "correctIndex": 0,
            "explanation": "a³ + b³ = (a + b)(a² - ab + b²) — দ্বিতীয় বন্ধনীতে -ab হয়।",
        }
    ],
}


def _generate_publish_dates(count: int) -> List[str]:
    """Generate Sat (5), Mon (0), Wed (2) 19:00+06:00 slots starting Jan 2, 2027."""
    slots: List[str] = []
    current = datetime(2027, 1, 2, 19, 0, 0)  # Saturday, Jan 2, 2027
    target_weekdays = {5, 0, 2}  # Sat, Mon, Wed
    while len(slots) < count:
        if current.weekday() in target_weekdays:
            slots.append(current.strftime("%Y-%m-%dT19:00:00+06:00"))
        current += timedelta(days=1)
    return slots


def seed_ssc_math_course(session: Session) -> None:
    course = session.exec(select(Course).where(Course.id == "ssc-general-math")).first()
    if not course:
        course = Course(
            id="ssc-general-math",
            title="SSC সাধারণ গণিত",
            curriculum_year=2026,
            price_bdt=2499,
        )
        session.add(course)
        session.commit()

    # Pre-compute publish dates in phase order
    chapter_map = {num: (title, phase, lessons) for num, title, phase, lessons in SSC_MATH_CHAPTERS}
    ordered_lesson_ids: List[str] = []
    for ch_num in PUBLISH_CHAPTER_ORDER:
        _, _, lessons = chapter_map[ch_num]
        for idx in range(1, len(lessons) + 1):
            ordered_lesson_ids.append(f"ssc-math-c{ch_num:02d}-l{idx:02d}")

    publish_slots = _generate_publish_dates(len(ordered_lesson_ids))
    publish_date_by_id = dict(zip(ordered_lesson_ids, publish_slots))

    for ch_num, ch_title, phase, lesson_titles in SSC_MATH_CHAPTERS:
        ch_id = f"ssc-math-c{ch_num:02d}"
        chapter = session.exec(select(Chapter).where(Chapter.id == ch_id)).first()
        if not chapter:
            chapter = Chapter(
                id=ch_id,
                course_id="ssc-general-math",
                number=ch_num,
                title=ch_title,
                phase=phase,
            )
            session.add(chapter)

        for idx, l_title in enumerate(lesson_titles, start=1):
            lesson_id = f"ssc-math-c{ch_num:02d}-l{idx:02d}"
            youtube_demo_map = {
                "ssc-math-c03-l01": "https://www.youtube.com/watch?v=KS_p5jwsof8",
                "ssc-math-c03-l02": "https://www.youtube.com/watch?v=IglLdi0gxQs",
                "ssc-math-c03-l03": "https://www.youtube.com/watch?v=4mS9kqLLwIg",
                "ssc-math-c03-l04": "https://www.youtube.com/watch?v=usSerMLy-_E",
                "ssc-math-c03-l05": "https://www.youtube.com/watch?v=pvXBF3Lz5h4",
                "ssc-math-c03-l06": "https://www.youtube.com/watch?v=_m9vPB5F5Bw",
                "ssc-math-c03-l07": "https://www.youtube.com/watch?v=HDHmPOwoYYE",
            }
            demo_video_url = youtube_demo_map.get(lesson_id)
            is_demo = demo_video_url is not None

            existing = session.exec(select(Lesson).where(Lesson.id == lesson_id)).first()
            if existing:
                if is_demo:
                    existing.title = l_title
                    existing.video_url = demo_video_url
                    existing.status = "published"
                    existing.is_free_preview = True
                    session.add(existing)
                continue

            lesson = Lesson(
                id=lesson_id,
                chapter_id=ch_id,
                order=idx,
                title=l_title,
                status="published" if is_demo else "planned",
                publish_at=publish_date_by_id.get(lesson_id),
                video_url=demo_video_url,
                duration_sec=180,
                is_free_preview=is_demo,
                curriculum_year=2026,
                quiz_json=DEMO_QUIZZES.get(lesson_id, []),
            )
            session.add(lesson)

    session.commit()
