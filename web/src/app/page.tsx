"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, MessageCircle, Play, Sparkles } from "lucide-react";
import { CurriculumTreeMap } from "@/components/CurriculumTreeMap";
import { FeedbackWelcomeModal, LandingFeedbackSection } from "@/components/FeedbackSystem";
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
import { useShowPricing } from "@/lib/use-site-settings";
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
    id: "ssc-math-c03-l05",
    label: "ভাগ না করেই ভাগশেষ",
    src: "https://www.youtube.com/watch?v=pvXBF3Lz5h4",
  },
  {
    id: "ssc-math-c03-l06",
    label: "বীজগণিত কোথায় লাগে?",
    src: "https://www.youtube.com/watch?v=_m9vPB5F5Bw",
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
      "অধ্যায় ৩ ফ্রি দেখে মান যাচাই করুন—তারপর মাসিক ৳৩৫০ বা বার্ষিক ৳২,৪৯৯ প্যাকে সহজেই ভর্তি হোন।",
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
  const [mobilePlanTab, setMobilePlanTab] = useState<"yearly" | "monthly">("yearly");
  const showPricing = useShowPricing();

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
        <section className="relative overflow-hidden px-4 pb-14 pt-4 sm:px-6 sm:pb-24 sm:pt-12 lg:px-10">
          <div className="mx-auto max-w-5xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_PREMIUM }}
              className="mb-5 flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold text-[#5F69E1] sm:mb-7 sm:gap-3 sm:text-xs"
            >
              <span className="rounded-full bg-[#EDF0FD] px-3 py-1">শ্রেণি ৯ ও ১০</span>
              <span className="hidden h-1.5 w-1.5 rounded-full bg-[#C2CDFF] sm:inline-block" />
              <span className="rounded-full bg-[#E9FDB6] px-3 py-1 text-[#2F6855]">
                অধ্যায় ৩ সম্পূর্ণ ফ্রি
              </span>
              {showPricing && (
                <>
                  <span className="hidden h-1.5 w-1.5 rounded-full bg-[#C2CDFF] sm:inline-block" />
                  <span className="rounded-full bg-[#FFF0D9] px-3 py-1 text-[#000B7F]">
                    মাসিক ৳৩৫০ · বার্ষিক ৳২,৪৯৯
                  </span>
                </>
              )}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.65, delay: 0.08, ease: EASE_PREMIUM }}
              className="mx-auto max-w-4xl text-balance text-[30px] font-bold leading-[1.24] tracking-[-0.025em] text-[#000B7F] sm:text-5xl lg:text-[60px]"
            >
              মাধ্যমিক গণিত শিখো{" "}
              <span className="mx-0.5 inline-flex h-9 w-9 -translate-y-0.5 items-center justify-center overflow-hidden rounded-full border-2 border-[#0096FF] bg-[#000B7F] align-middle sm:mx-1 sm:h-14 sm:w-14 sm:-translate-y-1">
                <img
                  src="/brand/robo-razeen-wave.jpg"
                  alt="Robo Razeen"
                  className="h-full w-full object-cover"
                />
              </span>{" "}
              রোবো রাজিনের সাথে{" "}
              <span
                aria-hidden="true"
                className="mx-0.5 inline-block h-6 w-8 -translate-y-0.5 rounded-[45%_55%_60%_40%/55%_45%_55%_45%] bg-[#CBF36A] align-middle sm:mx-1 sm:h-9 sm:w-12 sm:-translate-y-1"
              />{" "}
              সহজ ও স্পষ্ট যুক্তিতে।
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18, ease: EASE_PREMIUM }}
              className="mx-auto mt-4 max-w-2xl text-sm leading-[1.75] text-[#6B6889] sm:mt-6 sm:text-lg"
            >
              মুখস্থের চাপ নয়—নবম ও দশম শ্রেণির সাধারণ গণিতের প্রতিটি কঠিন অধ্যায় বুঝে নাও স্পষ্ট ব্যাখ্যা ও সুশৃঙ্খল পাঠ্যক্রমের মাধ্যমে।
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.26, ease: EASE_PREMIUM }}
              className="mx-auto mt-7 grid max-w-md grid-cols-2 gap-2.5 sm:mt-9 sm:flex sm:max-w-none sm:items-center sm:justify-center sm:gap-3.5"
            >
              <Link href="#free-preview" className="ymh-btn-primary px-3 text-xs sm:px-7 sm:text-sm">
                <Play className="h-3.5 w-3.5 shrink-0 fill-current sm:h-4 sm:w-4" />
                <span>ফ্রি অধ্যায় ৩</span>
              </Link>
              {showPricing ? (
                <button
                  type="button"
                  onClick={() => {
                    setEnrollReason("pricing");
                    setEnrollOpen(true);
                  }}
                  className="ymh-btn-outline px-3 text-xs sm:px-6 sm:text-sm"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0 text-[#0096FF] sm:h-4 sm:w-4" />
                  <span>ভর্তি · ৳৩৫০</span>
                </button>
              ) : (
                <Link
                  href="#curriculum"
                  className="ymh-btn-outline px-3 text-xs sm:px-6 sm:text-sm"
                >
                  <span>পাঠ্যক্রম দেখুন</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                </Link>
              )}
            </motion.div>
          </div>
        </section>

        {/* 2. PROMOTIONAL FREE CHAPTER 3 SHOWCASE — Video-First on Mobile, 50/50 Split on Desktop */}
        <section id="free-preview" className="px-4 pb-14 sm:px-6 sm:pb-20 lg:px-10">
          <RevealBlock className="mx-auto max-w-6xl">
            <div className="grid grid-cols-1 gap-3.5 sm:gap-5 lg:grid-cols-12">
              <div className="order-2 relative flex flex-col justify-between overflow-hidden rounded-[22px] bg-[#E9FDB6] p-5 sm:rounded-[28px] sm:p-10 lg:order-1 lg:col-span-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#CBF36A] sm:h-40 sm:w-40"
                />
                <div className="relative z-10">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#CBF36A] px-3.5 py-1 text-xs font-bold text-[#2F6855]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>সম্পূর্ণ ফ্রি প্রিভিউ</span>
                  </span>

                  <h2 className="mt-4 text-2xl font-bold leading-[1.25] tracking-[-0.02em] text-[#000B7F] sm:mt-5 sm:text-3xl">
                    অধ্যায় ৩: বীজগাণিতিক রাশি — ফ্রি দেখুন
                  </h2>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#2F6855]">
                    ভর্তি হওয়ার আগে আমাদের শেখানোর মান নিজেই যাচাই করুন। অধ্যায় ৩-এর সবকটি ক্লাস সবার জন্য উন্মুক্ত।
                  </p>

                  {/* Swipeable Horizontal Lesson Pills on Mobile */}
                  <div className="no-scrollbar -mx-1 mt-5 flex gap-2 overflow-x-auto px-1 pb-1 sm:mt-6 sm:flex-wrap sm:overflow-visible">
                    {DEMO_TABS.map((tab, i) => {
                      const active = activeDemo.id === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveDemo(tab)}
                          className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-all active:scale-95 ${
                            active
                              ? "bg-[#000B7F] text-[#FBFBFA]"
                              : "bg-white/90 text-[#000B7F] hover:bg-white"
                          }`}
                        >
                          ০{i + 1}. {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="relative z-10 mt-6 flex flex-wrap items-center gap-2.5 sm:mt-8 sm:gap-3">
                  <Link href="/course?chapter=ssc-math-c03" className="ymh-btn-primary flex-1 sm:flex-none">
                    <span>সম্পূর্ণ অধ্যায় ৩</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  {showPricing && (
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
                  )}
                </div>
              </div>

              <div className="order-1 flex flex-col justify-center rounded-[22px] border border-[#C2CDFF]/70 bg-[#EEF5FF] p-3 sm:rounded-[28px] sm:p-6 lg:order-2 lg:col-span-7">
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
                          if (!isPro && showPricing) {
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

        {/* 4. FULL-BLEED COBALT (#0047BB) INTERACTIVE CURRICULUM */}
        <section id="curriculum" className="px-2.5 pb-16 sm:px-6 sm:pb-24 lg:px-8">
          <div className="mx-auto max-w-7xl rounded-[26px] bg-[#0047BB] px-3.5 py-10 text-[#EEF5FF] sm:rounded-[34px] sm:px-10 sm:py-20">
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

        {/* 5. WHAT WE DO — 2x2 Bento Grid on Mobile, 4-Row Hairline List on Desktop */}
        <section className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-10">
          <div className="mx-auto max-w-5xl">
            <RevealBlock className="text-center">
              <span className="ymh-eyebrow justify-center">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0096FF]" />
                <span>আমাদের পদ্ধতি</span>
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-[-0.025em] text-[#000B7F] sm:text-4xl">
                যেভাবে আমরা গণিত শেখাই
              </h2>
            </RevealBlock>

            {/* Mobile: 2x2 Bento Grid | Desktop: 4-Row Hairline Editorial List */}
            <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-12 md:grid-cols-1 md:gap-0 md:divide-y md:divide-[#DDD4F9] md:border-y md:border-[#DDD4F9]">
              {WHAT_WE_DO_ROWS.map((row, idx) => (
                <RevealBlock key={row.title} delay={idx * 0.05}>
                  <div className="flex h-full flex-col justify-between rounded-[22px] border border-[#C2CDFF]/60 bg-white p-4 md:grid md:grid-cols-12 md:items-center md:gap-8 md:rounded-none md:border-0 md:bg-transparent md:px-0 md:py-8">
                    <div className="flex flex-col items-start gap-2.5 md:col-span-6 md:flex-row md:items-center md:gap-4">
                      <OrganicShape shape={row.shape} color={row.color} />
                      <h3 className="text-sm font-bold leading-snug text-[#000B7F] sm:text-2xl">
                        {row.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#6B6889] sm:text-base md:col-span-6 md:mt-0">
                      {row.desc}
                    </p>
                  </div>
                </RevealBlock>
              ))}
            </div>
          </div>
        </section>

        {/* 6. INTERACTIVE 3D FLIP CARDS — Horizontal Snap Carousel on Mobile, 3-Col Grid on Desktop */}
        <section className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-10">
          <div className="mx-auto max-w-6xl">
            <RevealBlock className="text-center">
              <span className="ymh-eyebrow justify-center">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FFAD32]" />
                <span>সবার জন্য উপযোগী</span>
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-[-0.025em] text-[#000B7F] sm:text-4xl">
                কাদের জন্য Robo Razeen?
              </h2>
              <p className="mt-1.5 text-xs text-[#6B6889] sm:text-sm">
                কার্ডে ট্যাপ করে বিস্তারিত দেখুন · মোবাইলে পাশে সোয়াইপ করুন →
              </p>
            </RevealBlock>

            <div className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mt-10 sm:px-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible">
              {FLIP_CARDS.map((card, i) => {
                const isFlipped = flippedCard === i;
                return (
                  <div
                    key={card.frontTitle}
                    onMouseEnter={() => setFlippedCard(i)}
                    onMouseLeave={() => setFlippedCard(null)}
                    onClick={() => setFlippedCard(isFlipped ? null : i)}
                    className="perspective-1200 h-[275px] w-[78vw] shrink-0 snap-center cursor-pointer sm:h-[330px] md:w-auto"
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
                        <p className="text-sm leading-relaxed text-[#EEF5FF]/90">
                          {card.action === "enroll" && !showPricing
                            ? "বিজ্ঞাপনমুক্ত ও মনোযোগ-বান্ধব পরিবেশে নবম-দশম শ্রেণির গণিত শেখার আধুনিক মাধ্যম—এখনই অধ্যায় ৩ ফ্রি দেখুন।"
                            : card.backText}
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (card.action === "course" || (card.action === "enroll" && !showPricing)) {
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
                          <span>
                            {card.action === "enroll" && !showPricing
                              ? "ফ্রি অধ্যায় ৩ দেখুন"
                              : card.cta}
                          </span>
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

        {/* 7. BIG EDITORIAL PRICING CARDS (Controlled live from Admin Dashboard via Supabase) */}
        {showPricing && (
        <section id="pricing" className="px-4 pb-20 pt-4 sm:px-6 sm:pb-24 lg:px-10">
          <div className="mx-auto max-w-6xl">
            <RevealBlock className="text-center">
              <span className="ymh-eyebrow justify-center">
                <span className="h-2.5 w-2.5 rounded-full bg-[#CBF36A]" />
                <span>স্বচ্ছ ও সাশ্রয়ী সাবস্ক্রিপশন</span>
              </span>
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#000B7F] sm:text-5xl">
                সহজ ও সাশ্রয়ী খরচে পূর্ণাঙ্গ গণিত প্রস্তুতি
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#6B6889] sm:text-base">
                অধ্যায় ৩ সবার জন্য সম্পূর্ণ ফ্রি। এরপর নিজের প্রয়োজনমতো মাসিক অথবা বার্ষিক প্যাক বেছে নিন—প্রতিটি প্যাকে রয়েছে স্বয়ংক্রিয় সাবস্ক্রিপশন টাইমার।
              </p>
            </RevealBlock>

            {/* Mobile Billing Toggle (< lg) so full card displays cleanly without off-screen hiding */}
            <div className="mx-auto mt-7 grid max-w-sm grid-cols-2 gap-1.5 rounded-full border border-[#C2CDFF] bg-[#EEF5FF] p-1 lg:hidden">
              <button
                type="button"
                onClick={() => setMobilePlanTab("yearly")}
                className={`rounded-full py-2.5 text-xs font-bold transition-all ${
                  mobilePlanTab === "yearly"
                    ? "bg-[#000B7F] text-[#CBF36A] shadow-sm"
                    : "text-[#000B7F]/75"
                }`}
              >
                বার্ষিক (৪০% সাশ্রয়)
              </button>
              <button
                type="button"
                onClick={() => setMobilePlanTab("monthly")}
                className={`rounded-full py-2.5 text-xs font-bold transition-all ${
                  mobilePlanTab === "monthly"
                    ? "bg-[#000B7F] text-white shadow-sm"
                    : "text-[#000B7F]/75"
                }`}
              >
                মাসিক · ৳৩৫০
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-6 lg:mt-12 lg:grid-cols-2">
              {/* BIG CARD 1: MONTHLY PACK (৳350 / month) */}
              <RevealBlock
                delay={0.05}
                className={mobilePlanTab === "monthly" ? "block" : "hidden lg:block"}
              >
                <motion.div
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                  className="flex h-full flex-col justify-between rounded-[26px] border border-[#C2CDFF] bg-[#EEF5FF] p-6 sm:rounded-[32px] sm:p-11"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex rounded-full bg-white px-4 py-1.5 text-xs font-bold text-[#0047BB]">
                        মাসিক প্যাক
                      </span>
                      <span className="font-mono-code text-xs font-semibold text-[#6B6889]">
                        ৩০ দিন মেয়াদ
                      </span>
                    </div>

                    <div className="mt-7 flex items-baseline gap-2">
                      <span className="text-5xl font-bold tracking-[-0.03em] text-[#000B7F] sm:text-6xl">
                        ৳৩৫০
                      </span>
                      <span className="text-base font-semibold text-[#6B6889]">/ মাস</span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#6B6889]">
                      যারা মাসভিত্তিকভাবে পুরো কোর্স পরীক্ষা করে দেখতে চান তাদের জন্য সবচেয়ে সহজ শুরু।
                    </p>

                    <div className="my-7 h-[1px] w-full bg-[#C2CDFF]/80" />

                    <ul className="space-y-3.5 text-sm font-medium text-[#000B7F]">
                      {[
                        "নবম ও দশম শ্রেণির সকল প্রকাশিত অধ্যায়ে পূর্ণ অ্যাক্সেস",
                        "যতবার খুশি রিওয়াইন্ড করে কঠিন অঙ্ক দেখার সুবিধা",
                        "ব্যক্তিগত স্টুডেন্ট ড্যাশবোর্ড ও ফোকাস স্টাডি টাইমার",
                        "ড্যাশবোর্ডে ৩০ দিনের স্বয়ংক্রিয় কাউন্টডাউন ট্র্যাকার",
                        "সরাসরি WhatsApp-এ পড়াশোনা ও সাজেশন সহায়তা",
                      ].map((feat) => (
                        <li key={feat} className="flex items-start gap-3">
                          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0096FF] text-white">
                            <Check className="h-3 w-3" />
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setEnrollReason("pricing");
                      setEnrollOpen(true);
                    }}
                    className="ymh-btn-primary mt-9 w-full py-3.5 text-base"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>মাসিক প্যাক নিন (৳৩৫০)</span>
                  </button>
                </motion.div>
              </RevealBlock>

              {/* BIG CARD 2: YEARLY PACK (৳2,499 / year — BEST VALUE) */}
              <RevealBlock
                delay={0.12}
                className={mobilePlanTab === "yearly" ? "block" : "hidden lg:block"}
              >
                <motion.div
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                  className="relative flex h-full flex-col justify-between overflow-hidden rounded-[26px] bg-[#000B7F] p-6 text-[#EEF5FF] shadow-[0_24px_60px_rgba(0,11,127,0.22)] sm:rounded-[32px] sm:p-11"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-[#0096FF]/30 blur-2xl"
                  />

                  <div className="relative z-10">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CBF36A] px-4 py-1.5 text-xs font-bold text-[#000B7F]">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>বার্ষিক প্যাক · সেরা মান</span>
                      </span>
                      <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-[#CBF36A]">
                        ৪০% সাশ্রয় (৳১,৭০১ বাঁচান)
                      </span>
                    </div>

                    <div className="mt-7 flex flex-wrap items-baseline gap-3">
                      <span className="text-5xl font-bold tracking-[-0.03em] text-white sm:text-6xl">
                        ৳২,৪৯৯
                      </span>
                      <span className="text-base font-semibold text-[#EEF5FF]/75">/ ১ বছর</span>
                      <span className="text-sm font-medium text-[#EEF5FF]/45 line-through">
                        ৳৪,২০০
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#CBF36A]">
                      মাসে গড়ে মাত্র ৳২০৮ — একবার ভর্তি হয়ে নিশ্চিন্তে পুরো ১ বছর পড়াশোনা করুন!
                    </p>

                    <div className="my-7 h-[1px] w-full bg-white/15" />

                    <ul className="space-y-3.5 text-sm font-medium text-[#EEF5FF]">
                      {[
                        "পুরো ৩৬৫ দিন নবম-দশম শ্রেণির সকল প্রকাশিত অধ্যায় ও আপডেট",
                        "ভবিষ্যতে যুক্ত হওয়া সব নতুন ভিডিও অটোমেটিক ফ্রি অ্যাক্সেস",
                        "পরীক্ষার আগের রাত পর্যন্ত ২৪/৭ আনলিমিটেড রিভিশন",
                        "অগ্রাধিকার ভিত্তিতে সরাসরি WhatsApp-এ পড়াশোনা ও সাজেশন সহায়তা",
                        "মাসে মাসে নবায়নের ঝামেলা নেই — নিশ্চিন্তে সারা বছর পড়াশোনা",
                      ].map((feat) => (
                        <li key={feat} className="flex items-start gap-3">
                          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#CBF36A] text-[#000B7F]">
                            <Check className="h-3 w-3" />
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setEnrollReason("pricing");
                      setEnrollOpen(true);
                    }}
                    className="ymh-btn-lime relative z-10 mt-9 w-full py-3.5 text-base"
                  >
                    <MessageCircle className="h-4 w-4 text-[#2F6855]" />
                    <span>বার্ষিক প্যাক নিন (৳২,৪৯৯ / ১ বছর)</span>
                  </button>
                </motion.div>
              </RevealBlock>
            </div>

            {/* Direct Educational & Study Guidance WhatsApp Strip */}
            <RevealBlock delay={0.16} className="mt-6">
              <div className="flex flex-col items-start justify-between gap-4 rounded-[24px] border border-[#C2CDFF] bg-white px-7 py-5 sm:flex-row sm:items-center">
                <div>
                  <div className="text-sm font-bold text-[#000B7F]">
                    ভর্তির আগে পড়াশোনা বা কোর্স নিয়ে কোনো প্রশ্ন আছে?
                  </div>
                  <p className="mt-0.5 text-xs text-[#6B6889]">
                    পেমেন্ট ছাড়াও পড়াশোনার যেকোনো সাজেশন বা পরামর্শের জন্য সরাসরি WhatsApp (<strong>01797725697</strong>)-এ কথা বলুন।
                  </p>
                </div>
                <a
                  href="https://wa.me/8801797725697?text=%E0%A6%86%E0%A6%B8%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%AE%E0%A7%81%20%E0%A6%86%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%95%E0%A7%81%E0%A6%AE%2C%20%E0%A6%86%E0%A6%AE%E0%A6%BF%20Robo%20Razeen%20%E0%A6%A5%E0%A7%87%E0%A6%95%E0%A7%87%20%E0%A6%AA%E0%A6%A1%E0%A6%BC%E0%A6%BE%E0%A6%B6%E0%A7%8B%E0%A6%A8%E0%A6%BE%20%E0%A6%93%20%E0%A6%B8%E0%A6%BE%E0%A6%9C%E0%A7%87%E0%A6%B6%E0%A6%A8%20%E0%A6%B8%E0%A6%AE%E0%A7%8D%E0%A6%AA%E0%A6%B0%E0%A7%8D%E0%A6%95%E0%A7%87%20%E0%A6%95%E0%A6%A5%E0%A6%BE%20%E0%A6%AC%E0%A6%B2%E0%A6%A4%E0%A7%87%20%E0%A6%9A%E0%A6%BE%E0%A6%87%E0%A5%A4"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ymh-btn-outline shrink-0 text-xs"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#0096FF]" />
                  <span>WhatsApp-এ সাজেশন নিন</span>
                </a>
              </div>
            </RevealBlock>
          </div>
        </section>
        )}

        {/* 7.5. GOOGLE-FORM-STYLE USER FEEDBACK SECTION */}
        <LandingFeedbackSection />
      </main>

      {/* Auto-opening Welcome Review Modal */}
      <FeedbackWelcomeModal />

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
