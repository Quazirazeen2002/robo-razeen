"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Eye,
  Layers,
  ListChecks,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Sparkles,
  XCircle,
} from "lucide-react";
import { getLessonPack } from "@/lib/lesson-packs";
import {
  BOARD_TRAPS,
  CQ_PRACTICE_LIST,
  getCheatSheetForChapter,
  getCQForLesson,
  getSolvedTraps,
  getTrapForLesson,
  markTrapSolved,
  type BoardTrapItem,
  type CQPracticeItem,
} from "@/lib/study-toolkit-data";

interface LessonPracticeToolkitProps {
  lessonId: string;
  chapterNumber: number;
}

export function LessonPracticeToolkit({
  lessonId,
  chapterNumber,
}: LessonPracticeToolkitProps) {
  const isChapter3 = chapterNumber === 3;
  const [activeTab, setActiveTab] = useState<"cq" | "mcq" | "sheet" | "trap" | "lab">(
    isChapter3 ? "cq" : "sheet"
  );

  // --- 0. Per-Lesson 10-MCQ State ---
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, number>>({});

  // --- 1. Board Trap State ---
  const [trapIdx, setTrapIdx] = useState<number>(() => {
    const found = BOARD_TRAPS.findIndex((t) => t.lessonId === lessonId);
    return found >= 0 ? found : 0;
  });
  const [pickedLine, setPickedLine] = useState<number | null>(null);
  const [solvedTraps, setSolvedTraps] = useState<string[]>([]);

  // --- 2. CQ Unfold State ---
  const [cqIdx, setCqIdx] = useState<number>(() => {
    const match = getCQForLesson(lessonId);
    const idx = CQ_PRACTICE_LIST.findIndex((c) => c.id === match.id);
    return idx >= 0 ? idx : 0;
  });
  const [activePartCode, setActivePartCode] = useState<"ক" | "খ" | "গ">("ক");
  const [revealedSteps, setRevealedSteps] = useState<number>(0);

  // --- 3. Interactive Visual Lab State ---
  const [labMode, setLabMode] = useState<"square" | "remainder">("square");
  const [valA, setValA] = useState<number>(4);
  const [valB, setValB] = useState<number>(2);
  const [valX, setValX] = useState<number>(2);

  useEffect(() => {
    setSolvedTraps(getSolvedTraps());
  }, []);

  // Sync trap, CQ, MCQs & default tab when chapter/lesson changes
  useEffect(() => {
    setActiveTab(chapterNumber === 3 ? "cq" : "sheet");
    setMcqAnswers({});
    const matchedTrap = getTrapForLesson(lessonId);
    const tIdx = BOARD_TRAPS.findIndex((t) => t.id === matchedTrap.id);
    if (tIdx >= 0) setTrapIdx(tIdx);
    setPickedLine(null);

    const matchedCq = getCQForLesson(lessonId);
    const cIdx = CQ_PRACTICE_LIST.findIndex((c) => c.id === matchedCq.id);
    if (cIdx >= 0) setCqIdx(cIdx);
    setActivePartCode("ক");
    setRevealedSteps(0);
  }, [lessonId, chapterNumber]);

  const currentSheet = getCheatSheetForChapter(chapterNumber);
  const lessonPack = getLessonPack(lessonId);
  const mcqAnsweredCount = Object.keys(mcqAnswers).length;
  const mcqCorrectCount = Object.entries(mcqAnswers).reduce((acc, [idx, opt]) => {
    const q = lessonPack.mcqs[Number(idx)];
    return acc + (q && q.answerIndex === opt ? 1 : 0);
  }, 0);

  const currentTrap: BoardTrapItem = BOARD_TRAPS[trapIdx] || BOARD_TRAPS[0];
  const isTrapCorrect = pickedLine === currentTrap.bugLineIndex;
  const currentCQ: CQPracticeItem = CQ_PRACTICE_LIST[cqIdx] || CQ_PRACTICE_LIST[0];
  const currentPart =
    currentCQ.parts.find((p) => p.code === activePartCode) || currentCQ.parts[0];

  function handlePickTrapLine(idx: number) {
    setPickedLine(idx);
    if (idx === currentTrap.bugLineIndex) {
      setSolvedTraps(markTrapSolved(currentTrap.id));
    }
  }

  // Visual Lab computations
  const totalSide = valA + valB;
  const aPct = Math.round((valA / totalSide) * 100);
  const bPct = 100 - aPct;
  const fxVal = valX * valX - 5 * valX + 6;
  const isRoot = fxVal === 0;

  return (
    <div className="overflow-hidden rounded-[24px] border border-[#C2CDFF] bg-white shadow-sm">
      {/* Toolkit Header + 3 Tabs */}
      <div className="border-b border-[#E5E9FA] bg-[#F4F7FC] px-4 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-[#0047BB]">
              <Sparkles className="h-3.5 w-3.5 text-[#0096FF]" />
              <span>বোর্ড এক্সাম প্র্যাকটিস ল্যাব</span>
            </span>
            <h3 className="mt-0.5 text-base font-bold text-[#000B7F] sm:text-lg">
              ভিডিও দেখার পর নিজেকে যাচাই করো
            </h3>
          </div>

          <div className="inline-flex w-full flex-wrap gap-1 rounded-2xl border border-[#C2CDFF] bg-white p-1 sm:w-auto sm:rounded-full">
            {isChapter3 && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTab("cq")}
                  className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-xs font-bold transition-all sm:flex-none sm:px-3.5 ${
                    activeTab === "cq"
                      ? "bg-[#000B7F] text-[#CBF36A]"
                      : "text-[#000B7F]/70 hover:text-[#000B7F]"
                  }`}
                >
                  <Layers className="h-3.5 w-3.5 shrink-0" />
                  <span>সৃজনশীল (CQ)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("mcq")}
                  className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-xs font-bold transition-all sm:flex-none sm:px-3.5 ${
                    activeTab === "mcq"
                      ? "bg-[#000B7F] text-[#CBF36A]"
                      : "text-[#000B7F]/70 hover:text-[#000B7F]"
                  }`}
                >
                  <ListChecks className="h-3.5 w-3.5 shrink-0" />
                  <span>১০টি MCQ</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setActiveTab("sheet")}
              className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-xs font-bold transition-all sm:flex-none sm:px-3.5 ${
                activeTab === "sheet"
                  ? "bg-[#000B7F] text-[#CBF36A]"
                  : "text-[#000B7F]/70 hover:text-[#000B7F]"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span>চিট-শিট</span>
            </button>
            {isChapter3 && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTab("trap")}
                  className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-xs font-bold transition-all sm:flex-none sm:px-3.5 ${
                    activeTab === "trap"
                      ? "bg-[#000B7F] text-[#CBF36A]"
                      : "text-[#000B7F]/70 hover:text-[#000B7F]"
                  }`}
                >
                  <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                  <span>বোর্ডের ফাঁদ</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("lab")}
                  className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-xs font-bold transition-all sm:flex-none sm:px-3.5 ${
                    activeTab === "lab"
                      ? "bg-[#000B7F] text-[#CBF36A]"
                      : "text-[#000B7F]/70 hover:text-[#000B7F]"
                  }`}
                >
                  <Sliders className="h-3.5 w-3.5 shrink-0" />
                  <span>ভিজ্যুয়াল ল্যাব</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Tab Body */}
      <div className="p-4 sm:p-6">
        <AnimatePresence mode="wait">
          {/* TAB 1: BOARD TRAP DETECTOR */}
          {activeTab === "trap" && (
            <motion.div
              key="trap-tab"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#FFF0D9] px-3 py-1 text-[11px] font-bold text-[#9A4B00]">
                    ফাঁদ {trapIdx + 1}/{BOARD_TRAPS.length}
                  </span>
                  <span className="rounded-full bg-[#EEF5FF] px-3 py-1 text-[11px] font-bold text-[#0047BB]">
                    সমাধান করেছ: {solvedTraps.length}/{BOARD_TRAPS.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTrapIdx((prev) => (prev + 1) % BOARD_TRAPS.length);
                    setPickedLine(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-[#C2CDFF] bg-[#F4F7FC] px-3 py-1.5 text-xs font-semibold text-[#000B7F] hover:bg-[#EEF5FF]"
                >
                  <span>পরের ফাঁদ দেখো</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="rounded-2xl border border-[#C2CDFF]/80 bg-[#FBFBFA] p-4">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
                  <div>
                    <div className="text-sm font-bold text-[#000B7F]">{currentTrap.title}</div>
                    <p className="mt-1 text-xs font-medium text-[#17152F]/80">
                      {currentTrap.problemStatement}
                    </p>
                    <p className="mt-1.5 text-[11px] font-semibold text-[#0047BB]">
                      নিচের সমাধানের যে লাইনে বোর্ড পরীক্ষার ভুল লুকিয়ে আছে, সেই লাইনে ট্যাপ করো 👇
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {currentTrap.lines.map((line, idx) => {
                    const isPicked = pickedLine === idx;
                    const isBug = idx === currentTrap.bugLineIndex;
                    let cardStyle =
                      "border-[#DDD4F9] bg-white text-[#17152F] hover:border-[#0096FF] hover:bg-[#EEF5FF]/60";
                    if (pickedLine !== null) {
                      if (isPicked && isBug) {
                        cardStyle = "border-[#10B981] bg-[#ECFDF5] text-[#065F46] ring-2 ring-[#10B981]/30";
                      } else if (isPicked && !isBug) {
                        cardStyle = "border-[#EF4444] bg-[#FEF2F2] text-[#991B1B]";
                      } else if (isBug) {
                        cardStyle = "border-[#10B981]/60 bg-[#ECFDF5]/60 text-[#065F46]";
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handlePickTrapLine(idx)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-all ${cardStyle}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EEF5FF] font-mono-code text-[11px] font-bold text-[#000B7F]">
                            {idx + 1}
                          </span>
                          <span className="font-mono-code text-xs font-semibold sm:text-sm">
                            {line}
                          </span>
                        </div>
                        {pickedLine !== null && isBug && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                        )}
                        {isPicked && !isBug && (
                          <XCircle className="h-4 w-4 shrink-0 text-[#EF4444]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {pickedLine !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-2xl border p-4 ${
                    isTrapCorrect
                      ? "border-[#10B981]/40 bg-[#ECFDF5]"
                      : "border-[#F59E0B]/40 bg-[#FFFBEB]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#000B7F]">
                      {isTrapCorrect ? (
                        <>
                          <Award className="h-4 w-4 text-[#059669]" />
                          <span className="text-[#065F46]">দারুণ! একদম সঠিক ভুল ধরেছো!</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-[#D97706]" />
                          <span className="text-[#92400E]">
                            আসল ভুলটি ছিল লাইন {currentTrap.bugLineIndex + 1}-এ
                          </span>
                        </>
                      )}
                    </div>
                    <span className="rounded-full bg-[#000B7F] px-2.5 py-1 text-[10px] font-bold text-[#CBF36A]">
                      {currentTrap.marksSaved}
                    </span>
                  </div>
                  <div className="mt-2 text-xs font-bold text-[#000B7F]">
                    ফাঁদের নাম: {currentTrap.trapName}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#17152F]/80">
                    {currentTrap.explanation}
                  </p>
                  <div className="mt-2.5 rounded-xl bg-white/90 px-3 py-2 font-mono-code text-xs font-bold text-[#065F46]">
                    সঠিক লাইন: {currentTrap.correctLine}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* TAB 2: CQ STEP-BY-STEP UNFOLD */}
          {activeTab === "cq" && (
            <motion.div
              key="cq-tab"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#EEF5FF] px-3 py-1 text-[11px] font-bold text-[#0047BB]">
                  {currentCQ.boardTag}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCqIdx((prev) => (prev + 1) % CQ_PRACTICE_LIST.length);
                    setActivePartCode("ক");
                    setRevealedSteps(0);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-[#C2CDFF] bg-[#F4F7FC] px-3 py-1.5 text-xs font-semibold text-[#000B7F] hover:bg-[#EEF5FF]"
                >
                  <span>অন্য সৃজনশীল দেখো</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* উদ্দীপক */}
              <div className="rounded-2xl border border-[#C2CDFF] bg-[#000B7F] p-4 text-white">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#CBF36A]">
                  উদ্দীপক
                </div>
                <div className="mt-1.5 font-mono-code text-base font-bold sm:text-lg">
                  {currentCQ.stem}
                </div>
              </div>

              {/* ক / খ / গ Part Switcher */}
              <div className="grid grid-cols-3 gap-2">
                {currentCQ.parts.map((p) => {
                  const active = p.code === activePartCode;
                  return (
                    <button
                      key={p.code}
                      type="button"
                      onClick={() => {
                        setActivePartCode(p.code);
                        setRevealedSteps(0);
                      }}
                      className={`rounded-xl border px-3 py-2.5 text-center transition-all ${
                        active
                          ? "border-[#0047BB] bg-[#EEF5FF] text-[#000B7F] shadow-xs"
                          : "border-[#DDD4F9] bg-white text-[#6B6889] hover:border-[#0096FF]"
                      }`}
                    >
                      <div className="text-sm font-bold">প্রশ্ন ({p.code})</div>
                      <div className="text-[11px] font-semibold text-[#0047BB]">
                        {p.marks} নম্বর
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Selected Part Question & Progressive Unfold */}
              <div className="rounded-2xl border border-[#DDD4F9] bg-[#FBFBFA] p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="text-sm font-bold text-[#000B7F]">
                    ({currentPart.code}) {currentPart.question}
                  </div>
                  <span className="rounded-full bg-[#CBF36A] px-2.5 py-0.5 text-[11px] font-bold text-[#000B7F]">
                    পূর্ণমান: {currentPart.marks}
                  </span>
                </div>

                <div className="mt-4 space-y-2.5">
                  {currentPart.steps.map((step, sIdx) => {
                    const isVisible = sIdx < revealedSteps;
                    if (!isVisible) return null;
                    return (
                      <motion.div
                        key={sIdx}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-xl border border-[#C2CDFF] bg-white p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-[#0047BB]">
                            {step.label}
                          </span>
                          {step.marksHint && (
                            <span className="rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#065F46]">
                              বোর্ড রুব্রিক: {step.marksHint}
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 font-mono-code text-xs font-semibold leading-relaxed text-[#17152F] sm:text-sm">
                          {step.content}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  {revealedSteps < currentPart.steps.length ? (
                    <button
                      type="button"
                      onClick={() => setRevealedSteps((prev) => prev + 1)}
                      className="inline-flex items-center gap-2 rounded-full bg-[#000B7F] px-4 py-2.5 text-xs font-bold text-[#CBF36A] transition-transform hover:scale-[1.02]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>
                        {revealedSteps === 0
                          ? "ধাপ ১ খুলুন (আগে নিজে চেষ্টা করো)"
                          : `ধাপ ${revealedSteps + 1} খুলুন (${revealedSteps}/${currentPart.steps.length})`}
                      </span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3.5 py-2 text-xs font-bold text-[#065F46]">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>সব ধাপ সম্পন্ন! খাতায় একবার নিজে লিখে প্র্যাকটিস করো।</span>
                    </span>
                  )}

                  {revealedSteps > 0 && (
                    <button
                      type="button"
                      onClick={() => setRevealedSteps(0)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#C2CDFF] bg-white px-3 py-2 text-xs font-semibold text-[#6B6889] hover:text-[#000B7F]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>আবার লুকাও</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: INTERACTIVE FORMULA SANDBOX (VISUAL LAB) */}
          {activeTab === "lab" && (
            <motion.div
              key="lab-tab"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setLabMode("square")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                    labMode === "square"
                      ? "bg-[#0047BB] text-white"
                      : "bg-[#EEF5FF] text-[#000B7F]"
                  }`}
                >
                  (a + b)² জ্যামিতিক প্রমাণ
                </button>
                <button
                  type="button"
                  onClick={() => setLabMode("remainder")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                    labMode === "remainder"
                      ? "bg-[#0047BB] text-white"
                      : "bg-[#EEF5FF] text-[#000B7F]"
                  }`}
                >
                  ভাগশেষ উপপাদ্য f(x) টেস্টার
                </button>
              </div>

              {labMode === "square" ? (
                <div className="grid grid-cols-1 items-center gap-5 rounded-2xl border border-[#C2CDFF] bg-[#FBFBFA] p-4 sm:grid-cols-12">
                  {/* Dynamic SVG Square */}
                  <div className="flex flex-col items-center sm:col-span-6">
                    <div
                      className="relative grid aspect-square w-full max-w-[230px] overflow-hidden rounded-xl border-2 border-[#000B7F] shadow-sm"
                      style={{
                        gridTemplateColumns: `${aPct}% ${bPct}%`,
                        gridTemplateRows: `${aPct}% ${bPct}%`,
                      }}
                    >
                      <div className="flex flex-col items-center justify-center border-b border-r border-white/60 bg-[#0047BB] p-1 text-white transition-all">
                        <span className="font-mono-code text-xs font-bold">a²</span>
                        <span className="font-mono-code text-[11px] opacity-90">
                          {valA * valA}
                        </span>
                      </div>
                      <div className="flex flex-col items-center justify-center border-b border-white/60 bg-[#0096FF] p-1 text-white transition-all">
                        <span className="font-mono-code text-[11px] font-bold">ab</span>
                        <span className="font-mono-code text-[10px] opacity-95">
                          {valA * valB}
                        </span>
                      </div>
                      <div className="flex flex-col items-center justify-center border-r border-white/60 bg-[#0096FF] p-1 text-white transition-all">
                        <span className="font-mono-code text-[11px] font-bold">ab</span>
                        <span className="font-mono-code text-[10px] opacity-95">
                          {valA * valB}
                        </span>
                      </div>
                      <div className="flex flex-col items-center justify-center bg-[#CBF36A] p-1 text-[#000B7F] transition-all">
                        <span className="font-mono-code text-[11px] font-bold">b²</span>
                        <span className="font-mono-code text-[10px] font-bold">
                          {valB * valB}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 text-[11px] font-semibold text-[#6B6889]">
                      মোট বাহু = a + b = {valA} + {valB} = {totalSide}
                    </div>
                  </div>

                  {/* Live Sliders + Calculation */}
                  <div className="space-y-4 sm:col-span-6">
                    <div>
                      <div className="flex justify-between text-xs font-bold text-[#000B7F]">
                        <span>a এর মান সরাও</span>
                        <span className="font-mono-code text-[#0047BB]">a = {valA}</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={7}
                        value={valA}
                        onChange={(e) => setValA(Number(e.target.value))}
                        className="mt-1.5 w-full accent-[#0047BB]"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-bold text-[#000B7F]">
                        <span>b এর মান সরাও</span>
                        <span className="font-mono-code text-[#0096FF]">b = {valB}</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={5}
                        value={valB}
                        onChange={(e) => setValB(Number(e.target.value))}
                        className="mt-1.5 w-full accent-[#0096FF]"
                      />
                    </div>

                    <div className="rounded-xl border border-[#C2CDFF] bg-white p-3.5 font-mono-code text-xs leading-relaxed text-[#000B7F]">
                      <div className="font-bold">
                        ({valA} + {valB})² = {totalSide}² ={" "}
                        <span className="text-[#0047BB]">{totalSide * totalSide}</span>
                      </div>
                      <div className="mt-1 text-[11px] text-[#6B6889]">
                        = a² ({valA * valA}) + 2ab ({2 * valA * valB}) + b² ({valB * valB})
                      </div>
                      <div className="mt-1 font-bold text-[#065F46]">
                        = {valA * valA + 2 * valA * valB + valB * valB} (হুবহু সমান!)
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-[#C2CDFF] bg-[#FBFBFA] p-4 sm:p-5">
                  <div className="font-mono-code text-sm font-bold text-[#000B7F]">
                    f(x) = x² − 5x + 6
                  </div>
                  <p className="mt-1 text-xs text-[#6B6889]">
                    স্লাইডার সরিয়ে x এর মান বদলাও — যখন f(x) = 0 হবে, তখনই (x − মান) একটি উৎপাদক!
                  </p>

                  <div className="mt-4">
                    <div className="flex justify-between text-xs font-bold text-[#000B7F]">
                      <span>x এর মান নির্বাচন করো</span>
                      <span className="font-mono-code text-[#0047BB]">x = {valX}</span>
                    </div>
                    <input
                      type="range"
                      min={-2}
                      max={6}
                      value={valX}
                      onChange={(e) => setValX(Number(e.target.value))}
                      className="mt-2 w-full accent-[#0047BB]"
                    />
                  </div>

                  <div
                    className={`mt-4 rounded-xl border p-4 transition-all ${
                      isRoot
                        ? "border-[#10B981] bg-[#ECFDF5] text-[#065F46]"
                        : "border-[#C2CDFF] bg-white text-[#000B7F]"
                    }`}
                  >
                    <div className="font-mono-code text-sm font-bold">
                      f({valX}) = ({valX})² − 5({valX}) + 6 = {valX * valX} − {5 * valX} + 6 ={" "}
                      <span className="text-lg">{fxVal}</span>
                    </div>
                    <div className="mt-1.5 text-xs font-semibold">
                      {isRoot ? (
                        <span>
                          🎉 f({valX}) = 0 হয়েছে! তাই <strong>(x − {valX})</strong> হলো f(x)-এর একটি
                          নির্ভুল উৎপাদক।
                        </span>
                      ) : (
                        <span>
                          f(x) কে (x {valX >= 0 ? `− ${valX}` : `+ ${Math.abs(valX)}`}) দিয়ে ভাগ করলে
                          ভাগশেষ থাকবে <strong>{fxVal}</strong> (উৎপাদক নয়)।
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* TAB: PER-LESSON 10 MCQs */}
          {activeTab === "mcq" && (
            <motion.div
              key="mcq-tab"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#EEF5FF] px-4 py-3">
                <div className="text-xs font-bold text-[#000B7F]">
                  উত্তর দিয়েছ: {mcqAnsweredCount}/{lessonPack.mcqs.length} • সঠিক:{" "}
                  <span className="text-[#059669]">{mcqCorrectCount}</span>
                </div>
                {mcqAnsweredCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setMcqAnswers({})}
                    className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#000B7F] hover:bg-[#CBF36A]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>আবার দাও</span>
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {lessonPack.mcqs.map((item, qIdx) => {
                  const chosen = mcqAnswers[qIdx];
                  const answered = chosen !== undefined;
                  return (
                    <div
                      key={qIdx}
                      className="rounded-2xl border border-[#E5E9FA] bg-[#FBFBFA] p-4"
                    >
                      <div className="text-sm font-bold text-[#000B7F]">
                        {qIdx + 1}. {item.q}
                      </div>
                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {item.options.map((opt, oIdx) => {
                          const isPicked = chosen === oIdx;
                          const isRight = oIdx === item.answerIndex;
                          let cls =
                            "border-[#DDD4F9] bg-white text-[#17152F] hover:border-[#0096FF]";
                          if (answered) {
                            if (isRight) {
                              cls = "border-[#10B981] bg-[#ECFDF5] text-[#065F46] font-bold";
                            } else if (isPicked && !isRight) {
                              cls = "border-[#EF4444] bg-[#FEF2F2] text-[#991B1B]";
                            } else {
                              cls = "border-[#E5E9FA] bg-white/60 text-[#6B6889]";
                            }
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={answered}
                              onClick={() =>
                                setMcqAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                              }
                              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left font-mono-code text-xs transition-all ${cls}`}
                            >
                              <span>{opt}</span>
                              {answered && isRight && (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                              )}
                              {answered && isPicked && !isRight && (
                                <XCircle className="h-4 w-4 shrink-0 text-[#EF4444]" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <div className="mt-2.5 rounded-xl bg-white px-3 py-2 text-[11px] font-semibold text-[#0047BB]">
                          ব্যাখ্যা: {item.explain}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* TAB 4: LESSON-SPECIFIC + PER-CHAPTER FORMULA CHEAT SHEET (WORKS FOR ALL 17 CHAPTERS) */}
          {activeTab === "sheet" && (
            <motion.div
              key="sheet-tab"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              {/* Video-Specific Cheat Sheet */}
              {isChapter3 && (
                <div className="rounded-2xl border border-[#0096FF]/35 bg-[#EEF5FF]/70 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-bold text-[#000B7F]">
                      {lessonPack.cheatSheetTitle}
                    </div>
                    <span className="rounded-full bg-[#000B7F] px-2.5 py-0.5 text-[10px] font-bold text-[#CBF36A]">
                      এই ভিডিওর স্পেশাল
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-2">
                    {lessonPack.cheatItems.map((ci, idx) => (
                      <div
                        key={idx}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3.5 py-2.5 shadow-2xs"
                      >
                        <span className="font-mono-code text-xs font-bold text-[#000B7F] sm:text-sm">
                          {ci.formula}
                        </span>
                        <span className="text-[11px] font-semibold text-[#0047BB]">
                          {ci.note}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-bold text-[#000B7F]">
                  অধ্যায় {currentSheet.chapterNumber}: {currentSheet.chapterTitle} — সম্পূর্ণ
                  সূত্রাবলি
                </div>
                <span className="rounded-full bg-[#CBF36A] px-3 py-1 text-[11px] font-bold text-[#000B7F]">
                  পরীক্ষার রিভিশন
                </span>
              </div>

              <div className="space-y-4">
                {currentSheet.groups.map((group) => (
                  <div key={group.title} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-[#000B7F] sm:text-sm">
                        {group.title}
                      </h4>
                      <span className="rounded-full bg-[#EEF5FF] px-2.5 py-0.5 text-[10px] font-bold text-[#0047BB]">
                        {group.badge}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {group.formulas.map((f, i) => (
                        <div
                          key={i}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E9FA] bg-[#FBFBFA] px-3.5 py-2.5"
                        >
                          <span className="font-mono-code text-xs font-bold text-[#000B7F] sm:text-sm">
                            {f.expr}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#6B6889] ring-1 ring-[#E5E9FA]">
                            <CheckCircle2 className="h-3 w-3 text-[#0096FF]" />
                            {f.useCase}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
