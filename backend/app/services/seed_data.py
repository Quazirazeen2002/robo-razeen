from datetime import datetime, timedelta
from typing import Any, Dict, List

from sqlmodel import Session, select

from app.models import ModuleDeck, StudentAttempt, Subscription, User
from app.schemas import EightSlideDeckPayload


def _build_seed_decks() -> List[Dict[str, Any]]:
    return [
        {
            "slug": "class-9-physics-force-motion",
            "grade": 9,
            "subject_en": "Physics",
            "subject_bn": "পদার্থবিজ্ঞান",
            "chapter_no": 3,
            "title_en": "Force & Newton's Second Law",
            "title_bn": "বল ও নিউটনের দ্বিতীয় সূত্র",
            "subtitle_en": "Master F = ma, SI conversions, and SSC Creative Question (CQ) full-mark rubrics.",
            "subtitle_bn": "F = ma, SI একক রূপান্তর এবং এসএসসি সৃজনশীল (CQ) পূর্ণ নম্বরের কৌশল আয়ত্ত করো।",
            "board_weight_marks": 10,
            "estimated_minutes": 8,
            "difficulty": "core",
            "is_free_preview": True,
            "slides_payload": {
                "framework_name": {
                    "en": "4-Step Exam Weapon",
                    "bn": "৪-ধাপ পরীক্ষা অস্ত্র",
                },
                "exam_tip": {
                    "en": "In Dhaka & Rajshahi Board CQs, 65% of lost marks on F = ma come from forgetting to convert grams (g) to kilograms (kg) or km/h to m/s.",
                    "bn": "ঢাকা ও রাজশাহী বোর্ডের সৃজনশীল প্রশ্নে F = ma-এর ৬৫% নম্বর কাটা যায় গ্রাম (g)-কে কেজি (kg) বা km/h-কে m/s-এ রূপান্তর না করায়।",
                },
                "slides": [
                    {
                        "index": 1,
                        "slide_type": "hook",
                        "kicker": {"en": "SLIDE 1 · BOARD HOOK", "bn": "স্লাইড ১ · বোর্ড হুক"},
                        "title": {
                            "en": "Why does a loaded CNG need 3× more force than an empty rickshaw?",
                            "bn": "বোঝাই সিএনজি থামাতে খালি রিকশার চেয়ে ৩ গুণ বেশি বল লাগে কেন?",
                        },
                        "body": {
                            "en": "Every year, SSC Physics Chapter 3 carries a guaranteed 10-mark Creative Question (সৃজনশীল). You do not need a 45-minute video to master it — you need one clean mental model and our 4-Step Exam Weapon.",
                            "bn": "প্রতি বছর এসএসসি পদার্থবিজ্ঞান ৩য় অধ্যায় থেকে ১০ নম্বরের সৃজনশীল প্রশ্ন আসে। এটি আয়ত্ত করতে ৪৫ মিনিটের ভিডিও নয়, দরকার একটি পরিষ্কার মানসিক মডেল ও ৪-ধাপ পরীক্ষা অস্ত্র।",
                        },
                        "formula_latex": r"\vec{F} = m\vec{a} \quad \text{where } 1\text{ N} = 1\text{ kg}\cdot\text{m/s}^2",
                        "key_takeaway": {
                            "en": "Force is not speed. Force is what changes speed — proportional to both mass and acceleration.",
                            "bn": "বল মানে বেগ নয়। বল হলো যা বেগের পরিবর্তন ঘটায় — এটি ভর ও ত্বরণ উভয়ের সমানুপাতিক।",
                        },
                    },
                    {
                        "index": 2,
                        "slide_type": "concept_core",
                        "kicker": {"en": "SLIDE 2 · CORE PRINCIPLE", "bn": "স্লাইড ২ · মূল নীতি"},
                        "title": {
                            "en": "Newton's 2nd Law in One Breath",
                            "bn": "এক নিঃশ্বাসে নিউটনের দ্বিতীয় সূত্র",
                        },
                        "body": {
                            "en": "The rate of change of momentum of a body is directly proportional to the applied unbalanced force, and the change takes place in the direction of the force.",
                            "bn": "বস্তুর ভরবেগের পরিবর্তনের হার এর উপর প্রযুক্ত বলের সমানুপাতিক এবং বল যে দিকে ক্রিয়া করে ভরবেগের পরিবর্তনও সে দিকে ঘটে।",
                        },
                        "formula_latex": r"F = \frac{mv - mu}{t} = m\left(\frac{v - u}{t}\right) = ma",
                        "reveal_steps": [
                            {
                                "label": {"en": "Momentum (ভরবেগ)", "bn": "ভরবেগ (p)"},
                                "content": {
                                    "en": "Mass times velocity: a heavy truck moving slowly can have the same momentum as a fast cricket ball.",
                                    "bn": "ভর ও বেগের গুণফল: ধীরগতির ভারী ট্রাক ও দ্রুতগতির ক্রিকেট বলের ভরবেগ সমান হতে পারে।",
                                },
                                "formula_latex": r"p = mv \quad (\text{kg}\cdot\text{m/s})",
                            },
                            {
                                "label": {"en": "Net Unbalanced Force", "bn": "লব্ধি অসাম্য বল"},
                                "content": {
                                    "en": "If friction f opposes applied force F_app, always compute net force first: F_net = F_app - f.",
                                    "bn": "ঘর্ষণ বল f থাকলে আগে লব্ধি বল বের করো: F_net = F_app - f।",
                                },
                                "formula_latex": r"F_{\text{net}} = F_{\text{applied}} - f_{\text{friction}}",
                            },
                        ],
                    },
                    {
                        "index": 3,
                        "slide_type": "interactive_lab",
                        "kicker": {"en": "SLIDE 3 · INTERACTIVE LAB", "bn": "স্লাইড ৩ · ইন্টারেক্টিভ ল্যাব"},
                        "title": {
                            "en": "Feel F = ma Live: Push the Crate",
                            "bn": "হাতে-কলমে F = ma: বাক্সে বল প্রয়োগ করো",
                        },
                        "body": {
                            "en": "Drag the Mass and Applied Force sliders below. Watch how the acceleration vector and equation update instantaneously without downloading a single MB of video.",
                            "bn": "নিচের ভর ও প্রযুক্ত বলের স্লাইডার সরাও। কোনো ভিডিও ছাড়াই দেখো কীভাবে ত্বরণের ভেক্টর ও সমীকরণ তাৎক্ষণিক বদলে যায়।",
                        },
                        "lab_config": {
                            "lab_type": "newton_second_law",
                            "formula_template": r"a = \frac{F}{m}",
                            "output_label": {"en": "Acceleration (a)", "bn": "ত্বরণ (a)"},
                            "output_unit": "m/s²",
                            "sliders": [
                                {
                                    "key": "mass",
                                    "label": {"en": "Mass (m)", "bn": "ভর (m)"},
                                    "unit": "kg",
                                    "min_val": 1,
                                    "max_val": 20,
                                    "step": 1,
                                    "default_val": 5,
                                },
                                {
                                    "key": "force",
                                    "label": {"en": "Net Force (F)", "bn": "লব্ধি বল (F)"},
                                    "unit": "N",
                                    "min_val": 5,
                                    "max_val": 100,
                                    "step": 5,
                                    "default_val": 30,
                                },
                            ],
                            "insight_prompt": {
                                "en": "Try doubling Mass while keeping Force fixed — notice acceleration drops by exactly half!",
                                "bn": "বল স্থির রেখে ভর দ্বিগুণ করে দেখো — ত্বরণ ঠিক অর্ধেক হয়ে যাচ্ছে!",
                            },
                        },
                    },
                    {
                        "index": 4,
                        "slide_type": "weapon_decode",
                        "kicker": {"en": "SLIDE 4 · WEAPON STEP 1", "bn": "স্লাইড ৪ · অস্ত্র ধাপ ১"},
                        "title": {
                            "en": "Step 1: Decode & SI Convert",
                            "bn": "ধাপ ১: তথ্য ছাঁকনি ও SI রূপান্তর",
                        },
                        "body": {
                            "en": "Board CQ Stem: A 500 g toy car starts from rest and reaches 36 km/h in 5 s. Find the net force acting on it. Tap each row to unfold the SI conversion.",
                            "bn": "বোর্ড উদ্দীপক: 500 g ভরের একটি খেলনা গাড়ি স্থির অবস্থা থেকে 5 s-এ 36 km/h বেগ প্রাপ্ত হয়। প্রযুক্ত লব্ধি বল কত? প্রতিটি ধাপে ট্যাপ করো।",
                        },
                        "reveal_steps": [
                            {
                                "label": {"en": "Convert Mass (g → kg)", "bn": "ভর রূপান্তর (g → kg)"},
                                "content": {
                                    "en": "Divide grams by 1000. Never plug 500 directly into F = ma!",
                                    "bn": "গ্রামকে 1000 দিয়ে ভাগ করো। কখনোই সরাসরি 500 বসাবে না!",
                                },
                                "formula_latex": r"m = 500\text{ g} = \frac{500}{1000}\text{ kg} = 0.5\text{ kg}",
                                "marks_badge": "1 Mark",
                            },
                            {
                                "label": {"en": "Convert Velocity (km/h → m/s)", "bn": "বেগ রূপান্তর (km/h → m/s)"},
                                "content": {
                                    "en": "Divide km/h by 3.6 (or multiply by 1000/3600).",
                                    "bn": "km/h-কে 3.6 দিয়ে ভাগ করো (অথবা 1000/3600 দিয়ে গুণ করো)।",
                                },
                                "formula_latex": r"u = 0\text{ m/s}, \quad v = \frac{36}{3.6} = 10\text{ m/s}, \quad t = 5\text{ s}",
                                "marks_badge": "1 Mark",
                            },
                        ],
                    },
                    {
                        "index": 5,
                        "slide_type": "weapon_law",
                        "kicker": {"en": "SLIDE 5 · WEAPON STEP 2", "bn": "স্লাইড ৫ · অস্ত্র ধাপ ২"},
                        "title": {
                            "en": "Step 2: Lock the Law",
                            "bn": "ধাপ ২: সঠিক সূত্র লক করো",
                        },
                        "body": {
                            "en": "Look at your decoded symbols: m, u, v, t are known; F is unknown. Which exact NCTB formula bridges them cleanly without extra steps?",
                            "bn": "তোমার প্রাপ্ত রাশিগুলো দেখো: m, u, v, t জানা আছে; F অজানা। কোন এনসিটিবি সূত্র সরাসরি এদের যুক্ত করে?",
                        },
                        "formula_latex": r"a = \frac{v - u}{t} \quad \Longrightarrow \quad F = m\left(\frac{v - u}{t}\right)",
                        "key_takeaway": {
                            "en": "Writing the general formula cleanly before substituting numbers secures 1 guaranteed rubric mark even if you make an arithmetic slip later.",
                            "bn": "মান বসানোর আগে মূল সূত্র স্পষ্টভাবে লিখলে পরবর্তীতে হিসাবের ভুল হলেও ১ নম্বর নিশ্চিত থাকে।",
                        },
                    },
                    {
                        "index": 6,
                        "slide_type": "weapon_execute",
                        "kicker": {"en": "SLIDE 6 · WEAPON STEP 3", "bn": "স্লাইড ৬ · অস্ত্র ধাপ ৩"},
                        "title": {
                            "en": "Step 3: Execute & Mark Rubric (গ — 3 Marks)",
                            "bn": "ধাপ ৩: সমাধান ও নম্বর বণ্টন (গ — ৩ নম্বর)",
                        },
                        "body": {
                            "en": "Tap through how an SSC Board Examiner awards all 3 out of 3 marks on question (গ):",
                            "bn": "বোর্ড পরীক্ষক কীভাবে (গ) প্রশ্নে পূর্ণ ৩ নম্বর দেন তা ধাপে ধাপে খুলে দেখো:",
                        },
                        "reveal_steps": [
                            {
                                "label": {"en": "Compute Acceleration", "bn": "ত্বরণ নির্ণয়"},
                                "content": {
                                    "en": "Substitute SI values with units.",
                                    "bn": "SI এককে মান বসাও।",
                                },
                                "formula_latex": r"a = \frac{10 - 0}{5} = 2\text{ m/s}^2",
                                "marks_badge": "1/3",
                            },
                            {
                                "label": {"en": "Compute Net Force", "bn": "লব্ধি বল নির্ণয়"},
                                "content": {
                                    "en": "Multiply mass in kg by acceleration in m/s².",
                                    "bn": "কেজি এককের ভরকে ত্বরণ দিয়ে গুণ করো।",
                                },
                                "formula_latex": r"F = 0.5\text{ kg} \times 2\text{ m/s}^2 = 1\text{ N}",
                                "marks_badge": "2/3",
                            },
                            {
                                "label": {"en": "Final Answer Statement", "bn": "চূড়ান্ত উত্তর বাক্য"},
                                "content": {
                                    "en": "Always conclude with the unit N (Newton). Missing unit costs 0.5–1 mark.",
                                    "bn": "শেষে অবশ্যই একক N (নিউটন) লিখবে। একক না লিখলে ০.৫–১ নম্বর কাটা যায়।",
                                },
                                "formula_latex": r"\therefore \text{Net Force } F = 1\text{ N}",
                                "marks_badge": "3/3 Full",
                            },
                        ],
                    },
                    {
                        "index": 7,
                        "slide_type": "trap_shield",
                        "kicker": {"en": "SLIDE 7 · WEAPON STEP 4", "bn": "স্লাইড ৭ · অস্ত্র ধাপ ৪"},
                        "title": {
                            "en": "Step 4: Trap Shield — Spot the Board Trap",
                            "bn": "ধাপ ৪: ফাঁদ বর্ম — বোর্ডের ফাঁদ চিহ্নিত করো",
                        },
                        "body": {
                            "en": "Tap each student answer card below to inspect whether it contains a fatal board exam trap or is clean.",
                            "bn": "নিচের প্রতিটি শিক্ষার্থীর সমাধান কার্ডে ট্যাপ করে যাচাই করো কোনটিতে বোর্ড পরীক্ষার ফাঁদ রয়েছে।",
                        },
                        "trap_cards": [
                            {
                                "id": "trap-unit-g",
                                "mistake_type": "unit",
                                "student_work": {
                                    "en": "Mass = 250 g, a = 4 m/s² → F = 250 × 4 = 1000 N",
                                    "bn": "ভর = 250 g, a = 4 m/s² → F = 250 × 4 = 1000 N",
                                },
                                "formula_latex": r"F = 250 \times 4 = 1000\text{ N}",
                                "is_trap": True,
                                "explanation": {
                                    "en": "UNIT TRAP! 250 g = 0.25 kg. Correct answer is 0.25 × 4 = 1 N.",
                                    "bn": "এককের ফাঁদ! 250 g = 0.25 kg। সঠিক উত্তর 0.25 × 4 = 1 N।",
                                },
                            },
                            {
                                "id": "trap-friction-sign",
                                "mistake_type": "concept",
                                "student_work": {
                                    "en": "Applied force 20 N, friction 5 N → F_net = 20 + 5 = 25 N",
                                    "bn": "প্রযুক্ত বল 20 N, ঘর্ষণ 5 N → F_net = 20 + 5 = 25 N",
                                },
                                "formula_latex": r"F_{\text{net}} = 20 + 5 = 25\text{ N}",
                                "is_trap": True,
                                "explanation": {
                                    "en": "CONCEPT TRAP! Friction opposes motion, so F_net = 20 − 5 = 15 N.",
                                    "bn": "ধারণার ফাঁদ! ঘর্ষণ বল গতির বিপরীতে কাজ করে, তাই F_net = 20 − 5 = 15 N।",
                                },
                            },
                            {
                                "id": "trap-clean-si",
                                "mistake_type": "formula",
                                "student_work": {
                                    "en": "m = 2 kg, u = 0, v = 12 m/s, t = 3 s → F = 2 × (12−0)/3 = 8 N",
                                    "bn": "m = 2 kg, u = 0, v = 12 m/s, t = 3 s → F = 2 × (12−0)/3 = 8 N",
                                },
                                "formula_latex": r"F = 2 \times \frac{12 - 0}{3} = 8\text{ N}",
                                "is_trap": False,
                                "explanation": {
                                    "en": "CLEAN! All quantities are in SI units and the formula is applied accurately.",
                                    "bn": "সঠিক! সব রাশি SI এককে আছে এবং সূত্রটি নির্ভুলভাবে প্রয়োগ করা হয়েছে।",
                                },
                            },
                        ],
                    },
                    {
                        "index": 8,
                        "slide_type": "board_checkpoint",
                        "kicker": {"en": "SLIDE 8 · DIAGNOSTIC CHECKPOINT", "bn": "স্লাইড ৮ · ডায়াগনস্টিক চেকপয়েন্ট"},
                        "title": {
                            "en": "3-Question Board Diagnostic",
                            "bn": "৩-প্রশ্নের বোর্ড ডায়াগনস্টিক",
                        },
                        "body": {
                            "en": "Answer these 3 targeted questions. Our diagnostic engine will pinpoint whether you need a 90-second drill on Units, Concepts, or Formulas.",
                            "bn": "এই ৩টি প্রশ্নের উত্তর দাও। আমাদের ডায়াগনস্টিক ইঞ্জিন নির্ণয় করবে তোমার একক, ধারণা নাকি সূত্রে ৯০ সেকেন্ডের অনুশীলন দরকার।",
                        },
                        "checkpoint_questions": [
                            {
                                "id": "q-unit-1",
                                "error_category": "unit",
                                "prompt": {
                                    "en": "A 400 g ball accelerates at 5 m/s². What is the net force?",
                                    "bn": "400 g ভরের একটি বল 5 m/s² ত্বরণে চলে। প্রযুক্ত বল কত?",
                                },
                                "formula_latex": r"m = 400\text{ g}, \quad a = 5\text{ m/s}^2",
                                "options": [
                                    {"en": "2000 N", "bn": "2000 N"},
                                    {"en": "2 N", "bn": "2 N"},
                                    {"en": "20 N", "bn": "20 N"},
                                    {"en": "0.2 N", "bn": "0.2 N"},
                                ],
                                "correct_index": 1,
                                "explanation": {
                                    "en": "400 g = 0.4 kg, so F = 0.4 × 5 = 2 N.",
                                    "bn": "400 g = 0.4 kg, তাই F = 0.4 × 5 = 2 N।",
                                },
                            },
                            {
                                "id": "q-concept-1",
                                "error_category": "concept",
                                "prompt": {
                                    "en": "A 3 kg block is pushed with 18 N while 6 N friction opposes it. What is its acceleration?",
                                    "bn": "3 kg ভরের ব্লকে 18 N বল প্রয়োগ করা হলো যেখানে 6 N ঘর্ষণ বল বাধা দেয়। ত্বরণ কত?",
                                },
                                "formula_latex": r"F_{\text{app}} = 18\text{ N}, \quad f = 6\text{ N}, \quad m = 3\text{ kg}",
                                "options": [
                                    {"en": "8 m/s²", "bn": "8 m/s²"},
                                    {"en": "6 m/s²", "bn": "6 m/s²"},
                                    {"en": "4 m/s²", "bn": "4 m/s²"},
                                    {"en": "2 m/s²", "bn": "2 m/s²"},
                                ],
                                "correct_index": 2,
                                "explanation": {
                                    "en": "Net force = 18 − 6 = 12 N. Acceleration a = 12 / 3 = 4 m/s².",
                                    "bn": "লব্ধি বল = 18 − 6 = 12 N। ত্বরণ a = 12 / 3 = 4 m/s²।",
                                },
                            },
                            {
                                "id": "q-formula-1",
                                "error_category": "formula",
                                "prompt": {
                                    "en": "A 4 kg object changes velocity from 2 m/s to 10 m/s in 4 s. Find the applied force.",
                                    "bn": "4 kg ভরের বস্তুর বেগ 4 s-এ 2 m/s থেকে 10 m/s হলে প্রযুক্ত বল কত?",
                                },
                                "formula_latex": r"m = 4\text{ kg}, \quad u = 2, \quad v = 10, \quad t = 4\text{ s}",
                                "options": [
                                    {"en": "8 N", "bn": "8 N"},
                                    {"en": "10 N", "bn": "10 N"},
                                    {"en": "12 N", "bn": "12 N"},
                                    {"en": "32 N", "bn": "32 N"},
                                ],
                                "correct_index": 0,
                                "explanation": {
                                    "en": "a = (10 − 2)/4 = 2 m/s², so F = 4 × 2 = 8 N.",
                                    "bn": "a = (10 − 2)/4 = 2 m/s², তাই F = 4 × 2 = 8 N।",
                                },
                            },
                        ],
                    },
                ],
                "weakness_drills": {
                    "unit": [
                        {
                            "id": "drill-u1",
                            "error_category": "unit",
                            "prompt": {
                                "en": "Convert 72 km/h to m/s instantly:",
                                "bn": "72 km/h-কে দ্রুত m/s-এ রূপান্তর করো:",
                            },
                            "formula_latex": r"72\text{ km/h} \div 3.6 = \, ?",
                            "options": [
                                {"en": "10 m/s", "bn": "10 m/s"},
                                {"en": "20 m/s", "bn": "20 m/s"},
                                {"en": "25 m/s", "bn": "25 m/s"},
                            ],
                            "correct_index": 1,
                            "explanation": {
                                "en": "72 ÷ 3.6 = 20 m/s.",
                                "bn": "72 ÷ 3.6 = 20 m/s।",
                            },
                        },
                        {
                            "id": "drill-u2",
                            "error_category": "unit",
                            "prompt": {
                                "en": "What is 750 g in SI kilograms?",
                                "bn": "SI এককে 750 g সমান কত kg?",
                            },
                            "formula_latex": r"\frac{750}{1000}\text{ kg}",
                            "options": [
                                {"en": "7.5 kg", "bn": "7.5 kg"},
                                {"en": "0.75 kg", "bn": "0.75 kg"},
                                {"en": "0.075 kg", "bn": "0.075 kg"},
                            ],
                            "correct_index": 1,
                            "explanation": {
                                "en": "Divide by 1000: 750 g = 0.75 kg.",
                                "bn": "1000 দিয়ে ভাগ করলে 750 g = 0.75 kg।",
                            },
                        },
                    ],
                    "concept": [
                        {
                            "id": "drill-c1",
                            "error_category": "concept",
                            "prompt": {
                                "en": "If a car moves at constant velocity 15 m/s, what is the net force on it?",
                                "bn": "একটি গাড়ি 15 m/s সমবেগে চললে এর উপর লব্ধি বল কত?",
                            },
                            "formula_latex": r"v = \text{const} \implies a = 0",
                            "options": [
                                {"en": "0 N", "bn": "0 N"},
                                {"en": "15 N", "bn": "15 N"},
                                {"en": "Depends on mass", "bn": "ভরের উপর নির্ভরশীল"},
                            ],
                            "correct_index": 0,
                            "explanation": {
                                "en": "Constant velocity means a = 0, so F_net = m × 0 = 0 N.",
                                "bn": "সমবেগে ত্বরণ a = 0, তাই লব্ধি বল F_net = 0 N।",
                            },
                        },
                        {
                            "id": "drill-c2",
                            "error_category": "concept",
                            "prompt": {
                                "en": "If you double the net force on the same object, acceleration:",
                                "bn": "একই বস্তুতে লব্ধি বল দ্বিগুণ করলে ত্বরণ:",
                            },
                            "formula_latex": r"a \propto F",
                            "options": [
                                {"en": "Halves", "bn": "অর্ধেক হয়"},
                                {"en": "Doubles", "bn": "দ্বিগুণ হয়"},
                                {"en": "Stays the same", "bn": "অপরিবর্তিত থাকে"},
                            ],
                            "correct_index": 1,
                            "explanation": {
                                "en": "For fixed mass, a = F/m is directly proportional to F.",
                                "bn": "ভর স্থির থাকলে ত্বরণ বলের সমানুপাতিক, তাই দ্বিগুণ হয়।",
                            },
                        },
                    ],
                    "formula": [
                        {
                            "id": "drill-f1",
                            "error_category": "formula",
                            "prompt": {
                                "en": "Rearrange F = m(v − u)/t to solve for final velocity v:",
                                "bn": "F = m(v − u)/t থেকে শেষ বেগ v-এর সূত্র কোনটি?",
                            },
                            "formula_latex": r"F = \frac{m(v - u)}{t}",
                            "options": [
                                {"en": "v = u + (Ft)/m", "bn": "v = u + (Ft)/m"},
                                {"en": "v = u − (Ft)/m", "bn": "v = u − (Ft)/m"},
                                {"en": "v = (Fm)/t + u", "bn": "v = (Fm)/t + u"},
                            ],
                            "correct_index": 0,
                            "explanation": {
                                "en": "Ft = m(v − u) → Ft/m = v − u → v = u + Ft/m.",
                                "bn": "Ft = m(v − u) → Ft/m = v − u → v = u + Ft/m।",
                            },
                        },
                        {
                            "id": "drill-f2",
                            "error_category": "formula",
                            "prompt": {
                                "en": "Which formula correctly gives mass from force and acceleration?",
                                "bn": "বল ও ত্বরণ থেকে ভর নির্ণয়ের সঠিক সূত্র কোনটি?",
                            },
                            "formula_latex": r"F = ma",
                            "options": [
                                {"en": "m = F × a", "bn": "m = F × a"},
                                {"en": "m = F / a", "bn": "m = F / a"},
                                {"en": "m = a / F", "bn": "m = a / F"},
                            ],
                            "correct_index": 1,
                            "explanation": {
                                "en": "Dividing both sides of F = ma by a gives m = F / a.",
                                "bn": "F = ma-এর উভয় পক্ষকে a দিয়ে ভাগ করলে m = F / a পাওয়া যায়।",
                            },
                        },
                    ],
                },
            },
        },
        {
            "slug": "class-10-physics-current-electricity",
            "grade": 10,
            "subject_en": "Physics",
            "subject_bn": "পদার্থবিজ্ঞান",
            "chapter_no": 11,
            "title_en": "Ohm's Law & Circuit Mastery",
            "title_bn": "ওহমের সূত্র ও বর্তনী বিশ্লেষণ",
            "subtitle_en": "Interactive V = IR simulator, series-parallel traps, and SSC Board CQ rubrics.",
            "subtitle_bn": "ইন্টারেক্টিভ V = IR সিমুলেটর, শ্রেণি-সমান্তরাল ফাঁদ এবং এসএসসি সৃজনশীল কৌশল।",
            "board_weight_marks": 10,
            "estimated_minutes": 8,
            "difficulty": "core",
            "is_free_preview": True,
            "slides_payload": {
                "framework_name": {
                    "en": "4-Step Exam Weapon",
                    "bn": "৪-ধাপ পরীক্ষা অস্ত্র",
                },
                "exam_tip": {
                    "en": "In SSC Chapter 11 CQs, always compute equivalent resistance Rp by inverting at the final step: Rp = 1 / (1/R1 + 1/R2).",
                    "bn": "এসএসসি ১১শ অধ্যায়ের সৃজনশীলে সমান্তরাল তুল্য রোধ Rp বের করার শেষ ধাপে অবশ্যই ব্যস্তানুপাত উল্টে নেবে।",
                },
                "slides": [
                    {
                        "index": 1,
                        "slide_type": "hook",
                        "kicker": {"en": "SLIDE 1 · BOARD HOOK", "bn": "স্লাইড ১ · বোর্ড হুক"},
                        "title": {
                            "en": "Why do household fans and lights use parallel circuits instead of series?",
                            "bn": "বাসাবাড়ির ফ্যান ও বাতি শ্রেণি সংযোগের বদলে সমান্তরালে লাগানো হয় কেন?",
                        },
                        "body": {
                            "en": "Chapter 11 (Current Electricity) appears in almost every SSC Physics board paper. Master V = IR with live interactive sliders and zero video buffering.",
                            "bn": "চল তড়িৎ অধ্যায় থেকে প্রায় প্রতিটি এসএসসি বোর্ড পরীক্ষায় প্রশ্ন আসে। কোনো ভিডিও বাফারিং ছাড়াই ইন্টারেক্টিভ স্লাইডারে V = IR আয়ত্ত করো।",
                        },
                        "formula_latex": r"V = IR \quad \Longleftrightarrow \quad I = \frac{V}{R}",
                        "key_takeaway": {
                            "en": "Voltage pushes, resistance opposes, and current is the resulting flow.",
                            "bn": "বিভব পার্থক্য ধাক্কা দেয়, রোধ বাধা দেয়, আর তড়িৎ প্রবাহ হলো ফলাফল।",
                        },
                    },
                    {
                        "index": 2,
                        "slide_type": "concept_core",
                        "kicker": {"en": "SLIDE 2 · CORE PRINCIPLE", "bn": "স্লাইড ২ · মূল নীতি"},
                        "title": {
                            "en": "Ohm's Law at Constant Temperature",
                            "bn": "স্থির তাপমাত্রায় ওহমের সূত্র",
                        },
                        "body": {
                            "en": "At constant temperature, the current flowing through a conductor is directly proportional to the potential difference across its two ends.",
                            "bn": "তাপমাত্রা স্থির থাকলে কোনো নির্দিষ্ট পরিবাহকের মধ্য দিয়ে প্রবাহিত তড়িৎ প্রবাহ এর দুই প্রান্তের বিভব পার্থক্যের সমানুপাতিক।",
                        },
                        "formula_latex": r"I \propto V \implies V = IR \quad (1\text{ A} = 1\text{ V}/\Omega)",
                        "reveal_steps": [
                            {
                                "label": {"en": "Series Equivalent (শ্রেণি)", "bn": "শ্রেণি তুল্য রোধ"},
                                "content": {
                                    "en": "Same current flows through every resistor; resistances add directly.",
                                    "bn": "প্রতিটি রোধের মধ্য দিয়ে একই প্রবাহ যায়; রোধ সরাসরি যোগ হয়।",
                                },
                                "formula_latex": r"R_s = R_1 + R_2 + R_3",
                            },
                            {
                                "label": {"en": "Parallel Equivalent (সমান্তরাল)", "bn": "সমান্তরাল তুল্য রোধ"},
                                "content": {
                                    "en": "Same voltage across each branch; total resistance is smaller than the smallest branch.",
                                    "bn": "প্রতিটি শাখায় বিভব পার্থক্য সমান; তুল্য রোধ ক্ষুদ্রতম রোধের চেয়েও কম।",
                                },
                                "formula_latex": r"\frac{1}{R_p} = \frac{1}{R_1} + \frac{1}{R_2}",
                            },
                        ],
                    },
                    {
                        "index": 3,
                        "slide_type": "interactive_lab",
                        "kicker": {"en": "SLIDE 3 · INTERACTIVE LAB", "bn": "স্লাইড ৩ · ইন্টারেক্টিভ ল্যাব"},
                        "title": {
                            "en": "Live Circuit Bench: Tune Voltage & Resistance",
                            "bn": "লাইভ বর্তনী বেঞ্চ: বিভব ও রোধ পরিবর্তন করো",
                        },
                        "body": {
                            "en": "Adjust Battery Voltage (V) and Resistance (R) to observe real-time Current (I) and bulb brightness.",
                            "bn": "ব্যাটারির বিভব (V) ও রোধ (R) বদলে তাৎক্ষণিক তড়িৎ প্রবাহ (I) ও বাতির উজ্জ্বলতা পর্যবেক্ষণ করো।",
                        },
                        "lab_config": {
                            "lab_type": "ohms_law",
                            "formula_template": r"I = \frac{V}{R}",
                            "output_label": {"en": "Current (I)", "bn": "তড়িৎ প্রবাহ (I)"},
                            "output_unit": "A",
                            "sliders": [
                                {
                                    "key": "voltage",
                                    "label": {"en": "Voltage (V)", "bn": "বিভব পার্থক্য (V)"},
                                    "unit": "V",
                                    "min_val": 3,
                                    "max_val": 24,
                                    "step": 3,
                                    "default_val": 12,
                                },
                                {
                                    "key": "resistance",
                                    "label": {"en": "Resistance (R)", "bn": "রোধ (R)"},
                                    "unit": "Ω",
                                    "min_val": 2,
                                    "max_val": 20,
                                    "step": 2,
                                    "default_val": 6,
                                },
                            ],
                            "insight_prompt": {
                                "en": "Keep Voltage at 12 V and double Resistance from 6 Ω to 12 Ω — current drops cleanly in half.",
                                "bn": "বিভব 12 V রেখে রোধ 6 Ω থেকে 12 Ω করো — তড়িৎ প্রবাহ ঠিক অর্ধেক হয়ে যাবে।",
                            },
                        },
                    },
                    {
                        "index": 4,
                        "slide_type": "weapon_decode",
                        "kicker": {"en": "SLIDE 4 · WEAPON STEP 1", "bn": "স্লাইড ৪ · অস্ত্র ধাপ ১"},
                        "title": {
                            "en": "Step 1: Decode & SI Convert",
                            "bn": "ধাপ ১: তথ্য ছাঁকনি ও SI রূপান্তর",
                        },
                        "body": {
                            "en": "Board Stem: A 12 V battery drives two 6 Ω resistors connected in parallel, with an ammeter reading in mA. Decode first:",
                            "bn": "বোর্ড উদ্দীপক: একটি 12 V ব্যাটারির সাথে দুটি 6 Ω রোধ সমান্তরালে যুক্ত। মূল প্রবাহ নির্ণয় করো:",
                        },
                        "reveal_steps": [
                            {
                                "label": {"en": "Identify Given SI Values", "bn": "প্রদত্ত SI মান"},
                                "content": {
                                    "en": "Voltage V = 12 V, R1 = 6 Ω, R2 = 6 Ω (parallel).",
                                    "bn": "বিভব V = 12 V, R1 = 6 Ω, R2 = 6 Ω (সমান্তরাল)।",
                                },
                                "formula_latex": r"V = 12\text{ V}, \quad R_1 = R_2 = 6\,\Omega",
                                "marks_badge": "1 Mark",
                            },
                            {
                                "label": {"en": "Watch Milli-Units", "bn": "মিলি-একক সতর্কতা"},
                                "content": {
                                    "en": "If current is given in mA, divide by 1000 to convert to Amperes (A).",
                                    "bn": "প্রবাহ mA-তে থাকলে 1000 দিয়ে ভাগ করে অ্যাম্পিয়ার (A) করো।",
                                },
                                "formula_latex": r"1\text{ mA} = 10^{-3}\text{ A}",
                                "marks_badge": "SI Check",
                            },
                        ],
                    },
                    {
                        "index": 5,
                        "slide_type": "weapon_law",
                        "kicker": {"en": "SLIDE 5 · WEAPON STEP 2", "bn": "স্লাইড ৫ · অস্ত্র ধাপ ২"},
                        "title": {
                            "en": "Step 2: Lock the Law",
                            "bn": "ধাপ ২: সঠিক সূত্র লক করো",
                        },
                        "body": {
                            "en": "First reduce the parallel branch to Rp, then apply Ohm's law for total circuit current.",
                            "bn": "আগে সমান্তরাল শাখার তুল্য রোধ Rp বের করো, তারপর ওহমের সূত্রে মোট প্রবাহ বের করো।",
                        },
                        "formula_latex": r"\frac{1}{R_p} = \frac{1}{R_1} + \frac{1}{R_2}, \qquad I = \frac{V}{R_p}",
                    },
                    {
                        "index": 6,
                        "slide_type": "weapon_execute",
                        "kicker": {"en": "SLIDE 6 · WEAPON STEP 3", "bn": "স্লাইড ৬ · অস্ত্র ধাপ ৩"},
                        "title": {
                            "en": "Step 3: Execute & Mark Rubric",
                            "bn": "ধাপ ৩: সমাধান ও নম্বর বণ্টন",
                        },
                        "body": {
                            "en": "Step through the 3-mark SSC Board rubric cleanly:",
                            "bn": "এসএসসি বোর্ডের ৩ নম্বরের পূর্ণ সমাধান ধাপে ধাপে দেখো:",
                        },
                        "reveal_steps": [
                            {
                                "label": {"en": "Equivalent Resistance Rp", "bn": "তুল্য রোধ Rp"},
                                "content": {
                                    "en": "Invert the sum at the end!",
                                    "bn": "শেষে অবশ্যই উল্টে দাও!",
                                },
                                "formula_latex": r"\frac{1}{R_p} = \frac{1}{6} + \frac{1}{6} = \frac{2}{6} \implies R_p = 3\,\Omega",
                                "marks_badge": "2/3",
                            },
                            {
                                "label": {"en": "Total Current I", "bn": "মোট তড়িৎ প্রবাহ I"},
                                "content": {
                                    "en": "Divide voltage by equivalent resistance.",
                                    "bn": "বিভবকে তুল্য রোধ দিয়ে ভাগ করো।",
                                },
                                "formula_latex": r"I = \frac{12\text{ V}}{3\,\Omega} = 4\text{ A}",
                                "marks_badge": "3/3 Full",
                            },
                        ],
                    },
                    {
                        "index": 7,
                        "slide_type": "trap_shield",
                        "kicker": {"en": "SLIDE 7 · WEAPON STEP 4", "bn": "স্লাইড ৭ · অস্ত্র ধাপ ৪"},
                        "title": {
                            "en": "Step 4: Trap Shield — Circuit Traps",
                            "bn": "ধাপ ৪: ফাঁদ বর্ম — বর্তনীর ফাঁদ",
                        },
                        "body": {
                            "en": "Inspect each card to catch the classic SSC electricity blunders.",
                            "bn": "প্রতিটি কার্ডে ট্যাপ করে এসএসসি চল তড়িতের সাধারণ ভুল ধরো।",
                        },
                        "trap_cards": [
                            {
                                "id": "trap-invert",
                                "mistake_type": "formula",
                                "student_work": {
                                    "en": "1/Rp = 1/4 + 1/4 = 2/4 = 0.5 → Therefore Rp = 0.5 Ω",
                                    "bn": "1/Rp = 1/4 + 1/4 = 2/4 = 0.5 → অতএব Rp = 0.5 Ω",
                                },
                                "formula_latex": r"R_p = 0.5\,\Omega \text{ (Forgot invert!)}",
                                "is_trap": True,
                                "explanation": {
                                    "en": "FORMULA TRAP! 1/Rp = 0.5 means Rp = 1 / 0.5 = 2 Ω.",
                                    "bn": "সূত্রের ফাঁদ! 1/Rp = 0.5 হলে Rp = 1 / 0.5 = 2 Ω হবে।",
                                },
                            },
                            {
                                "id": "trap-ma",
                                "mistake_type": "unit",
                                "student_work": {
                                    "en": "I = 500 mA, R = 10 Ω → V = 500 × 10 = 5000 V",
                                    "bn": "I = 500 mA, R = 10 Ω → V = 500 × 10 = 5000 V",
                                },
                                "formula_latex": r"V = 500 \times 10 = 5000\text{ V}",
                                "is_trap": True,
                                "explanation": {
                                    "en": "UNIT TRAP! 500 mA = 0.5 A, so V = 0.5 × 10 = 5 V.",
                                    "bn": "এককের ফাঁদ! 500 mA = 0.5 A, তাই V = 0.5 × 10 = 5 V।",
                                },
                            },
                        ],
                    },
                    {
                        "index": 8,
                        "slide_type": "board_checkpoint",
                        "kicker": {"en": "SLIDE 8 · DIAGNOSTIC CHECKPOINT", "bn": "স্লাইড ৮ · ডায়াগনস্টিক চেকপয়েন্ট"},
                        "title": {
                            "en": "3-Question Circuit Diagnostic",
                            "bn": "৩-প্রশ্নের বর্তনী ডায়াগনস্টিক",
                        },
                        "body": {
                            "en": "Complete this quick diagnostic to generate your tailored 90-second drill.",
                            "bn": "তোমার জন্য ৯০ সেকেন্ডের অনুশীলন তৈরি করতে এই ৩টি প্রশ্নের উত্তর দাও।",
                        },
                        "checkpoint_questions": [
                            {
                                "id": "elec-u1",
                                "error_category": "unit",
                                "prompt": {
                                    "en": "A 200 mA current flows through a 15 Ω resistor. Find voltage V:",
                                    "bn": "15 Ω রোধের মধ্য দিয়ে 200 mA প্রবাহ গেলে বিভব পার্থক্য কত?",
                                },
                                "formula_latex": r"I = 200\text{ mA}, \quad R = 15\,\Omega",
                                "options": [
                                    {"en": "3000 V", "bn": "3000 V"},
                                    {"en": "3 V", "bn": "3 V"},
                                    {"en": "30 V", "bn": "30 V"},
                                ],
                                "correct_index": 1,
                                "explanation": {
                                    "en": "200 mA = 0.2 A → V = 0.2 × 15 = 3 V.",
                                    "bn": "200 mA = 0.2 A → V = 0.2 × 15 = 3 V।",
                                },
                            },
                            {
                                "id": "elec-c1",
                                "error_category": "concept",
                                "prompt": {
                                    "en": "Adding another parallel branch to a circuit causes total equivalent resistance to:",
                                    "bn": "বর্তনীতে আরেকটি সমান্তরাল শাখা যোগ করলে মোট তুল্য রোধ:",
                                },
                                "options": [
                                    {"en": "Increase", "bn": "বৃদ্ধি পায়"},
                                    {"en": "Decrease", "bn": "হ্রাস পায়"},
                                    {"en": "Remain unchanged", "bn": "অপরিবর্তিত থাকে"},
                                ],
                                "correct_index": 1,
                                "explanation": {
                                    "en": "More parallel paths allow more total current, lowering equivalent resistance.",
                                    "bn": "বেশি সমান্তরাল পথ থাকলে মোট প্রবাহ বাড়ে এবং তুল্য রোধ কমে যায়।",
                                },
                            },
                            {
                                "id": "elec-f1",
                                "error_category": "formula",
                                "prompt": {
                                    "en": "Two 10 Ω resistors are connected in parallel. What is Rp?",
                                    "bn": "দুটি 10 Ω রোধ সমান্তরালে যুক্ত হলে তুল্য রোধ Rp কত?",
                                },
                                "formula_latex": r"\frac{1}{R_p} = \frac{1}{10} + \frac{1}{10}",
                                "options": [
                                    {"en": "20 Ω", "bn": "20 Ω"},
                                    {"en": "5 Ω", "bn": "5 Ω"},
                                    {"en": "0.2 Ω", "bn": "0.2 Ω"},
                                ],
                                "correct_index": 1,
                                "explanation": {
                                    "en": "1/Rp = 2/10 = 1/5 → Rp = 5 Ω.",
                                    "bn": "1/Rp = 2/10 = 1/5 → Rp = 5 Ω।",
                                },
                            },
                        ],
                    },
                ],
                "weakness_drills": {
                    "unit": [
                        {
                            "id": "ed-u1",
                            "error_category": "unit",
                            "prompt": {"en": "Convert 2.5 kΩ to Ω:", "bn": "2.5 kΩ সমান কত Ω?"},
                            "options": [
                                {"en": "250 Ω", "bn": "250 Ω"},
                                {"en": "2500 Ω", "bn": "2500 Ω"},
                                {"en": "25 Ω", "bn": "25 Ω"},
                            ],
                            "correct_index": 1,
                            "explanation": {"en": "1 kΩ = 1000 Ω → 2.5 kΩ = 2500 Ω.", "bn": "1 kΩ = 1000 Ω → 2.5 kΩ = 2500 Ω।"},
                        }
                    ],
                    "concept": [
                        {
                            "id": "ed-c1",
                            "error_category": "concept",
                            "prompt": {"en": "In a series circuit, which quantity is identical across every resistor?", "bn": "শ্রেণি বর্তনীতে প্রতিটি রোধে কোন রাশিটি সমান থাকে?"},
                            "options": [
                                {"en": "Current (I)", "bn": "তড়িৎ প্রবাহ (I)"},
                                {"en": "Voltage (V)", "bn": "বিভব পার্থক্য (V)"},
                                {"en": "Resistance (R)", "bn": "রোধ (R)"},
                            ],
                            "correct_index": 0,
                            "explanation": {"en": "Series circuits have a single path, so current I is identical everywhere.", "bn": "শ্রেণি বর্তনীতে প্রবাহের পথ একটি, তাই I সর্বত্র সমান।"},
                        }
                    ],
                    "formula": [
                        {
                            "id": "ed-f1",
                            "error_category": "formula",
                            "prompt": {"en": "Find R if V = 18 V and I = 3 A:", "bn": "V = 18 V ও I = 3 A হলে রোধ R কত?"},
                            "options": [
                                {"en": "54 Ω", "bn": "54 Ω"},
                                {"en": "6 Ω", "bn": "6 Ω"},
                                {"en": "15 Ω", "bn": "15 Ω"},
                            ],
                            "correct_index": 1,
                            "explanation": {"en": "R = V / I = 18 / 3 = 6 Ω.", "bn": "R = V / I = 18 / 3 = 6 Ω।"},
                        }
                    ],
                },
            },
        },
        {
            "slug": "class-8-math-linear-equations",
            "grade": 8,
            "subject_en": "Mathematics",
            "subject_bn": "গণিত",
            "chapter_no": 6,
            "title_en": "Linear Graphs & Slope-Intercept",
            "title_bn": "সরল সমীকরণ ও লেখচিত্র",
            "subtitle_en": "Visualize y = mx + c interactively and eliminate sign errors in Class 8 exams.",
            "subtitle_bn": "ইন্টারেক্টিভ গ্রাফে y = mx + c দেখো এবং অষ্টম শ্রেণির পরীক্ষায় চিহ্নের ভুল দূর করো।",
            "board_weight_marks": 10,
            "estimated_minutes": 7,
            "difficulty": "foundation",
            "is_free_preview": True,
            "slides_payload": {
                "framework_name": {"en": "4-Step Exam Weapon", "bn": "৪-ধাপ পরীক্ষা অস্ত্র"},
                "exam_tip": {
                    "en": "Always check the sign when transposing a term across the '=' sign.",
                    "bn": "'=' চিহ্নের এক পাশ থেকে অন্য পাশে নেওয়ার সময় চিহ্ন পরিবর্তন অবশ্যই যাচাই করো।",
                },
                "slides": [
                    {
                        "index": 1,
                        "slide_type": "hook",
                        "kicker": {"en": "SLIDE 1 · VISUAL HOOK", "bn": "স্লাইড ১ · ভিজ্যুয়াল হুক"},
                        "title": {"en": "Every Straight Line Has Two Numbers: Slope & Start", "bn": "প্রতিটি সরলরেখার দুটি চাবি: ঢাল ও ছেদক"},
                        "body": {
                            "en": "A CNG fare starts at ৳40 base fare plus ৳12 per km. That real-life rule is literally y = 12x + 40.",
                            "bn": "সিএনজি ভাড়া শুরু হয় ৪০ টাকা বেস ফেয়ার দিয়ে, এরপর প্রতি কিমি ১২ টাকা। এটিই হলো y = 12x + 40।",
                        },
                        "formula_latex": r"y = mx + c",
                    },
                    {
                        "index": 2,
                        "slide_type": "concept_core",
                        "kicker": {"en": "SLIDE 2 · CORE PRINCIPLE", "bn": "স্লাইড ২ · মূল নীতি"},
                        "title": {"en": "What m and c Control", "bn": "m এবং c কী নিয়ন্ত্রণ করে"},
                        "body": {
                            "en": "m is the slope (rise over run) and c is the y-intercept where the line crosses the vertical axis.",
                            "bn": "m হলো রেখার ঢাল (খাড়া ভাব) এবং c হলো y-অক্ষের ছেদবিন্দু।",
                        },
                        "formula_latex": r"m = \frac{y_2 - y_1}{x_2 - x_1}, \quad c = y\text{ when } x = 0",
                    },
                    {
                        "index": 3,
                        "slide_type": "interactive_lab",
                        "kicker": {"en": "SLIDE 3 · INTERACTIVE LAB", "bn": "স্লাইড ৩ · ইন্টারেক্টিভ ল্যাব"},
                        "title": {"en": "Tilt & Shift the Line Live", "bn": "লাইভ রেখাটি বাঁকাও ও সরাও"},
                        "body": {
                            "en": "Move Slope (m) and Intercept (c) to see how the coordinate graph responds immediately.",
                            "bn": "ঢাল (m) এবং ছেদক (c) বদলে দেখো স্থানাঙ্ক লেখচিত্র কীভাবে বদলে যায়।",
                        },
                        "lab_config": {
                            "lab_type": "linear_equation",
                            "formula_template": r"y = mx + c",
                            "output_label": {"en": "Value at x = 2", "bn": "x = 2 এ y-এর মান"},
                            "output_unit": "",
                            "sliders": [
                                {
                                    "key": "slope",
                                    "label": {"en": "Slope (m)", "bn": "ঢাল (m)"},
                                    "unit": "",
                                    "min_val": -3,
                                    "max_val": 4,
                                    "step": 0.5,
                                    "default_val": 1.5,
                                },
                                {
                                    "key": "intercept",
                                    "label": {"en": "Intercept (c)", "bn": "ছেদক (c)"},
                                    "unit": "",
                                    "min_val": -4,
                                    "max_val": 4,
                                    "step": 1,
                                    "default_val": 1,
                                },
                            ],
                            "insight_prompt": {
                                "en": "Set Slope m to a negative value — notice the line tilts downward from left to right.",
                                "bn": "ঢাল m ঋণাত্মক করে দেখো — রেখাটি বাম থেকে ডানে নিচের দিকে নেমে যাচ্ছে।",
                            },
                        },
                    },
                    {
                        "index": 4,
                        "slide_type": "weapon_decode",
                        "kicker": {"en": "SLIDE 4 · WEAPON STEP 1", "bn": "স্লাইড ৪ · অস্ত্র ধাপ ১"},
                        "title": {"en": "Step 1: Isolate y Cleanly", "bn": "ধাপ ১: y-কে বাম পাশে আলাদা করো"},
                        "body": {"en": "Given 2x + y = 7, move 2x to the right side.", "bn": "2x + y = 7 দেওয়া থাকলে 2x-কে ডান পাশে নাও।"},
                        "reveal_steps": [
                            {
                                "label": {"en": "Transpose 2x", "bn": "পক্ষান্তর করো"},
                                "content": {"en": "Positive 2x becomes −2x on the right side.", "bn": "+2x ডান পাশে গিয়ে −2x হয়।"},
                                "formula_latex": r"y = -2x + 7",
                                "marks_badge": "1 Mark",
                            }
                        ],
                    },
                    {
                        "index": 5,
                        "slide_type": "weapon_law",
                        "kicker": {"en": "SLIDE 5 · WEAPON STEP 2", "bn": "স্লাইড ৫ · অস্ত্র ধাপ ২"},
                        "title": {"en": "Step 2: Pick 3 Easy x-Values", "bn": "ধাপ ২: ৩টি সহজ x-মান নাও"},
                        "body": {"en": "Always test x = 0, 1, 2 to build a clean table of ordered pairs (x, y).", "bn": "x = 0, 1, 2 বসিয়ে ৩টি ক্রমজোড় (x, y) বের করো।"},
                        "formula_latex": r"(0, 7),\; (1, 5),\; (2, 3)",
                    },
                    {
                        "index": 6,
                        "slide_type": "weapon_execute",
                        "kicker": {"en": "SLIDE 6 · WEAPON STEP 3", "bn": "স্লাইড ৬ · অস্ত্র ধাপ ৩"},
                        "title": {"en": "Step 3: Verify Intersection Point", "bn": "ধাপ ৩: ছেদবিন্দু যাচাই করো"},
                        "body": {"en": "Substitute your solution back into both equations to guarantee full marks.", "bn": "প্রাপ্ত মান উভয় সমীকরণে বসিয়ে শুদ্ধি পরীক্ষা করো।"},
                        "reveal_steps": [
                            {
                                "label": {"en": "Check in 2x + y = 7", "bn": "2x + y = 7 এ যাচাই"},
                                "content": {"en": "At (2, 3): 2(2) + 3 = 7 ✓", "bn": "(2, 3) বিন্দুতে: 2(2) + 3 = 7 ✓"},
                                "formula_latex": r"2(2) + 3 = 7 \quad \checkmark",
                                "marks_badge": "Full Marks",
                            }
                        ],
                    },
                    {
                        "index": 7,
                        "slide_type": "trap_shield",
                        "kicker": {"en": "SLIDE 7 · WEAPON STEP 4", "bn": "স্লাইড ৭ · অস্ত্র ধাপ ৪"},
                        "title": {"en": "Step 4: Sign-Flip Trap Shield", "bn": "ধাপ ৪: চিহ্ন পরিবর্তনের ফাঁদ"},
                        "body": {"en": "Spot the sign error in student solutions:", "bn": "নিচের সমাধানে চিহ্নের ভুল ধরো:"},
                        "trap_cards": [
                            {
                                "id": "math-trap-1",
                                "mistake_type": "formula",
                                "student_work": {"en": "3x − y = 6 → y = 3x + 6", "bn": "3x − y = 6 → y = 3x + 6"},
                                "formula_latex": r"y = 3x + 6 \text{ (Wrong sign!)}",
                                "is_trap": True,
                                "explanation": {
                                    "en": "FORMULA TRAP! −y = 6 − 3x → multiply by −1 → y = 3x − 6.",
                                    "bn": "সূত্রের ফাঁদ! −y = 6 − 3x → −1 দিয়ে গুণ করলে y = 3x − 6।",
                                },
                            }
                        ],
                    },
                    {
                        "index": 8,
                        "slide_type": "board_checkpoint",
                        "kicker": {"en": "SLIDE 8 · DIAGNOSTIC CHECKPOINT", "bn": "স্লাইড ৮ · ডায়াগনস্টিক চেকপয়েন্ট"},
                        "title": {"en": "Linear Equation Checkpoint", "bn": "সরল সমীকরণ চেকপয়েন্ট"},
                        "body": {"en": "Answer to diagnose your algebra accuracy.", "bn": "তোমার বীজগণিত দক্ষতা যাচাই করতে উত্তর দাও।"},
                        "checkpoint_questions": [
                            {
                                "id": "m-f1",
                                "error_category": "formula",
                                "prompt": {"en": "For y = 3x − 2, what is y when x = 4?", "bn": "y = 3x − 2 হলে x = 4 এ y কত?"},
                                "options": [
                                    {"en": "10", "bn": "10"},
                                    {"en": "14", "bn": "14"},
                                    {"en": "8", "bn": "8"},
                                ],
                                "correct_index": 0,
                                "explanation": {"en": "y = 3(4) − 2 = 12 − 2 = 10.", "bn": "y = 3(4) − 2 = 12 − 2 = 10।"},
                            }
                        ],
                    },
                ],
                "weakness_drills": {
                    "unit": [
                        {
                            "id": "md-u1",
                            "error_category": "unit",
                            "prompt": {"en": "If 1 grid square = 2 units, where is x = 6 plotted?", "bn": "প্রতি ১ ঘর = ২ একক হলে x = 6 কত ঘরে বসবে?"},
                            "options": [{"en": "3 squares", "bn": "৩ ঘর"}, {"en": "6 squares", "bn": "৬ ঘর"}],
                            "correct_index": 0,
                            "explanation": {"en": "6 ÷ 2 = 3 grid squares.", "bn": "6 ÷ 2 = 3 ঘর।"},
                        }
                    ],
                    "concept": [
                        {
                            "id": "md-c1",
                            "error_category": "concept",
                            "prompt": {"en": "What is the y-intercept of y = 4x − 5?", "bn": "y = 4x − 5 এর y-ছেদক কত?"},
                            "options": [{"en": "−5", "bn": "−5"}, {"en": "4", "bn": "4"}],
                            "correct_index": 0,
                            "explanation": {"en": "At x = 0, y = −5.", "bn": "x = 0 হলে y = −5।"},
                        }
                    ],
                    "formula": [
                        {
                            "id": "md-f1",
                            "error_category": "formula",
                            "prompt": {"en": "Solve 2x − 6 = 8 for x:", "bn": "2x − 6 = 8 হলে x কত?"},
                            "options": [{"en": "7", "bn": "7"}, {"en": "1", "bn": "1"}],
                            "correct_index": 0,
                            "explanation": {"en": "2x = 14 → x = 7.", "bn": "2x = 14 → x = 7।"},
                        }
                    ],
                },
            },
        },
        {
            "slug": "class-11-physics-projectile-motion",
            "grade": 11,
            "subject_en": "Physics 1st Paper",
            "subject_bn": "পদার্থবিজ্ঞান ১ম পত্র",
            "chapter_no": 3,
            "title_en": "Projectile Motion & Maximum Range",
            "title_bn": "প্রাসের গতি ও সর্বাধিক পাল্লা",
            "subtitle_en": "HSC Board 10-mark CQ mastery with live parabolic trajectory lab.",
            "subtitle_bn": "লাইভ পরাবৃত্তাকার গতিপথ ল্যাবসহ এইচএসসি বোর্ডের ১০ নম্বরের সৃজনশীল আয়ত্ত করো।",
            "board_weight_marks": 10,
            "estimated_minutes": 9,
            "difficulty": "board-challenge",
            "is_free_preview": False,
            "slides_payload": {
                "framework_name": {"en": "4-Step Exam Weapon", "bn": "৪-ধাপ পরীক্ষা অস্ত্র"},
                "exam_tip": {
                    "en": "In HSC CQs, horizontal velocity v0 cos(θ) stays constant while vertical velocity is zero at maximum height.",
                    "bn": "এইচএসসি সৃজনশীলে আনুভূমিক বেগ v0 cos(θ) ধ্রুবক থাকে এবং সর্বোচ্চ উচ্চতায় উল্লম্ব বেগ শূন্য হয়।",
                },
                "slides": [
                    {
                        "index": 1,
                        "slide_type": "hook",
                        "kicker": {"en": "SLIDE 1 · HSC HOOK", "bn": "স্লাইড ১ · এইচএসসি হুক"},
                        "title": {"en": "At What Angle Does a Cricket Six Travel Farthest?", "bn": "কোন কোণে ছক্কা মারলে বল সবচেয়ে দূরে পড়ে?"},
                        "body": {"en": "Split 2D motion into two effortless 1D motions: constant horizontal speed + vertical gravity.", "bn": "দ্বিমাত্রিক গতিকে দুটি সহজ একমাত্রিক গতিতে ভাগ করো: ধ্রুব আনুভূমিক বেগ + উল্লম্ব অভিকর্ষ।"},
                        "formula_latex": r"R = \frac{v_0^2 \sin 2\theta}{g}",
                    },
                    {
                        "index": 2,
                        "slide_type": "concept_core",
                        "kicker": {"en": "SLIDE 2 · CORE PRINCIPLE", "bn": "স্লাইড ২ · মূল নীতি"},
                        "title": {"en": "Three Golden Projectile Equations", "bn": "প্রাসের তিনটি সোনালি সূত্র"},
                        "body": {"en": "Time of flight T, Maximum height H, and Horizontal range R.", "bn": "বিচরণকাল T, সর্বাধিক উচ্চতা H, এবং আনুভূমিক পাল্লা R।"},
                        "formula_latex": r"T = \frac{2v_0\sin\theta}{g}, \quad H = \frac{v_0^2\sin^2\theta}{2g}, \quad R = \frac{v_0^2\sin 2\theta}{g}",
                    },
                    {
                        "index": 3,
                        "slide_type": "interactive_lab",
                        "kicker": {"en": "SLIDE 3 · INTERACTIVE LAB", "bn": "স্লাইড ৩ · ইন্টারেক্টিভ ল্যাব"},
                        "title": {"en": "Launch Lab: Find the 45° Sweet Spot", "bn": "নিক্ষেপণ ল্যাব: ৪৫° কোণের জাদু দেখো"},
                        "body": {"en": "Adjust launch speed and angle to watch the parabolic trajectory update live.", "bn": "নিক্ষেপণ বেগ ও কোণ বদলে পরাবৃত্তাকার পথ সরাসরি দেখো।"},
                        "lab_config": {
                            "lab_type": "projectile_motion",
                            "formula_template": r"R = \frac{v_0^2 \sin 2\theta}{g}",
                            "output_label": {"en": "Horizontal Range (R)", "bn": "আনুভূমিক পাল্লা (R)"},
                            "output_unit": "m",
                            "sliders": [
                                {
                                    "key": "velocity",
                                    "label": {"en": "Launch Speed (v₀)", "bn": "নিক্ষেপণ বেগ (v₀)"},
                                    "unit": "m/s",
                                    "min_val": 10,
                                    "max_val": 40,
                                    "step": 2,
                                    "default_val": 20,
                                },
                                {
                                    "key": "angle",
                                    "label": {"en": "Angle (θ)", "bn": "কোণ (θ)"},
                                    "unit": "°",
                                    "min_val": 15,
                                    "max_val": 75,
                                    "step": 5,
                                    "default_val": 45,
                                },
                            ],
                            "insight_prompt": {
                                "en": "Compare 30° and 60° at the same speed — complementary angles produce identical range!",
                                "bn": "একই বেগে 30° ও 60° তুলনা করো — পূরক কোণে পাল্লা সমান হয়!",
                            },
                        },
                    },
                    {
                        "index": 4,
                        "slide_type": "weapon_decode",
                        "kicker": {"en": "SLIDE 4 · WEAPON STEP 1", "bn": "স্লাইড ৪ · অস্ত্র ধাপ ১"},
                        "title": {"en": "Step 1: Resolve v₀ into Components", "bn": "ধাপ ১: বেগের উপাংশ বিভাজন"},
                        "body": {"en": "For v₀ = 20 m/s at θ = 30° with g = 9.8 m/s²:", "bn": "v₀ = 20 m/s, θ = 30° এবং g = 9.8 m/s² হলে:"},
                        "reveal_steps": [
                            {
                                "label": {"en": "Horizontal & Vertical", "bn": "আনুভূমিক ও উল্লম্ব"},
                                "content": {"en": "Always check calculator is in DEG mode, not RAD!", "bn": "ক্যালকুলেটর অবশ্যই DEG মোডে রাখবে!"},
                                "formula_latex": r"v_{0x} = 20\cos 30^\circ = 17.32\text{ m/s}, \quad v_{0y} = 20\sin 30^\circ = 10\text{ m/s}",
                                "marks_badge": "1 Mark",
                            }
                        ],
                    },
                    {
                        "index": 5,
                        "slide_type": "weapon_law",
                        "kicker": {"en": "SLIDE 5 · WEAPON STEP 2", "bn": "স্লাইড ৫ · অস্ত্র ধাপ ২"},
                        "title": {"en": "Step 2: Lock the Range Formula", "bn": "ধাপ ২: পাল্লার সূত্র লক করো"},
                        "body": {"en": "Use sin(2θ) directly for ground-to-ground range.", "bn": "ভূমি থেকে ভূমিতে পাল্লার জন্য সরাসরি sin(2θ) ব্যবহার করো।"},
                        "formula_latex": r"R = \frac{v_0^2 \sin(2\theta)}{g}",
                    },
                    {
                        "index": 6,
                        "slide_type": "weapon_execute",
                        "kicker": {"en": "SLIDE 6 · WEAPON STEP 3", "bn": "স্লাইড ৬ · অস্ত্র ধাপ ৩"},
                        "title": {"en": "Step 3: Execute for Full Marks", "bn": "ধাপ ৩: পূর্ণ নম্বরের সমাধান"},
                        "body": {"en": "Substitute carefully with 2θ = 60°:", "bn": "2θ = 60° বসিয়ে সমাধান করো:"},
                        "reveal_steps": [
                            {
                                "label": {"en": "Compute Range R", "bn": "পাল্লা R নির্ণয়"},
                                "content": {"en": "sin(60°) = 0.866.", "bn": "sin(60°) = 0.866।"},
                                "formula_latex": r"R = \frac{20^2 \times \sin 60^\circ}{9.8} = \frac{400 \times 0.866}{9.8} \approx 35.35\text{ m}",
                                "marks_badge": "3/3 Full",
                            }
                        ],
                    },
                    {
                        "index": 7,
                        "slide_type": "trap_shield",
                        "kicker": {"en": "SLIDE 7 · WEAPON STEP 4", "bn": "স্লাইড ৭ · অস্ত্র ধাপ ৪"},
                        "title": {"en": "Step 4: Trap Shield — HSC Blunders", "bn": "ধাপ ৪: ফাঁদ বর্ম — এইচএসসি ভুল"},
                        "body": {"en": "Catch the classic sin(2θ) vs 2sin(θ) mistake:", "bn": "sin(2θ) বনাম 2sin(θ) ভুলটি ধরো:"},
                        "trap_cards": [
                            {
                                "id": "hsc-trap-1",
                                "mistake_type": "formula",
                                "student_work": {"en": "At θ = 45°, student computes 2 × sin(45°) = 1.414 instead of sin(90°) = 1.", "bn": "θ = 45° হলে শিক্ষার্থী sin(90°) = 1 এর বদলে 2 × sin(45°) = 1.414 বসিয়েছে।"},
                                "formula_latex": r"\sin(2\theta) \neq 2\sin\theta",
                                "is_trap": True,
                                "explanation": {"en": "FORMULA TRAP! Double the angle first: 2 × 45° = 90°, then take sin(90°) = 1.", "bn": "সূত্রের ফাঁদ! আগে কোণ দ্বিগুণ করে sin(90°) = 1 নিতে হবে।"},
                            }
                        ],
                    },
                    {
                        "index": 8,
                        "slide_type": "board_checkpoint",
                        "kicker": {"en": "SLIDE 8 · DIAGNOSTIC CHECKPOINT", "bn": "স্লাইড ৮ · ডায়াগনস্টিক চেকপয়েন্ট"},
                        "title": {"en": "HSC Projectile Checkpoint", "bn": "এইচএসসি প্রাস চেকপয়েন্ট"},
                        "body": {"en": "Test your projectile mastery.", "bn": "প্রাসের দক্ষতা যাচাই করো।"},
                        "checkpoint_questions": [
                            {
                                "id": "p-c1",
                                "error_category": "concept",
                                "prompt": {"en": "At the highest point of a projectile's path, which velocity component is zero?", "bn": "প্রাসের সর্বোচ্চ উচ্চতায় বেগের কোন উপাংশ শূন্য হয়?"},
                                "options": [
                                    {"en": "Vertical component (v_y)", "bn": "উল্লম্ব উপাংশ (v_y)"},
                                    {"en": "Horizontal component (v_x)", "bn": "আনুভূমিক উপাংশ (v_x)"},
                                ],
                                "correct_index": 0,
                                "explanation": {"en": "Gravity stops upward motion at the peak, so v_y = 0 while v_x remains constant.", "bn": "সর্বোচ্চ বিন্দুতে উল্লম্ব বেগ v_y = 0, তবে আনুভূমিক বেগ ধ্রুব থাকে।"},
                            }
                        ],
                    },
                ],
                "weakness_drills": {
                    "unit": [
                        {
                            "id": "pd-u1",
                            "error_category": "unit",
                            "prompt": {"en": "Standard SI value of g on Earth's surface:", "bn": "পৃষ্ঠে অভিকর্ষজ ত্বরণ g-এর আদর্শ SI মান:"},
                            "options": [{"en": "9.8 m/s²", "bn": "9.8 m/s²"}, {"en": "980 m/s²", "bn": "980 m/s²"}],
                            "correct_index": 0,
                            "explanation": {"en": "980 cm/s² = 9.8 m/s².", "bn": "980 cm/s² = 9.8 m/s²।"},
                        }
                    ],
                    "concept": [
                        {
                            "id": "pd-c1",
                            "error_category": "concept",
                            "prompt": {"en": "Which angle maximizes horizontal range R?", "bn": "কোন কোণে আনুভূমিক পাল্লা R সর্বাধিক হয়?"},
                            "options": [{"en": "45°", "bn": "45°"}, {"en": "90°", "bn": "90°"}],
                            "correct_index": 0,
                            "explanation": {"en": "sin(2 × 45°) = sin(90°) = 1 (maximum).", "bn": "sin(2 × 45°) = sin(90°) = 1 (সর্বাধিক)।"},
                        }
                    ],
                    "formula": [
                        {
                            "id": "pd-f1",
                            "error_category": "formula",
                            "prompt": {"en": "Which formula gives maximum height H?", "bn": "সর্বাধিক উচ্চতা H-এর সূত্র কোনটি?"},
                            "options": [
                                {"en": "v₀² sin²θ / (2g)", "bn": "v₀² sin²θ / (2g)"},
                                {"en": "v₀² sin 2θ / g", "bn": "v₀² sin 2θ / g"},
                            ],
                            "correct_index": 0,
                            "explanation": {"en": "H = v₀² sin²θ / (2g).", "bn": "H = v₀² sin²θ / (2g)।"},
                        }
                    ],
                },
            },
        },
    ]


def seed_database(session: Session) -> None:
    # 1. Seed demo student if absent
    student = session.exec(select(User).where(User.id == 1)).first()
    if not student:
        student = User(
            id=1,
            name="Rafiul Hasan",
            role="student",
            grade=9,
            version="bn",
            phone="01711223344",
            parent_phone="01819887766",
            streak_days=7,
            exam_name="SSC 2027",
            exam_date="2027-02-15",
        )
        session.add(student)
        session.commit()

    # 2. Seed validated 8-slide NCTB module decks
    for deck_data in _build_seed_decks():
        existing = session.exec(
            select(ModuleDeck).where(ModuleDeck.slug == deck_data["slug"])
        ).first()
        if existing:
            continue

        # Strict Pydantic v2 validation before persisting
        validated_payload = EightSlideDeckPayload.model_validate(
            deck_data["slides_payload"]
        )
        deck = ModuleDeck(
            slug=deck_data["slug"],
            grade=deck_data["grade"],
            subject_en=deck_data["subject_en"],
            subject_bn=deck_data["subject_bn"],
            chapter_no=deck_data["chapter_no"],
            title_en=deck_data["title_en"],
            title_bn=deck_data["title_bn"],
            subtitle_en=deck_data["subtitle_en"],
            subtitle_bn=deck_data["subtitle_bn"],
            board_weight_marks=deck_data["board_weight_marks"],
            estimated_minutes=deck_data["estimated_minutes"],
            difficulty=deck_data["difficulty"],
            is_free_preview=deck_data["is_free_preview"],
            slides_payload=validated_payload.model_dump(),
        )
        session.add(deck)

    session.commit()

    # 3. Seed baseline student attempts for Parent ROI Dashboard
    existing_attempt = session.exec(
        select(StudentAttempt).where(StudentAttempt.student_id == 1)
    ).first()
    if not existing_attempt:
        attempts = [
            StudentAttempt(
                student_id=1,
                module_slug="class-8-math-linear-equations",
                score_percent=92,
                mastery_level="board-ready",
                unit_errors=0,
                concept_errors=0,
                formula_errors=0,
                primary_weakness="none",
                time_spent_seconds=340,
                answers_json=[],
                created_at=datetime.utcnow() - timedelta(days=2),
            ),
            StudentAttempt(
                student_id=1,
                module_slug="class-9-physics-force-motion",
                score_percent=67,
                mastery_level="developing",
                unit_errors=1,
                concept_errors=0,
                formula_errors=0,
                primary_weakness="unit",
                time_spent_seconds=410,
                answers_json=[],
                created_at=datetime.utcnow() - timedelta(days=1),
            ),
        ]
        for a in attempts:
            session.add(a)
        session.commit()

    # 4. Seed demo subscription
    existing_sub = session.exec(
        select(Subscription).where(Subscription.user_id == 1)
    ).first()
    if not existing_sub:
        sub = Subscription(
            user_id=1,
            plan_code="monthly_199",
            amount_bdt=199,
            gateway="sslcommerz",
            payment_method="bkash",
            tran_id="NCTB-DEMO-2026-0001",
            val_id="VAL-DEMO-OK",
            status="active",
            valid_until=datetime.utcnow() + timedelta(days=28),
        )
        session.add(sub)
        session.commit()
