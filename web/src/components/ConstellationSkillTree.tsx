"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Play,
  Shield,
  Sparkles,
  Zap,
} from "lucide-react";
import { EASE_PREMIUM } from "@/components/MotionPrimitives";
import type { Chapter } from "@/lib/types";

type BranchId = "algebra" | "geometry" | "trig";

interface SkillTreeBranch {
  id: BranchId;
  name: string;
  tagline: string;
  accent: string;
  accentSoft: string;
  borderGlow: string;
  icon: React.ComponentType<{ className?: string }>;
  tiers: {
    tierLabel: string;
    tierSub: string;
    chapters: { num: number; emblem: string }[];
  }[];
}

const SKILL_BRANCHES: SkillTreeBranch[] = [
  {
    id: "algebra",
    name: "বীজগণিত শাখা",
    tagline: "সংখ্যা, সূত্র, সমীকরণ ও ধারা",
    accent: "#38BDF8",
    accentSoft: "rgba(56, 189, 248, 0.14)",
    borderGlow: "rgba(56, 189, 248, 0.55)",
    icon: Zap,
    tiers: [
      {
        tierLabel: "স্তর ১ · মূল ভিত্তি",
        tierSub: "শুরু করার অধ্যায়",
        chapters: [
          { num: 3, emblem: "x²" },
          { num: 1, emblem: "ℝ" },
          { num: 2, emblem: "∩" },
        ],
      },
      {
        tierLabel: "স্তর ২ · মূল দক্ষতা",
        tierSub: "সমীকরণ ও সূচক",
        chapters: [
          { num: 4, emblem: "log" },
          { num: 5, emblem: "x=" },
          { num: 11, emblem: "a:b" },
        ],
      },
      {
        tierLabel: "স্তর ৩ · মাস্টারি",
        tierSub: "উচ্চতর বিশ্লেষণ",
        chapters: [
          { num: 12, emblem: "xy" },
          { num: 13, emblem: "Σ" },
        ],
      },
    ],
  },
  {
    id: "geometry",
    name: "জ্যামিতি ও বৃত্ত",
    tagline: "রেখা, ত্রিভুজ, বৃত্ত ও উপপাদ্য",
    accent: "#A3E635",
    accentSoft: "rgba(163, 230, 53, 0.14)",
    borderGlow: "rgba(163, 230, 53, 0.55)",
    icon: Shield,
    tiers: [
      {
        tierLabel: "স্তর ১ · মূল ভিত্তি",
        tierSub: "কোণ ও ত্রিভুজ",
        chapters: [{ num: 6, emblem: "∠" }],
      },
      {
        tierLabel: "স্তর ২ · মূল দক্ষতা",
        tierSub: "অঙ্কন ও বৃত্ত",
        chapters: [
          { num: 7, emblem: "⊿" },
          { num: 8, emblem: "◯" },
        ],
      },
      {
        tierLabel: "স্তর ৩ · মাস্টারি",
        tierSub: "সদৃশতা ও পিথাগোরাস",
        chapters: [
          { num: 14, emblem: "∼" },
          { num: 15, emblem: "c²" },
        ],
      },
    ],
  },
  {
    id: "trig",
    name: "ত্রিকোণমিতি ও তথ্য",
    tagline: "অনুপাত, পরিমিতি ও পরিসংখ্যান",
    accent: "#FBBF24",
    accentSoft: "rgba(251, 191, 36, 0.15)",
    borderGlow: "rgba(251, 191, 36, 0.55)",
    icon: Compass,
    tiers: [
      {
        tierLabel: "স্তর ১ · মূল ভিত্তি",
        tierSub: "ত্রিকোণমিতিক অনুপাত",
        chapters: [{ num: 9, emblem: "sin" }],
      },
      {
        tierLabel: "স্তর ২ · মূল দক্ষতা",
        tierSub: "বাস্তব প্রয়োগ",
        chapters: [{ num: 10, emblem: "h/d" }],
      },
      {
        tierLabel: "স্তর ৩ · মাস্টারি",
        tierSub: "ক্ষেত্রফল ও উপাত্ত",
        chapters: [
          { num: 16, emblem: "V" },
          { num: 17, emblem: "x̄" },
        ],
      },
    ],
  },
];

interface ConstellationSkillTreeProps {
  chapters: Chapter[];
  completedIds: Set<string>;
}

export function ConstellationSkillTree({
  chapters,
  completedIds,
}: ConstellationSkillTreeProps) {
  const router = useRouter();
  const [activeBranchId, setActiveBranchId] = useState<BranchId>("algebra");
  const [selectedChapterNum, setSelectedChapterNum] = useState<number>(3);

  const chapterMap = useMemo(() => {
    const m = new Map<number, Chapter>();
    chapters.forEach((c) => m.set(c.number, c));
    return m;
  }, [chapters]);

  const activeBranch =
    SKILL_BRANCHES.find((b) => b.id === activeBranchId) || SKILL_BRANCHES[0];

  const selectedChapter = chapterMap.get(selectedChapterNum) || chapters[2] || chapters[0];

  const totalLessons = useMemo(
    () => chapters.reduce((acc, ch) => acc + ch.lessons.length, 0),
    [chapters]
  );
  const completedCount = completedIds.size;
  const totalXp = completedCount * 100 + 250;
  const level = Math.max(1, Math.floor(totalXp / 250));
  const overallPct =
    totalLessons > 0 ? Math.min(100, Math.round((completedCount / totalLessons) * 100)) : 0;

  function getChapterStats(chNum: number) {
    const ch = chapterMap.get(chNum);
    if (!ch) return { done: 0, total: 0, pct: 0, hasVideo: false, mastered: false };
    const total = ch.lessons.length;
    const done = ch.lessons.filter((l) => completedIds.has(l.id)).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    const hasVideo = ch.lessons.some((l) => Boolean(l.video_url));
    const mastered = total > 0 && done >= total;
    return { done, total, pct, hasVideo, mastered };
  }

  function handleSelectBranch(branch: SkillTreeBranch) {
    setActiveBranchId(branch.id);
    const firstCh = branch.tiers[0]?.chapters[0]?.num;
    if (firstCh) setSelectedChapterNum(firstCh);
  }

  const selectedStats = getChapterStats(selectedChapter.number);

  return (
    <div className="overflow-hidden rounded-[28px] border border-[#1E3A6D] bg-[#071128] text-[#EEF5FF] shadow-[0_24px_70px_rgba(0,11,127,0.3)] sm:rounded-[32px]">
      {/* TOP RPG HUD BAR (Witcher 3 / AC Odyssey Style Header) */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#0A1838] px-5 py-4 sm:px-7 sm:py-5">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#FBBF24]/50 bg-[#FBBF24]/15 text-[#FBBF24]">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold text-[#FBBF24]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>লেভেল {level} · {totalXp} XP</span>
            </div>
            <h2 className="text-lg font-bold text-white sm:text-xl">
              SSC গণিত দক্ষতা ও অগ্রগতি ট্রি
            </h2>
          </div>
        </div>

        {/* Overall Syllabus Mastery Bar */}
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5">
          <div className="text-right">
            <div className="text-[10px] font-semibold text-[#94A3B8]">মোট সিলেবাস সম্পন্ন</div>
            <div className="font-mono-code text-sm font-bold text-[#CBF36A]">
              {completedCount} / {totalLessons} পাঠ ({overallPct}%)
            </div>
          </div>
          <div className="h-2.5 w-24 overflow-hidden rounded-full bg-white/10">
            <div
              style={{ width: `${Math.max(6, overallPct)}%` }}
              className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] via-[#CBF36A] to-[#FBBF24]"
            />
          </div>
        </div>
      </div>

      {/* 3 BRANCH SELECTOR TABS (AC Odyssey Hunter / Warrior / Seer Style) */}
      <div className="grid grid-cols-3 gap-2 border-b border-white/10 bg-[#081533] p-3 sm:gap-3 sm:px-7 sm:py-4">
        {SKILL_BRANCHES.map((branch) => {
          const active = branch.id === activeBranchId;
          const Icon = branch.icon;
          const branchChapters = branch.tiers.flatMap((t) => t.chapters);
          const branchDone = branchChapters.reduce(
            (sum, c) => sum + getChapterStats(c.num).done,
            0
          );
          const branchTotal = branchChapters.reduce(
            (sum, c) => sum + getChapterStats(c.num).total,
            0
          );

          return (
            <button
              key={branch.id}
              type="button"
              onClick={() => handleSelectBranch(branch)}
              style={
                active
                  ? {
                      borderColor: branch.accent,
                      backgroundColor: branch.accentSoft,
                    }
                  : undefined
              }
              className={`flex flex-col items-start justify-between rounded-2xl border p-3 text-left transition-all sm:flex-row sm:items-center sm:p-4 ${
                active
                  ? "text-white shadow-lg"
                  : "border-white/10 bg-white/[0.03] text-[#CBD5E1] hover:bg-white/[0.06]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  style={{
                    backgroundColor: active ? branch.accent : "rgba(255,255,255,0.08)",
                    color: active ? "#071128" : branch.accent,
                  }}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10"
                >
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
                <div>
                  <div className="text-xs font-bold leading-snug sm:text-sm">{branch.name}</div>
                  <div className="mt-0.5 hidden text-[11px] text-[#94A3B8] sm:block">
                    {branch.tagline}
                  </div>
                </div>
              </div>

              <span
                style={{ color: branch.accent }}
                className="font-mono-code mt-2 text-[11px] font-bold sm:mt-0"
              >
                {branchDone}/{branchTotal}
              </span>
            </button>
          );
        })}
      </div>

      {/* MAIN WORKSPACE: LEFT = TIERED SKILL TREE | RIGHT = WITCHER-STYLE INSPECTOR */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT: TIER 1 -> TIER 2 -> TIER 3 VERTICAL PROGRESSION TREE */}
        <div className="p-4 sm:p-7 lg:col-span-7 lg:border-r lg:border-white/10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeBranch.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: EASE_PREMIUM }}
              className="space-y-4"
            >
              {activeBranch.tiers.map((tier, tierIdx) => (
                <div key={tier.tierLabel}>
                  {/* Tier Header Strip */}
                  <div className="mb-3 flex items-center justify-between">
                    <span
                      style={{ color: activeBranch.accent }}
                      className="text-xs font-bold tracking-wide"
                    >
                      {tier.tierLabel}
                    </span>
                    <span className="text-[11px] text-[#94A3B8]">{tier.tierSub}</span>
                  </div>

                  {/* Skill Cards Row inside this Tier */}
                  <div
                    className={`grid gap-3 ${
                      tier.chapters.length === 1
                        ? "grid-cols-1 sm:max-w-sm"
                        : tier.chapters.length === 2
                        ? "grid-cols-2"
                        : "grid-cols-1 sm:grid-cols-3"
                    }`}
                  >
                    {tier.chapters.map((node) => {
                      const ch = chapterMap.get(node.num);
                      if (!ch) return null;
                      const stats = getChapterStats(node.num);
                      const selected = selectedChapterNum === node.num;

                      return (
                        <motion.button
                          key={node.num}
                          type="button"
                          whileHover={{ y: -3 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setSelectedChapterNum(node.num)}
                          style={
                            selected
                              ? {
                                  borderColor: activeBranch.accent,
                                  boxShadow: `0 0 24px ${activeBranch.accentSoft}`,
                                }
                              : undefined
                          }
                          className={`group relative flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all ${
                            selected
                              ? "bg-[#112452] text-white"
                              : stats.hasVideo
                              ? "border-white/20 bg-[#0D1C40] text-white hover:border-white/40"
                              : "border-white/10 bg-white/[0.03] text-[#CBD5E1] hover:border-white/25 hover:bg-white/[0.06]"
                          }`}
                        >
                          {/* Top Row: Hex/Diamond Emblem + Rank Counter (Witcher 3 Style) */}
                          <div className="flex items-center justify-between gap-2">
                            <span
                              style={{
                                backgroundColor:
                                  stats.mastered || selected
                                    ? activeBranch.accent
                                    : stats.hasVideo
                                    ? activeBranch.accentSoft
                                    : "rgba(255,255,255,0.08)",
                                color:
                                  stats.mastered || selected ? "#071128" : activeBranch.accent,
                              }}
                              className="inline-flex h-9 min-w-[36px] items-center justify-center rounded-xl px-2 text-xs font-extrabold"
                            >
                              {node.emblem}
                            </span>

                            <span
                              className={`font-mono-code rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                stats.mastered
                                  ? "bg-[#CBF36A] text-[#071128]"
                                  : stats.hasVideo
                                  ? "bg-white/15 text-[#CBF36A]"
                                  : "bg-white/8 text-[#94A3B8]"
                              }`}
                            >
                              {stats.done}/{stats.total}
                            </span>
                          </div>

                          {/* Chapter Number & Full Clear Bangla Title */}
                          <div className="mt-3">
                            <div className="font-mono-code text-[10px] text-[#94A3B8]">
                              অধ্যায় {String(ch.number).padStart(2, "0")}
                            </div>
                            <div className="mt-0.5 text-sm font-bold leading-snug text-white">
                              {ch.title}
                            </div>
                          </div>

                          {/* Mini Progress Bar */}
                          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              style={{
                                width: `${Math.max(stats.hasVideo ? 14 : 0, stats.pct)}%`,
                                backgroundColor: activeBranch.accent,
                              }}
                              className="h-full rounded-full transition-all duration-300"
                            />
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>

                  {/* Clear Progression Connector Arrow to Next Tier */}
                  {tierIdx < activeBranch.tiers.length - 1 && (
                    <div className="my-2 flex items-center justify-center">
                      <div className="flex flex-col items-center">
                        <div
                          style={{ backgroundColor: activeBranch.accent }}
                          className="h-4 w-[2px] opacity-50"
                        />
                        <ArrowDown
                          style={{ color: activeBranch.accent }}
                          className="h-4 w-4 opacity-80"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* RIGHT: SELECTED SKILL DETAIL PANEL (Witcher 3 Right-Side Inspector) */}
        <div className="border-t border-white/10 bg-[#0A1838]/70 p-5 sm:p-7 lg:col-span-5 lg:border-t-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedChapter.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex h-full flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={{
                      backgroundColor: activeBranch.accentSoft,
                      color: activeBranch.accent,
                    }}
                    className="rounded-full px-3 py-1 text-[11px] font-bold"
                  >
                    অধ্যায় {String(selectedChapter.number).padStart(2, "0")} · {activeBranch.name}
                  </span>
                  <span className="font-mono-code text-xs font-bold text-[#CBF36A]">
                    র‍্যাংক {selectedStats.done}/{selectedStats.total}
                  </span>
                </div>

                <h3 className="mt-3 text-2xl font-bold text-white">{selectedChapter.title}</h3>

                {/* Progress Bar inside Inspector */}
                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-[11px] text-[#94A3B8]">
                    <span>অধ্যায় অগ্রগতি</span>
                    <span className="font-mono-code font-bold text-white">
                      {selectedStats.pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      style={{
                        width: `${Math.max(selectedStats.hasVideo ? 10 : 0, selectedStats.pct)}%`,
                        backgroundColor: activeBranch.accent,
                      }}
                      className="h-full rounded-full transition-all duration-300"
                    />
                  </div>
                </div>

                {/* All Lessons inside Selected Chapter */}
                <div className="mt-5">
                  <div className="mb-2.5 text-xs font-bold text-[#94A3B8]">
                    এই অধ্যায়ের পাঠসমূহ
                  </div>
                  <div className="max-h-[300px] space-y-2 overflow-y-auto pr-1">
                    {selectedChapter.lessons.map((lesson) => {
                      const done = completedIds.has(lesson.id);
                      const ready = Boolean(lesson.video_url);
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() =>
                            router.push(
                              `/course?chapter=${encodeURIComponent(selectedChapter.id)}`
                            )
                          }
                          className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs transition-all ${
                            ready
                              ? "border-white/20 bg-white/10 text-white hover:bg-white/15"
                              : "border-white/8 bg-white/[0.03] text-[#94A3B8] hover:bg-white/[0.07]"
                          }`}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <span
                              style={{ color: activeBranch.accent }}
                              className="font-mono-code text-[11px] font-bold"
                            >
                              {String(lesson.order).padStart(2, "0")}
                            </span>
                            <span className="truncate font-medium">{lesson.title}</span>
                          </span>
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#CBF36A]" />
                          ) : ready ? (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#CBF36A] px-2 py-0.5 text-[10px] font-bold text-[#071128]">
                              <Play className="h-2.5 w-2.5 fill-current" />
                              <span>প্লে</span>
                            </span>
                          ) : (
                            <span className="shrink-0 text-[10px] text-[#64748B]">শীঘ্রই</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  router.push(`/course?chapter=${encodeURIComponent(selectedChapter.id)}`)
                }
                className="ymh-btn-lime mt-6 w-full py-3 text-sm"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>অধ্যায় {selectedChapter.number} শুরু করুন</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
