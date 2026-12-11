"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Lock, Play } from "lucide-react";
import { EASE_PREMIUM } from "@/components/MotionPrimitives";
import type { Chapter } from "@/lib/types";

const CHAPTER_EMBLEMS: Record<number, string> = {
  1: "ℝ",
  2: "∩",
  3: "x²",
  4: "log",
  5: "x=",
  6: "∠",
  7: "⊿",
  8: "◯",
  9: "sin",
  10: "h/d",
  11: "a:b",
  12: "xy",
  13: "Σ",
  14: "∼",
  15: "c²",
  16: "V",
  17: "x̄",
};

const WEDGE_ACCENTS = [
  "#A78BFA", // Purple
  "#6EE7B7", // Mint / Emerald
  "#F59E0B", // Amber
  "#94A3B8", // Slate
  "#60A5FA", // Sky Blue
  "#38BDF8", // Cyan
  "#C084FC", // Violet
  "#34D399", // Green
  "#FB923C", // Orange
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeAnnularWedge(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startAngle: number,
  endAngle: number
) {
  const outerStart = polarToCartesian(cx, cy, outerR, startAngle);
  const outerEnd = polarToCartesian(cx, cy, outerR, endAngle);
  const innerEnd = polarToCartesian(cx, cy, innerR, endAngle);
  const innerStart = polarToCartesian(cx, cy, innerR, startAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;

  return [
    `M ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
    `L ${innerEnd.x.toFixed(2)} ${innerEnd.y.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${innerStart.x.toFixed(2)} ${innerStart.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

function describeOuterArc(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

interface RadialSkillWheelProps {
  chapters: Chapter[];
  completedIds: Set<string>;
}

export function RadialSkillWheel({ chapters, completedIds }: RadialSkillWheelProps) {
  const router = useRouter();
  const [wheelGroup, setWheelGroup] = useState<1 | 2>(1);
  const [selectedChapterNum, setSelectedChapterNum] = useState<number>(3);
  const [showLessonsDrawer, setShowLessonsDrawer] = useState(false);

  const visibleChapters = useMemo(() => {
    return wheelGroup === 1
      ? chapters.filter((c) => c.number >= 1 && c.number <= 8)
      : chapters.filter((c) => c.number >= 9 && c.number <= 17);
  }, [chapters, wheelGroup]);

  const selectedChapter =
    visibleChapters.find((c) => c.number === selectedChapterNum) ||
    visibleChapters[0] ||
    chapters[2];

  const completedTotal = completedIds.size;
  const level = Math.max(1, Math.floor(completedTotal / 2) + 1);

  const cx = 340;
  const cy = 340;
  const innerR = 136;
  const outerR = 292;
  const gapDeg = 3.2;
  const count = Math.max(1, visibleChapters.length);
  const sliceDeg = 360 / count;

  const selectedDone = selectedChapter
    ? selectedChapter.lessons.filter((l) => completedIds.has(l.id)).length
    : 0;
  const selectedReadyCount = selectedChapter
    ? selectedChapter.lessons.filter((l) => Boolean(l.video_url)).length
    : 0;

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0B101B] px-3 py-6 text-[#EEF5FF] shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:rounded-[32px] sm:px-8 sm:py-8">
      {/* Subtle Background Tile Grid Pattern (Matches Reference) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #94A3B8 1px, transparent 1px), linear-gradient(to bottom, #94A3B8 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Top Part Switcher (Part 1: Ch 1-8 | Part 2: Ch 9-17) */}
      <div className="relative z-10 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono-code text-[11px] font-bold uppercase tracking-widest text-[#6EE7B7]">
            অধ্যায় হুইল · শ্রেণি ৯ ও ১০
          </span>
          <h2 className="mt-0.5 text-lg font-bold text-white sm:text-xl">
            যেকোনো অধ্যায়ে ট্যাপ করে ক্লাস শুরু করুন
          </h2>
        </div>

        <div className="inline-flex rounded-full border border-white/15 bg-[#111827] p-1">
          <button
            type="button"
            onClick={() => {
              setWheelGroup(1);
              setSelectedChapterNum(3);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
              wheelGroup === 1
                ? "bg-[#6EE7B7] text-[#0B101B]"
                : "text-[#94A3B8] hover:text-white"
            }`}
          >
            অধ্যায় ১ – ৮
          </button>
          <button
            type="button"
            onClick={() => {
              setWheelGroup(2);
              setSelectedChapterNum(9);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
              wheelGroup === 2
                ? "bg-[#6EE7B7] text-[#0B101B]"
                : "text-[#94A3B8] hover:text-white"
            }`}
          >
            অধ্যায় ৯ – ১৭
          </button>
        </div>
      </div>

      {/* 360° RADIAL PIE-WEDGE WHEEL */}
      <div className="relative z-10 mx-auto max-w-[660px]">
        <svg
          viewBox="0 0 680 680"
          className="h-auto w-full select-none overflow-visible"
          role="img"
          aria-label="SSC গণিত রেডিয়াল হুইল"
        >
          <defs>
            {/* Diagonal hatch pattern for upcoming/no-video chapters (Matches Reference!) */}
            <pattern
              id="lockedHatch"
              width="10"
              height="10"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="10"
                stroke="rgba(148, 163, 184, 0.16)"
                strokeWidth="3"
              />
            </pattern>
            <filter id="emeraldGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle Inner Dashed Orbit Ring */}
          <circle
            cx={cx}
            cy={cy}
            r={innerR - 9}
            fill="none"
            stroke="rgba(226, 232, 240, 0.25)"
            strokeWidth="1.5"
            strokeDasharray="5 5"
          />

          {/* Wedges */}
          {visibleChapters.map((ch, idx) => {
            const startAngle = idx * sliceDeg + gapDeg / 2 - sliceDeg / 2;
            const endAngle = (idx + 1) * sliceDeg - gapDeg / 2 - sliceDeg / 2;
            const midAngle = (startAngle + endAngle) / 2;
            const isSelected = ch.number === selectedChapter?.number;
            const hasVideo = ch.lessons.some((l) => Boolean(l.video_url));
            const doneInCh = ch.lessons.filter((l) => completedIds.has(l.id)).length;
            const accent = hasVideo ? "#6EE7B7" : WEDGE_ACCENTS[idx % WEDGE_ACCENTS.length];

            // Pop selected wedge outward along its radial bisector!
            const popDist = isSelected ? 14 : 0;
            const popRad = ((midAngle - 90) * Math.PI) / 180;
            const tx = popDist * Math.cos(popRad);
            const ty = popDist * Math.sin(popRad);

            const pathD = describeAnnularWedge(cx, cy, innerR, outerR, startAngle, endAngle);
            const outerArcD = describeOuterArc(
              cx,
              cy,
              outerR + 6,
              startAngle + 2,
              endAngle - 2
            );

            const labelPos = polarToCartesian(cx, cy, (innerR + outerR) / 2, midAngle);
            const emblem = CHAPTER_EMBLEMS[ch.number] || "∑";
            const shortTitle =
              ch.title.length > 15 ? `${ch.title.slice(0, 14)}…` : ch.title;

            return (
              <g
                key={ch.id}
                transform={`translate(${tx.toFixed(2)}, ${ty.toFixed(2)})`}
                onClick={() => setSelectedChapterNum(ch.number)}
                className="cursor-pointer transition-transform duration-300"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setSelectedChapterNum(ch.number);
                }}
              >
                {/* Wedge Fill */}
                <path
                  d={pathD}
                  fill={
                    isSelected
                      ? hasVideo
                        ? "#12342C"
                        : "#172542"
                      : "#131C2E"
                  }
                  stroke={isSelected ? "#FFFFFF" : "rgba(148, 163, 184, 0.28)"}
                  strokeWidth={isSelected ? 2.5 : 1.2}
                />

                {/* Diagonal Hatch Overlay for Upcoming Chapters */}
                {!hasVideo && <path d={pathD} fill="url(#lockedHatch)" opacity="0.85" />}

                {/* Glowing Outer Rim Accent Arc */}
                <path
                  d={outerArcD}
                  fill="none"
                  stroke={accent}
                  strokeWidth={isSelected ? 4.5 : 2.5}
                  strokeLinecap="round"
                  opacity={isSelected ? 1 : 0.72}
                  filter={isSelected ? "url(#emeraldGlow)" : undefined}
                />

                {/* Circular Emblem Icon Inside Wedge */}
                <circle
                  cx={labelPos.x}
                  cy={labelPos.y - 26}
                  r="17"
                  fill={isSelected ? accent : "#0B101B"}
                  stroke={accent}
                  strokeWidth="1.8"
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y - 21}
                  textAnchor="middle"
                  fill={isSelected ? "#0B101B" : accent}
                  fontSize="12"
                  fontWeight="800"
                >
                  {emblem}
                </text>

                {/* Status Badge Dot on Icon */}
                {hasVideo && (
                  <circle
                    cx={labelPos.x + 13}
                    cy={labelPos.y - 37}
                    r="5.5"
                    fill="#6EE7B7"
                    stroke="#0B101B"
                    strokeWidth="2"
                  />
                )}

                {/* Chapter Title */}
                <text
                  x={labelPos.x}
                  y={labelPos.y + 8}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="12.5"
                  fontWeight="700"
                >
                  {shortTitle}
                </text>

                {/* Sub-Tag (Chapter Number + Status) */}
                <text
                  x={labelPos.x}
                  y={labelPos.y + 25}
                  textAnchor="middle"
                  fill={accent}
                  fontSize="10"
                  fontWeight="700"
                >
                  অধ্যায় {String(ch.number).padStart(2, "0")} ·{" "}
                  {hasVideo ? "প্রস্তুত" : `${doneInCh}/${ch.lessons.length}`}
                </text>
              </g>
            );
          })}

          {/* CENTER HUB CIRCLE (Matches Reference "LEVEL UP / Confirm / Defer" Core!) */}
          <circle
            cx={cx}
            cy={cy}
            r={innerR - 16}
            fill="#0F172A"
            stroke="rgba(110, 231, 183, 0.45)"
            strokeWidth="2"
          />

          <foreignObject
            x={cx - 110}
            y={cy - 108}
            width="220"
            height="216"
          >
            <div className="flex h-full w-full flex-col items-center justify-center px-2 text-center">
              <div className="font-mono-code text-[10px] font-bold tracking-widest text-[#6EE7B7]">
                লেভেল {level} · অধ্যায় {String(selectedChapter.number).padStart(2, "0")}
              </div>

              <div className="mt-1 line-clamp-2 text-[15px] font-bold leading-snug text-white">
                {selectedChapter.title}
              </div>

              <div className="mt-1 text-[11px] text-[#94A3B8]">
                {selectedReadyCount > 0
                  ? `${selectedReadyCount}টি ভিডিও প্রস্তুত · ${selectedDone}টি সম্পন্ন`
                  : `${selectedChapter.lessons.length}টি পাঠ · শীঘ্রই আসছে`}
              </div>

              <button
                type="button"
                onClick={() =>
                  router.push(`/course?chapter=${encodeURIComponent(selectedChapter.id)}`)
                }
                className="mt-3.5 inline-flex w-full max-w-[168px] items-center justify-center gap-1.5 rounded-full bg-[#6EE7B7] py-2 text-xs font-extrabold text-[#0B101B] shadow-[0_0_20px_rgba(110,231,183,0.35)] transition-transform hover:scale-105 active:scale-95"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>ক্লাস শুরু করুন</span>
              </button>

              <button
                type="button"
                onClick={() => setShowLessonsDrawer((v) => !v)}
                className="mt-2 inline-flex w-full max-w-[168px] items-center justify-center rounded-full border border-white/20 bg-white/5 py-1.5 text-[11px] font-semibold text-[#CBD5E1] transition-colors hover:bg-white/10"
              >
                {showLessonsDrawer ? "পাঠ তালিকা লুকান" : "পাঠ তালিকা দেখুন"}
              </button>
            </div>
          </foreignObject>
        </svg>
      </div>

      {/* EXPANDABLE LESSON LIST FOR SELECTED WEDGE */}
      <AnimatePresence>
        {showLessonsDrawer && selectedChapter && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: EASE_PREMIUM }}
            className="relative z-10 overflow-hidden"
          >
            <div className="mt-4 rounded-[22px] border border-white/12 bg-[#111827]/95 p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="text-sm font-bold text-white">
                  অধ্যায় {selectedChapter.number}: {selectedChapter.title}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    router.push(`/course?chapter=${encodeURIComponent(selectedChapter.id)}`)
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#6EE7B7] hover:underline"
                >
                  <span>সব দেখুন</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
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
                          ? "border-[#6EE7B7]/35 bg-[#12342C]/60 text-white hover:bg-[#12342C]"
                          : "border-white/10 bg-white/[0.03] text-[#94A3B8] hover:bg-white/[0.08]"
                      }`}
                    >
                      <span className="truncate font-medium">
                        <span className="font-mono-code mr-1.5 text-[#6EE7B7]">
                          {String(lesson.order).padStart(2, "0")}
                        </span>
                        {lesson.title}
                      </span>
                      {done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#6EE7B7]" />
                      ) : ready ? (
                        <Play className="h-3 w-3 shrink-0 fill-current text-[#6EE7B7]" />
                      ) : (
                        <Lock className="h-3 w-3 shrink-0 opacity-45" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
