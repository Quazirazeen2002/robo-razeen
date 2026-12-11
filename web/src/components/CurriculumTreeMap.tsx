"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  GitBranch,
  Layers,
  Lock,
  Play,
  Sparkles,
  Unlock,
} from "lucide-react";
import { EASE_PREMIUM } from "@/components/MotionPrimitives";
import { useShowPricing } from "@/lib/use-site-settings";
import type { Chapter } from "@/lib/types";

interface DomainBranch {
  id: string;
  label: string;
  subtitle: string;
  accent: string;
  pillBg: string;
  pillText: string;
  chapterNumbers: number[];
}

const DOMAIN_BRANCHES: DomainBranch[] = [
  {
    id: "algebra",
    label: "বীজগণিত ও সংখ্যা",
    subtitle: "সংখ্যা, সেট, বীজগাণিতিক রাশি, সূচক ও সমীকরণ",
    accent: "#CBF36A",
    pillBg: "#CBF36A",
    pillText: "#000B7F",
    chapterNumbers: [1, 2, 3, 4, 5, 11, 12, 13],
  },
  {
    id: "geometry",
    label: "জ্যামিতি ও বৃত্ত",
    subtitle: "রেখা, কোণ, ত্রিভুজ, সম্পাদ্য ও বৃত্ত উপপাদ্য",
    accent: "#7EC6FF",
    pillBg: "#EEF5FF",
    pillText: "#000B7F",
    chapterNumbers: [6, 7, 8, 14, 15],
  },
  {
    id: "trigonometry",
    label: "ত্রিকোণমিতি ও দূরত্ব",
    subtitle: "ত্রিকোণমিতিক অনুপাত ও দূরত্ব-উচ্চতা",
    accent: "#FFAD32",
    pillBg: "#FFF0D9",
    pillText: "#000B7F",
    chapterNumbers: [9, 10],
  },
  {
    id: "mensuration",
    label: "পরিমিতি ও পরিসংখ্যান",
    subtitle: "ক্ষেত্রফল, ঘনবস্তু ও তথ্য-উপাত্ত বিশ্লেষণ",
    accent: "#D6DDFB",
    pillBg: "#D6DDFB",
    pillText: "#000B7F",
    chapterNumbers: [16, 17],
  },
];

interface CurriculumTreeMapProps {
  chapters: Chapter[];
  onLockedClick: () => void;
  unlockedAll?: boolean;
  completedIds?: Set<string>;
}

export function CurriculumTreeMap({
  chapters,
  onLockedClick,
  unlockedAll = false,
  completedIds,
}: CurriculumTreeMapProps) {
  const router = useRouter();
  const [activeDomainId, setActiveDomainId] = useState<string>("algebra");
  const [selectedChapterId, setSelectedChapterId] = useState<string>("ssc-math-c03");
  const showPricing = useShowPricing();

  const activeDomain =
    DOMAIN_BRANCHES.find((d) => d.id === activeDomainId) || DOMAIN_BRANCHES[0];

  const domainChapters = useMemo(() => {
    const map = new Map(chapters.map((c) => [c.number, c]));
    return activeDomain.chapterNumbers
      .map((n) => map.get(n))
      .filter((c): c is Chapter => Boolean(c));
  }, [chapters, activeDomain]);

  const selectedChapter =
    chapters.find((c) => c.id === selectedChapterId) ||
    domainChapters[0] ||
    chapters[2];

  const isSelectedOpen = unlockedAll || selectedChapter?.number === 3;

  function handleSelectDomain(domain: DomainBranch) {
    setActiveDomainId(domain.id);
    const firstCh = chapters.find((c) => c.number === (domain.id === "algebra" ? 3 : domain.chapterNumbers[0]));
    if (firstCh) setSelectedChapterId(firstCh.id);
  }

  return (
    <div className="space-y-8">
      {/* LEVEL 1: ROOT NODE -> 4 MATHEMATICAL DOMAIN BRANCHES */}
      <div className="flex flex-col items-center">
        {/* Root Node */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, ease: EASE_PREMIUM }}
          className="inline-flex items-center gap-3 rounded-full border-2 border-[#CBF36A] bg-[#000B7F] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(0,11,127,0.35)]"
        >
          <GitBranch className="h-4 w-4 text-[#CBF36A]" />
          <span>SSC সাধারণ গণিত · পূর্ণাঙ্গ পাঠ্যক্রম</span>
        </motion.div>

        {/* Animated SVG Tree Trunk & 4-Way Branch Connector */}
        <svg
          viewBox="0 0 800 54"
          className="hidden h-12 w-full max-w-4xl lg:block"
          fill="none"
          aria-hidden="true"
        >
          <motion.path
            d="M400 0 V24"
            stroke="#CBF36A"
            strokeWidth="2.5"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
          />
          <motion.path
            d="M100 54 V24 H700 V54"
            stroke="rgba(238,245,255,0.45)"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
          />
          <motion.path
            d="M300 24 V54 M500 24 V54"
            stroke="rgba(238,245,255,0.45)"
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.25 }}
          />
        </svg>

        {/* 4 Domain Branch Selector Nodes (Compact 2x2 on Mobile) */}
        <div className="mt-4 grid w-full grid-cols-2 gap-2.5 sm:gap-3 lg:mt-0 lg:grid-cols-4">
          {DOMAIN_BRANCHES.map((branch) => {
            const active = branch.id === activeDomainId;
            return (
              <motion.button
                key={branch.id}
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSelectDomain(branch)}
                className={`relative rounded-[18px] border p-3.5 text-left transition-all sm:rounded-[20px] sm:p-4 ${
                  active
                    ? "border-[#CBF36A] bg-[#000B7F] text-white shadow-lg"
                    : "border-white/20 bg-white/10 text-[#EEF5FF] hover:bg-white/15"
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full sm:h-3 sm:w-3"
                    style={{ backgroundColor: branch.accent }}
                  />
                  {branch.id === "algebra" && (
                    <span className="rounded-full bg-[#CBF36A] px-2 py-0.5 text-[9px] font-bold text-[#000B7F] sm:text-[10px]">
                      ফ্রি আছে
                    </span>
                  )}
                </div>
                <div className="mt-2 text-sm font-semibold leading-snug sm:mt-2.5 sm:text-base">
                  {branch.label}
                </div>
                <div className="mt-1 hidden text-xs leading-relaxed opacity-75 sm:block">
                  {branch.subtitle}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* LEVEL 2 & LEVEL 3: CHAPTER NODES (LEFT) + EXPANDED LESSON SUB-NODES (RIGHT) */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-6">
        {/* Left: Interactive Chapter Selector (Slim on Mobile, Tree Spine on Desktop) */}
        <div className="rounded-[20px] border border-white/15 bg-[#003594]/70 p-3.5 backdrop-blur-sm sm:rounded-[26px] sm:p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#CBF36A]">
              <Layers className="h-3.5 w-3.5" />
              <span>{activeDomain.label} · অধ্যায়সমূহ</span>
            </span>
            <span className="text-[11px] text-[#EEF5FF]/65">যেকোনো অধ্যায় নির্বাচন করুন</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeDomainId}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.25, ease: EASE_PREMIUM }}
              className="no-scrollbar relative flex gap-2 overflow-x-auto pb-1 lg:block lg:space-y-2.5 lg:overflow-visible lg:pl-5"
            >
              {/* Vertical Tree Spine (Desktop Only) */}
              <span
                aria-hidden="true"
                className="hidden lg:block absolute bottom-5 left-2 top-3 w-[2px] rounded-full bg-white/25"
              />

              {domainChapters.map((ch) => {
                const isOpen = unlockedAll || ch.number === 3;
                const isSelected = ch.id === selectedChapter?.id;

                return (
                  <motion.button
                    key={ch.id}
                    type="button"
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setSelectedChapterId(ch.id)}
                    className={`relative flex shrink-0 items-center justify-between gap-2.5 rounded-[16px] border px-3.5 py-2.5 text-left transition-all lg:w-full lg:rounded-[18px] lg:px-4 lg:py-3.5 ${
                      isSelected
                        ? isOpen
                          ? "border-[#CBF36A] bg-[#CBF36A] text-[#000B7F] shadow-md"
                          : "border-white bg-[#FBFBFA] text-[#000B7F] shadow-md"
                        : isOpen
                        ? "border-[#CBF36A]/60 bg-[#000B7F]/90 text-white hover:border-[#CBF36A]"
                        : "border-white/15 bg-white/10 text-[#EEF5FF] hover:bg-white/18"
                    }`}
                  >
                    {/* Horizontal Branch Tick (Desktop Only) */}
                    <span
                      aria-hidden="true"
                      className={`hidden lg:block absolute -left-3.5 top-1/2 h-[2px] w-3.5 -translate-y-1/2 ${
                        isSelected ? "bg-[#CBF36A]" : "bg-white/30"
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className={`hidden lg:block absolute -left-[18px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border-2 ${
                        isOpen
                          ? "border-[#000B7F] bg-[#CBF36A]"
                          : isSelected
                          ? "border-[#000B7F] bg-white"
                          : "border-[#0047BB] bg-[#7EC6FF]"
                      }`}
                    />

                    <div className="flex items-center gap-3">
                      <span
                        className={`font-mono-code rounded-lg px-2 py-0.5 text-xs font-bold ${
                          isSelected
                            ? "bg-[#000B7F]/12 text-[#000B7F]"
                            : "bg-white/15 text-current"
                        }`}
                      >
                        {String(ch.number).padStart(2, "0")}
                      </span>
                      <span className="text-sm font-semibold">{ch.title}</span>
                    </div>

                    {isOpen ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          isSelected
                            ? "bg-[#000B7F] text-[#CBF36A]"
                            : "bg-[#CBF36A] text-[#000B7F]"
                        }`}
                      >
                        <Unlock className="h-3 w-3" />
                        <span>উন্মুক্ত</span>
                      </span>
                    ) : (
                      <Lock
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isSelected ? "text-[#6B6889]" : "text-white/50"
                        }`}
                      />
                    )}
                  </motion.button>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right: Selected Chapter's Lesson Leaf Nodes */}
        <div className="rounded-[20px] border border-[#C2CDFF]/60 bg-[#FBFBFA] p-4 text-[#000B7F] sm:rounded-[26px] sm:p-6 lg:col-span-6">
          <AnimatePresence mode="wait">
            {selectedChapter && (
              <motion.div
                key={selectedChapter.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: EASE_PREMIUM }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DDD4F9] pb-4">
                  <div>
                    <span className="font-mono-code text-xs font-semibold text-[#0047BB]">
                      অধ্যায় {String(selectedChapter.number).padStart(2, "0")} · অন্তর্ভুক্ত পাঠসমূহ
                    </span>
                    <h3 className="mt-1 text-2xl font-semibold text-[#000B7F]">
                      {selectedChapter.title}
                    </h3>
                  </div>

                  {isSelectedOpen ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CBF36A] px-3 py-1 text-xs font-bold text-[#2F6855]">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{unlockedAll ? "সক্রিয় অধ্যায়" : "ফ্রি উন্মুক্ত"}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF5FF] px-3 py-1 text-xs font-semibold text-[#6B6889]">
                      <Lock className="h-3.5 w-3.5" />
                      <span>লক করা</span>
                    </span>
                  )}
                </div>

                {/* Leaf Nodes (Lessons inside this chapter) */}
                <div className="relative mt-5 space-y-2.5 pl-5">
                  <span
                    aria-hidden="true"
                    className="absolute bottom-5 left-2 top-3 w-[2px] rounded-full bg-[#C2CDFF]"
                  />
                  {selectedChapter.lessons.map((lesson) => {
                    const playable = isSelectedOpen && Boolean(lesson.video_url);
                    const isDone = Boolean(completedIds?.has(lesson.id));
                    return (
                      <motion.button
                        key={lesson.id}
                        type="button"
                        whileHover={{ x: 4 }}
                        onClick={() => {
                          if (isSelectedOpen) {
                            router.push(
                              `/course?chapter=${encodeURIComponent(selectedChapter.id)}`
                            );
                          } else {
                            onLockedClick();
                          }
                        }}
                        className={`relative flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition-all ${
                          playable
                            ? "border-[#0096FF]/35 bg-[#EEF5FF] text-[#000B7F] hover:border-[#0096FF] hover:bg-white"
                            : "border-[#DDD4F9]/80 bg-white text-[#17152F]/80 hover:border-[#C2CDFF]"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="absolute -left-3.5 top-1/2 h-[2px] w-3.5 -translate-y-1/2 bg-[#C2CDFF]"
                        />
                        <span
                          aria-hidden="true"
                          className={`absolute -left-[18px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full ${
                            isDone ? "bg-[#2F6855]" : playable ? "bg-[#0096FF]" : "bg-[#C2CDFF]"
                          }`}
                        />

                        <span className="flex items-center gap-2.5">
                          <span className="font-mono-code text-xs font-semibold text-[#0047BB]">
                            {String(lesson.order).padStart(2, "0")}
                          </span>
                          <span className="font-medium">{lesson.title}</span>
                        </span>

                        {isDone ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2F6855]" />
                        ) : playable ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#0096FF] px-2.5 py-0.5 text-[10px] font-bold text-white">
                            <Play className="h-2.5 w-2.5 fill-current" />
                            <span>দেখুন</span>
                          </span>
                        ) : unlockedAll ? (
                          <span className="rounded-full bg-[#EEF5FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#0047BB]">
                            শীঘ্রই আসছে
                          </span>
                        ) : (
                          <Lock className="h-3.5 w-3.5 shrink-0 text-[#6B6889]/60" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                <div className="mt-6">
                  {isSelectedOpen ? (
                    <button
                      type="button"
                      onClick={() =>
                        router.push(`/course?chapter=${encodeURIComponent(selectedChapter.id)}`)
                      }
                      className="ymh-btn-primary w-full"
                    >
                      <span>অধ্যায় {selectedChapter.number}-এ প্রবেশ করুন</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : showPricing ? (
                    <button
                      type="button"
                      onClick={onLockedClick}
                      className="ymh-btn-lime w-full"
                    >
                      <Lock className="h-4 w-4" />
                      <span>মাসিক ৳৩৫০ বা বার্ষিক ৳২,৪৯৯ প্যাকে ভর্তি হয়ে আনলক করুন</span>
                    </button>
                  ) : (
                    <div className="rounded-full border border-[#C2CDFF] bg-[#EEF5FF] py-3 text-center text-xs font-semibold text-[#000B7F]">
                      এই অধ্যায়টি শীঘ্রই যুক্ত হচ্ছে
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
