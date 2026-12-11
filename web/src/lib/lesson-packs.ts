// Per-Lesson Study Pack: 10 MCQs + Lesson-Specific Cheat Sheet for every video

export interface LessonMCQ {
  q: string;
  options: string[];
  answerIndex: number;
  explain: string;
}

export interface LessonCheatItem {
  formula: string;
  note: string;
}

export interface LessonPack {
  lessonId: string;
  cheatSheetTitle: string;
  cheatItems: LessonCheatItem[];
  mcqs: LessonMCQ[];
}

const PACKS: Record<string, LessonPack> = {
  "ssc-math-c03-l01": {
    lessonId: "ssc-math-c03-l01",
    cheatSheetTitle: "পাঠ ১ চিট-শিট: বর্গের সূত্র (a+b)² ও অনুসিদ্ধান্ত",
    cheatItems: [
      { formula: "(a + b)² = a² + 2ab + b²", note: "যোগফলের বর্গ" },
      { formula: "(a − b)² = a² − 2ab + b²", note: "বিয়োগফলের বর্গ" },
      { formula: "a² + b² = (a + b)² − 2ab", note: "a+b ও ab দেওয়া থাকলে" },
      { formula: "a² + b² = (a − b)² + 2ab", note: "a−b ও ab দেওয়া থাকলে" },
      { formula: "(a − b)² = (a + b)² − 4ab", note: "বর্গমূল করলে অবশ্যই ± বসাবে" },
      { formula: "4ab = (a + b)² − (a − b)²", note: "ab বের করতে ৪ দিয়ে ভাগ" },
    ],
    mcqs: [
      { q: "(a + b)² এর বিস্তৃতি কোনটি?", options: ["a² + b²", "a² + 2ab + b²", "a² − 2ab + b²", "2a² + 2b²"], answerIndex: 1, explain: "(a+b)(a+b) = a² + 2ab + b²।" },
      { q: "a + b = 7 এবং ab = 10 হলে a² + b² = কত?", options: ["29", "49", "69", "39"], answerIndex: 0, explain: "7² − 2×10 = 49 − 20 = 29।" },
      { q: "a − b = 4 এবং ab = 5 হলে a² + b² = কত?", options: ["6", "26", "16", "21"], answerIndex: 1, explain: "4² + 2×5 = 16 + 10 = 26।" },
      { q: "(a + b)² − (a − b)² = কত?", options: ["2ab", "2(a² + b²)", "4ab", "a² − b²"], answerIndex: 2, explain: "a² ও b² বাদ গিয়ে 2ab + 2ab = 4ab থাকে।" },
      { q: "(a + b)² + (a − b)² = কত?", options: ["4ab", "2(a² + b²)", "a² + b²", "2ab"], answerIndex: 1, explain: "+2ab এবং −2ab কাটা গিয়ে 2(a² + b²) থাকে।" },
      { q: "(2x + 3y)² এর মধ্যপদ কোনটি?", options: ["6xy", "12xy", "5xy", "9xy"], answerIndex: 1, explain: "2 × (2x) × (3y) = 12xy।" },
      { q: "a + b = 5, ab = 6 হলে (a − b) এর মান কত?", options: ["1", "−1", "±1", "±5"], answerIndex: 2, explain: "(a−b)² = 25 − 24 = 1 ⇒ a−b = ±1।" },
      { q: "x + 1/x = 4 হলে x² + 1/x² = কত?", options: ["18", "16", "14", "12"], answerIndex: 2, explain: "4² − 2 = 14।" },
      { q: "x − 1/x = 3 হলে x² + 1/x² = কত?", options: ["7", "11", "9", "13"], answerIndex: 1, explain: "3² + 2 = 11।" },
      { q: "99² এর মান সূত্র দিয়ে বের করলে কী লিখতে হয়?", options: ["(100 − 1)²", "(90 + 9)²", "(98 + 1)²", "সবগুলোই সঠিক"], answerIndex: 3, explain: "সবগুলো থেকেই 9801 পাওয়া যায়, তবে (100−1)² সবচেয়ে সহজ।" },
    ],
  },
  "ssc-math-c03-l02": {
    lessonId: "ssc-math-c03-l02",
    cheatSheetTitle: "পাঠ ২ চিট-শিট: ঘনের সূত্র (a+b)³ ও অনুসিদ্ধান্ত",
    cheatItems: [
      { formula: "(a + b)³ = a³ + 3a²b + 3ab² + b³", note: "যোগফলের ঘন" },
      { formula: "(a − b)³ = a³ − 3a²b + 3ab² − b³", note: "বিয়োগফলের ঘন" },
      { formula: "a³ + b³ = (a + b)³ − 3ab(a + b)", note: "মান নির্ণয় (+ থাকলে −)" },
      { formula: "a³ − b³ = (a − b)³ + 3ab(a − b)", note: "মান নির্ণয় (− থাকলে +)" },
      { formula: "a³ + b³ = (a + b)(a² − ab + b²)", note: "উৎপাদকের সূত্র" },
      { formula: "a³ − b³ = (a − b)(a² + ab + b²)", note: "উৎপাদকের সূত্র" },
    ],
    mcqs: [
      { q: "a³ + b³ এর মান নির্ণয়ের সূত্র কোনটি?", options: ["(a+b)³ + 3ab(a+b)", "(a+b)³ − 3ab(a+b)", "(a−b)³ + 3ab(a−b)", "(a+b)(a²+ab+b²)"], answerIndex: 1, explain: "ভেতরে প্লাস থাকলে বাইরে −3ab(a+b)।" },
      { q: "a³ − b³ এর মান নির্ণয়ের সূত্র কোনটি?", options: ["(a−b)³ − 3ab(a−b)", "(a−b)³ + 3ab(a−b)", "(a+b)³ − 3ab(a+b)", "(a−b)(a²−ab+b²)"], answerIndex: 1, explain: "ভেতরে মাইনাস থাকলে বাইরে +3ab(a−b)।" },
      { q: "x + 1/x = 3 হলে x³ + 1/x³ = কত?", options: ["27", "18", "36", "9"], answerIndex: 1, explain: "3³ − 3×3 = 27 − 9 = 18।" },
      { q: "x − 1/x = 2 হলে x³ − 1/x³ = কত?", options: ["2", "8", "14", "12"], answerIndex: 2, explain: "2³ + 3×2 = 8 + 6 = 14।" },
      { q: "a + b = 2 এবং ab = 1 হলে a³ + b³ = কত?", options: ["2", "8", "14", "6"], answerIndex: 0, explain: "2³ − 3(1)(2) = 8 − 6 = 2।" },
      { q: "(x − 2)³ এর ধ্রুবক পদ কোনটি?", options: ["8", "−8", "6", "−6"], answerIndex: 1, explain: "(−2)³ = −8।" },
      { q: "a³ + 8 এর উৎপাদক কোনটি?", options: ["(a+2)(a²−2a+4)", "(a+2)(a²+2a+4)", "(a−2)(a²+2a+4)", "(a+2)³"], answerIndex: 0, explain: "a³ + 2³ = (a+2)(a² − 2a + 4)।" },
      { q: "a − b = 3, ab = 2 হলে a³ − b³ = কত?", options: ["9", "27", "45", "18"], answerIndex: 2, explain: "3³ + 3(2)(3) = 27 + 18 = 45।" },
      { q: "x + 1/x = √3 হলে x³ + 1/x³ = কত?", options: ["3√3", "0", "√3", "6√3"], answerIndex: 1, explain: "(√3)³ − 3√3 = 3√3 − 3√3 = 0।" },
      { q: "a + b + c = 0 হলে a³ + b³ + c³ = কত?", options: ["0", "abc", "3abc", "−3abc"], answerIndex: 2, explain: "a+b+c = 0 হলে a³+b³+c³ = 3abc।" },
    ],
  },
  "ssc-math-c03-l03": {
    lessonId: "ssc-math-c03-l03",
    cheatSheetTitle: "পাঠ ৩ চিট-শিট: মান নির্ণয়ের শর্টকাট ও উচ্চতর ঘাত",
    cheatItems: [
      { formula: "x + 1/x = k ⇒ x² + 1/x² = k² − 2", note: "দ্বিঘাত শর্টকাট" },
      { formula: "x − 1/x = k ⇒ x² + 1/x² = k² + 2", note: "বিয়োগ থেকে দ্বিঘাত" },
      { formula: "x⁴ + 1/x⁴ = (x² + 1/x²)² − 2", note: "চতুর্থ ঘাত" },
      { formula: "x³ + 1/x³ = k³ − 3k", note: "ত্রিঘাত শর্টকাট" },
      { formula: "x⁵ + 1/x⁵ = (x² + 1/x²)(x³ + 1/x³) − (x + 1/x)", note: "পঞ্চম ঘাত (বোর্ড CQ)" },
    ],
    mcqs: [
      { q: "x + 1/x = 5 হলে x² + 1/x² = কত?", options: ["27", "23", "25", "20"], answerIndex: 1, explain: "5² − 2 = 23।" },
      { q: "x² + 1/x² = 7 হলে x⁴ + 1/x⁴ = কত?", options: ["51", "47", "49", "45"], answerIndex: 1, explain: "7² − 2 = 47।" },
      { q: "x + 1/x = 2 হলে x⁴ + 1/x⁴ = কত?", options: ["2", "4", "6", "14"], answerIndex: 0, explain: "x = 1 ⇒ 1 + 1 = 2।" },
      { q: "x² − 3x + 1 = 0 হলে x + 1/x = কত?", options: ["1", "3", "−3", "2"], answerIndex: 1, explain: "উভয় পক্ষকে x দিয়ে ভাগ করলে x + 1/x = 3।" },
      { q: "x + 1/x = 4 হলে x − 1/x = কত?", options: ["±√12", "±2", "±√20", "±4"], answerIndex: 0, explain: "(x−1/x)² = 4² − 4 = 12 ⇒ ±√12।" },
      { q: "x² + 1/x² = 18 এবং x > 0 হলে x − 1/x = কত?", options: ["4", "√20", "3", "2"], answerIndex: 0, explain: "(x−1/x)² = 18 − 2 = 16 ⇒ 4।" },
      { q: "x² + 1/x² = 3 এবং x³ + 1/x³ = 2√5 হলে x⁵ + 1/x⁵ = কত? (x + 1/x = √5)", options: ["7√5", "5√5", "6√5", "4√5"], answerIndex: 1, explain: "3×2√5 − √5 = 5√5।" },
      { q: "a + b + c = 9 এবং ab + bc + ca = 31 হলে a² + b² + c² = কত?", options: ["19", "29", "81", "62"], answerIndex: 0, explain: "9² − 2×31 = 81 − 62 = 19।" },
      { q: "x = √3 + √2 হলে 1/x = কত?", options: ["√3 + √2", "√3 − √2", "√2 − √3", "1"], answerIndex: 1, explain: "(√3)² − (√2)² = 1 হওয়ায় 1/x = √3 − √2।" },
      { q: "x = √3 + √2 হলে x + 1/x = কত?", options: ["2√2", "2√3", "√5", "6"], answerIndex: 1, explain: "(√3+√2) + (√3−√2) = 2√3।" },
    ],
  },
  "ssc-math-c03-l04": {
    lessonId: "ssc-math-c03-l04",
    cheatSheetTitle: "পাঠ ৪ চিট-শিট: মিডল টার্ম ও উৎপাদকে বিশ্লেষণ",
    cheatItems: [
      { formula: "x² + (a+b)x + ab = (x + a)(x + b)", note: "গুণফল = ধ্রুবক, যোগফল = মধ্যপদ" },
      { formula: "a² − b² = (a + b)(a − b)", note: "দুই বর্গের অন্তর" },
      { formula: "ধ্রুবক (+): দুই সংখ্যার চিহ্ন একই হবে", note: "চিহ্ন ট্রিক ১" },
      { formula: "ধ্রুবক (−): দুই সংখ্যার চিহ্ন বিপরীত হবে", note: "চিহ্ন ট্রিক ২" },
      { formula: "কমন নেওয়ার পর দুটি ব্র্যাকেট হুবহু এক হতে হবে", note: "নির্ভুলতা যাচাই" },
    ],
    mcqs: [
      { q: "x² + 5x + 6 এর উৎপাদক কোনটি?", options: ["(x+2)(x+3)", "(x−2)(x−3)", "(x+1)(x+6)", "(x+5)(x+1)"], answerIndex: 0, explain: "2×3 = 6 এবং 2+3 = 5।" },
      { q: "x² − 7x + 12 এর উৎপাদক কোনটি?", options: ["(x+3)(x+4)", "(x−3)(x−4)", "(x−6)(x−2)", "(x+6)(x−2)"], answerIndex: 1, explain: "(−3)×(−4) = +12 এবং −3−4 = −7।" },
      { q: "x² − x − 12 এর উৎপাদক কোনটি?", options: ["(x−4)(x+3)", "(x+4)(x−3)", "(x−6)(x+2)", "(x−12)(x+1)"], answerIndex: 0, explain: "−4 + 3 = −1 এবং (−4)(3) = −12।" },
      { q: "4x² − 9 এর উৎপাদক কোনটি?", options: ["(2x−3)²", "(2x+3)(2x−3)", "(4x+3)(x−3)", "(2x+9)(2x−1)"], answerIndex: 1, explain: "(2x)² − 3² = (2x+3)(2x−3)।" },
      { q: "2x² + 5x + 3 এর উৎপাদক কোনটি?", options: ["(2x+3)(x+1)", "(2x+1)(x+3)", "(2x−3)(x−1)", "(x+2)(2x+3)"], answerIndex: 0, explain: "2×3 = 6, 2+3 = 5 ⇒ (2x+3)(x+1)।" },
      { q: "x² − 1 এর উৎপাদক কোনটি?", options: ["(x−1)²", "(x+1)(x−1)", "x(x−1)", "(x+1)²"], answerIndex: 1, explain: "x² − 1² = (x+1)(x−1)।" },
      { q: "a² + 2a − 15 এর উৎপাদক কোনটি?", options: ["(a+5)(a−3)", "(a−5)(a+3)", "(a+15)(a−1)", "(a+5)(a+3)"], answerIndex: 0, explain: "+5 − 3 = +2 এবং 5×(−3) = −15।" },
      { q: "x² + 6x + 9 এর উৎপাদক কোনটি?", options: ["(x+3)(x−3)", "(x+3)²", "(x+9)(x+1)", "x(x+6)"], answerIndex: 1, explain: "এটি পূর্ণবর্গ রাশি (x+3)²।" },
      { q: "x⁴ − 16 এর সম্পূর্ণ উৎপাদক কোনটি?", options: ["(x²+4)(x²−4)", "(x²+4)(x+2)(x−2)", "(x+2)²(x−2)²", "(x−2)⁴"], answerIndex: 1, explain: "x² − 4 কে আবার (x+2)(x−2) ভাঙতে হয়।" },
      { q: "3x² − 12 এর উৎপাদক কোনটি?", options: ["3(x+2)(x−2)", "3(x−4)", "(3x+2)(x−6)", "3(x−2)²"], answerIndex: 0, explain: "আগে 3 কমন নিলে 3(x²−4) = 3(x+2)(x−2)।" },
    ],
  },
  "ssc-math-c03-l05": {
    lessonId: "ssc-math-c03-l05",
    cheatSheetTitle: "পাঠ ৫ চিট-শিট: ভাগশেষ ও উৎপাদক উপপাদ্য",
    cheatItems: [
      { formula: "ভাজক (x − a) ⇒ ভাগশেষ = f(a)", note: "x − a = 0 থেকে x = a" },
      { formula: "ভাজক (x + a) ⇒ ভাগশেষ = f(−a)", note: "চিহ্ন উল্টে যায়!" },
      { formula: "ভাজক (ax − b) ⇒ ভাগশেষ = f(b/a)", note: "সহগ থাকলে ভাগ হবে" },
      { formula: "f(a) = 0 ⇔ (x − a) হলো f(x)-এর উৎপাদক", note: "উৎপাদক উপপাদ্য" },
    ],
    mcqs: [
      { q: "f(x) কে (x − 2) দ্বারা ভাগ করলে ভাগশেষ কত?", options: ["f(−2)", "f(2)", "f(0)", "2"], answerIndex: 1, explain: "x − 2 = 0 ⇒ x = 2 ⇒ f(2)।" },
      { q: "f(x) কে (x + 3) দ্বারা ভাগ করলে ভাগশেষ কত?", options: ["f(3)", "f(−3)", "−f(3)", "f(1/3)"], answerIndex: 1, explain: "x + 3 = 0 ⇒ x = −3 ⇒ f(−3)।" },
      { q: "f(x) = x² − 5x + 6 হলে f(2) = কত?", options: ["0", "2", "4", "−2"], answerIndex: 0, explain: "4 − 10 + 6 = 0।" },
      { q: "f(x) = x³ − 1 হলে নিচের কোনটি উৎপাদক?", options: ["(x + 1)", "(x − 1)", "(x − 2)", "x"], answerIndex: 1, explain: "f(1) = 1 − 1 = 0 ⇒ (x − 1) উৎপাদক।" },
      { q: "f(x) = x² + 3x + 2 কে (x − 1) দিয়ে ভাগ করলে ভাগশেষ কত?", options: ["0", "6", "4", "2"], answerIndex: 1, explain: "f(1) = 1 + 3 + 2 = 6।" },
      { q: "f(x) কে (2x − 1) দ্বারা ভাগ করলে ভাগশেষ কোনটি?", options: ["f(1)", "f(−1/2)", "f(1/2)", "f(2)"], answerIndex: 2, explain: "2x − 1 = 0 ⇒ x = 1/2 ⇒ f(1/2)।" },
      { q: "f(x) = x³ + kx − 6 এর একটি উৎপাদক (x − 2) হলে k = কত?", options: ["−1", "1", "2", "−2"], answerIndex: 0, explain: "f(2) = 8 + 2k − 6 = 0 ⇒ 2k = −2 ⇒ k = −1।" },
      { q: "f(−1) = 0 হলে f(x)-এর একটি উৎপাদক কী হবে?", options: ["(x − 1)", "(x + 1)", "(x + 2)", "x"], answerIndex: 1, explain: "x = −1 ⇒ x + 1 = 0।" },
      { q: "f(x) = x³ − 8 কে (x − 2) দ্বারা ভাগ করলে ভাগশেষ কত?", options: ["0", "8", "−8", "16"], answerIndex: 0, explain: "f(2) = 8 − 8 = 0।" },
      { q: "f(x) = x² − 4x + 5 কে (x − 2) দ্বারা ভাগ করলে ভাগশেষ কত?", options: ["0", "1", "5", "9"], answerIndex: 1, explain: "f(2) = 4 − 8 + 5 = 1।" },
    ],
  },
};

export function getLessonPack(lessonId: string): LessonPack {
  if (PACKS[lessonId]) return PACKS[lessonId];
  if (lessonId.includes("l06") || lessonId.includes("l07")) return PACKS["ssc-math-c03-l03"];
  return PACKS["ssc-math-c03-l01"];
}
