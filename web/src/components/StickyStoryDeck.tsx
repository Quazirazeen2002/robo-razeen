"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { RoboRazeenMascot } from "@/components/RoboRazeenMascot";
import { useShowPricing } from "@/lib/use-site-settings";

interface StoryCardData {
  id: string;
  shortTab: string;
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
    shortTab: "মূল যুক্তি",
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
    shortTab: "৪ ধাপে সমাধান",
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
    shortTab: "পাঠ্যক্রম",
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
    shortTab: "সাশ্রয়ী প্যাক",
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

function DesktopStackingCard({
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

  const scale = useTransform(scrollYProgress, [0, 0.35, 0.85, 1], [0.95, 1, 1, 0.94]);
  const y = useTransform(scrollYProgress, [0, 0.3], [36, 0]);

  return (
    <div ref={ref} className="sticky top-[104px] pb-6" style={{ zIndex: 10 + index }}>
      <motion.div
        style={{ scale, y }}
        className="grid min-h-[460px] grid-cols-2 gap-4 rounded-[30px] bg-[#FBFBFA] p-2 shadow-[0_24px_60px_rgba(0,11,127,0.08)]"
      >
        <div
          style={{ backgroundColor: card.leftBg, color: card.leftText }}
          className="relative flex flex-col justify-between overflow-hidden rounded-[26px] p-11"
        >
          <span
            style={{ backgroundColor: card.badgeBg, color: card.badgeText }}
            className="inline-flex w-fit rounded-full px-3.5 py-1 text-xs font-bold"
          >
            {card.badge}
          </span>

          <div className="my-6">
            <div
              style={{ color: card.statColor }}
              className="text-7xl font-bold leading-none tracking-[-0.04em]"
            >
              {card.bigStat}
            </div>
            <h3 className="mt-4 text-3xl font-semibold leading-[1.28]">{card.title}</h3>
          </div>

          <p className="text-[15px] leading-relaxed opacity-90">{card.body}</p>
        </div>

        {card.rightKind === "mascot" && (
          <div className="flex items-center justify-center rounded-[26px] bg-[#000B7F] p-7">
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
          <div className="flex flex-col justify-between rounded-[26px] border border-[#C2CDFF] bg-[#EEF5FF] p-10">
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
          <div className="flex flex-col justify-between rounded-[26px] bg-[#E9FDB6] p-11 text-[#000B7F]">
            <div>
              <span className="inline-flex rounded-full bg-[#CBF36A] px-3.5 py-1 text-xs font-bold text-[#2F6855]">
                ২টি সহজ সাবস্ক্রিপশন প্যাক
              </span>
              <h4 className="mt-5 text-3xl font-bold leading-snug text-[#000B7F]">
                মাসিক ৳৩৫০ · বার্ষিক ৳২,৪৯৯
              </h4>
              <ul className="mt-5 space-y-2.5 text-sm font-medium text-[#2F6855]">
                <li>• অধ্যায় ৩ সবার জন্য সম্পূর্ণ ফ্রি প্রিভিউ</li>
                <li>• মাসিক প্যাক: ৳৩৫০/মাস অথবা বার্ষিক প্যাক: ৳২,৪৯৯/বছর</li>
                <li>• ড্যাশবোর্ডে স্বয়ংক্রিয় সাবস্ক্রিপশন কাউন্টডাউন</li>
                <li>• WhatsApp (01797725697)-এ ভর্তি ও পড়াশোনার সাজেশন</li>
              </ul>
            </div>

            <button type="button" onClick={onEnroll} className="ymh-btn-primary mt-6 w-full">
              WhatsApp-এ ভর্তি হোন
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export function StickyStoryDeck({ onEnroll }: { onEnroll: () => void }) {
  const [mobileIdx, setMobileIdx] = useState(0);
  const showPricing = useShowPricing();
  const visibleCards = showPricing ? STORY_CARDS : STORY_CARDS.slice(0, 3);
  const activeMobileCard = visibleCards[Math.min(mobileIdx, visibleCards.length - 1)];

  return (
    <section className="px-4 pb-14 pt-2 sm:px-6 sm:pb-24 sm:pt-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-5 text-center sm:mb-10">
          <span className="ymh-eyebrow justify-center">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0096FF]" />
            <span>কেন Robo Razeen</span>
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-[-0.025em] text-[#000B7F] sm:text-4xl">
            আত্মবিশ্বাসের সাথে গণিত শেখার নতুন অভিজ্ঞতা
          </h2>
        </div>

        {/* MOBILE (<lg): Clean Interactive Tabbed Story Card (Zero Awkward Tall Overflow!) */}
        <div className="lg:hidden">
          <div
            className={`mb-3 grid gap-1.5 rounded-2xl border border-[#C2CDFF]/70 bg-[#EEF5FF] p-1 ${
              showPricing ? "grid-cols-4" : "grid-cols-3"
            }`}
          >
            {visibleCards.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setMobileIdx(idx)}
                className={`rounded-xl py-2 text-[11px] font-bold transition-all ${
                  mobileIdx === idx
                    ? "bg-[#000B7F] text-[#CBF36A] shadow-sm"
                    : "text-[#000B7F]/70"
                }`}
              >
                {c.shortTab}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeMobileCard.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              style={{
                backgroundColor: activeMobileCard.leftBg,
                color: activeMobileCard.leftText,
              }}
              className="rounded-[24px] p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  style={{
                    backgroundColor: activeMobileCard.badgeBg,
                    color: activeMobileCard.badgeText,
                  }}
                  className="rounded-full px-3 py-1 text-[11px] font-bold"
                >
                  {activeMobileCard.badge}
                </span>
                <span
                  style={{ color: activeMobileCard.statColor }}
                  className="text-3xl font-bold tracking-[-0.03em]"
                >
                  {activeMobileCard.bigStat}
                </span>
              </div>

              <h3 className="mt-4 text-xl font-bold leading-snug">{activeMobileCard.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed opacity-90">{activeMobileCard.body}</p>

              {activeMobileCard.rightKind === "study" && (
                <div className="mt-4 overflow-hidden rounded-2xl bg-[#000B7F]">
                  <img
                    src="/brand/robo-razeen-study.jpg"
                    alt="Robo and Razeen studying"
                    className="h-44 w-full object-cover"
                  />
                </div>
              )}

              {activeMobileCard.rightKind === "promise" && (
                <button
                  type="button"
                  onClick={onEnroll}
                  className="ymh-btn-lime mt-5 w-full text-xs"
                >
                  WhatsApp-এ ভর্তি হোন (৳৩৫০ / ৳২,৪৯৯)
                </button>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* DESKTOP (lg+): Full 50/50 Sticky-Stacking Scroll Deck */}
        <div className="hidden space-y-6 lg:block">
          {visibleCards.map((card, idx) => (
            <DesktopStackingCard key={card.id} card={card} index={idx} onEnroll={onEnroll} />
          ))}
        </div>
      </div>
    </section>
  );
}
