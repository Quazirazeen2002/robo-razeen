import type { Chapter } from "./types";

const RAW_CHAPTERS: [number, string, number, string[]][] = [
  [1, "বাস্তব সংখ্যা", 2, ["সংখ্যার প্রকারভেদ", "অমূলদ সংখ্যার প্রমাণ", "দশমিকের ধরন", "আবৃত দশমিক থেকে ভগ্নাংশ", "আবৃত দশমিকের যোগ-বিয়োগ", "বোর্ড প্রশ্ন"]],
  [2, "সেট ও ফাংশন", 2, ["সেট প্রকাশ", "সংযোগ, ছেদ, পূরক", "ভেনচিত্রের বাস্তব সমস্যা", "অন্বয়, ফাংশন, ডোমেন ও রেঞ্জ", "বোর্ড প্রশ্ন"]],
  [3, "বীজগাণিতিক রাশি", 1, ["বর্গের সূত্র (a+b)²", "ঘনের সূত্র (a+b)³", "মান নির্ণয়ের কৌশল", "মিডল টার্ম উৎপাদক", "ভাগ না করেই ভাগশেষ", "বীজগণিত কোথায় লাগে?", "যশোর বোর্ড ২০২৬ সৃজনশীল ১"]],
  [4, "সূচক ও লগারিদম", 2, ["সূচকের নিয়ম", "সূচকের সরলীকরণ", "লগারিদম কী", "লগের সূত্র", "বৈজ্ঞানিক রূপ ও সাধারণ লগ"]],
  [5, "এক চলকের সমীকরণ", 2, ["একঘাত সমীকরণ", "একঘাতের বাস্তব সমস্যা", "দ্বিঘাত সমীকরণ", "দ্বিঘাতের বাস্তব সমস্যা"]],
  [6, "রেখা, কোণ ও ত্রিভুজ", 4, ["মৌলিক ধারণা", "সমান্তরাল রেখা ও কোণ", "ত্রিভুজের কোণ ও বাহু", "সর্বসমতা", "পিথাগোরাস"]],
  [7, "ব্যবহারিক জ্যামিতি", 4, ["অঙ্কনের নিয়ম", "পরিসীমা দিয়ে ত্রিভুজ", "অন্যান্য শর্তে ত্রিভুজ", "চতুর্ভুজ অঙ্কন"]],
  [8, "বৃত্ত", 3, ["জ্যা ও কেন্দ্র", "কেন্দ্রস্থ ও বৃত্তস্থ কোণ", "বৃত্তস্থ চতুর্ভুজ", "স্পর্শক", "বৃত্ত অঙ্কন", "বোর্ড প্রশ্ন"]],
  [9, "ত্রিকোণমিতিক অনুপাত", 1, ["সমকোণী ত্রিভুজের বাহু", "ছয়টা অনুপাত", "অভেদ", "৩০°, ৪৫°, ৬০°", "০° ও ৯০°", "বোর্ড প্রশ্ন"]],
  [10, "দূরত্ব ও উচ্চতা", 4, ["উন্নতি ও অবনতি কোণ", "এক ত্রিভুজের অঙ্ক", "দুই কোণের অঙ্ক", "বোর্ড প্রশ্ন"]],
  [11, "বীজগাণিতিক অনুপাত", 2, ["অনুপাত", "সমানুপাতের ধর্ম", "ধারাবাহিক অনুপাত", "বাস্তব ভাগ-বাটোয়ারা", "বোর্ড প্রশ্ন"]],
  [12, "দুই চলকের সহসমীকরণ", 2, ["সঙ্গতি ও সমাধান", "প্রতিস্থাপন", "অপনয়ন", "আড়গুণন ও লেখচিত্র", "বাস্তব সমস্যা"]],
  [13, "সসীম ধারা", 3, ["অনুক্রম ও সমান্তর ধারা", "n-তম পদ", "সমষ্টি", "গুণোত্তর ধারা", "বাস্তব সমস্যা"]],
  [14, "অনুপাত, সদৃশতা, প্রতিসমতা", 3, ["ত্রিভুজের অনুপাত উপপাদ্য", "সদৃশতা", "সদৃশ ত্রিভুজের ক্ষেত্রফল", "অনুপাতে রেখাংশ ভাগ", "প্রতিসমতা"]],
  [15, "ক্ষেত্রফল উপপাদ্য ও সম্পাদ্য", 4, ["ক্ষেত্রফলের ধারণা", "মূল উপপাদ্য", "পিথাগোরাসের প্রমাণ", "সম্পাদ্য"]],
  [16, "পরিমিতি", 3, ["ত্রিভুজ", "চতুর্ভুজ", "বহুভুজ", "বৃত্ত", "আয়তাকার ঘনবস্তু ও ঘনক", "বেলন", "বোর্ড প্রশ্ন"]],
  [17, "পরিসংখ্যান", 1, ["গণসংখ্যা সারণি", "গড়", "মধ্যক", "প্রচুরক", "আয়তলেখ ও অজিভ রেখা"]],
];

export const DEFAULT_SSC_CHAPTERS: Chapter[] = RAW_CHAPTERS.map(
  ([num, title, phase, lessonTitles]) => {
    const chId = `ssc-math-c${String(num).padStart(2, "0")}`;
    return {
      id: chId,
      number: num,
      title,
      phase,
      lessons: lessonTitles.map((lTitle, idx) => {
        const order = idx + 1;
        const id = `${chId}-l${String(order).padStart(2, "0")}`;
        const DEMO_VIDEO_MAP: Record<string, string> = {
          "ssc-math-c03-l01": "https://www.youtube.com/watch?v=KS_p5jwsof8",
          "ssc-math-c03-l02": "https://www.youtube.com/watch?v=IglLdi0gxQs",
          "ssc-math-c03-l03": "https://www.youtube.com/watch?v=4mS9kqLLwIg",
          "ssc-math-c03-l04": "https://www.youtube.com/watch?v=usSerMLy-_E",
          "ssc-math-c03-l05": "https://www.youtube.com/watch?v=pvXBF3Lz5h4",
          "ssc-math-c03-l06": "https://www.youtube.com/watch?v=_m9vPB5F5Bw",
          "ssc-math-c03-l07": "https://www.youtube.com/watch?v=HDHmPOwoYYE",
        };
        const isL1 = id === "ssc-math-c03-l01";
        const isL2 = id === "ssc-math-c03-l02";
        const isL3 = id === "ssc-math-c03-l03";
        const demoUrl = DEMO_VIDEO_MAP[id] || null;
        const isDemo = Boolean(demoUrl);
        return {
          id,
          chapter_id: chId,
          order,
          title: lTitle,
          status: isDemo ? "published" : "planned",
          publish_at: null,
          video_url: demoUrl,
          duration_sec: 180,
          captions_url: null,
          notes_url: null,
          is_free_preview: isDemo,
          curriculum_year: 2026,
          quiz: isL1
            ? [
                {
                  prompt: "(a + b)² এর সঠিক সূত্র কোনটি?",
                  options: ["a² + b²", "a² + 2ab + b²", "a² - 2ab + b²"],
                  correctIndex: 1,
                  explanation: "মাঝখানের 2ab পদটি কখনোই বাদ দেওয়া যাবে না।",
                },
                {
                  prompt: "a + b = 5 এবং ab = 6 হলে, a² + b² এর মান কত?",
                  options: ["13", "25", "19"],
                  correctIndex: 0,
                  explanation: "a² + b² = (a + b)² - 2ab = 25 - 12 = 13।",
                },
              ]
            : isL2
            ? [
                {
                  prompt: "a³ + b³ এর উৎপাদক সূত্র কোনটি?",
                  options: [
                    "(a + b)(a² - ab + b²)",
                    "(a + b)(a² + ab + b²)",
                    "(a - b)(a² + ab + b²)",
                  ],
                  correctIndex: 0,
                  explanation: "a³ + b³ = (a + b)(a² - ab + b²) — দ্বিতীয় বন্ধনীতে -ab হয়।",
                },
              ]
            : isL3
            ? [
                {
                  prompt: "x + 1/x = 3 হলে, x² + 1/x² এর মান কত?",
                  options: ["7", "9", "11"],
                  correctIndex: 0,
                  explanation: "x² + 1/x² = (x + 1/x)² - 2 = 3² - 2 = 7।",
                },
              ]
            : [],
          progress: null,
        };
      }),
    };
  }
);
