// Authentic NCTB SSC Class 9-10 Chapter 3 (বীজগাণিতিক রাশি) Interactive Study Data
// Powers: Board Trap Detector, Step-by-Step CQ Unfold, Formula Sprint, Weak-Topic Map & Parent Report

export interface BoardTrapItem {
  id: string;
  lessonId: string;
  title: string;
  problemStatement: string;
  lines: string[];
  bugLineIndex: number; // 0-based index of the line containing the board exam trap
  trapName: string;
  explanation: string;
  correctLine: string;
  marksSaved: string;
}

export interface CQPartStep {
  label: string;
  content: string;
  marksHint?: string;
}

export interface CQPart {
  code: "ক" | "খ" | "গ";
  marks: number;
  question: string;
  steps: CQPartStep[];
}

export interface CQPracticeItem {
  id: string;
  lessonId: string;
  boardTag: string;
  stem: string;
  parts: CQPart[];
}

export interface FormulaSprintQuestion {
  id: string;
  prompt: string;
  tag: string;
  options: string[];
  correctIndex: number;
  hint: string;
}

export interface CheatSheetGroup {
  title: string;
  badge: string;
  formulas: { expr: string; useCase: string }[];
}

export const BOARD_TRAPS: BoardTrapItem[] = [
  {
    id: "trap-c03-l01",
    lessonId: "ssc-math-c03-l01",
    title: "বর্গের অনুসিদ্ধান্তে ± চিহ্নের ফাঁদ",
    problemStatement: "দেওয়া আছে: a + b = 5 এবং ab = 6 হলে, (a − b) এর মান কত?",
    lines: [
      "আমরা জানি, (a − b)² = (a + b)² − 4ab",
      "বা, (a − b)² = (5)² − 4 × 6",
      "বা, (a − b)² = 25 − 24 = 1",
      "সুতরাং, a − b = 1  (উত্তর)",
    ],
    bugLineIndex: 3,
    trapName: "বর্গমূল করার সময় ± বাদ দেওয়া",
    explanation:
      "বোর্ড পরীক্ষায় প্রায় ৬৫% শিক্ষার্থী বর্গমূল নেওয়ার সময় শুধু ধনাত্মক মান (+1) লেখে। কিন্তু (a − b)² = 1 হলে a − b = ±1 হবে (যদি না প্রশ্নে a > b শর্ত দেওয়া থাকে)। এখানে ১ নম্বর কাটা যায়!",
    correctLine: "সুতরাং, a − b = ±√1 = ±1  (উত্তর)",
    marksSaved: "১ নম্বর রক্ষা পাবে",
  },
  {
    id: "trap-c03-l02",
    lessonId: "ssc-math-c03-l02",
    title: "ঘনের অনুসিদ্ধান্তে চিহ্ন উল্টাপাল্টা হওয়া",
    problemStatement: "দেওয়া আছে: x − 1/x = 3 হলে, x³ − 1/x³ এর মান নির্ণয় করো।",
    lines: [
      "আমরা জানি, a³ − b³ = (a − b)³ − 3ab(a − b)",
      "সুতরাং, x³ − 1/x³ = (x − 1/x)³ − 3·x·(1/x)(x − 1/x)",
      "= (3)³ − 3 × 3",
      "= 27 − 9 = 18  (উত্তর)",
    ],
    bugLineIndex: 0,
    trapName: "a³ − b³ অনুসিদ্ধান্তে +3ab এর বদলে −3ab বসানো",
    explanation:
      "এটি অধ্যায় ৩-এর সবচেয়ে কমন ভুল! a³ − b³ = (a − b)³ + 3ab(a − b) হবে (ভেতরে মাইনাস থাকলে বাইরে প্লাস)। ভুল চিহ্ন বসালে পুরো অঙ্কের উত্তর 36-এর বদলে 18 হয়ে যাবে।",
    correctLine: "আমরা জানি, a³ − b³ = (a − b)³ + 3ab(a − b)  ⇒  27 + 9 = 36",
    marksSaved: "২–৪ নম্বর রক্ষা পাবে",
  },
  {
    id: "trap-c03-l03",
    lessonId: "ssc-math-c03-l03",
    title: "মান নির্ণয়ে x² + 1/x² থেকে x⁴ + 1/x⁴ বের করার ফাঁদ",
    problemStatement: "দেওয়া আছে: x + 1/x = 4 হলে, x⁴ + 1/x⁴ এর মান কত?",
    lines: [
      "x² + 1/x² = (x + 1/x)² − 2 = 16 − 2 = 14",
      "এখন, x⁴ + 1/x⁴ = (x² + 1/x²)² + 2",
      "= (14)² + 2",
      "= 196 + 2 = 198  (উত্তর)",
    ],
    bugLineIndex: 1,
    trapName: "দ্বিতীয় ধাপে +2 এর বদলে −2 না বসানো",
    explanation:
      "(x² + 1/x²)² করলে ভেতরে +2 আসে, তাই x⁴ + 1/x⁴ পেতে হলে −2 করতে হবে, +2 নয়! সঠিক উত্তর হবে 196 − 2 = 194।",
    correctLine: "এখন, x⁴ + 1/x⁴ = (x² + 1/x²)² − 2 = 196 − 2 = 194",
    marksSaved: "২ নম্বর রক্ষা পাবে",
  },
  {
    id: "trap-c03-l04",
    lessonId: "ssc-math-c03-l04",
    title: "মিডল টার্মে ঋণাত্মক চিহ্ন কমন নেওয়ার ভুল",
    problemStatement: "উৎপাদকে বিশ্লেষণ করো: x² − 5x + 6",
    lines: [
      "x² − 5x + 6",
      "= x² − 3x − 2x + 6",
      "= x(x − 3) − 2(x + 3)",
      "= (x − 3)(x − 2)",
    ],
    bugLineIndex: 2,
    trapName: "−2 কমন নেওয়ার পর +6 এর চিহ্ন না পাল্টানো",
    explanation:
      "−2 কমন নিলে +6 হয়ে যাবে −3, কিন্তু তাড়াহুড়োয় অনেকেই −2(x + 3) লিখে ফেলে। ব্র্যাকেটের ভেতরের দুটি রাশি হুবহু এক (x − 3) না হলেই বুঝবে চিহ্নে ভুল হয়েছে!",
    correctLine: "= x(x − 3) − 2(x − 3) = (x − 3)(x − 2)",
    marksSaved: "২ নম্বর রক্ষা পাবে",
  },
  {
    id: "trap-c03-l05",
    lessonId: "ssc-math-c03-l05",
    title: "ভাগশেষ উপপাদ্যে ভাজকের চিহ্ন ভুল করা",
    problemStatement: "f(x) = x³ − 2x + 5 কে (x + 2) দ্বারা ভাগ করলে ভাগশেষ কত?",
    lines: [
      "ধরি, f(x) = x³ − 2x + 5",
      "(x + 2) দ্বারা ভাগ করলে ভাগশেষ হবে f(2)",
      "f(2) = (2)³ − 2(2) + 5",
      "= 8 − 4 + 5 = 9  (উত্তর)",
    ],
    bugLineIndex: 1,
    trapName: "(x + 2) এর জন্য x = +2 বসানো",
    explanation:
      "ভাজক x + 2 = 0 ধরলে x = −2 পাওয়া যায়! তাই ভাগশেষ হবে f(−2), কখনোই f(2) নয়। f(−2) = (−2)³ − 2(−2) + 5 = −8 + 4 + 5 = 1।",
    correctLine: "(x + 2) দ্বারা ভাগ করলে ভাগশেষ হবে f(−2) = −8 + 4 + 5 = 1",
    marksSaved: "২–৪ নম্বর রক্ষা পাবে",
  },
  {
    id: "trap-c03-l06",
    lessonId: "ssc-math-c03-l06",
    title: "শতকরা ও বীজগাণিতিক সমীকরণে চলক বাদ দেওয়ার ফাঁদ",
    problemStatement: "একটি সংখ্যার বর্গ সংখ্যাটির ৫ গুণের সমান হলে (সংখ্যা ≠ 0), সমাধান করো।",
    lines: [
      "ধরি, সংখ্যাটি = x",
      "প্রশ্নমতে, x² = 5x",
      "উভয় পক্ষকে x দ্বারা ভাগ করে, x = 5",
      "অতএব, যেকোনো সমীকরণে x দিয়ে ভাগ করা নিরাপদ।",
    ],
    bugLineIndex: 3,
    trapName: "চলক x = 0 হতে পারে — যাচাই না করে ভাগ করা",
    explanation:
      "যদি প্রশ্নে x ≠ 0 না বলা থাকে, তবে x দিয়ে ভাগ করলে x = 0 মূলটি হারিয়ে যায়! সঠিক পদ্ধতি হলো x² − 5x = 0 ⇒ x(x − 5) = 0 লেখা।",
    correctLine: "সঠিক পদ্ধতি: x² − 5x = 0 ⇒ x(x − 5) = 0 ⇒ x = 0 অথবা x = 5",
    marksSaved: "১–২ নম্বর রক্ষা পাবে",
  },
  {
    id: "trap-c03-l07",
    lessonId: "ssc-math-c03-l07",
    title: "যশোর বোর্ড CQ: x⁵ + 1/x⁵ সূত্রে বাড়তি পদ বাদ না দেওয়া",
    problemStatement: "x² + 1/x² এবং x³ + 1/x³ গুণ করে x⁵ + 1/x⁵ নির্ণয় করো।",
    lines: [
      "(x² + 1/x²)(x³ + 1/x³) = x⁵ + x + 1/x + 1/x⁵",
      "বা, (x² + 1/x²)(x³ + 1/x³) = (x⁵ + 1/x⁵) + (x + 1/x)",
      "সুতরাং, x⁵ + 1/x⁵ = (x² + 1/x²)(x³ + 1/x³) + (x + 1/x)",
      "এরপর মান বসিয়ে উত্তর বের করতে হবে।",
    ],
    bugLineIndex: 2,
    trapName: "পক্ষান্তর করার সময় +(x + 1/x) কে −(x + 1/x) না করা",
    explanation:
      "ডান পাশ থেকে +(x + 1/x) বাম পাশে এলে বিয়োগ হবে! অর্থাৎ x⁵ + 1/x⁵ = (x² + 1/x²)(x³ + 1/x³) − (x + 1/x)। এটি বোর্ড পরীক্ষায় সবচেয়ে জনপ্রিয় ৪ নম্বরের প্রশ্ন।",
    correctLine: "সুতরাং, x⁵ + 1/x⁵ = (x² + 1/x²)(x³ + 1/x³) − (x + 1/x)",
    marksSaved: "৪ নম্বর রক্ষা পাবে",
  },
];

export const CQ_PRACTICE_LIST: CQPracticeItem[] = [
  {
    id: "cq-c03-01",
    lessonId: "ssc-math-c03-l01",
    boardTag: "ঢাকা বোর্ড আদর্শ CQ",
    stem: "x² − √5·x + 1 = 0, যেখানে x > 0।",
    parts: [
      {
        code: "ক",
        marks: 2,
        question: "x + 1/x এর মান নির্ণয় করো।",
        steps: [
          {
            label: "ধাপ ১: কী দেওয়া আছে",
            content: "x² − √5·x + 1 = 0 ⇒ x² + 1 = √5·x",
            marksHint: "১ নম্বর",
          },
          {
            label: "ধাপ ২: চলক দিয়ে ভাগ",
            content: "যেহেতু x > 0, উভয় পক্ষকে x দ্বারা ভাগ করে: x²/x + 1/x = √5",
          },
          {
            label: "ধাপ ৩: চূড়ান্ত উত্তর",
            content: "সুতরাং, x + 1/x = √5 (উত্তর)",
            marksHint: "১ নম্বর",
          },
        ],
      },
      {
        code: "খ",
        marks: 4,
        question: "x³ − 1/x³ এর মান নির্ণয় করো।",
        steps: [
          {
            label: "ধাপ ১: x − 1/x বের করা",
            content:
              "(x − 1/x)² = (x + 1/x)² − 4·x·(1/x) = (√5)² − 4 = 5 − 4 = 1 ⇒ x − 1/x = 1 (x > 0 ধরে)",
            marksHint: "২ নম্বর",
          },
          {
            label: "ধাপ ২: ঘনের অনুসিদ্ধান্ত বসানো",
            content: "x³ − 1/x³ = (x − 1/x)³ + 3·x·(1/x)(x − 1/x)",
            marksHint: "১ নম্বর",
          },
          {
            label: "ধাপ ৩: মান বসিয়ে সমাধান",
            content: "= (1)³ + 3(1) = 1 + 3 = 4 (উত্তর)",
            marksHint: "১ নম্বর",
          },
        ],
      },
      {
        code: "গ",
        marks: 4,
        question: "প্রমাণ করো যে, x⁵ + 1/x⁵ = 5√5।",
        steps: [
          {
            label: "ধাপ ১: x² + 1/x² নির্ণয়",
            content: "x² + 1/x² = (x + 1/x)² − 2 = (√5)² − 2 = 5 − 2 = 3",
            marksHint: "১ নম্বর",
          },
          {
            label: "ধাপ ২: x³ + 1/x³ নির্ণয়",
            content: "x³ + 1/x³ = (x + 1/x)³ − 3(x + 1/x) = (√5)³ − 3√5 = 5√5 − 3√5 = 2√5",
            marksHint: "১ নম্বর",
          },
          {
            label: "ধাপ ৩: ৫ম ঘাতের জাদুকরী সূত্র",
            content:
              "বামপক্ষ = x⁵ + 1/x⁵ = (x² + 1/x²)(x³ + 1/x³) − (x + 1/x) = (3)(2√5) − √5 = 6√5 − √5 = 5√5 = ডানপক্ষ (প্রমাণিত)",
            marksHint: "২ নম্বর",
          },
        ],
      },
    ],
  },
  {
    id: "cq-c03-02",
    lessonId: "ssc-math-c03-l04",
    boardTag: "যশোর ও রাজশাহী বোর্ড স্টাইল",
    stem: "f(x) = x³ − 6x² + 11x − 6 একটি বহুপদী রাশি।",
    parts: [
      {
        code: "ক",
        marks: 2,
        question: "f(2) এর মান নির্ণয় করো এবং উৎপাদক উপপাদ্য থেকে কী সিদ্ধান্ত নেওয়া যায় লেখো।",
        steps: [
          {
            label: "ধাপ ১: x = 2 বসিয়ে মান নির্ণয়",
            content: "f(2) = 2³ − 6(2)² + 11(2) − 6 = 8 − 24 + 22 − 6 = 0",
            marksHint: "১ নম্বর",
          },
          {
            label: "ধাপ ২: উৎপাদক সিদ্ধান্ত",
            content: "যেহেতু f(2) = 0, তাই (x − 2) হলো f(x)-এর একটি উৎপাদক।",
            marksHint: "১ নম্বর",
          },
        ],
      },
      {
        code: "খ",
        marks: 4,
        question: "f(x) কে সম্পূর্ণ উৎপাদকে বিশ্লেষণ করো।",
        steps: [
          {
            label: "ধাপ ১: (x − 2) কমন সাজানো",
            content: "x³ − 2x² − 4x² + 8x + 3x − 6",
            marksHint: "১ নম্বর",
          },
          {
            label: "ধাপ ২: জোড়া থেকে কমন নেওয়া",
            content: "= x²(x − 2) − 4x(x − 2) + 3(x − 2) = (x − 2)(x² − 4x + 3)",
            marksHint: "১.৫ নম্বর",
          },
          {
            label: "ধাপ ৩: মিডল টার্ম করে চূড়ান্ত উত্তর",
            content: "= (x − 2)(x² − 3x − x + 3) = (x − 2)(x − 3)(x − 1)",
            marksHint: "১.৫ নম্বর",
          },
        ],
      },
      {
        code: "গ",
        marks: 4,
        question: "f(x) কে (x + 1) দ্বারা ভাগ করলে ভাগশেষ কত হবে তা ভাগশেষ উপপাদ্যের সাহায্যে নির্ণয় করো।",
        steps: [
          {
            label: "ধাপ ১: ভাজকের শূন্য নির্ণয়",
            content: "x + 1 = 0 ⇒ x = −1। ভাগশেষ উপপাদ্য অনুযায়ী ভাগশেষ = f(−1)।",
            marksHint: "১ নম্বর",
          },
          {
            label: "ধাপ ২: f(−1) এর মান বসানো",
            content: "f(−1) = (−1)³ − 6(−1)² + 11(−1) − 6 = −1 − 6 − 11 − 6",
            marksHint: "২ নম্বর",
          },
          {
            label: "ধাপ ৩: চূড়ান্ত ভাগশেষ",
            content: "= −24 (উত্তর)",
            marksHint: "১ নম্বর",
          },
        ],
      },
    ],
  },
];

export const FORMULA_SPRINT_QUESTIONS: FormulaSprintQuestion[] = [
  {
    id: "fs-1",
    prompt: "a² + b² এর মান নির্ণয়ের সূত্র কোনটি? (যখন a + b ও ab দেওয়া থাকে)",
    tag: "বর্গের অনুসিদ্ধান্ত",
    options: ["(a + b)² − 2ab", "(a + b)² + 2ab", "(a − b)² − 2ab", "(a + b)² − 4ab"],
    correctIndex: 0,
    hint: "(a + b)² করলে ভেতরে +2ab থাকে, তাই −2ab বিয়োগ করতে হয়।",
  },
  {
    id: "fs-2",
    prompt: "a³ − b³ এর মান নির্ণয়ের সঠিক অনুসিদ্ধান্ত কোনটি?",
    tag: "ঘনের অনুসিদ্ধান্ত",
    options: [
      "(a − b)³ − 3ab(a − b)",
      "(a − b)³ + 3ab(a − b)",
      "(a + b)³ − 3ab(a − b)",
      "(a − b)(a² − ab + b²)",
    ],
    correctIndex: 1,
    hint: "ভেতরে (a − b) থাকলে বাইরে +3ab(a − b) হয়!",
  },
  {
    id: "fs-3",
    prompt: "4ab এর সঠিক সূত্র কোনটি?",
    tag: "বর্গের অনুসিদ্ধান্ত",
    options: [
      "(a + b)² + (a − b)²",
      "(a + b)² − (a − b)²",
      "(a − b)² − (a + b)²",
      "2(a² + b²)",
    ],
    correctIndex: 1,
    hint: "(a+b)² থেকে (a−b)² বিয়োগ করলে a² ও b² কাটা গিয়ে শুধু 4ab থাকে।",
  },
  {
    id: "fs-4",
    prompt: "2(a² + b²) = ?",
    tag: "বর্গের অনুসিদ্ধান্ত",
    options: [
      "(a + b)² − (a − b)²",
      "(a + b)² + (a − b)²",
      "(a + b)² + 2ab",
      "(a − b)² + 4ab",
    ],
    correctIndex: 1,
    hint: "(a+b)² এবং (a−b)² যোগ করলে +2ab ও −2ab কাটা যায়।",
  },
  {
    id: "fs-5",
    prompt: "x + 1/x = 3 হলে, x² + 1/x² এর মান কত?",
    tag: "মান নির্ণয় স্পিড",
    options: ["11", "7", "9", "5"],
    correctIndex: 1,
    hint: "3² − 2 = 9 − 2 = 7।",
  },
  {
    id: "fs-6",
    prompt: "a³ + b³ এর উৎপাদকের সূত্র কোনটি?",
    tag: "উৎপাদক",
    options: [
      "(a + b)(a² + ab + b²)",
      "(a + b)(a² − ab + b²)",
      "(a − b)(a² + ab + b²)",
      "(a + b)³ − 3ab(a + b)",
    ],
    correctIndex: 1,
    hint: "উৎপাদকের সূত্রে (a + b) এর পর ভেতরে −ab থাকে।",
  },
  {
    id: "fs-7",
    prompt: "f(x) কে (x − a) দ্বারা ভাগ করলে ভাগশেষ কত হবে?",
    tag: "ভাগশেষ উপপাদ্য",
    options: ["f(−a)", "f(a)", "f(0)", "−f(a)"],
    correctIndex: 1,
    hint: "x − a = 0 ⇒ x = a, তাই ভাগশেষ f(a)।",
  },
  {
    id: "fs-8",
    prompt: "x − 1/x = 4 হলে, x² + 1/x² এর মান কত?",
    tag: "মান নির্ণয় স্পিড",
    options: ["14", "18", "16", "12"],
    correctIndex: 1,
    hint: "(x − 1/x)² + 2 = 4² + 2 = 18।",
  },
  {
    id: "fs-9",
    prompt: "(a + b + c)² = a² + b² + c² + ?",
    tag: "তিন পদের বর্গ",
    options: ["ab + bc + ca", "2(ab + bc + ca)", "3(ab + bc + ca)", "2abc"],
    correctIndex: 1,
    hint: "প্রতিটি জোড়ার ২ গুণ যোগ হয়: 2(ab + bc + ca)।",
  },
  {
    id: "fs-10",
    prompt: "x⁵ + 1/x⁵ নির্ণয়ের সংক্ষিপ্ত সূত্র কোনটি?",
    tag: "বোর্ড CQ অস্ত্র",
    options: [
      "(x² + 1/x²)(x³ + 1/x³) + (x + 1/x)",
      "(x² + 1/x²)(x³ + 1/x³) − (x + 1/x)",
      "(x² + 1/x²)(x³ − 1/x³)",
      "(x + 1/x)⁵ − 5",
    ],
    correctIndex: 1,
    hint: "গুণ করলে (x + 1/x) বাড়তি আসে, তাই সেটি বিয়োগ করতে হয়।",
  },
  {
    id: "fs-11",
    prompt: "a + b = 6 এবং a − b = 2 হলে, ab এর মান কত?",
    tag: "মান নির্ণয় স্পিড",
    options: ["8", "10", "16", "4"],
    correctIndex: 0,
    hint: "ab = ((a+b)/2)² − ((a−b)/2)² = 3² − 1² = 9 − 1 = 8।",
  },
  {
    id: "fs-12",
    prompt: "f(x) এর একটি উৎপাদক (x + 3) হবে যদি—",
    tag: "উৎপাদক উপপাদ্য",
    options: ["f(3) = 0", "f(−3) = 0", "f(0) = 3", "f(1/3) = 0"],
    correctIndex: 1,
    hint: "x + 3 = 0 ⇒ x = −3 বসালে মান শূন্য হতে হবে।",
  },
];

export interface ChapterCheatSheet {
  chapterNumber: number;
  chapterTitle: string;
  groups: CheatSheetGroup[];
}

export const ALL_CHAPTER_CHEATSHEETS: ChapterCheatSheet[] = [
  {
    chapterNumber: 1,
    chapterTitle: "বাস্তব সংখ্যা",
    groups: [
      {
        title: "সংখ্যা শ্রেণিবিন্যাস ও আবৃত্ত দশমিক",
        badge: "অনুশীলনী ১",
        formulas: [
          { expr: "মূলদ সংখ্যা = p/q (যেখানে p, q ∈ ℤ এবং q ≠ 0)", useCase: "মূলদ যাচাই" },
          { expr: "অমূলদ সংখ্যা: √2, √3, π (অসীম অনাবৃত্ত দশমিক)", useCase: "অমূলদ প্রমাণ" },
          { expr: "আবৃত্ত দশমিক ⇒ সাধারণ ভগ্নাংশ: (পূর্ণ সংখ্যা − অনাবৃত্ত অংশ) / (৯ ও ০)", useCase: "রূপান্তর" },
        ],
      },
    ],
  },
  {
    chapterNumber: 2,
    chapterTitle: "সেট ও ফাংশন",
    groups: [
      {
        title: "সেট প্রক্রিয়া ও শক্তি সেট",
        badge: "অনুশীলনী ২.১ – ২.২",
        formulas: [
          { expr: "n(A ∪ B) = n(A) + n(B) − n(A ∩ B)", useCase: "ভেনচিত্র সমস্যা" },
          { expr: "P(A)-এর উপাদান সংখ্যা = 2ⁿ (যখন n(A) = n)", useCase: "শক্তি সেট" },
          { expr: "ডি-মর্গান সূত্র: (A ∪ B)' = A' ∩ B' এবং (A ∩ B)' = A' ∪ B'", useCase: "সেট প্রমাণ" },
          { expr: "ফাংশন y = f(x) হলে ডোমেন = x-এর মান, রেঞ্জ = y-এর মান", useCase: "ডোমেন ও রেঞ্জ" },
        ],
      },
    ],
  },
  {
    chapterNumber: 3,
    chapterTitle: "বীজগাণিতিক রাশি",
    groups: [
      {
        title: "বর্গের মূল সূত্র ও অনুসিদ্ধান্ত",
        badge: "অনুশীলনী ৩.১",
        formulas: [
          { expr: "(a ± b)² = a² ± 2ab + b²", useCase: "বর্গ নির্ণয়" },
          { expr: "a² + b² = (a + b)² − 2ab = (a − b)² + 2ab", useCase: "মান নির্ণয়" },
          { expr: "(a + b)² = (a − b)² + 4ab", useCase: "যোগ থেকে বিয়োগ" },
          { expr: "4ab = (a + b)² − (a − b)²", useCase: "গুণফল নির্ণয়" },
          { expr: "2(a² + b²) = (a + b)² + (a − b)²", useCase: "যৌথ বর্গ" },
          { expr: "(a + b + c)² = a² + b² + c² + 2(ab + bc + ca)", useCase: "তিন পদের বর্গ" },
        ],
      },
      {
        title: "ঘনের সূত্র ও বোর্ড স্পেশাল",
        badge: "অনুশীলনী ৩.২",
        formulas: [
          { expr: "a³ + b³ = (a + b)³ − 3ab(a + b)", useCase: "মান নির্ণয়" },
          { expr: "a³ − b³ = (a − b)³ + 3ab(a − b)", useCase: "মান নির্ণয়" },
          { expr: "a³ + b³ = (a + b)(a² − ab + b²)", useCase: "উৎপাদক" },
          { expr: "a³ − b³ = (a − b)(a² + ab + b²)", useCase: "উৎপাদক" },
          { expr: "x⁵ + 1/x⁵ = (x² + 1/x²)(x³ + 1/x³) − (x + 1/x)", useCase: "বোর্ড CQ (৪ নম্বর)" },
        ],
      },
      {
        title: "উৎপাদক ও ভাগশেষ উপপাদ্য",
        badge: "অনুশীলনী ৩.৩ – ৩.৪",
        formulas: [
          { expr: "a² − b² = (a + b)(a − b)", useCase: "বর্গের অন্তর" },
          { expr: "(x − a) দিয়ে ভাগ ⇒ ভাগশেষ = f(a)", useCase: "ভাগশেষ উপপাদ্য" },
          { expr: "f(a) = 0 হলে (x − a) একটি উৎপাদক", useCase: "উৎপাদক উপপাদ্য" },
        ],
      },
    ],
  },
  {
    chapterNumber: 4,
    chapterTitle: "সূচক ও লগারিদম",
    groups: [
      {
        title: "সূচকের সূত্রাবলি",
        badge: "অনুশীলনী ৪.১",
        formulas: [
          { expr: "aᵐ × aⁿ = aᵐ⁺ⁿ এবং aᵐ / aⁿ = aᵐ⁻ⁿ", useCase: "গুণ ও ভাগ" },
          { expr: "(aᵐ)ⁿ = aᵐⁿ এবং a⁰ = 1 (a ≠ 0)", useCase: "ঘাত ও শূন্য সূচক" },
          { expr: "a⁻ⁿ = 1/aⁿ এবং ⁿ√a = a¹/ⁿ", useCase: "ঋণাত্মক ও মূল" },
        ],
      },
      {
        title: "লগারিদমের সূত্রাবলি",
        badge: "অনুশীলনী ৪.২ – ৪.৩",
        formulas: [
          { expr: "logₐ(MN) = logₐM + logₐN", useCase: "গুণফল লগ" },
          { expr: "logₐ(M/N) = logₐM − logₐN", useCase: "ভাগফল লগ" },
          { expr: "logₐ(Mʳ) = r·logₐM এবং logₐa = 1, logₐ1 = 0", useCase: "ঘাত ও ভিত্তি" },
          { expr: "বৈজ্ঞানিক রূপ: a × 10ⁿ (যেখানে 1 ≤ a < 10)", useCase: "সাধারণ লগ" },
        ],
      },
    ],
  },
  {
    chapterNumber: 5,
    chapterTitle: "এক চলকবিশিষ্ট সমীকরণ",
    groups: [
      {
        title: "সরল ও দ্বিঘাত সমীকরণ",
        badge: "অনুশীলনী ৫.১ – ৫.২",
        formulas: [
          { expr: "ax + b = 0 ⇒ x = −b/a", useCase: "সরল সমীকরণ" },
          { expr: "ax² + bx + c = 0 ⇒ x = [−b ± √(b² − 4ac)] / 2a", useCase: "দ্বিঘাত সমাধান" },
          { expr: "অভেদে চলকের সকল মানের জন্য বামপক্ষ = ডানপক্ষ", useCase: "সমীকরণ বনাম অভেদ" },
        ],
      },
    ],
  },
  {
    chapterNumber: 6,
    chapterTitle: "রেখা, কোণ ও ত্রিভুজ",
    groups: [
      {
        title: "মূল জ্যামিতিক তথ্য",
        badge: "অনুশীলনী ৬.১ – ৬.৩",
        formulas: [
          { expr: "পূরক কোণ: ∠A + ∠B = 90° | সম্পূরক কোণ: ∠A + ∠B = 180°", useCase: "কোণ নির্ণয়" },
          { expr: "ত্রিভুজের তিন কোণের সমষ্টি = 180° (২ সমকোণ)", useCase: "ত্রিভুজ উপপাদ্য" },
          { expr: "বহিঃস্থ কোণ = বিপরীত অন্তঃস্থ কোণদ্বয়ের সমষ্টি", useCase: "উপপাদ্য প্রমাণ" },
          { expr: "ত্রিভুজের যেকোনো দুই বাহুর সমষ্টি তৃতীয় বাহু অপেক্ষা বৃহত্তর", useCase: "অসমতা" },
        ],
      },
    ],
  },
  {
    chapterNumber: 7,
    chapterTitle: "ব্যবহারিক জ্যামিতি",
    groups: [
      {
        title: "অঙ্কনের মূল শর্ত",
        badge: "অনুশীলনী ৭.১ – ৭.২",
        formulas: [
          { expr: "ত্রিভুজ অঙ্কন: ভূমি, ভূমি সংলগ্ন কোণ ও অপর দুই বাহুর সমষ্টি/অন্তর", useCase: "সম্পাদ্য ১–৩" },
          { expr: "চতুর্ভুজ অঙ্কনে সর্বনিম্ন ৫টি অনন্য উপাত্ত প্রয়োজন", useCase: "সম্পাদ্য ৪–৭" },
        ],
      },
    ],
  },
  {
    chapterNumber: 8,
    chapterTitle: "বৃত্ত",
    groups: [
      {
        title: "বৃত্তের প্রধান উপপাদ্য",
        badge: "অনুশীলনী ৮.১ – ৮.৫",
        formulas: [
          { expr: "কেন্দ্রস্থ কোণ = ২ × একই চাপের ওপর দণ্ডায়মান বৃত্তস্থ কোণ", useCase: "উপপাদ্য ২০" },
          { expr: "অর্ধবৃত্তস্থ কোণ = 90° (এক সমকোণ)", useCase: "উপপাদ্য ২২" },
          { expr: "বৃত্তে অন্তর্লিখিত চতুর্ভুজের বিপরীত কোণদ্বয়ের সমষ্টি = 180°", useCase: "উপপাদ্য ২৩" },
          { expr: "বৃত্তের বহিঃস্থ বিন্দু থেকে অঙ্কিত দুটি স্পর্শকের দৈর্ঘ্য সমান", useCase: "উপপাদ্য ২৬" },
        ],
      },
    ],
  },
  {
    chapterNumber: 9,
    chapterTitle: "ত্রিকোণমিতিক অনুপাত",
    groups: [
      {
        title: "মৌলিক অভেদাবলি",
        badge: "অনুশীলনী ৯.১ – ৯.২",
        formulas: [
          { expr: "sin²θ + cos²θ = 1", useCase: "মূল অভেদ" },
          { expr: "sec²θ − tan²θ = 1  এবং  cosec²θ − cot²θ = 1", useCase: "প্রমাণ" },
          { expr: "tanθ = sinθ / cosθ  এবং  cotθ = cosθ / sinθ", useCase: "রূপান্তর" },
          { expr: "sin30° = 1/2, sin45° = 1/√2, sin60° = √3/2, tan45° = 1", useCase: "আদর্শ কোণ" },
        ],
      },
    ],
  },
  {
    chapterNumber: 10,
    chapterTitle: "দূরত্ব ও উচ্চতা",
    groups: [
      {
        title: "উন্নতি ও অবনতি কোণ",
        badge: "অনুশীলনী ১০",
        formulas: [
          { expr: "tanθ = লম্ব (উচ্চতা) / ভূমি (দূরত্ব)", useCase: "উচ্চতা নির্ণয়" },
          { expr: "sinθ = লম্ব / অতিভুজ | cosθ = ভূমি / অতিভুজ", useCase: "ভাঙা গাছ / মই" },
          { expr: "30° কোণে ভূমি > লম্ব | 45° কোণে ভূমি = লম্ব | 60° কোণে লম্ব > ভূমি", useCase: "চিত্র আঁকার কৌশল" },
        ],
      },
    ],
  },
  {
    chapterNumber: 11,
    chapterTitle: "বীজগাণিতিক অনুপাত ও সমানুপাত",
    groups: [
      {
        title: "সমানুপাতের রূপান্তর",
        badge: "অনুশীলনী ১১.১ – ১১.২",
        formulas: [
          { expr: "a : b = c : d ⇒ ad = bc", useCase: "সমানুপাত" },
          { expr: "ক্রমিক সমানুপাতী: a/b = b/c ⇒ b² = ac", useCase: "মধ্যসমানুপাতী" },
          { expr: "যোজন-বিয়োজন: a/b = c/d ⇒ (a+b)/(a−b) = (c+d)/(c−d)", useCase: "বোর্ড CQ প্রমাণ" },
        ],
      },
    ],
  },
  {
    chapterNumber: 12,
    chapterTitle: "দুই চলকবিশিষ্ট সরল সহসমীকরণ",
    groups: [
      {
        title: "সমঞ্জসতা ও আড়গুণন",
        badge: "অনুশীলনী ১২.১ – ১২.৪",
        formulas: [
          { expr: "a₁/a₂ ≠ b₁/b₂ ⇒ সমঞ্জস, অনির্ভরশীল, ১টি মাত্র সমাধান", useCase: "যাচাই" },
          { expr: "a₁/a₂ = b₁/b₂ = c₁/c₂ ⇒ সমঞ্জস, নির্ভরশীল, অসংখ্য সমাধান", useCase: "যাচাই" },
          { expr: "a₁/a₂ = b₁/b₂ ≠ c₁/c₂ ⇒ অসমঞ্জস, কোনো সমাধান নেই", useCase: "যাচাই" },
          { expr: "x/(b₁c₂ − b₂c₁) = y/(c₁a₂ − c₂a₁) = 1/(a₁b₂ − a₂b₁)", useCase: "আড়গুণন পদ্ধতি" },
        ],
      },
    ],
  },
  {
    chapterNumber: 13,
    chapterTitle: "সসীম ধারা",
    groups: [
      {
        title: "সমান্তর ও গুণোত্তর ধারা",
        badge: "অনুশীলনী ১৩.১ – ১৩.২",
        formulas: [
          { expr: "সমান্তর n-তম পদ = a + (n − 1)d", useCase: "সমান্তর ধারা" },
          { expr: "সমান্তর সমষ্টি Sₙ = (n/2)[2a + (n − 1)d]", useCase: "সমষ্টি" },
          { expr: "গুণোত্তর n-তম পদ = arⁿ⁻¹", useCase: "গুণোত্তর ধারা" },
          { expr: "গুণোত্তর সমষ্টি Sₙ = a(rⁿ − 1)/(r − 1) [যখন r > 1]", useCase: "সমষ্টি" },
          { expr: "Σn = n(n+1)/2 | Σn² = n(n+1)(2n+1)/6 | Σn³ = [n(n+1)/2]²", useCase: "স্বাভাবিক সংখ্যা" },
        ],
      },
    ],
  },
  {
    chapterNumber: 14,
    chapterTitle: "অনুপাত, সদৃশতা ও প্রতিসমতা",
    groups: [
      {
        title: "সদৃশ ত্রিভুজের সূত্র",
        badge: "অনুশীলনী ১৪.১ – ১৪.৩",
        formulas: [
          { expr: "সদৃশ ত্রিভুজদ্বয়ের অনুরূপ বাহুগুলোর অনুপাত সমান", useCase: "সদৃশতা" },
          { expr: "সদৃশ ত্রিভুজদ্বয়ের ক্ষেত্রফলের অনুপাত = অনুরূপ বাহুর বর্গের অনুপাত", useCase: "উপপাদ্য ৩৫" },
          { expr: "ঘূর্ণন কোণ = 360° / ঘূর্ণন প্রতিসমতার মাত্রা", useCase: "প্রতিসমতা" },
        ],
      },
    ],
  },
  {
    chapterNumber: 15,
    chapterTitle: "ক্ষেত্রফল সম্পর্কিত উপপাদ্য ও সম্পাদ্য",
    groups: [
      {
        title: "পিথাগোরাস ও ক্ষেত্রফল",
        badge: "অনুশীলনী ১৫",
        formulas: [
          { expr: "একই ভূমি ও সমান্তরাল যুগলের মধ্যে ত্রিভুজের ক্ষেত্রফল = ½ × সামান্তরিকের ক্ষেত্রফল", useCase: "উপপাদ্য ৩৭" },
          { expr: "পিথাগোরাস: অতিভুজ² = লম্ব² + ভূমি²", useCase: "সমকোণী ত্রিভুজ" },
        ],
      },
    ],
  },
  {
    chapterNumber: 16,
    chapterTitle: "পরিমিতি",
    groups: [
      {
        title: "ত্রিভুজ, চতুর্ভুজ ও বৃত্ত",
        badge: "অনুশীলনী ১৬.১ – ১৬.৩",
        formulas: [
          { expr: "বিষমবাহু ত্রিভুজ ক্ষেত্রফল = √[s(s−a)(s−b)(s−c)], s = (a+b+c)/2", useCase: "ত্রিভুজ" },
          { expr: "সমবাহু ত্রিভুজ = (√3/4)a² | সমদ্বিবাহু = (b/4)√(4a² − b²)", useCase: "বিশেষ ত্রিভুজ" },
          { expr: "ট্রাপিজিয়াম = ½(a + b)h | রম্বস = ½ × d₁ × d₂", useCase: "চতুর্ভুজ" },
          { expr: "বৃত্তের পরিধি = 2πr | ক্ষেত্রফল = πr² | বৃত্তকলা = (θ/360°)πr²", useCase: "বৃত্ত" },
        ],
      },
      {
        title: "ঘনবস্তু (সিলিন্ডার, ঘনক, গোলক)",
        badge: "অনুশীলনী ১৬.৪",
        formulas: [
          { expr: "আয়তাকার ঘনবস্তু: আয়তন = abc | সমগ্রতল = 2(ab + bc + ca)", useCase: "ঘনবস্তু" },
          { expr: "সিলিন্ডার: বক্রতল = 2πrh | সমগ্রতল = 2πr(r + h) | আয়তন = πr²h", useCase: "বেলন" },
        ],
      },
    ],
  },
  {
    chapterNumber: 17,
    chapterTitle: "পরিসংখ্যান",
    groups: [
      {
        title: "কেন্দ্রীয় প্রবণতা (গড়, মধ্যক, প্রচুরক)",
        badge: "অনুশীলনী ১৭",
        formulas: [
          { expr: "সংক্ষিপ্ত গড় x̄ = a + (Σfᵢuᵢ / n) × h", useCase: "গড় নির্ণয়" },
          { expr: "মধ্যক = L + (n/2 − F_c) × (h / f_m)", useCase: "মধ্যক (৪ নম্বর)" },
          { expr: "প্রচুরক = L + [f₁ / (f₁ + f₂)] × h", useCase: "প্রচুরক (৪ নম্বর)" },
          { expr: "শ্রেণি সংখ্যা = পরিসর / শ্রেণি ব্যবধান (পরিসর = সর্বোচ্চ − সর্বনিম্ন + 1)", useCase: "সারণি গঠন" },
        ],
      },
    ],
  },
];

export function getCheatSheetForChapter(chapterNumber: number): ChapterCheatSheet {
  return (
    ALL_CHAPTER_CHEATSHEETS.find((c) => c.chapterNumber === chapterNumber) ||
    ALL_CHAPTER_CHEATSHEETS[2]
  );
}

export const CHAPTER_3_CHEATSHEET: CheatSheetGroup[] = ALL_CHAPTER_CHEATSHEETS[2].groups;

// LocalStorage helpers for Weak Lessons, Traps Solved & Sprint Best Score
const WEAK_KEY = "educa_weak_lessons";
const TRAPS_KEY = "educa_traps_solved";
const SPRINT_KEY = "educa_sprint_best";

export function getWeakLessons(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = JSON.parse(localStorage.getItem(WEAK_KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function toggleWeakLesson(lessonId: string): string[] {
  const current = new Set(getWeakLessons());
  if (current.has(lessonId)) {
    current.delete(lessonId);
  } else {
    current.add(lessonId);
  }
  const arr = Array.from(current);
  if (typeof window !== "undefined") {
    localStorage.setItem(WEAK_KEY, JSON.stringify(arr));
  }
  return arr;
}

export function getSolvedTraps(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = JSON.parse(localStorage.getItem(TRAPS_KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function markTrapSolved(trapId: string): string[] {
  const current = new Set(getSolvedTraps());
  current.add(trapId);
  const arr = Array.from(current);
  if (typeof window !== "undefined") {
    localStorage.setItem(TRAPS_KEY, JSON.stringify(arr));
  }
  return arr;
}

export function getSprintBest(): { score: number; accuracy: number } {
  if (typeof window === "undefined") return { score: 0, accuracy: 0 };
  try {
    const raw = JSON.parse(localStorage.getItem(SPRINT_KEY) || "null");
    if (raw && typeof raw.score === "number") return raw;
  } catch {
    // ignore
  }
  return { score: 0, accuracy: 0 };
}

export function saveSprintBest(score: number, accuracy: number): { score: number; accuracy: number } {
  const prev = getSprintBest();
  const next = score >= prev.score ? { score, accuracy } : prev;
  if (typeof window !== "undefined") {
    localStorage.setItem(SPRINT_KEY, JSON.stringify(next));
  }
  return next;
}

export function getTrapForLesson(lessonId: string): BoardTrapItem {
  return BOARD_TRAPS.find((t) => t.lessonId === lessonId) || BOARD_TRAPS[0];
}

export function getCQForLesson(lessonId: string): CQPracticeItem {
  const exact = CQ_PRACTICE_LIST.find((c) => c.lessonId === lessonId);
  if (exact) return exact;
  if (lessonId.includes("l04") || lessonId.includes("l05")) return CQ_PRACTICE_LIST[1];
  return CQ_PRACTICE_LIST[0];
}
