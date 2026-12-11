"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Play, Sparkles, Trophy } from "lucide-react";
import { EASE_PREMIUM } from "@/components/MotionPrimitives";
import type { Chapter } from "@/lib/types";

type BranchKey = "algebra" | "geometry" | "trig";

interface SkillNodeDef {
  chapterNum: number;
  symbol: string;
  shortLabel: string;
  branch: BranchKey;
  x: number;
  y: number;
  isHub?: boolean;
}

interface SkillEdgeDef {
  from: number;
  to: number;
  branch: BranchKey;
}

// 17 NCTB SSC Math Chapters laid out as 3 diamond constellations (viewBox 0 0 1000 470)
const SKILL_NODES: SkillNodeDef[] = [
  // LEFT CONSTELLATION — বীজগণিত (Algebra)
  { chapterNum: 3, symbol: "x²", shortLabel: "বীজগাণিতিক রাশি", branch: "algebra", x: 165, y: 235, isHub: true },
  { chapterNum: 1, symbol: "ℝ", shortLabel: "বাস্তব সংখ্যা", branch: "algebra", x: 70, y: 170 },
  { chapterNum: 2, symbol: "∩", shortLabel: "সেট ও ফাংশন", branch: "algebra", x: 70, y: 300 },
  { chapterNum: 4, symbol: "log", shortLabel: "সূচক ও লগ", branch: "algebra", x: 165, y: 125 },
  { chapterNum: 5, symbol: "x=", shortLabel: "এক চলক সমীকরণ", branch: "algebra", x: 265, y: 165 },
  { chapterNum: 11, symbol: "a:b", shortLabel: "অনুপাত", branch: "algebra", x: 165, y: 345 },
  { chapterNum: 12, symbol: "xy", shortLabel: "সহসমীকরণ", branch: "algebra", x: 265, y: 305 },
  { chapterNum: 13, symbol: "Σ", shortLabel: "সসীম ধারা", branch: "algebra", x: 335, y: 235 },

  // CENTER CONSTELLATION — জ্যামিতি (Geometry)
  { chapterNum: 6, symbol: "∠", shortLabel: "রেখা ও ত্রিভুজ", branch: "geometry", x: 500, y: 115, isHub: true },
  { chapterNum: 7, symbol: "⊿", shortLabel: "ব্যবহারিক জ্যামিতি", branch: "geometry", x: 425, y: 200 },
  { chapterNum: 8, symbol: "◯", shortLabel: "বৃত্ত", branch: "geometry", x: 575, y: 200 },
  { chapterNum: 14, symbol: "∼", shortLabel: "সদৃশতা", branch: "geometry", x: 455, y: 295 },
  { chapterNum: 15, symbol: "c²", shortLabel: "ক্ষেত্রফল ও পিথাগোরাস", branch: "geometry", x: 545, y: 295 },

  // RIGHT CONSTELLATION — ত্রিকোণমিতি ও তথ্য (Trig & Data)
  { chapterNum: 9, symbol: "sin", shortLabel: "ত্রিকোণমিতি", branch: "trig", x: 825, y: 235, isHub: true },
  { chapterNum: 10, symbol: "h/d", shortLabel: "দূরত্ব ও উচ্চতা", branch: "trig", x: 735, y: 150 },
  { chapterNum: 16, symbol: "V", shortLabel: "পরিমিতি", branch: "trig", x: 735, y: 320 },
  { chapterNum: 17, symbol: "x̄", shortLabel: "পরিসংখ্যান", branch: "trig", x: 920, y: 235 },
];

const SKILL_EDGES: SkillEdgeDef[] = [
  // Algebra links
  { from: 1, to: 3, branch: "algebra" },
  { from: 2, to: 3, branch: "algebra" },
  { from: 1, to: 4, branch: "algebra" },
  { from: 3, to: 4, branch: "algebra" },
  { from: 3, to: 5, branch: "algebra" },
  { from: 4, to: 5, branch: "algebra" },
  { from: 2, to: 11, branch: "algebra" },
  { from: 3, to: 11, branch: "algebra" },
  { from: 3, to: 12, branch: "algebra" },
  { from: 11, to: 12, branch: "algebra" },
  { from: 5, to: 13, branch: "algebra" },
  { from: 12, to: 13, branch: "algebra" },

  // Bridge Algebra -> Geometry
  { from: 13, to: 7, branch: "geometry" },

  // Geometry links
  { from: 6, to: 7, branch: "geometry" },
  { from: 6, to: 8, branch: "geometry" },
  { from: 7, to: 8, branch: "geometry" },
  { from: 7, to: 14, branch: "geometry" },
  { from: 8, to: 15, branch: "geometry" },
  { from: 14, to: 15, branch: "geometry" },

  // Bridge Geometry -> Trig
  { from: 8, to: 10, branch: "trig" },
  { from: 15, to: 16, branch: "trig" },

  // Trig & Data links
  { from: 10, to: 9, branch: "trig" },
  { from: 16, to: 9, branch: "trig" },
  { from: 9, to: 17, branch: "trig" },
  { from: 10, to: 17, branch: "trig" },
  { from: 16, to: 17, branch: "trig" },
];

const BRANCH_META: Record<
  BranchKey,
  { label: string; viewBox: string; accent: string; hubChapter: number }
> = {
  algebra: {
    label: "বীজগণিত",
    viewBox: "15 70 375 330",
    accent: "#5CD2FF",
    hubChapter: 3,
  },
  geometry: {
    label: "জ্যামিতি",
    viewBox: "360 55 280 300",
    accent: "#CBF36A",
    hubChapter: 6,
  },
  trig: {
    label: "ত্রিকোণমিতি ও তথ্য",
    viewBox: "670 90 305 290",
    accent: "#FFAD32",
    hubChapter: 9,
  },
};

function buildOrthogonalPath(a: SkillNodeDef, b: SkillNodeDef): string {
  const midX = Math.round((a.x + b.x) / 2);
  if (Math.abs(a.y - b.y) < 12 || Math.abs(a.x - b.x) < 12) {
    return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  }
  return `M ${a.x} ${a.y} L ${midX} ${a.y} L ${b.x} ${b.y}`;
}

interface ConstellationSkillTreeProps {
  chapters: Chapter[];
  completedIds: Set<string>;
}

export function ConstellationSkillTree({
  chapters,
  completedIds,
}: ConstellationSkillTreeProps) {
  const router = useRouter();
  const [selectedChapterNum, setSelectedChapterNum] = useState<number>(3);
  const [mobileBranch, setMobileBranch] = useState<BranchKey>("algebra");

  const chapterMap = useMemo(() => {
    const m = new Map<number, Chapter>();
    chapters.forEach((c) => m.set(c.number, c));
    return m;
  }, [chapters]);

  const nodeMap = useMemo(() => {
    const m = new Map<number, SkillNodeDef>();
    SKILL_NODES.forEach((n) => m.set(n.chapterNum, n));
    return m;
  }, []);

  const totalLessons = useMemo(
    () => chapters.reduce((sum, ch) => sum + ch.lessons.length, 0),
    [chapters]
  );

  const completedCount = completedIds.size;
  const totalXp = completedCount * 100 + 250;
  const currentLevel = Math.max(1, Math.floor(totalXp / 250));
  const levelProgressPct = Math.round(((totalXp % 250) / 250) * 100);
  const overallPct =
    totalLessons > 0 ? Math.min(100, Math.round((completedCount / totalLessons) * 100)) : 0;

  const selectedChapter = chapterMap.get(selectedChapterNum) || chapters[2] || chapters[0];
  const selectedNode = nodeMap.get(selectedChapterNum) || SKILL_NODES[0];

  function getNodeStatus(chNum: number): "mastered" | "active" | "ready" {
    const ch = chapterMap.get(chNum);
    if (!ch) return "ready";
    const doneInCh = ch.lessons.filter((l) => completedIds.has(l.id)).length;
    if (ch.lessons.length > 0 && doneInCh >= ch.lessons.length) return "mastered";
    if (doneInCh > 0 || ch.lessons.some((l) => Boolean(l.video_url))) return "active";
    return "ready";
  }

  function renderSvgConstellation(viewBox: string, filterBranch?: BranchKey) {
    const visibleNodes = filterBranch
      ? SKILL_NODES.filter((n) => n.branch === filterBranch)
      : SKILL_NODES;
    const visibleSet = new Set(visibleNodes.map((n) => n.chapterNum));
    const visibleEdges = SKILL_EDGES.filter(
      (e) => visibleSet.has(e.from) && visibleSet.has(e.to)
    );

    return (
      <svg
        viewBox={viewBox}
        className="h-auto w-full select-none"
        role="img"
        aria-label="SSC গণিত স্কিল ট্রি"
      >
        <defs>
          <filter id="goldGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="medallionGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FACC15" stopOpacity="0.45" />
            <stop offset="70%" stopColor="#CBF36A" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#060E26" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle Diamond Backdrop Facets (Desktop Panoramic View) */}
        {!filterBranch && (
          <g opacity="0.14">
            <polygon points="180,65 365,235 180,405 -5,235" fill="#1D4ED8" />
            <polygon points="500,45 660,210 500,375 340,210" fill="#0EA5E9" />
            <polygon points="825,85 985,235 825,385 665,235" fill="#F59E0B" />
          </g>
        )}

        {/* Branch Titles (Desktop Panoramic View) */}
        {!filterBranch && (
          <g className="font-sans" fontWeight="700" fontSize="13" letterSpacing="1.2">
            <text x="165" y="72" textAnchor="middle" fill="#5CD2FF">
              বীজগণিত
            </text>
            <text x="500" y="58" textAnchor="middle" fill="#CBF36A">
              জ্যামিতি ও বৃত্ত
            </text>
            <text x="825" y="96" textAnchor="middle" fill="#FFAD32">
              ত্রিকোণমিতি ও তথ্য
            </text>
          </g>
        )}

        {/* Constellation Connecting Lines */}
        <g>
          {visibleEdges.map((edge) => {
            const a = nodeMap.get(edge.from);
            const b = nodeMap.get(edge.to);
            if (!a || !b) return null;
            const statusA = getNodeStatus(edge.from);
            const statusB = getNodeStatus(edge.to);
            const lit =
              statusA !== "ready" ||
              statusB !== "ready" ||
              edge.from === selectedChapterNum ||
              edge.to === selectedChapterNum;

            return (
              <path
                key={`${edge.from}-${edge.to}`}
                d={buildOrthogonalPath(a, b)}
                fill="none"
                stroke={lit ? "#FACC15" : "rgba(194, 205, 255, 0.28)"}
                strokeWidth={lit ? 2.4 : 1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={lit ? 0.9 : 0.6}
              />
            );
          })}
        </g>

        {/* Interactive Circular Skill Nodes */}
        <g>
          {visibleNodes.map((node) => {
            const status = getNodeStatus(node.chapterNum);
            const isSelected = node.chapterNum === selectedChapterNum;
            const radius = node.isHub ? 26 : 20;

            const fill =
              status === "mastered"
                ? "#FACC15"
                : status === "active"
                ? "#CBF36A"
                : "#122554";
            const stroke =
              isSelected
                ? "#FFFFFF"
                : status === "mastered"
                ? "#FEF08A"
                : status === "active"
                ? "#FACC15"
                : "rgba(194, 205, 255, 0.45)";
            const textColor = status === "ready" ? "#E2ECFF" : "#060E26";

            return (
              <g
                key={node.chapterNum}
                onClick={() => setSelectedChapterNum(node.chapterNum)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    setSelectedChapterNum(node.chapterNum);
                  }
                }}
              >
                {/* Pulsing Selection Halo */}
                {isSelected && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={radius + 10}
                    fill="none"
                    stroke="#FACC15"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    filter="url(#goldGlow)"
                  />
                )}

                {/* Hub Outer Ring */}
                {node.isHub && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={radius + 5}
                    fill="none"
                    stroke="rgba(250, 204, 21, 0.45)"
                    strokeWidth="1.5"
                  />
                )}

                {/* Main Node Circle */}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={radius}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isSelected ? 3 : 2}
                  filter={status !== "ready" || isSelected ? "url(#goldGlow)" : undefined}
                />

                {/* Math Symbol Inside Node */}
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  fill={textColor}
                  fontSize={node.isHub ? "13" : "11"}
                  fontWeight="800"
                >
                  {node.symbol}
                </text>

                {/* Chapter Number Micro-Tag Underneath */}
                <text
                  x={node.x}
                  y={node.y + radius + 14}
                  textAnchor="middle"
                  fill={isSelected ? "#FACC15" : "rgba(238, 245, 255, 0.72)"}
                  fontSize="9.5"
                  fontWeight={isSelected ? "700" : "500"}
                >
                  অ-{node.chapterNum}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    );
  }

  const selectedDoneCount = selectedChapter
    ? selectedChapter.lessons.filter((l) => completedIds.has(l.id)).length
    : 0;

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-[#FACC15]/25 bg-gradient-to-b from-[#060E26] via-[#0B1A42] to-[#060E26] p-4 text-[#EEF5FF] shadow-[0_24px_70px_rgba(0,11,127,0.35)] sm:rounded-[34px] sm:p-7">
      {/* Top Bar: Mastery Medallion + XP Points */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3.5">
          {/* Glowing Concentric Mastery Medallion */}
          <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[#FACC15]/70 bg-[#0D1E4D] shadow-[0_0_24px_rgba(250,204,21,0.35)]">
            <span className="text-sm font-extrabold text-[#FACC15]">{overallPct}%</span>
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FACC15]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>SSC গণিত স্কিল ট্রি</span>
            </div>
            <h2 className="text-lg font-bold text-white sm:text-xl">
              অধ্যায়ভিত্তিক দক্ষতা মানচিত্র
            </h2>
          </div>
        </div>

        {/* Center/Right XP & Level Pill */}
        <div className="flex items-center gap-3 rounded-2xl border border-[#FACC15]/30 bg-white/5 px-4 py-2.5">
          <Trophy className="h-5 w-5 text-[#FACC15]" />
          <div>
            <div className="font-mono-code text-sm font-extrabold text-[#FACC15]">
              {totalXp} XP · লেভেল {currentLevel}
            </div>
            <div className="mt-1 h-1.5 w-32 overflow-hidden rounded-full bg-white/15">
              <div
                style={{ width: `${Math.max(12, levelProgressPct)}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#FACC15] to-[#CBF36A]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE BRANCH ZOOM TABS (< lg) */}
      <div className="mb-4 grid grid-cols-3 gap-1.5 rounded-2xl border border-white/15 bg-white/5 p-1 lg:hidden">
        {(["algebra", "geometry", "trig"] as const).map((bKey) => {
          const active = mobileBranch === bKey;
          return (
            <button
              key={bKey}
              type="button"
              onClick={() => {
                setMobileBranch(bKey);
                setSelectedChapterNum(BRANCH_META[bKey].hubChapter);
              }}
              className={`rounded-xl py-2 text-[11px] font-bold transition-all ${
                active
                  ? "bg-[#FACC15] text-[#060E26] shadow-sm"
                  : "text-[#EEF5FF]/75 hover:text-white"
              }`}
            >
              {BRANCH_META[bKey].label}
            </button>
          );
        })}
      </div>

      {/* CONSTELLATION CANVAS */}
      {/* Desktop: Full 3-Branch Panoramic Constellation */}
      <div className="hidden lg:block">{renderSvgConstellation("0 0 1000 430")}</div>

      {/* Mobile: Zoomed Single-Branch Constellation for Big Thumb-Friendly Taps */}
      <div className="lg:hidden">
        {renderSvgConstellation(BRANCH_META[mobileBranch].viewBox, mobileBranch)}
      </div>

      {/* Legend Row */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-[11px] text-[#EEF5FF]/70">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FACC15]" />
          <span>সম্পন্ন</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#CBF36A]" />
          <span>চলমান / ভিডিও প্রস্তুত</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border border-[#C2CDFF]/60 bg-[#122554]" />
          <span>পরবর্তী অধ্যায়</span>
        </span>
      </div>

      {/* INTERACTIVE SELECTED NODE INSPECTOR PANEL */}
      <AnimatePresence mode="wait">
        {selectedChapter && (
          <motion.div
            key={selectedChapter.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: EASE_PREMIUM }}
            className="mt-5 rounded-[22px] border border-[#FACC15]/30 bg-[#0D1E4D]/90 p-4 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FACC15] text-sm font-extrabold text-[#060E26]">
                  {selectedNode.symbol}
                </span>
                <div>
                  <div className="font-mono-code text-[11px] font-bold text-[#FACC15]">
                    অধ্যায় {String(selectedChapter.number).padStart(2, "0")} ·{" "}
                    {selectedDoneCount}/{selectedChapter.lessons.length} পাঠ সম্পন্ন
                  </div>
                  <h3 className="text-lg font-bold text-white sm:text-xl">
                    {selectedChapter.title}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  router.push(`/course?chapter=${encodeURIComponent(selectedChapter.id)}`)
                }
                className="ymh-btn-lime h-10 px-5 text-xs"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>অধ্যায় শুরু করুন</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Compact 2-Column Lesson Chips */}
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {selectedChapter.lessons.map((lesson) => {
                const done = completedIds.has(lesson.id);
                const ready = Boolean(lesson.video_url);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() =>
                      router.push(`/course?chapter=${encodeURIComponent(selectedChapter.id)}`)
                    }
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition-all ${
                      ready
                        ? "border-[#CBF36A]/40 bg-white/10 text-white hover:bg-white/15"
                        : "border-white/10 bg-white/5 text-[#EEF5FF]/70 hover:bg-white/10"
                    }`}
                  >
                    <span className="truncate font-medium">
                      <span className="font-mono-code mr-1.5 text-[#FACC15]">
                        {String(lesson.order).padStart(2, "0")}
                      </span>
                      {lesson.title}
                    </span>
                    {done ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#CBF36A]" />
                    ) : ready ? (
                      <Play className="h-3 w-3 shrink-0 fill-current text-[#FACC15]" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
