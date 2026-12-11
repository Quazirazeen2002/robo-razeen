"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { RoboRazeenMascot } from "@/components/RoboRazeenMascot";

interface StoryCardData {
  id: string;
  badge: string;
  bigStat: string;
  title: string;
  body: string;
  leftBg: string;
  leftText: string;
  statColor: string;
  badgeBg: string;
  badgeText: string;
  rightKind: "mascot" | "study" | "framework" | "promise";
}

const STORY_CARDS: StoryCardData[] = [
  {
    id: "card-1",
    badge: "কেন শিক্ষার্থীরা গণিতে আটকায়?",
    bigStat: "১০০%",
    title: "সূত্র মুখস্থ নয়—মূল যুক্তি বুঝলে গণিত হয়ে যায় সবচেয়ে সহজ",
    body: "নবম-দশম শ্রেণির বেশিরভাগ শিক্ষার্থী সূত্র মুখস্থ করে অঙ্ক করতে গিয়ে পরীক্ষার হলে নতুন প্রশ্ন দেখলেই ঘাবড়ে যায়। আমরা প্রতিটি সূত্রের পেছনের যুক্তি চিত্রসহ ভেঙে বোঝাই।",
    leftBg: "#0096FF",
    leftText: "#FFFFFF",
    statColor: "#000B7F",
    badgeBg: "rgba(255,255,255,0.22)",
    badgeText: "#FFFFFF",
    rightKind: "mascot",
  },
  {
    id: "card-2",
    badge: "ধাপে ধাপে ভিজ্যুয়াল বিশ্লেষণ",
    bigStat: "৪ ধাপ",
    title: "জটিল অঙ্ককে ছোট ছোট পরিষ্কার অংশে ভাগ করে শেখানো",
    body: "একটি বড় গাণিতিক সমস্যাকে একবারে না দেখে প্রতিটি লাইন কেন হচ্ছে তা স্পষ্টভাবে দেখানো হয়—যাতে পরীক্ষার খাতায় ভুল হওয়ার কোনো সুযোগ না থাকে।",
    leftBg: "#CBF36A",
    leftText: "#000B7F",
    statColor: "#2F6855",
    badgeBg: "rgba(47,104,85,0.14)",
    badgeText: "#2F6855",
    rightKind: "study",
  },
  {
    id: "card-3",
    badge: "সুশৃঙ্খল পাঠ্যক্রম কাঠামো",
    bigStat: "৯–১০",
    title: "একই সাথে নবম ও দশম শ্রেণির পূর্ণাঙ্গ NCTB প্রস্তুতি",
    body: "কোন অধ্যায়ের পর কোনটি পড়বে, কোন টপিক পরীক্ষায় সবচেয়ে বেশি আসে—সবকিছু একটি গোছানো রোডম্যাপে সাজানো যাতে সময় নষ্ট না হয়।",
    leftBg: "#D6DDFB",
    leftText: "#000B7F",
    statColor: "#5F69E1",
    badgeBg: "rgba(95,105,225,0.16)",
    badgeText: "#000B7F",
    rightKind: "framework",
  },
  {
    id: "card-4",
    badge: "সাশ্রয়ী মাসিক ও বার্ষিক প্যাক",
    bigStat: "৳৩৫০",
    title: "অধ্যায় ৩ সবার জন্য ফ্রি—তারপর মাসিক বা বার্ষিক প্যাকে ভর্তি হোন",
    body: "মাসিক মাত্র ৳৩৫০/মাস অথবা বার্ষিক ৳২,৪৯৯/বছর (৪০% সাশ্রয়)—সাথে পেমেন্ট ও পড়াশোনার যেকোনো সাজেশনের জন্য সরাসরি WhatsApp সাপোর্ট।",
    leftBg: "#000B7F",
    leftText: "#EEF5FF",
    statColor: "#CBF36A",
    badgeBg: "rgba(203,243,106,0.18)",
    badgeText: "#CBF36A",
    rightKind: "promise",
  },
];

function StackingCard({
  card,
  index,
  onEnroll,
}: {
  card: StoryCardData;
  index: number;
  onEnroll: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  // Smooth depth scaling & subtle lift as card enters and stacks
  const scale = useTransform(scrollYProgress, [0, 0.35, 0.85, 1], [0.95, 1, 1, 0.94]);
  const y = useTransform(scrollYProgress, [0, 0.3], [36, 0]);

  return (
    <div
      ref={ref}
      className="w-[86vw] shrink-0 snap-center pb-2 lg:sticky lg:top-[104px] lg:w-auto lg:pb-6"
      style={{ zIndex: 10 + index }}
    >
      <motion.div
        style={{ scale, y }}
        className="grid h-full grid-cols-1 gap-3 rounded-[26px] bg-[#FBFBFA] p-1.5 shadow-[0_18px_48px_rgba(0,11,127,0.08)] sm:gap-4 sm:rounded-[30px] sm:p-2 lg:min-h-[460px] lg:grid-cols-2"
      >
        {/* Left Informative Color-Blocked Panel */}
        <div
          style={{ backgroundColor: card.leftBg, color: card.leftText }}
          className="relative flex flex-col justify-between overflow-hidden rounded-[22px] p-5 sm:rounded-[26px] sm:p-11"
        >
          <div className="flex items-center justify-between gap-2">
            <span
              style={{ backgroundColor: card.badgeBg, color: card.badgeText }}
              className="inline-flex w-fit rounded-full px-3 py-1 text-[11px] font-bold sm:px-3.5 sm:text-xs"
            >
              {card.badge}
            </span>
            <span
              style={{ color: card.statColor }}
              className="text-2xl font-bold leading-none tracking-[-0.03em] lg:hidden"
            >
              {card.bigStat}
            </span>
          </div>

          <div className="my-4 lg:my-6">
            <div
              style={{ color: card.statColor }}
              className="hidden text-5xl font-bold leading-none tracking-[-0.04em] sm:text-7xl lg:block"
            >
              {card.bigStat}
            </div>
            <h3 className="text-lg font-bold leading-[1.3] sm:text-3xl lg:mt-4">
              {card.title}
            </h3>
          </div>

          <p className="text-xs leading-relaxed opacity-90 sm:text-[15px]">{card.body}</p>
        </div>

        {/* Right Visual / Interactive Panel */}
        {card.rightKind === "mascot" && (
          <div className="flex items-center justify-center rounded-[26px] bg-[#000B7F] p-5 sm:p-7">
            <RoboRazeenMascot />
          </div>
        )}

        {card.rightKind === "study" && (
          <div className="relative overflow-hidden rounded-[26px] bg-[#000B7F]">
            <img
              src="/brand/robo-razeen-study.jpg"
              alt="Robo and Razeen studying together"
              className="h-full w-full object-cover"
            />
          </div>
        )}

        {card.rightKind === "framework" && (
          <div className="flex flex-col justify-between rounded-[26px] border border-[#C2CDFF] bg-[#EEF5FF] p-8 sm:p-10">
            <span className="font-mono-code text-xs font-bold text-[#0047BB]">
              শেখার ৪টি মূল স্তম্ভ
            </span>
            <div className="my-6 space-y-3.5">
              {[
                { num: "০১", title: "মূল ধারণার ভিত্তি", tag: "Concept First", c: "#0096FF" },
                { num: "০২", title: "ধাপে ধাপে সমাধান", tag: "Step-by-Step", c: "#5F69E1" },
                { num: "০৩", title: "ভুল এড়ানোর কৌশল", tag: "Exam Precision", c: "#FFAD32" },
                { num: "০৪", title: "সরাসরি প্রশ্নোত্তর", tag: "Direct Support", c: "#2F6855" },
              ].map((s) => (
                <div
                  key={s.num}
                  className="flex items-center justify-between rounded-2xl bg-white px-4 py-3.5"
                >
                  <div className="flex items-center gap-3">
                    <span
                      style={{ backgroundColor: s.c }}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
                    >
                      {s.num}
                    </span>
                    <span className="text-sm font-semibold text-[#000B7F]">{s.title}</span>
                  </div>
                  <span className="font-mono-code text-[11px] text-[#6B6889]">{s.tag}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#6B6889]">
              প্রতিটি অধ্যায়ে একই সুশৃঙ্খল পদ্ধতি অনুসরণ করা হয়।
            </p>
          </div>
        )}

        {card.rightKind === "promise" && (
          <div className="flex flex-col justify-between rounded-[26px] bg-[#E9FDB6] p-8 text-[#000B7F] sm:p-11">
            <div>
              <span className="inline-flex rounded-full bg-[#CBF36A] px-3.5 py-1 text-xs font-bold text-[#2F6855]">
                ২টি সহজ সাবস্ক্রিপশন প্যাক
              </span>
              <h4 className="mt-5 text-2xl font-bold leading-snug text-[#000B7F] sm:text-3xl">
                মাসিক ৳৩৫০ · বার্ষিক ৳২,৪৯৯
              </h4>
              <ul className="mt-5 space-y-2.5 text-sm font-medium text-[#2F6855]">
                <li>• অধ্যায় ৩ সবার জন্য সম্পূর্ণ ফ্রি প্রিভিউ</li>
                <li>• মাসিক প্যাক: ৳৩৫০/মাস অথবা বার্ষিক প্যাক: ৳২,৪৯৯/বছর</li>
                <li>• ড্যাশবোর্ডে স্বয়ংক্রিয় সাবস্ক্রিপশন কাউন্টডাউন</li>
                <li>• WhatsApp (01797725697)-এ ভর্তি ও পড়াশোনার সাজেশন</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={onEnroll}
              className="ymh-btn-primary mt-6 w-full"
            >
              WhatsApp-এ ভর্তি হোন
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export function StickyStoryDeck({ onEnroll }: { onEnroll: () => void }) {
  return (
    <section className="px-4 pb-16 pt-4 sm:px-6 sm:pb-24 sm:pt-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 text-center sm:mb-10">
          <span className="ymh-eyebrow justify-center">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0096FF]" />
            <span>কেন Robo Razeen বেছে নেবেন</span>
          </span>
          <h2 className="mt-2.5 text-2xl font-bold tracking-[-0.025em] text-[#000B7F] sm:text-4xl">
            আত্মবিশ্বাসের সাথে গণিত শেখার নতুন অভিজ্ঞতা
          </h2>
          <p className="mt-1 text-xs font-medium text-[#6B6889] lg:hidden">
            ← পাশে সোয়াইপ করে সব কার্ড দেখুন →
          </p>
        </div>

        {/* Mobile: Horizontal Snap Carousel | Desktop: Vertical Sticky Stacking Deck */}
        <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 lg:mx-0 lg:block lg:space-y-6 lg:overflow-visible lg:px-0">
          {STORY_CARDS.map((card, idx) => (
            <StackingCard key={card.id} card={card} index={idx} onEnroll={onEnroll} />
          ))}
        </div>
      </div>
    </section>
  );
}
