"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, Lock, Play, Send, Unlock, Upload } from "lucide-react";
import { EASE_PREMIUM, RevealBlock, ScrollProgressBar } from "@/components/MotionPrimitives";
import { Navbar } from "@/components/Navbar";
import { SecureVideoPlayer } from "@/components/SecureVideoPlayer";
import { UpgradeModal } from "@/components/UpgradeModal";
import { DEFAULT_SSC_CHAPTERS } from "@/lib/ssc-curriculum";
import { getStudentSession } from "@/lib/student-auth";
import type { Chapter, CourseResponse, DoubtItem, Lesson } from "@/lib/types";

function CoursePlayerInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const lastSavedSecRef = useRef(0);

  const [chapters, setChapters] = useState<Chapter[]>(DEFAULT_SSC_CHAPTERS);
  const [selectedChapterId, setSelectedChapterId] = useState<string>("ssc-math-c03");
  const [activeLessonId, setActiveLessonId] = useState<string>("ssc-math-c03-l01");
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [isPro, setIsPro] = useState(false);

  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState<
    "demo_finished" | "locked_lesson" | "pricing"
  >("demo_finished");

  const [doubts, setDoubts] = useState<DoubtItem[]>([]);
  const [doubtText, setDoubtText] = useState("");
  const [doubtFile, setDoubtFile] = useState<File | null>(null);
  const [submittingDoubt, setSubmittingDoubt] = useState(false);

  useEffect(() => {
    const syncAccess = () => {
      const hasStudentSession = Boolean(getStudentSession());
      const adminPreviewPro = localStorage.getItem("educa_pro_unlocked") === "true";
      setIsPro(hasStudentSession || adminPreviewPro);
    };
    syncAccess();
    const interval = setInterval(syncAccess, 5000);
    try {
      const savedDone = JSON.parse(localStorage.getItem("educa_completed_lessons") || "[]");
      if (Array.isArray(savedDone)) setCompletedIds(new Set(savedDone));
    } catch {
      // ignore
    }
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const requestedCh = searchParams.get("chapter") || "ssc-math-c03";
    setSelectedChapterId(requestedCh);
    const localMatch =
      DEFAULT_SSC_CHAPTERS.find((c) => c.id === requestedCh) || DEFAULT_SSC_CHAPTERS[2];
    if (localMatch?.lessons.length) setActiveLessonId(localMatch.lessons[0].id);

    fetch("/api/course")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: CourseResponse | null) => {
        if (!data?.chapters?.length) return;
        setChapters(data.chapters);
        const match = data.chapters.find((c) => c.id === requestedCh) || data.chapters[2];
        if (match?.lessons.length) {
          setSelectedChapterId(match.id);
          setActiveLessonId(match.lessons[0].id);
        }
      })
      .catch(() => {});
  }, [searchParams]);

  const currentChapter: Chapter =
    chapters.find((c) => c.id === selectedChapterId) || chapters[2] || chapters[0];
  const isChapterOpen = isPro || currentChapter.number === 3;
  const chapterLessons: Lesson[] = currentChapter?.lessons || [];
  const activeIndex = Math.max(
    0,
    chapterLessons.findIndex((l) => l.id === activeLessonId)
  );
  const activeLesson: Lesson | undefined = chapterLessons[activeIndex] || chapterLessons[0];
  const nextLesson: Lesson | undefined = chapterLessons[activeIndex + 1];

  useEffect(() => {
    if (!activeLesson?.id) return;
    lastSavedSecRef.current = 0;

    fetch(`/api/course/doubts?lesson_id=${encodeURIComponent(activeLesson.id)}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((items: DoubtItem[]) => setDoubts(Array.isArray(items) ? items : []))
      .catch(() => setDoubts([]));
  }, [activeLesson?.id]);

  function markCompleted(lessonId: string) {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      next.add(lessonId);
      localStorage.setItem("educa_completed_lessons", JSON.stringify(Array.from(next)));
      return next;
    });
  }

  async function saveProgress(lessonId: string, watchedSec: number, completed: boolean) {
    if (completed) markCompleted(lessonId);
    try {
      await fetch("/api/course/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: 1,
          lesson_id: lessonId,
          watched_sec: Math.floor(watchedSec),
          completed,
          quiz_score: null,
        }),
      });
    } catch {
      // ignore
    }
  }

  function handleSelectLesson(lesson: Lesson) {
    if (!isChapterOpen || (!isPro && !lesson.is_free_preview && !lesson.video_url)) {
      setUpgradeReason("locked_lesson");
      setUpgradeOpen(true);
      return;
    }
    setActiveLessonId(lesson.id);
  }

  async function handleDoubtSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!doubtText.trim() || !activeLesson) return;
    setSubmittingDoubt(true);
    try {
      const fd = new FormData();
      fd.append("lesson_id", activeLesson.id);
      fd.append("text", doubtText.trim());
      if (doubtFile) fd.append("image", doubtFile);
      const res = await fetch("/api/course/doubts", { method: "POST", body: fd });
      if (res.ok) {
        setDoubtText("");
        setDoubtFile(null);
        const list = await fetch(
          `/api/course/doubts?lesson_id=${encodeURIComponent(activeLesson.id)}`
        ).then((r) => r.json());
        setDoubts(Array.isArray(list) ? list : []);
      }
    } finally {
      setSubmittingDoubt(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#17152F]">
      <ScrollProgressBar />
      <Navbar />
      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        triggerReason={upgradeReason}
        onUnlocked={() => setIsPro(true)}
      />

      <main className="mx-auto max-w-6xl px-3.5 py-4 sm:px-6 sm:py-6 lg:px-10">
        {/* Animated Chapter Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_PREMIUM }}
          className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-[#DDD4F9] pb-4 sm:mb-8 sm:gap-4 sm:pb-6"
        >
          <div>
            <Link
              href={isPro ? "/student" : "/#curriculum"}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B6889] hover:text-[#000B7F]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{isPro ? "আমার ড্যাশবোর্ড" : "সকল অধ্যায়"}</span>
            </Link>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-semibold tracking-[-0.025em] text-[#000B7F] sm:text-4xl">
                অধ্যায় {currentChapter.number}: {currentChapter.title}
              </h1>
              {isChapterOpen ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#CBF36A] px-3 py-1 text-xs font-bold text-[#2F6855]">
                  <Unlock className="h-3.5 w-3.5" />
                  <span>ফ্রি উন্মুক্ত</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#C2CDFF] bg-[#EEF5FF] px-3 py-1 text-xs font-semibold text-[#000B7F]/70">
                  <Lock className="h-3.5 w-3.5" />
                  <span>লক করা</span>
                </span>
              )}
            </div>
          </div>

          <select
            value={currentChapter.id}
            onChange={(e) => {
              const target = chapters.find((c) => c.id === e.target.value);
              if (target && target.number !== 3 && !isPro) {
                setUpgradeReason("locked_lesson");
                setUpgradeOpen(true);
                return;
              }
              router.push(`/course?chapter=${encodeURIComponent(e.target.value)}`);
            }}
            aria-label="অধ্যায় পরিবর্তন"
            className="w-full rounded-full border border-[#C2CDFF] bg-white px-4 py-2.5 text-xs font-semibold text-[#000B7F] outline-none sm:w-auto sm:py-2"
          >
            {chapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                অধ্যায় {ch.number}: {ch.title} {ch.number === 3 ? "(উন্মুক্ত)" : "(লক করা)"}
              </option>
            ))}
          </select>
        </motion.div>

        {/* Focused 2-Column Workspace (Current Chapter Only — No Quizzes) */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <RevealBlock>
              <div className="tv-card p-3.5 shadow-sm">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeLesson?.id || "locked"}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                  >
                    {isChapterOpen && activeLesson?.video_url ? (
                      <SecureVideoPlayer
                        src={activeLesson.video_url}
                        title={activeLesson.title}
                        onTimeUpdateSec={(t) => {
                          if (t - lastSavedSecRef.current >= 10) {
                            lastSavedSecRef.current = t;
                            saveProgress(activeLesson.id, t, false);
                          }
                        }}
                        onEnded={() => {
                          saveProgress(activeLesson.id, activeLesson.duration_sec, true);
                          if (!isPro && activeLesson.is_free_preview) {
                            setUpgradeReason("demo_finished");
                            setUpgradeOpen(true);
                          }
                        }}
                      />
                    ) : (
                      <div className="flex aspect-video w-full flex-col items-center justify-center rounded-[16px] bg-[#000B7F] p-6 text-center text-[#EEF5FF]">
                        <Lock className="mb-3 h-7 w-7 text-[#CBF36A]" />
                        <div className="text-lg font-semibold">{activeLesson?.title}</div>
                        <p className="mt-1.5 max-w-sm text-xs text-[#EEF5FF]/75">
                          {isChapterOpen
                            ? "এই পাঠের ভিডিওটি শীঘ্রই যুক্ত হচ্ছে।"
                            : "বর্তমানে শুধুমাত্র অধ্যায় ৩ (বীজগাণিতিক রাশি) সবার জন্য ফ্রি উন্মুক্ত।"}
                        </p>
                        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                          {!isChapterOpen && (
                            <>
                              <Link href="/login" className="ymh-btn-lime">
                                শিক্ষার্থী লগইন
                              </Link>
                              <Link href="/course?chapter=ssc-math-c03" className="inline-flex h-11 items-center rounded-full border border-white/30 bg-white/10 px-4 text-xs font-semibold text-white hover:bg-white/20">
                                ফ্রি অধ্যায় ৩ দেখুন
                              </Link>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setUpgradeReason("locked_lesson");
                              setUpgradeOpen(true);
                            }}
                            className="ymh-btn-primary"
                          >
                            WhatsApp-এ ভর্তি হোন
                          </button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {activeLesson && (
                  <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-1 pt-4">
                    <div>
                      <span className="font-mono-code text-[11px] text-[#3b9baa]">
                        পাঠ {String(activeLesson.order).padStart(2, "0")}
                      </span>
                      <h2 className="text-xl font-medium text-[#132b57]">{activeLesson.title}</h2>
                    </div>
                    {nextLesson && isChapterOpen && (
                      <button
                        type="button"
                        onClick={() => handleSelectLesson(nextLesson)}
                        className="tv-btn-secondary h-9 px-4 text-xs"
                      >
                        <span>পরবর্তী পাঠ</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </RevealBlock>

            {/* Doubt Box */}
            <RevealBlock delay={0.1}>
              <div className="tv-card p-6">
                <span className="tv-eyebrow">/প্রশ্নোত্তর</span>
                <h3 className="mt-1 text-lg font-medium text-[#132b57]">প্রশ্ন জমা দিন</h3>
                <p className="mt-1 text-xs text-[#132b57]/60">
                  এই পাঠের কোনো অংশ বুঝতে সমস্যা হলে এখানে প্রশ্ন লিখুন বা খাতার ছবি যুক্ত করুন।
                </p>
                <form onSubmit={handleDoubtSubmit} className="mt-4 space-y-3">
                  <textarea
                    rows={2}
                    required
                    value={doubtText}
                    onChange={(e) => setDoubtText(e.target.value)}
                    placeholder="এই পাঠ সম্পর্কে আপনার প্রশ্ন লিখুন..."
                    className="w-full rounded-xl border border-[#132b57]/15 bg-white px-4 py-3 text-sm text-[#132b57] outline-none focus:border-[#52b7c6]"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#132b57]/15 bg-white px-3.5 py-1.5 text-xs text-[#132b57]/75 hover:text-[#132b57]">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{doubtFile ? doubtFile.name : "ছবি যুক্ত করুন"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => setDoubtFile(e.target.files?.[0] || null)}
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={submittingDoubt}
                      className="tv-btn-teal"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>পাঠান</span>
                    </button>
                  </div>
                </form>

                {doubts.length > 0 && (
                  <div className="mt-4 space-y-2.5">
                    {doubts.map((d) => (
                      <div
                        key={d.id}
                        className="rounded-xl border border-[#132b57]/10 bg-white p-4 text-sm"
                      >
                        <div className="font-medium text-[#132b57]">{d.text}</div>
                        {d.answer && (
                          <div className="mt-2 border-t border-[#132b57]/10 pt-2 text-[#2b7a8a]">
                            উত্তর: {d.answer}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </RevealBlock>
          </div>

          {/* Right: Isolated Current Chapter Lessons */}
          <RevealBlock delay={0.08} className="lg:col-span-4">
            <aside className="tv-card p-5">
              <span className="tv-eyebrow">/পাঠসমূহ</span>
              <h2 className="mb-4 mt-1 text-base font-medium text-[#132b57]">
                {currentChapter.title}
              </h2>

              <div className="space-y-1.5">
                {chapterLessons.map((l) => {
                  const active = l.id === activeLesson?.id;
                  const done = completedIds.has(l.id);
                  const unlocked =
                    isChapterOpen && (isPro || l.is_free_preview || Boolean(l.video_url));

                  return (
                    <motion.button
                      key={l.id}
                      type="button"
                      whileHover={{ x: 3 }}
                      transition={{ duration: 0.15 }}
                      onClick={() => handleSelectLesson(l)}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-left text-sm transition-colors ${
                        active
                          ? "bg-[#000B7F] text-[#FBFBFA]"
                          : "text-[#000B7F] hover:bg-[#EEF5FF]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="font-mono-code text-xs opacity-60">
                          {String(l.order).padStart(2, "0")}
                        </span>
                        <span className="font-medium">{l.title}</span>
                      </span>
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5cd2ff]" />
                      ) : unlocked && l.video_url ? (
                        <Play className="h-3.5 w-3.5 shrink-0 opacity-75" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 shrink-0 opacity-45" />
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </aside>
          </RevealBlock>
        </div>
      </main>
    </div>
  );
}

export default function CoursePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f7fafd] p-10 text-center text-sm text-[#132b57]/50">
          লোড হচ্ছে...
        </div>
      }
    >
      <CoursePlayerInner />
    </Suspense>
  );
}
