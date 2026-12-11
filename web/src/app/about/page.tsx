"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Cpu,
  GraduationCap,
  Layers,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import {
  EASE_PREMIUM,
  RevealBlock,
  ScrollProgressBar,
  StaggerContainer,
  StaggerItem,
} from "@/components/MotionPrimitives";
import { IntroAudioPlayer } from "@/components/IntroAudioPlayer";
import { Navbar } from "@/components/Navbar";
import { RoboRazeenMascot } from "@/components/RoboRazeenMascot";
import { UpgradeModal } from "@/components/UpgradeModal";
import { useShowPricing } from "@/lib/use-site-settings";

const MARQUEE_ITEMS = [
  "মূল যুক্তি বুঝে গণিত শেখা",
  "মাসিক ৳৩৫০ · বার্ষিক ৳২,৪৯৯",
  "যতবার খুশি রিভিশনের সুবিধা",
  "নবম ও দশম শ্রেণির NCTB পাঠ্যক্রম",
  "বিজ্ঞাপনমুক্ত মনোযোগ-বান্ধব পরিবেশ",
  "সরাসরি WhatsApp সহায়তা",
];

const WHY_CARDS = [
  {
    bg: "#EEF5FF",
    accent: "#0096FF",
    tag: "মূল যুক্তি",
    title: "মুখস্থ নয়—প্রতিটি সূত্রের পেছনের যুক্তি",
    desc: "নবম-দশম শ্রেণির কঠিন অধ্যায়গুলোকে সহজ ভাষা ও স্পষ্ট চিত্রের মাধ্যমে ধাপে ধাপে বোঝানো হয়, যাতে পরীক্ষার হলে নতুন প্রশ্ন দেখেও আত্মবিশ্বাস থাকে।",
  },
  {
    bg: "#E9FDB6",
    accent: "#2F6855",
    tag: "আনলিমিটেড রিভিশন",
    title: "পরীক্ষার আগের রাত পর্যন্ত যতবার খুশি দেখুন",
    desc: "কোনো ধাপ ভুলে গেলে বা বুঝতে সময় লাগলে কোনো সংকোচ ছাড়াই বারবার রিওয়াইন্ড করে নিজের গতিতে পুরোপুরি আয়ত্ত করা যায়।",
  },
  {
    bg: "#FFF0D9",
    accent: "#FFAD32",
    tag: "সাশ্রয়ী প্যাক",
    title: "মাসিক ৳৩৫০ অথবা বার্ষিক ৳২,৪৯৯",
    desc: "কোনো বাড়তি ঝামেলা নয়—অধ্যায় ৩ সবার জন্য ফ্রি দেখুন, তারপর নিজের সুবিধা অনুযায়ী মাসিক বা বার্ষিক প্যাকে ভর্তি হোন।",
  },
];

const LEARNING_STEPS = [
  {
    step: "০১",
    bg: "#EEF5FF",
    accent: "#0096FF",
    icon: Compass,
    title: "মূল ধারণার ভিত্তি",
    desc: "সূত্র মুখস্থ করার আগে সেটি কেন এবং কীভাবে কাজ করে—তা সহজ যুক্তি ও চিত্রের মাধ্যমে বোঝানো হয়।",
  },
  {
    step: "০২",
    bg: "#E9FDB6",
    accent: "#2F6855",
    icon: Layers,
    title: "ধাপে ধাপে সমস্যা সমাধান",
    desc: "জটিল গাণিতিক সমস্যাকে ছোট ছোট পরিষ্কার ধাপে ভাগ করে দেখানো হয়, যাতে পরীক্ষার খাতায় ভুলের সম্ভাবনা কমে।",
  },
  {
    step: "০৩",
    bg: "#FFF0D9",
    accent: "#FFAD32",
    icon: Target,
    title: "সুশৃঙ্খল অধ্যায় পথ",
    desc: "নবম ও দশম শ্রেণির প্রতিটি অধ্যায়ের ধারাবাহিক সংযোগ বুঝে নিজের গতিতে প্রস্তুতি সম্পূর্ণ করা।",
  },
  {
    step: "০৪",
    bg: "#EDF0FD",
    accent: "#5F69E1",
    icon: ShieldCheck,
    title: "সরাসরি শিক্ষক সহায়তা",
    desc: "কোনো অঙ্কের ধাপে আটকে গেলে প্রশ্ন জমা দেওয়া এবং সরাসরি সহায়তা পাওয়ার নির্ভরযোগ্য ব্যবস্থা।",
  },
];

const CORE_PILLARS = [
  {
    icon: BookOpen,
    accent: "#0096FF",
    title: "জাতীয় পাঠ্যক্রম অনুযায়ী সুবিন্যস্ত",
    desc: "নবম ও দশম শ্রেণির সাধারণ গণিতের প্রতিটি অধ্যায় বাংলাদেশের NCTB পাঠ্যক্রম অনুযায়ী সাজানো।",
  },
  {
    icon: Sparkles,
    accent: "#CBF36A",
    title: "মনোযোগ-বান্ধব ও বিজ্ঞাপনমুক্ত",
    desc: "অপ্রয়োজনীয় বিভ্রান্তি ছাড়াই সম্পূর্ণ মনোযোগ দিয়ে গণিত শেখার আধুনিক ও পরিচ্ছন্ন পরিবেশ।",
  },
  {
    icon: GraduationCap,
    accent: "#FFAD32",
    title: "গণিতভীতি দূর করার কার্যকর পদ্ধতি",
    desc: "কঠিন অধ্যায়গুলোকে সহজ ও প্রাণবন্তভাবে উপস্থাপন করে শিক্ষার্থীদের ভেতরে আত্মবিশ্বাস তৈরি।",
  },
  {
    icon: Cpu,
    accent: "#5F69E1",
    title: "যেকোনো ডিভাইসে দ্রুত অ্যাক্সেস",
    desc: "মোবাইল, ট্যাবলেট বা ল্যাপটপ—যেকোনো স্ক্রিনে কম ডেটা খরচে স্বাচ্ছন্দ্যে ক্লাস করার সুবিধা।",
  },
];

function SpotlightPillarCard({
  pillar,
}: {
  pillar: (typeof CORE_PILLARS)[number];
}) {
  const [pos, setPos] = useState({ x: 50, y: 50, active: false });
  const Icon = pillar.icon;

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25, ease: EASE_PREMIUM }}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setPos({ x, y, active: true });
      }}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      className="relative flex h-full flex-col items-start gap-3 overflow-hidden rounded-[20px] border border-[#C2CDFF]/70 bg-white p-4 sm:flex-row sm:gap-4 sm:rounded-[24px] sm:p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(240px circle at ${pos.x}% ${pos.y}%, rgba(0,150,255,0.12), transparent 70%)`,
        }}
      />
      <div
        style={{ backgroundColor: pillar.accent }}
        className="relative z-10 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[#000B7F]"
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="relative z-10">
        <h3 className="text-base font-bold text-[#000B7F]">{pillar.title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#6B6889]">{pillar.desc}</p>
      </div>
    </motion.div>
  );
}

export default function AboutPage() {
  const [enrollOpen, setEnrollOpen] = useState(false);
  const showPricing = useShowPricing();

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroImageY = useTransform(heroScroll, [0, 1], [0, 44]);
  const heroImageScale = useTransform(heroScroll, [0, 1], [1, 1.06]);

  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: timelineScroll } = useScroll({
    target: timelineRef,
    offset: ["start 75%", "end 60%"],
  });
  const spineScaleY = useSpring(timelineScroll, { stiffness: 120, damping: 24 });

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#17152F]">
      <ScrollProgressBar />
      <Navbar />
      <UpgradeModal
        open={enrollOpen}
        onClose={() => setEnrollOpen(false)}
        triggerReason="pricing"
      />

      <main className="mx-auto max-w-6xl px-6 py-6 lg:px-10">
        {/* 1. PARALLAX HERO */}
        <motion.section
          ref={heroRef}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE_PREMIUM }}
          className="relative overflow-hidden rounded-[32px] bg-[#0047BB] px-6 py-12 text-[#EEF5FF] sm:px-12 sm:py-16"
        >
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-[#0096FF]/45 blur-2xl"
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <motion.span
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.08 }}
                className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-[#CBF36A]"
              >
                <span className="h-2 w-2 rounded-full bg-[#CBF36A]" />
                <span>আমাদের সম্পর্কে · Robo Razeen</span>
              </motion.span>

              <motion.h1
                initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.6, delay: 0.16, ease: EASE_PREMIUM }}
                className="mt-5 text-balance text-3xl font-bold leading-[1.16] tracking-[-0.03em] text-white sm:text-5xl"
              >
                গণিত ভীতি নয়—
                <span className="text-[#CBF36A]">স্পষ্ট যুক্তি ও সাশ্রয়ী খরচে</span> মাধ্যমিক প্রস্তুতি।
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.25, ease: EASE_PREMIUM }}
                className="mt-5 max-w-xl text-base leading-[1.75] text-[#EEF5FF]/85"
              >
                Robo Razeen তৈরি হয়েছে বাংলাদেশের নবম ও দশম শ্রেণির শিক্ষার্থীদের জন্য, যাতে সাধারণ গণিতের প্রতিটি কঠিন অধ্যায় সহজ ভাষা, স্পষ্ট ব্যাখ্যা এবং সবার নাগালের ভেতরে থেকে আয়ত্ত করা যায়।
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.34, ease: EASE_PREMIUM }}
                className="mt-8 flex flex-wrap gap-3"
              >
                <Link href="/course?chapter=ssc-math-c03" className="ymh-btn-lime">
                  <span>অধ্যায় ৩ ফ্রি দেখুন</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {showPricing && (
                  <button
                    type="button"
                    onClick={() => setEnrollOpen(true)}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white transition-all hover:bg-white/20"
                  >
                    <MessageCircle className="h-4 w-4 text-[#CBF36A]" />
                    <span>ভর্তি হোন · ৳৩৫০/মাস</span>
                  </button>
                )}
              </motion.div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-[24px] bg-[#000B7F]">
                <motion.img
                  style={{ y: heroImageY, scale: heroImageScale }}
                  src="/brand/robo-razeen-study.jpg"
                  alt="Robo Razeen Study Desk"
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>
        </motion.section>

        {/* 1.5. VOICE INTRODUCTION & MOTTO */}
        <IntroAudioPlayer />

        {/* 2. INFINITE HORIZONTAL MARQUEE RIBBON */}
        <div className="my-10 overflow-hidden rounded-full border border-[#C2CDFF]/70 bg-[#EEF5FF] py-3">
          <motion.div
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
            className="flex w-max items-center gap-8 whitespace-nowrap"
          >
            {[
              ...MARQUEE_ITEMS.filter((m) => showPricing || !m.includes("৳")),
              ...MARQUEE_ITEMS.filter((m) => showPricing || !m.includes("৳")),
            ].map((item, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-3 text-xs font-semibold text-[#000B7F] sm:text-sm"
              >
                <span className="h-2 w-2 rounded-full bg-[#0096FF]" />
                <span>{item}</span>
              </span>
            ))}
          </motion.div>
        </div>

        {/* 3. WHY ROBO RAZEEN — 3 EDITORIAL HIGHLIGHT CARDS */}
        <section className="py-16">
          <RevealBlock className="text-center">
            <span className="ymh-eyebrow justify-center">
              <span className="h-2.5 w-2.5 rounded-full bg-[#CBF36A]" />
              <span>আমাদের বিশেষত্ব</span>
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#000B7F] sm:text-4xl">
              কেন Robo Razeen-এ গণিত শেখা সহজ?
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#6B6889] sm:text-base">
              শিক্ষার্থীদের সময়, মনোযোগ ও বোঝাপড়া—এই তিনটি বিষয়কে সর্বোচ্চ গুরুত্ব দিয়ে প্রতিটি ক্লাস তৈরি করা হয়েছে।
            </p>
          </RevealBlock>

          <StaggerContainer
            stagger={0.09}
            className="no-scrollbar -mx-6 mt-8 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-6 pb-2 sm:mx-0 sm:mt-10 sm:px-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible"
          >
            {WHY_CARDS.map((card) => {
              const hidePriceCard = !showPricing && card.tag === "সাশ্রয়ী প্যাক";
              const displayTag = hidePriceCard ? "সবার জন্য ফ্রি" : card.tag;
              const displayTitle = hidePriceCard
                ? "শুরুতেই অধ্যায় ৩ সম্পূর্ণ ফ্রি"
                : card.title;
              const displayDesc = hidePriceCard
                ? "কোনো রেজিস্ট্রেশন বা পেমেন্ট ছাড়াই এখনই অধ্যায় ৩-এর সব ক্লাস দেখে নিজের মতো করে গণিত শেখা শুরু করুন।"
                : card.desc;
              return (
              <StaggerItem key={card.tag} className="w-[78vw] shrink-0 snap-center md:w-auto">
                <motion.div
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                  style={{ backgroundColor: card.bg }}
                  className="flex h-full flex-col justify-between rounded-[26px] border border-[#C2CDFF]/60 p-7"
                >
                  <div>
                    <span
                      style={{ backgroundColor: card.accent }}
                      className="inline-block rounded-full px-3.5 py-1 text-xs font-bold text-white"
                    >
                      {displayTag}
                    </span>
                    <h3 className="mt-5 text-xl font-bold leading-snug text-[#000B7F]">
                      {displayTitle}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#17152F]/80">{displayDesc}</p>
                  </div>
                </motion.div>
              </StaggerItem>
              );
            })}
          </StaggerContainer>

          <RevealBlock delay={0.1} className="mt-6">
            <div className="rounded-[24px] border border-[#C2CDFF] bg-white p-6 text-center text-sm leading-relaxed text-[#6B6889]">
              <strong className="text-[#000B7F]">সৎ পরামর্শ:</strong> Robo Razeen আপনাকে প্রতিটি অধ্যায়ের মূল যুক্তি ও সমাধান স্পষ্টভাবে বুঝিয়ে দেবে। তবে বোর্ড পরীক্ষায় সর্বোচ্চ নম্বরের জন্য শিক্ষার্থীর নিজের খাতা-কলমে নিয়মিত অনুশীলন অত্যন্ত জরুরি।
            </div>
          </RevealBlock>
        </section>

        {/* 4. SCROLL-LINKED ANIMATED VERTICAL LEARNING JOURNEY */}
        <section ref={timelineRef} className="border-t border-[#DDD4F9] py-20">
          <RevealBlock>
            <span className="ymh-eyebrow">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0096FF]" />
              <span>শেখার কাঠামো</span>
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#000B7F] sm:text-4xl">
              চার ধাপে গণিতে পূর্ণ দক্ষতা
            </h2>
          </RevealBlock>

          <div className="relative mt-12 pl-8 sm:pl-12">
            {/* Static Spine Track */}
            <div
              aria-hidden="true"
              className="absolute bottom-4 left-3 top-2 w-[3px] rounded-full bg-[#DDD4F9] sm:left-4"
            />
            {/* Scroll-Linked Animated Active Spine */}
            <motion.div
              aria-hidden="true"
              style={{ scaleY: spineScaleY }}
              className="absolute bottom-4 left-3 top-2 w-[3px] origin-top rounded-full bg-gradient-to-b from-[#0096FF] via-[#CBF36A] to-[#000B7F] sm:left-4"
            />

            <div className="space-y-6">
              {LEARNING_STEPS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <RevealBlock key={item.step} delay={idx * 0.06}>
                    <motion.div
                      whileHover={{ x: 6 }}
                      transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                      style={{ backgroundColor: item.bg }}
                      className="relative rounded-[24px] border border-[#C2CDFF]/60 p-6 sm:p-7"
                    >
                      {/* Timeline Node Dot */}
                      <span
                        style={{ backgroundColor: item.accent }}
                        className="absolute -left-[27px] top-8 h-4 w-4 rounded-full ring-4 ring-[#FBFBFA] sm:-left-[39px]"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                          <span
                            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl text-white"
                            style={{ backgroundColor: item.accent }}
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <h3 className="text-xl font-bold text-[#000B7F]">{item.title}</h3>
                        </div>
                        <span className="font-mono-code rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-[#000B7F]">
                          ধাপ {item.step}
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-[#17152F]/80 sm:text-base">
                        {item.desc}
                      </p>
                    </motion.div>
                  </RevealBlock>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. MEET ROBO & RAZEEN */}
        <section className="border-t border-[#DDD4F9] py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <RevealBlock className="lg:col-span-6">
              <div className="rounded-[28px] bg-[#000B7F] p-5">
                <RoboRazeenMascot />
              </div>
            </RevealBlock>

            <RevealBlock delay={0.1} className="space-y-5 lg:col-span-6">
              <span className="ymh-eyebrow">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FFAD32]" />
                <span>আমাদের সঙ্গী</span>
              </span>
              <h2 className="text-3xl font-bold tracking-[-0.025em] text-[#000B7F] sm:text-4xl">
                পরিচিত হোন রোবো ও রাজিনের সাথে
              </h2>
              <p className="text-sm leading-[1.75] text-[#6B6889]">
                একঘেয়ে ক্লাসের বদলে শেখাকে প্রাণবন্ত রাখতে আমাদের সাথে আছে দুজন সঙ্গী। পাশে থাকা মাসকট দুটির ওপর মাউস ঘোরালে বা ক্লিক করলে ওরা তোমার সাথে কথা বলবে!
              </p>

              <div className="space-y-3 pt-1">
                <motion.div
                  whileHover={{ x: 6 }}
                  className="flex items-start gap-4 rounded-[20px] border border-[#C2CDFF]/70 bg-[#EEF5FF] p-5"
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0096FF] font-bold text-white">
                    রা
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#000B7F]">রাজিন — ভিডিও লেকচার ও গাইডলাইন</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#17152F]/75">
                      প্রতিটি অধ্যায়ের কঠিন গাণিতিক ধাপগুলো ভিডিও ক্লাসে সহজ ও পরিষ্কার ভাষায় ভেঙে বুঝিয়ে দেওয়া হয়।
                    </p>
                  </div>
                </motion.div>

                <motion.div
                  whileHover={{ x: 6 }}
                  className="flex items-start gap-4 rounded-[20px] border border-[#C2CDFF]/70 bg-[#E9FDB6] p-5"
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#000B7F] font-bold text-[#CBF36A]">
                    রো
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#000B7F]">রোবো — আমাদের মাসকট সঙ্গী</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#2F6855]">
                      একঘেয়ে বইয়ের পাতার বদলে প্রতিটি ভিডিও পাঠকে প্রাণবন্ত ও আনন্দদায়ক করে তুলতে রোবো সবসময় সাথে থাকে।
                    </p>
                  </div>
                </motion.div>
              </div>
            </RevealBlock>
          </div>
        </section>

        {/* 6. MOUSE-TRACKING SPOTLIGHT CORE PILLARS */}
        <section className="border-t border-[#DDD4F9] py-20">
          <RevealBlock>
            <span className="ymh-eyebrow">
              <span className="h-2.5 w-2.5 rounded-full bg-[#5F69E1]" />
              <span>বৈশিষ্ট্য</span>
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#000B7F] sm:text-4xl">
              শিক্ষার্থী ও অভিভাবকদের আস্থার কারণ
            </h2>
          </RevealBlock>

          <StaggerContainer stagger={0.08} className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5">
            {CORE_PILLARS.map((pillar) => (
              <StaggerItem key={pillar.title}>
                <SpotlightPillarCard pillar={pillar} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>

        {/* 7. CLOSING CTA */}
        <RevealBlock className="pb-14 pt-4">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[30px] bg-[#000B7F] p-8 text-white sm:flex-row sm:items-center sm:p-12">
            <div>
              <span className="font-mono-code text-xs font-semibold text-[#CBF36A]">
                {showPricing ? "মাসিক ৳৩৫০ · বার্ষিক ৳২,৪৯৯" : "অধ্যায় ৩ সবার জন্য উন্মুক্ত"}
              </span>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                আজই অধ্যায় ৩ ফ্রি দেখে শুরু করুন
              </h2>
              <p className="mt-2 max-w-lg text-sm text-[#EEF5FF]/80">
                {showPricing
                  ? "বীজগাণিতিক রাশির উন্মুক্ত ক্লাসগুলো এখনই দেখুন অথবা সরাসরি WhatsApp (01797725697)-এ ভর্তি হোন।"
                  : "বীজগাণিতিক রাশির সব উন্মুক্ত ক্লাস এখনই দেখে নিন—যেকোনো পড়াশোনার সাজেশনের জন্য WhatsApp (01797725697) খোলা আছে।"}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/course?chapter=ssc-math-c03" className="ymh-btn-lime shrink-0">
                <span>ফ্রি অধ্যায় ৩</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              {showPricing && (
                <button
                  type="button"
                  onClick={() => setEnrollOpen(true)}
                  className="ymh-btn-primary shrink-0"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>ভর্তি হোন</span>
                </button>
              )}
            </div>
          </div>
        </RevealBlock>
      </main>
    </div>
  );
}
