"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  GitBranch,
  LogOut,
  MessageCircle,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Timer,
  Trophy,
} from "lucide-react";
import { ChapterArtwork } from "@/components/ChapterArtwork";
import { CurriculumTreeMap } from "@/components/CurriculumTreeMap";
import { EASE_PREMIUM, ScrollProgressBar } from "@/components/MotionPrimitives";
import { RadialSkillWheel } from "@/components/RadialSkillWheel";
import { UpgradeModal } from "@/components/UpgradeModal";
import { DEFAULT_SSC_CHAPTERS } from "@/lib/ssc-curriculum";
import {
  computeRemainingTime,
  getStudentSession,
  logoutStudent,
  type StudentSession,
} from "@/lib/student-auth";
import type { Chapter, CourseResponse } from "@/lib/types";

const WEEK_DAYS = [
  { label: "শনি", done: true },
  { label: "রবি", done: true },
  { label: "সোম", done: true },
  { label: "মঙ্গল", done: true },
  { label: "বুধ", done: true },
  { label: "বৃহঃ", done: true },
  { label: "শুক্র", done: true },
];

export default function StudentDashboardPage() {
  const router = useRouter();
  const [session, setSession] = useState<StudentSession | null>(null);
  const [checked, setChecked] = useState(false);

  const [chapters, setChapters] = useState<Chapter[]>(DEFAULT_SSC_CHAPTERS);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<"wheel" | "tree" | "path">("wheel");
  const [searchQuery, setSearchQuery] = useState("");
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [subExpired, setSubExpired] = useState(false);
  const [renewOpen, setRenewOpen] = useState(false);

  // Built-in 25-minute Study Focus Timer
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Live 1-second subscription countdown & auto-off check
  useEffect(() => {
    if (!session) return;
    const tick = setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      const rem = computeRemainingTime(session.startedAtIso, session.expiresAtIso, now);
      if (rem.expired) {
        logoutStudent();
        setSubExpired(true);
        clearInterval(tick);
      }
    }, 1000);
    return () => clearInterval(tick);
  }, [session]);

  useEffect(() => {
    const s = getStudentSession();
    if (!s) {
      router.replace("/login");
      return;
    }
    setSession(s);
    setChecked(true);

    try {
      const savedDone = JSON.parse(localStorage.getItem("educa_completed_lessons") || "[]");
      if (Array.isArray(savedDone)) setCompletedIds(new Set(savedDone));
    } catch {
      // ignore
    }

    fetch("/api/course")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: CourseResponse | null) => {
        if (data?.chapters?.length) setChapters(data.chapters);
      })
      .catch(() => {});
  }, [router]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const totalLessons = useMemo(
    () => chapters.reduce((acc, ch) => acc + ch.lessons.length, 0),
    [chapters]
  );

  const completedCount = completedIds.size;
  const masteryPct = totalLessons > 0 ? Math.min(100, Math.round((completedCount / totalLessons) * 100)) : 0;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const hits: { chapterId: string; chapterNum: number; chapterTitle: string; lessonTitle: string }[] = [];
    chapters.forEach((ch) => {
      if (ch.title.toLowerCase().includes(q)) {
        hits.push({
          chapterId: ch.id,
          chapterNum: ch.number,
          chapterTitle: ch.title,
          lessonTitle: "সম্পূর্ণ অধ্যায় দেখুন",
        });
      }
      ch.lessons.forEach((l) => {
        if (l.title.toLowerCase().includes(q)) {
          hits.push({
            chapterId: ch.id,
            chapterNum: ch.number,
            chapterTitle: ch.title,
            lessonTitle: l.title,
          });
        }
      });
    });
    return hits.slice(0, 6);
  }, [chapters, searchQuery]);

  function handleLogout() {
    logoutStudent();
    router.push("/");
  }

  if (!checked || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F7FC] text-sm font-semibold text-[#000B7F]">
        লোড হচ্ছে...
      </div>
    );
  }

  if (subExpired) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F7FC] px-6 text-center text-[#17152F]">
        <UpgradeModal open={renewOpen} onClose={() => setRenewOpen(false)} triggerReason="pricing" />
        <div className="w-full max-w-md rounded-[30px] bg-[#000B7F] p-9 text-[#EEF5FF]">
          <Clock className="mx-auto h-12 w-12 text-[#CBF36A]" />
          <h1 className="mt-4 text-2xl font-bold text-white">
            আপনার সাবস্ক্রিপশনের মেয়াদ শেষ হয়েছে
          </h1>
          <p className="mt-2 text-sm text-[#EEF5FF]/80">
            সময় শেষ হওয়ায় আপনার অ্যাক্সেস স্বয়ংক্রিয়ভাবে বন্ধ হয়ে গেছে। পুনরায় চালু করতে মাসিক (৳৩৫০) বা বার্ষিক (৳২,৪৯৯) প্যাক নবায়ন করুন।
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button type="button" onClick={() => setRenewOpen(true)} className="ymh-btn-lime w-full">
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp-এ নবায়ন করুন</span>
            </button>
            <Link href="/course?chapter=ssc-math-c03" className="ymh-btn-primary w-full">
              ফ্রি অধ্যায় ৩ দেখুন
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const subRemaining = computeRemainingTime(session.startedAtIso, session.expiresAtIso, nowMs);
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const ringCircumference = 2 * Math.PI * 36;
  const ringOffset = ringCircumference * (1 - Math.max(0.08, masteryPct / 100));

  return (
    <div className="min-h-screen bg-[#F4F7FC] text-[#17152F]">
      <ScrollProgressBar />

      {/* DISTINCT MODERN STUDY APP TOP BAR */}
      <header className="sticky top-0 z-40 border-b border-[#C2CDFF]/60 bg-[#FBFBFA]/90 backdrop-blur-md">
        <div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">
          <div className="flex items-center gap-3">
            <Link href="/student" className="flex items-center gap-2.5">
              <span className="h-9 w-9 overflow-hidden rounded-full border-2 border-[#0096FF] bg-[#000B7F]">
                <img
                  src="/brand/robo-razeen-wave.jpg"
                  alt="Robo Razeen"
                  className="h-full w-full object-cover"
                />
              </span>
              <div className="leading-none">
                <div className="text-sm font-bold text-[#000B7F]">Robo Razeen</div>
                <div className="mt-0.5 text-[10px] font-semibold text-[#0096FF]">
                  স্টুডেন্ট স্টুডিও
                </div>
              </div>
            </Link>
          </div>

          {/* Interactive Quick Search */}
          <div className="relative hidden w-full max-w-md md:block">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6889]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="যেকোনো অধ্যায় বা পাঠ খুঁজুন (যেমন: বর্গের সূত্র, বৃত্ত)..."
              className="w-full rounded-full border border-[#C2CDFF] bg-white py-2 pl-10 pr-4 text-xs text-[#000B7F] outline-none focus:border-[#0096FF]"
            />

            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-11 z-50 overflow-hidden rounded-2xl border border-[#C2CDFF] bg-white shadow-xl">
                {searchResults.map((hit, idx) => (
                  <button
                    key={`${hit.chapterId}-${idx}`}
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      router.push(`/course?chapter=${encodeURIComponent(hit.chapterId)}`);
                    }}
                    className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs hover:bg-[#EEF5FF]"
                  >
                    <div>
                      <div className="font-bold text-[#000B7F]">{hit.lessonTitle}</div>
                      <div className="text-[11px] text-[#6B6889]">
                        অধ্যায় {hit.chapterNum}: {hit.chapterTitle}
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-[#0096FF]" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Streak + Student Chip + Logout */}
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0D9] px-3 py-1.5 text-xs font-bold text-[#000B7F]">
              <Flame className="h-3.5 w-3.5 fill-[#FFAD32] text-[#FFAD32]" />
              <span>{session.streakDays} দিন</span>
            </span>

            <span className="hidden items-center gap-2 rounded-full border border-[#C2CDFF] bg-white px-3 py-1.5 text-xs font-semibold text-[#000B7F] sm:inline-flex">
              <span className="h-2 w-2 rounded-full bg-[#2F6855]" />
              <span>{session.name}</span>
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#C2CDFF] bg-white px-3.5 text-xs font-semibold text-[#000B7F] transition-colors hover:bg-[#FFF0D9]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">লগআউট</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-5 sm:space-y-8 sm:px-5 sm:py-8 lg:px-8">
        {/* Mobile Quick Search Bar */}
        <div className="relative md:hidden">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6889]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="যেকোনো অধ্যায় বা পাঠ খুঁজুন..."
            className="w-full rounded-full border border-[#C2CDFF] bg-white py-2.5 pl-10 pr-4 text-sm text-[#000B7F] outline-none focus:border-[#0096FF]"
          />
          {searchResults.length > 0 && (
            <div className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl border border-[#C2CDFF] bg-white shadow-xl">
              {searchResults.map((hit, idx) => (
                <button
                  key={`m-${hit.chapterId}-${idx}`}
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    router.push(`/course?chapter=${encodeURIComponent(hit.chapterId)}`);
                  }}
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-xs hover:bg-[#EEF5FF]"
                >
                  <div>
                    <div className="font-bold text-[#000B7F]">{hit.lessonTitle}</div>
                    <div className="text-[11px] text-[#6B6889]">
                      অধ্যায় {hit.chapterNum}: {hit.chapterTitle}
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-[#0096FF]" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 1. BENTO COMMAND DECK */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_PREMIUM }}
          className="grid grid-cols-1 gap-5 lg:grid-cols-12"
        >
          {/* Main Welcome & Continue Watching Card */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[28px] bg-[#000B7F] p-7 text-[#EEF5FF] sm:p-9 lg:col-span-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-[#0096FF]/35 blur-2xl"
            />
            <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-[#CBF36A]">
                  <Sparkles className="h-3 w-3" />
                  <span>{session.studentClass} · সক্রিয় সদস্য</span>
                </span>
                <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
                  স্বাগতম, {session.name}
                </h1>
                <p className="mt-1.5 max-w-md text-sm text-[#EEF5FF]/80">
                  তোমার সব অধ্যায় এখন উন্মুক্ত! আজকের লক্ষ্য পূরণ করতে অধ্যায় ৩ থেকে পড়াশোনা চালিয়ে যাও।
                </p>
              </div>

              {/* Animated Mastery Ring */}
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 88 88">
                  <circle
                    cx="44"
                    cy="44"
                    r="36"
                    fill="none"
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="7"
                  />
                  <motion.circle
                    cx="44"
                    cy="44"
                    r="36"
                    fill="none"
                    stroke="#CBF36A"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    initial={{ strokeDashoffset: ringCircumference }}
                    animate={{ strokeDashoffset: ringOffset }}
                    transition={{ duration: 0.9, ease: EASE_PREMIUM }}
                  />
                </svg>
                <div className="absolute text-center">
                  <div className="text-lg font-bold text-white">{masteryPct}%</div>
                  <div className="text-[9px] text-[#CBF36A]">অগ্রগতি</div>
                </div>
              </div>
            </div>

            {/* Live Subscription Auto-Countdown Bar */}
            <div className="relative z-10 mt-5 rounded-2xl border border-[#CBF36A]/35 bg-[#0047BB]/65 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#CBF36A]">
                  <Clock className="h-3.5 w-3.5" />
                  <span>সাবস্ক্রিপশন মেয়াদ বাকি ({session.planType === "yearly" ? "বার্ষিক" : "মাসিক"})</span>
                </span>
                <span className="font-mono-code font-bold text-white">
                  {subRemaining.days} দিন · {String(subRemaining.hours).padStart(2, "0")}ঘ :{" "}
                  {String(subRemaining.minutes).padStart(2, "0")}মি :{" "}
                  {String(subRemaining.seconds).padStart(2, "0")}সে
                </span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  style={{ width: `${Math.max(3, subRemaining.percentLeft)}%` }}
                  className="h-full rounded-full bg-[#CBF36A] transition-all duration-500"
                />
              </div>
            </div>

            <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/10 p-4">
              <div>
                <div className="text-[11px] font-semibold text-[#CBF36A]">সর্বশেষ পাঠ</div>
                <div className="mt-0.5 text-sm font-bold text-white">
                  অধ্যায় ০৩ · বীজগাণিতিক রাশি (বর্গের সূত্র)
                </div>
              </div>
              <Link href="/course?chapter=ssc-math-c03" className="ymh-btn-lime h-10 px-5 text-xs">
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>চালিয়ে যাও</span>
              </Link>
            </div>
          </div>

          {/* Right Bento Column: Side-by-Side 2-Col Bento on Mobile */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:gap-5">
            {/* Focus Pomodoro Timer */}
            <div className="flex flex-col justify-between rounded-[26px] bg-[#E9FDB6] p-6 text-[#000B7F]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2F6855]">
                  <Timer className="h-4 w-4" />
                  <span>ফোকাস স্টাডি টাইমার</span>
                </span>
                <span className="rounded-full bg-[#CBF36A] px-2.5 py-0.5 text-[10px] font-bold text-[#2F6855]">
                  ২৫ মিনিট সেশন
                </span>
              </div>

              <div className="my-3 flex items-center justify-between gap-4">
                <div className="font-mono-code text-4xl font-bold tracking-tight text-[#000B7F]">
                  {mins}:{secs}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTimerRunning((v) => !v)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#000B7F] px-4 text-xs font-bold text-white hover:bg-[#0047BB]"
                  >
                    {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{timerRunning ? "বিরতি" : "শুরু"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setSecondsLeft(25 * 60);
                    }}
                    aria-label="Reset timer"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-[#000B7F] hover:bg-white"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Weekly Streak & Completed Lessons */}
            <div className="rounded-[26px] border border-[#C2CDFF] bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#000B7F]">
                  <Trophy className="h-4 w-4 text-[#FFAD32]" />
                  <span>সাপ্তাহিক ধারাবাহিকতা</span>
                </span>
                <span className="text-xs font-semibold text-[#0047BB]">
                  সম্পন্ন পাঠ: {completedCount}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-7 gap-1.5">
                {WEEK_DAYS.map((d) => (
                  <div
                    key={d.label}
                    className="flex flex-col items-center rounded-2xl bg-[#EEF5FF] py-2 text-center"
                  >
                    <span className="text-[10px] font-semibold text-[#6B6889]">{d.label}</span>
                    <CheckCircle2 className="mt-1 h-4 w-4 text-[#0096FF]" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.section>

        {/* 2. DUAL-VIEW INTERACTIVE CURRICULUM EXPLORER */}
        <section className="rounded-[28px] bg-[#0047BB] p-4 text-[#EEF5FF] sm:rounded-[32px] sm:p-9">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-[#CBF36A]">
                <span className="h-2 w-2 rounded-full bg-[#CBF36A]" />
                <span>সকল অধ্যায় আনলকড</span>
              </span>
              <h2 className="mt-2.5 text-2xl font-bold text-white sm:text-3xl">
                তোমার পাঠ্যক্রম ও শেখার পথ
              </h2>
            </div>

            <div className="inline-flex rounded-full border border-white/20 bg-[#000B7F]/70 p-1">
              <button
                type="button"
                onClick={() => setViewMode("wheel")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all ${
                  viewMode === "wheel"
                    ? "bg-[#CBF36A] text-[#000B7F]"
                    : "text-[#EEF5FF]/80 hover:text-white"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>হুইল</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("tree")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all ${
                  viewMode === "tree"
                    ? "bg-[#CBF36A] text-[#000B7F]"
                    : "text-[#EEF5FF]/80 hover:text-white"
                }`}
              >
                <GitBranch className="h-3.5 w-3.5" />
                <span>শাখা</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("path")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all ${
                  viewMode === "path"
                    ? "bg-[#CBF36A] text-[#000B7F]"
                    : "text-[#EEF5FF]/80 hover:text-white"
                }`}
              >
                <Compass className="h-3.5 w-3.5" />
                <span>কার্ড</span>
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {viewMode === "wheel" ? (
              <motion.div
                key="wheel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <RadialSkillWheel chapters={chapters} completedIds={completedIds} />
              </motion.div>
            ) : viewMode === "tree" ? (
              <motion.div
                key="tree"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <CurriculumTreeMap
                  chapters={chapters}
                  unlockedAll
                  completedIds={completedIds}
                  onLockedClick={() => {}}
                />
              </motion.div>
            ) : (
              <motion.div
                key="path"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4"
              >
                {chapters.map((ch, idx) => {
                  const doneInCh = ch.lessons.filter((l) => completedIds.has(l.id)).length;
                  const pct =
                    ch.lessons.length > 0
                      ? Math.round((doneInCh / ch.lessons.length) * 100)
                      : 0;
                  const hasVideo = ch.lessons.some((l) => Boolean(l.video_url));

                  return (
                    <motion.button
                      key={ch.id}
                      type="button"
                      whileHover={{ y: -6, scale: 1.015 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() =>
                        router.push(`/course?chapter=${encodeURIComponent(ch.id)}`)
                      }
                      className="group flex aspect-square flex-col justify-between overflow-hidden rounded-[24px] bg-[#FBFBFA] p-4 text-left text-[#000B7F] transition-shadow hover:shadow-xl"
                    >
                      <div className="relative h-[56%] w-full">
                        <ChapterArtwork chapterNumber={ch.number} index={idx} locked={false} />
                        {hasVideo && (
                          <span className="absolute right-2.5 top-2.5 rounded-full bg-[#000B7F] px-2.5 py-0.5 text-[10px] font-bold text-[#CBF36A]">
                            ভিডিও প্রস্তুত
                          </span>
                        )}
                      </div>

                      <div className="mt-3 flex flex-1 flex-col justify-between">
                        <div>
                          <div className="font-mono-code text-[11px] font-semibold text-[#0047BB]">
                            অধ্যায় {String(ch.number).padStart(2, "0")}
                          </div>
                          <h3 className="mt-0.5 line-clamp-2 text-[15px] font-bold leading-snug text-[#000B7F]">
                            {ch.title}
                          </h3>
                        </div>

                        <div className="mt-2">
                          <div className="mb-1 flex justify-between text-[10px] font-semibold text-[#6B6889]">
                            <span>অগ্রগতি</span>
                            <span>{pct}%</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EEF5FF]">
                            <div
                              style={{ width: `${Math.max(hasVideo ? 12 : 4, pct)}%` }}
                              className="h-full rounded-full bg-[#0096FF]"
                            />
                          </div>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}
