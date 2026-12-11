"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, MessageCircle, Play, Sparkles } from "lucide-react";
import { CurriculumTreeMap } from "@/components/CurriculumTreeMap";
import {
  EASE_PREMIUM,
  RevealBlock,
  ScrollProgressBar,
} from "@/components/MotionPrimitives";
import { Navbar } from "@/components/Navbar";
import { SecureVideoPlayer } from "@/components/SecureVideoPlayer";
import { StickyStoryDeck } from "@/components/StickyStoryDeck";
import { UpgradeModal } from "@/components/UpgradeModal";
import { DEFAULT_SSC_CHAPTERS } from "@/lib/ssc-curriculum";
import type { Chapter, CourseResponse } from "@/lib/types";

const DEMO_TABS = [
  {
    id: "ssc-math-c03-l01",
    label: "বর্গের সূত্র (a+b)²",
    src: "https://www.youtube.com/watch?v=KS_p5jwsof8",
  },
  {
    id: "ssc-math-c03-l02",
    label: "ঘনের সূত্র (a+b)³",
    src: "https://www.youtube.com/watch?v=IglLdi0gxQs",
  },
  {
    id: "ssc-math-c03-l03",
    label: "মান নির্ণয়ের কৌশল",
    src: "https://www.youtube.com/watch?v=4mS9kqLLwIg",
  },
  {
    id: "ssc-math-c03-l04",
    label: "মিডল টার্ম",
    src: "https://www.youtube.com/watch?v=usSerMLy-_E",
  },
  {
    id: "ssc-math-c03-l07",
    label: "যশোর বোর্ড ২০২৬ সৃজনশীল ১",
    src: "https://www.youtube.com/watch?v=HDHmPOwoYYE",
  },
];

const WHAT_WE_DO_ROWS = [
  {
    shape: "ribbon",
    color: "#0096FF",
    title: "ধারণাগত ও ভিজ্যুয়াল ব্যাখ্যা",
    desc: "সূত্র মুখস্থ করার বদলে প্রতিটি গাণিতিক ধারণার মূল যুক্তি সহজ ভাষা ও স্পষ্ট চিত্রের মাধ্যমে উপস্থাপন করা হয়।",
  },
  {
    shape: "cloud",
    color: "#7EC6FF",
    title: "কঠিন টপিকের সহজ বিশ্লেষণ",
    desc: "নবম-দশম শ্রেণির যে অংশগুলোতে শিক্ষার্থীরা সবচেয়ে বেশি আটকে যায়, সেগুলোকে ছোট ছোট ধাপে ভেঙে বোঝানো হয়।",
  },
  {
    shape: "circle",
    color: "#D6DDFB",
    title: "সুশৃঙ্খল পাঠ্যক্রম কাঠামো",
    desc: "প্রতিটি শাখা ও অধ্যায়ের ভেতরের পাঠগুলো এক নজরে দেখে নিয়ে নিজের গতিতে ধারাবাহিকভাবে এগিয়ে যাওয়ার সুবিধা।",
  },
  {
    shape: "clover",
    color: "#CBF36A",
    title: "সরাসরি WhatsApp সহায়তা ও পরামর্শ",
    desc: "পেমেন্ট ও ভর্তি ছাড়াও নবম-দশম শ্রেণির গণিত পড়াশোনা ও যেকোনো সাজেশনের জন্য সরাসরি WhatsApp (01797725697)-এ যোগাযোগ।",
  },
];

const FLIP_CARDS = [
  {
    bg: "#FFF0D9",
    accent: "#FFAD32",
    eyebrow: "নবম ও দশম শ্রেণি",
    frontTitle: "যারা গণিতের ভয় কাটিয়ে উঠতে চাও",
    backText:
      "প্রথম দিন থেকেই সহজ যুক্তি ও ভিজ্যুয়াল ব্যাখ্যায় প্রতিটি অধ্যায় আয়ত্ত করো—কোনো চাপ বা বিভ্রান্তি ছাড়াই।",
    cta: "ফ্রি অধ্যায় ৩ দেখুন",
    action: "course" as const,
  },
  {
    bg: "#EEF5FF",
    accent: "#0096FF",
    eyebrow: "SSC বোর্ড পরীক্ষার্থী",
    frontTitle: "যারা পরীক্ষায় A+ নিশ্চিত করতে চাও",
    backText:
      "প্রতিটি অধ্যায়ের গুরুত্বপূর্ণ সমস্যা ধাপে ধাপে সমাধান করে পরীক্ষার হলে পূর্ণ আত্মবিশ্বাস গড়ে তোলো।",
    cta: "পাঠ্যক্রম দেখুন",
    action: "tree" as const,
  },
  {
    bg: "#E9FDB6",
    accent: "#2F6855",
    eyebrow: "অভিভাবকদের জন্য",
    frontTitle: "সন্তানের জন্য নিরাপদ ও সুশৃঙ্খল গণিত শিক্ষা",
    backText:
      "৩ দিনের ফ্রি ট্রায়াল নিয়ে মান যাচাই করুন—তারপর মাসিক ৳২৪৯ বা বার্ষিক ৳১,৮০০ প্যাকে সহজেই ভর্তি হোন।",
    cta: "WhatsApp-এ ভর্তি হোন",
    action: "enroll" as const,
  },
];

function OrganicShape({ shape, color }: { shape: string; color: string }) {
  if (shape === "ribbon") {
    return (
      <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0">
        <path
          d="M8 16C8 10 18 8 24 14C30 20 40 12 40 22C40 32 30 40 22 36C14 32 8 26 8 16Z"
          fill={color}
        />
      </svg>
    );
  }
  if (shape === "cloud") {
    return (
      <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0">
        <path
          d="M14 36H34C39 36 42 32 42 28C42 24 39 20 35 20C34 14 29 10 23 10C17 10 12 14 11 20C7 21 5 24 5 28C5 33 9 36 14 36Z"
          fill={color}
        />
      </svg>
    );
  }
  if (shape === "circle") {
    return (
      <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0">
        <circle cx="20" cy="24" r="14" fill={color} />
        <circle cx="31" cy="24" r="11" fill="#5F69E1" fillOpacity="0.65" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0">
      <circle cx="17" cy="17" r="10" fill={color} />
      <circle cx="31" cy="17" r="10" fill={color} />
      <circle cx="17" cy="31" r="10" fill={color} />
      <circle cx="31" cy="31" r="10" fill={color} />
    </svg>
  );
}

export default function LandingPage() {
  const router = useRouter();
  const [chapters, setChapters] = useState<Chapter[]>(DEFAULT_SSC_CHAPTERS);
  const [activeDemo, setActiveDemo] = useState(DEMO_TABS[0]);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [enrollReason, setEnrollReason] = useState<
    "demo_finished" | "locked_lesson" | "pricing"
  >("pricing");
  const [isPro, setIsPro] = useState(false);
  const [flippedCard, setFlippedCard] = useState<number | null>(null);

  useEffect(() => {
    setIsPro(localStorage.getItem("educa_pro_unlocked") === "true");
    fetch("/api/course")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: CourseResponse | null) => {
        if (data?.chapters?.length) setChapters(data.chapters);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#17152F]">
      <ScrollProgressBar />
      <Navbar />

      <UpgradeModal
        open={enrollOpen}
        onClose={() => setEnrollOpen(false)}
        triggerReason={enrollReason}
        onUnlocked={() => setIsPro(true)}
      />

      <main>
        {/* 1. HERO — Editorial Centered Display with Inline Robo Razeen Mascot & Organic Blobs */}
        <section className="relative overflow-hidden px-6 pb-20 pt-8 sm:pb-24 sm:pt-12 lg:px-10">
          <div className="mx-auto max-w-5xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_PREMIUM }}
              className="mb-7 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-[#5F69E1]"
            >
              <span className="rounded-full bg-[#EDF0FD] px-3.5 py-1">শ্রেণি ৯ ও ১০</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#C2CDFF]" />
              <span className="rounded-full bg-[#E9FDB6] px-3.5 py-1 text-[#2F6855]">
                অধ্যায় ৩ সম্পূর্ণ ফ্রি
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#C2CDFF]" />
              <span className="rounded-full bg-[#FFF0D9] px-3.5 py-1 text-[#000B7F]">
                ৩ দিন ফ্রি ট্রায়াল · মাসিক ৳২৪৯ · বার্ষিক ৳১,৮০০
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.65, delay: 0.08, ease: EASE_PREMIUM }}
              className="mx-auto max-w-4xl text-balance text-4xl font-bold leading-[1.2] tracking-[-0.03em] text-[#000B7F] sm:text-5xl lg:text-[60px]"
            >
              মাধ্যমিক গণিত শিখো{" "}
              <span className="mx-1 inline-flex h-11 w-11 -translate-y-1 items-center justify-center overflow-hidden rounded-full border-2 border-[#0096FF] bg-[#000B7F] align-middle sm:h-14 sm:w-14">
                <img
                  src="/brand/robo-razeen-wave.jpg"
                  alt="Robo Razeen"
                  className="h-full w-full object-cover"
                />
              </span>{" "}
              রোবো রাজিনের সাথে{" "}
              <span
                aria-hidden="true"
                className="mx-1 inline-block h-7 w-10 -translate-y-1 rounded-[45%_55%_60%_40%/55%_45%_55%_45%] bg-[#CBF36A] align-middle sm:h-9 sm:w-12"
              />{" "}
              সহজ ও স্পষ্ট যুক্তিতে।
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18, ease: EASE_PREMIUM }}
              className="mx-auto mt-6 max-w-2xl text-base leading-[1.75] text-[#6B6889] sm:text-lg"
            >
              মুখস্থের চাপ নয়—নবম ও দশম শ্রেণির সাধারণ গণিতের প্রতিটি কঠিন অধ্যায় বুঝে নাও স্পষ্ট ব্যাখ্যা ও সুশৃঙ্খল পাঠ্যক্রমের মাধ্যমে।
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.26, ease: EASE_PREMIUM }}
              className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
            >
              <Link href="#free-preview" className="ymh-btn-primary">
                <Play className="h-4 w-4 fill-current" />
                <span>ফ্রি অধ্যায় ৩ দেখুন</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setEnrollReason("pricing");
                  setEnrollOpen(true);
                }}
                className="ymh-btn-outline"
              >
                <MessageCircle className="h-4 w-4 text-[#0096FF]" />
                <span>৩ দিন ফ্রি ট্রায়াল / ভর্তি</span>
              </button>
            </motion.div>
          </div>
        </section>

        {/* 2. PROMOTIONAL FREE CHAPTER 3 SHOWCASE — 50/50 Soft Lime Split */}
        <section id="free-preview" className="px-6 pb-20 lg:px-10">
          <RevealBlock className="mx-auto max-w-6xl">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="relative flex flex-col justify-between overflow-hidden rounded-[28px] bg-[#E9FDB6] p-7 sm:p-10 lg:col-span-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#CBF36A]"
                />
                <div className="relative z-10">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#CBF36A] px-3.5 py-1 text-xs font-bold text-[#2F6855]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>সম্পূর্ণ ফ্রি প্রিভিউ</span>
                  </span>

                  <h2 className="mt-5 text-3xl font-bold leading-[1.25] tracking-[-0.02em] text-[#000B7F]">
                    অধ্যায় ৩: বীজগাণিতিক রাশি — ফ্রি দেখুন
                  </h2>

                  <p className="mt-3 text-sm leading-relaxed text-[#2F6855]">
                    ভর্তি হওয়ার আগে আমাদের শেখানোর মান নিজেই যাচাই করুন। অধ্যায় ৩-এর প্রকাশিত ক্লাসগুলো সবার জন্য উন্মুক্ত।
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {DEMO_TABS.map((tab, i) => {
                      const active = activeDemo.id === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveDemo(tab)}
                          className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-all active:scale-95 ${
                            active
                              ? "bg-[#000B7F] text-[#FBFBFA]"
                              : "bg-white/85 text-[#000B7F] hover:bg-white"
                          }`}
                        >
                          ০{i + 1}. {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="relative z-10 mt-8 flex flex-wrap items-center gap-3">
                  <Link href="/course?chapter=ssc-math-c03" className="ymh-btn-primary">
                    <span>সম্পূর্ণ অধ্যায় ৩</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setEnrollReason("pricing");
                      setEnrollOpen(true);
                    }}
                    className="inline-flex h-11 items-center gap-1.5 rounded-full bg-white/90 px-5 text-xs font-semibold text-[#000B7F] transition-colors hover:bg-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#0096FF]" />
                    <span>ভর্তি হোন</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col justify-center rounded-[28px] border border-[#C2CDFF]/70 bg-[#EEF5FF] p-4 sm:p-6 lg:col-span-7">
                <div className="mb-3 flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-[#000B7F]">
                    চলছে: {activeDemo.label}
                  </span>
                  <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#0047BB]">
                    অধ্যায় ০৩ · ফ্রি ক্লাস
                  </span>
                </div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeDemo.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                  >
                    <SecureVideoPlayer
                      src={activeDemo.src}
                      title={activeDemo.label}
                      onEnded={() => {
                        if (!isPro) {
                          setEnrollReason("demo_finished");
                          setEnrollOpen(true);
                        }
                      }}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </RevealBlock>
        </section>

        {/* 3. STICKY-STACKING SCROLL-DRIVEN INFORMATIVE DECK (youthmentalhealth.global Signature!) */}
        <StickyStoryDeck
          onEnroll={() => {
            setEnrollReason("pricing");
            setEnrollOpen(true);
          }}
        />

        {/* 4. FULL-BLEED COBALT (#0047BB) INTERACTIVE CURRICULUM TREE-MAP */}
        <section id="curriculum" className="px-3 pb-24 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl rounded-[34px] bg-[#0047BB] px-5 py-16 text-[#EEF5FF] sm:px-10 sm:py-20">
            <div className="mx-auto max-w-6xl">
              <RevealBlock className="mb-10 text-center">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-[#CBF36A]">
                  <span className="h-2 w-2 rounded-full bg-[#CBF36A]" />
                  <span>পাঠ্যক্রম · শ্রেণি ৯ ও ১০</span>
                </span>
                <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-white sm:text-4xl">
                  অধ্যায়ভিত্তিক পূর্ণাঙ্গ পাঠ্যক্রম
                </h2>
                <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-[#EEF5FF]/80">
                  যেকোনো গণিত শাখা ও অধ্যায় নির্বাচন করে ভেতরের সব পাঠ দেখে নিন। বর্তমানে অধ্যায় ৩ (বীজগাণিতিক রাশি) সবার জন্য ফ্রি উন্মুক্ত।
                </p>
              </RevealBlock>

              <CurriculumTreeMap
                chapters={chapters}
                onLockedClick={() => {
                  setEnrollReason("locked_lesson");
                  setEnrollOpen(true);
                }}
              />
            </div>
          </div>
        </section>

        {/* 5. WHAT WE DO — 4-Row Hairline Editorial List */}
        <section className="px-6 pb-24 lg:px-10">
          <div className="mx-auto max-w-5xl">
            <RevealBlock className="text-center">
              <span className="ymh-eyebrow justify-center">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0096FF]" />
                <span>আমাদের পদ্ধতি</span>
              </span>
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#000B7F] sm:text-4xl">
                যেভাবে আমরা গণিত শেখাই
              </h2>
            </RevealBlock>

            <div className="mt-12 divide-y divide-[#DDD4F9] border-y border-[#DDD4F9]">
              {WHAT_WE_DO_ROWS.map((row, idx) => (
                <RevealBlock key={row.title} delay={idx * 0.06}>
                  <div className="grid grid-cols-1 items-center gap-4 py-8 md:grid-cols-12 md:gap-8">
                    <div className="flex items-center gap-4 md:col-span-6">
                      <OrganicShape shape={row.shape} color={row.color} />
                      <h3 className="text-xl font-semibold text-[#000B7F] sm:text-2xl">
                        {row.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-[#6B6889] sm:text-base md:col-span-6">
                      {row.desc}
                    </p>
                  </div>
                </RevealBlock>
              ))}
            </div>
          </div>
        </section>

        {/* 6. INTERACTIVE 3D FLIP CARDS */}
        <section className="px-6 pb-24 lg:px-10">
          <div className="mx-auto max-w-6xl">
            <RevealBlock className="text-center">
              <span className="ymh-eyebrow justify-center">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FFAD32]" />
                <span>সবার জন্য উপযোগী</span>
              </span>
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#000B7F] sm:text-4xl">
                কাদের জন্য Robo Razeen?
              </h2>
              <p className="mt-2 text-sm text-[#6B6889]">
                যেকোনো কার্ডে ক্লিক বা হোভার করে বিস্তারিত দেখুন
              </p>
            </RevealBlock>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {FLIP_CARDS.map((card, i) => {
                const isFlipped = flippedCard === i;
                return (
                  <div
                    key={card.frontTitle}
                    onMouseEnter={() => setFlippedCard(i)}
                    onMouseLeave={() => setFlippedCard(null)}
                    onClick={() => setFlippedCard(isFlipped ? null : i)}
                    className="perspective-1200 h-[330px] cursor-pointer"
                  >
                    <motion.div
                      animate={{ rotateY: isFlipped ? 180 : 0 }}
                      transition={{ duration: 0.55, ease: EASE_PREMIUM }}
                      className="preserve-3d relative h-full w-full"
                    >
                      <div
                        style={{ backgroundColor: card.bg }}
                        className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-[24px] border border-[#C2CDFF]/60 p-7"
                      >
                        <div className="flex items-center justify-between">
                          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/80">
                            <span
                              className="h-4 w-4 rounded-full"
                              style={{ backgroundColor: card.accent }}
                            />
                          </span>
                          <span className="rounded-full bg-white/75 px-3 py-1 text-xs font-semibold text-[#000B7F]">
                            {card.eyebrow}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-2xl font-semibold leading-snug text-[#000B7F]">
                            {card.frontTitle}
                          </h3>
                          <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0047BB]">
                            <span>বিস্তারিত দেখুন</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </div>

                      <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-[24px] bg-[#000B7F] p-7 text-[#EEF5FF]">
                        <span className="text-xs font-semibold text-[#CBF36A]">
                          {card.eyebrow}
                        </span>
                        <p className="text-sm leading-relaxed text-[#EEF5FF]/90">{card.backText}</p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (card.action === "course") {
                              router.push("/course?chapter=ssc-math-c03");
                            } else if (card.action === "tree") {
                              document
                                .getElementById("curriculum")
                                ?.scrollIntoView({ behavior: "smooth" });
                            } else {
                              setEnrollReason("pricing");
                              setEnrollOpen(true);
                            }
                          }}
                          className="ymh-btn-lime w-full"
                        >
                          <span>{card.cta}</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. 3-DAY FREE TRIAL + MONTHLY & YEARLY WHATSAPP ENROLLMENT BANNER */}
        <section className="px-6 pb-16 lg:px-10">
          <RevealBlock className="mx-auto max-w-6xl">
            <div className="rounded-[30px] bg-[#EDF0FD] p-8 sm:p-12">
              <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                <div className="max-w-xl">
                  <span className="ymh-eyebrow">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#CBF36A]" />
                    <span>৩ দিন ফ্রি ট্রায়াল · মাসিক ৳২৪৯ · বার্ষিক ৳১,৮০০</span>
                  </span>
                  <h2 className="mt-2 text-2xl font-bold text-[#000B7F] sm:text-3xl">
                    প্রথমে ৩ দিন ফ্রি ট্রায়াল নিন, তারপর পছন্দের প্যাকে ভর্তি হোন
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#6B6889]">
                    মাসিক <strong>৳২৪৯/মাস</strong> অথবা বার্ষিক <strong>৳১,৮০০/বছর</strong> (৪০% সাশ্রয়)। ভর্তি, পেমেন্ট কিংবা পড়াশোনার যেকোনো সাজেশনের জন্য সরাসরি <strong>01797725697</strong> নম্বরে WhatsApp করুন।
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEnrollReason("pricing");
                      setEnrollOpen(true);
                    }}
                    className="ymh-btn-primary shrink-0"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>৩ দিন ফ্রি ট্রায়াল / ভর্তি</span>
                  </button>
                  <a
                    href="https://wa.me/8801797725697?text=%E0%A6%86%E0%A6%B8%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%AE%E0%A7%81%20%E0%A6%86%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%95%E0%A7%81%E0%A6%AE%2C%20%E0%A6%86%E0%A6%AE%E0%A6%BF%20Robo%20Razeen%20%E0%A6%A5%E0%A7%87%E0%A6%95%E0%A7%87%20%E0%A6%AA%E0%A6%A1%E0%A6%BC%E0%A6%BE%E0%A6%B6%E0%A7%8B%E0%A6%A8%E0%A6%BE%20%E0%A6%93%20%E0%A6%B8%E0%A6%BE%E0%A6%9C%E0%A7%87%E0%A6%B6%E0%A6%A8%20%E0%A6%B8%E0%A6%AE%E0%A7%8D%E0%A6%AA%E0%A6%B0%E0%A7%8D%E0%A6%95%E0%A7%87%20%E0%A6%95%E0%A6%A5%E0%A6%BE%20%E0%A6%AC%E0%A6%B2%E0%A6%A4%E0%A7%87%20%E0%A6%9A%E0%A6%BE%E0%A6%87%E0%A5%A4"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ymh-btn-outline shrink-0"
                  >
                    <span>পড়াশোনার সাজেশন নিন</span>
                  </a>
                </div>
              </div>
            </div>
          </RevealBlock>
        </section>
      </main>

      {/* 8. TWO-TIER SIGNATURE FOOTER */}
      <footer className="bg-[#0096FF]">
        <div className="rounded-b-[34px] bg-[#FBFBFA] px-6 py-12 lg:px-10">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <span className="h-10 w-10 overflow-hidden rounded-full border-2 border-[#0096FF] bg-[#000B7F]">
                <img
                  src="/brand/robo-razeen-wave.jpg"
                  alt="Robo Razeen"
                  className="h-full w-full object-cover"
                />
              </span>
              <div>
                <div className="text-base font-bold text-[#000B7F]">Robo Razeen</div>
                <div className="text-xs text-[#6B6889]">মাধ্যমিক সাধারণ গণিত · শ্রেণি ৯ ও ১০</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm font-semibold text-[#17152F]">
              <Link href="/#free-preview" className="hover:text-[#0047BB]">
                ফ্রি ক্লাস
              </Link>
              <Link href="/#curriculum" className="hover:text-[#0047BB]">
                পাঠ্যক্রম
              </Link>
              <Link href="/about" className="hover:text-[#0047BB]">
                আমাদের সম্পর্কে
              </Link>
              <Link href="/admin" className="text-xs text-[#6B6889] hover:text-[#000B7F]">
                অ্যাডমিন সাইন ইন
              </Link>
            </div>
          </div>
        </div>

        <div className="px-6 py-12 text-center lg:px-10">
          <div className="mx-auto max-w-6xl">
            <div className="select-none text-4xl font-bold tracking-[-0.04em] text-[#000B7F]/20 sm:text-7xl lg:text-8xl">
              ROBO RAZEEN
            </div>
            <p className="mt-3 text-sm font-semibold text-[#000B7F]">
              গণিতের ভয় নয়—স্পষ্ট যুক্তিতে এগিয়ে যাওয়ার সঙ্গী · WhatsApp: 01797725697
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
