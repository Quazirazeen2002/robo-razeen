"use client";

import React from "react";

interface Palette {
  bg: string;
  primary: string;
  secondary: string;
  ink: string;
  badgeText: string;
}

const PALETTES: Palette[] = [
  { bg: "#0096FF", primary: "#0047BB", secondary: "#CBF36A", ink: "#FFFFFF", badgeText: "#000B7F" },
  { bg: "#CBF36A", primary: "#A6D13E", secondary: "#E9FDB6", ink: "#2F6855", badgeText: "#2F6855" },
  { bg: "#D6DDFB", primary: "#8691FF", secondary: "#EEF5FF", ink: "#000B7F", badgeText: "#000B7F" },
  { bg: "#FFF0D9", primary: "#F7CE90", secondary: "#FFAD32", ink: "#000B7F", badgeText: "#000B7F" },
  { bg: "#000B7F", primary: "#0047BB", secondary: "#7EC6FF", ink: "#EEF5FF", badgeText: "#000B7F" },
];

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

function renderTopicSvg(chapterNumber: number, p: Palette) {
  switch (chapterNumber) {
    case 1: // বাস্তব সংখ্যা — Number Line
      return (
        <svg viewBox="0 0 240 130" className="h-full w-full">
          <line x1="24" y1="74" x2="216" y2="74" stroke={p.ink} strokeWidth="3" strokeLinecap="round" opacity="0.85" />
          {[48, 88, 120, 152, 192].map((x, i) => (
            <g key={x}>
              <line x1={x} y1="64" x2={x} y2="84" stroke={p.ink} strokeWidth="2.5" opacity="0.7" />
              <circle cx={x} cy="74" r={i === 2 ? 7 : 4} fill={i === 2 ? p.secondary : p.ink} />
            </g>
          ))}
          <text x="120" y="48" textAnchor="middle" fill={p.ink} fontSize="15" fontWeight="700" opacity="0.9">
            −1 · 0 · √2 · π
          </text>
        </svg>
      );
    case 2: // সেট ও ফাংশন — Venn Diagram
      return (
        <svg viewBox="0 0 240 130" className="h-full w-full">
          <circle cx="96" cy="68" r="38" fill={p.primary} opacity="0.7" stroke={p.ink} strokeWidth="2.5" />
          <circle cx="144" cy="68" r="38" fill={p.secondary} opacity="0.65" stroke={p.ink} strokeWidth="2.5" />
          <text x="76" y="73" textAnchor="middle" fill={p.ink} fontSize="16" fontWeight="700">A</text>
          <text x="120" y="73" textAnchor="middle" fill={p.ink} fontSize="14" fontWeight="700">∩</text>
          <text x="164" y="73" textAnchor="middle" fill={p.ink} fontSize="16" fontWeight="700">B</text>
        </svg>
      );
    case 3: // বীজগাণিতিক রাশি — (a+b)² Area Dissection
      return (
        <svg viewBox="0 0 240 130" className="h-full w-full">
          <rect x="74" y="20" width="56" height="56" rx="5" fill={p.primary} stroke={p.ink} strokeWidth="2" />
          <rect x="132" y="20" width="34" height="56" rx="5" fill={p.secondary} stroke={p.ink} strokeWidth="2" />
          <rect x="74" y="78" width="56" height="34" rx="5" fill={p.secondary} stroke={p.ink} strokeWidth="2" />
          <rect x="132" y="78" width="34" height="34" rx="5" fill={p.primary} opacity="0.7" stroke={p.ink} strokeWidth="2" />
          <text x="102" y="53" textAnchor="middle" fill={p.ink} fontSize="15" fontWeight="800">a²</text>
          <text x="149" y="53" textAnchor="middle" fill={p.ink} fontSize="12" fontWeight="700">ab</text>
          <text x="102" y="99" textAnchor="middle" fill={p.ink} fontSize="12" fontWeight="700">ab</text>
          <text x="149" y="99" textAnchor="middle" fill={p.ink} fontSize="12" fontWeight="800">b²</text>
        </svg>
      );
    case 4: // সূচক ও লগারিদম — Exponential Curve
      return (
        <svg viewBox="0 0 240 130" className="h-full w-full">
          <line x1="42" y1="106" x2="206" y2="106" stroke={p.ink} strokeWidth="2" opacity="0.45" />
          <line x1="56" y1="20" x2="56" y2="114" stroke={p.ink} strokeWidth="2" opacity="0.45" />
          <path d="M56 100 Q 125 96, 186 24" fill="none" stroke={p.ink} strokeWidth="4" strokeLinecap="round" />
          <circle cx="186" cy="24" r="5" fill={p.ink} />
          <text x="122" y="48" fill={p.ink} fontSize="15" fontWeight="800">y = aˣ</text>
        </svg>
      );
    case 5: // এক চলকের সমীকরণ — Quadratic Parabola
      return (
        <svg viewBox="0 0 240 130" className="h-full w-full">
          <line x1="36" y1="88" x2="204" y2="88" stroke={p.ink} strokeWidth="2" opacity="0.45" />
          <path d="M62 24 Q 120 138, 178 24" fill="none" stroke={p.ink} strokeWidth="4" strokeLinecap="round" />
          <circle cx="88" cy="88" r="5.5" fill={p.ink} />
          <circle cx="152" cy="88" r="5.5" fill={p.ink} />
          <text x="120" y="42" textAnchor="middle" fill={p.ink} fontSize="13" fontWeight="700">ax²+bx+c=0</text>
        </svg>
      );
    case 6: // রেখা, কোণ ও ত্রিভুজ — Parallel Lines + Transversal
      return (
        <svg viewBox="0 0 240 130" className="h-full w-full">
          <line x1="36" y1="44" x2="204" y2="44" stroke={p.ink} strokeWidth="3" strokeLinecap="round" />
          <line x1="36" y1="90" x2="204" y2="90" stroke={p.ink} strokeWidth="3" strokeLinecap="round" />
          <line x1="78" y1="18" x2="162" y2="114" stroke={p.ink} strokeWidth="3" strokeLinecap="round" />
          <path d="M101 44 A 18 18 0 0 1 112 58" fill="none" stroke={p.secondary} strokeWidth="4" />
          <path d="M139 90 A 18 18 0 0 0 128 76" fill="none" stroke={p.secondary} strokeWidth="4" />
        </svg>
      );
    case 7: // ব্যবহারিক জ্যামিতি — Compass Arc Construction
      return (
        <svg viewBox="0 0 240 130" className="h-full w-full">
          <line x1="56" y1="102" x2="184" y2="102" stroke={p.ink} strokeWidth="3" strokeLinecap="round" />
          <path d="M74 102 A 64 64 0 0 1 144 36" fill="none" stroke={p.ink} strokeWidth="2.5" strokeDasharray="5 4" />
          <path d="M166 102 A 64 64 0 0 0 96 36" fill="none" stroke={p.ink} strokeWidth="2.5" strokeDasharray="5 4" />
          <polygon points="56,102 184,102 120,38" fill={p.primary} opacity="0.55" stroke={p.ink} strokeWidth="2.5" />
          <circle cx="120" cy="38" r="5" fill={p.ink} />
        </svg>
      );
    case 8: // বৃত্ত — Circle + Center & Inscribed Angle
      return (
        <svg viewBox="0 0 240 130" className="h-full w-full">
          <circle cx="120" cy="66" r="46" fill={p.primary} opacity="0.45" stroke={p.ink} strokeWidth="3" />
          <line x1="120" y1="66" x2="88" y2="100" stroke={p.ink} strokeWidth="2.5" />
          <line x1="120" y1="66" x2="152" y2="100" stroke={p.ink} strokeWidth="2.5" />
          <line x1="120" y1="20" x2="88" y2="100" stroke={p.secondary} strokeWidth="2.5" />
          <line x1="120" y1="20" x2="152" y2="100" stroke={p.secondary} strokeWidth="2.5" />
          <circle cx="120" cy="66" r="4" fill={p.ink} />
        </svg>
      );
    case 9: // ত্রিকোণমিতিক অনুপাত — Right Triangle & Angle Theta
      return (
        <svg viewBox="0 0 240 130" className="h-full w-full">
          <polygon points="56,104 184,104 184,28" fill={p.primary} opacity="0.55" stroke={p.ink} strokeWidth="3" strokeLinejoin="round" />
          <rect x="170" y="90" width="14" height="14" fill="none" stroke={p.ink} strokeWidth="2" />
          <path d="M84 104 A 28 28 0 0 0 78 88" fill="none" stroke={p.secondary} strokeWidth="3.5" />
          <text x="92" y="96" fill={p.ink} fontSize="14" fontWeight="800">θ</text>
          <text x="118" y="56" fill={p.ink} fontSize="13" fontWeight="700">sin θ</text>
        </svg>
      );
    case 10: // দূরত্ব ও উচ্চতা — Tower & Angle of Elevation
      return (
        <svg viewBox="0 0 240 130" className="h-full w-full">
          <line x1="36" y1="106" x2="204" y2="106" stroke={p.ink} strokeWidth="2.5" />
          <rect x="162" y="28" width="22" height="78" rx="3" fill={p.primary} stroke={p.ink} strokeWidth="2.5" />
          <line x1="56" y1="106" x2="162" y2="28" stroke={p.ink} strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="56" cy="106" r="4.5" fill={p.ink} />
          <text x="134" y="84" fill={p.ink} fontSize="13" fontWeight="700">h</text>
        </svg>
      );
    case 11: // বীজগাণিতিক অনুপাত — Ratio Bars
      return (
        <svg viewBox="0 0 240 130" className="h-full w-full">
          <rect x="46" y="42" width="54" height="22" rx="6" fill={p.primary} stroke={p.ink} strokeWidth="2" />
          <rect x="106" y="42" width="88" height="22" rx="6" fill={p.secondary} stroke={p.ink} strokeWidth="2" />
          <rect x="46" y="74" width="38" height="22" rx="6" fill={p.secondary} stroke={p.ink} strokeWidth="2" />
          <rect x="90" y="74" width="64" height="22" rx="6" fill={p.primary} stroke={p.ink} strokeWidth="2" />
          <text x="120" y="30" textAnchor="middle" fill={p.ink} fontSize="14" fontWeight="800">a : b = c : d</text>
        </svg>
      );
    case 12: // দুই চলকের সহসমীকরণ — Intersecting Lines
      return (
        <svg viewBox="0 0 240 130" className="h-full w-full">
          <line x1="48" y1="102" x2="192" y2="30" stroke={p.ink} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="48" y1="36" x2="192" y2="100" stroke={p.secondary} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="118" cy="67" r="7" fill={p.ink} />
          <text x="118" y="46" textAnchor="middle" fill={p.ink} fontSize="12" fontWeight="800">(x, y)</text>
        </svg>
      );
    case 13: // সসীম ধারা — Ascending Series Steps
      return (
        <svg viewBox="0 0 240 130" className="h-full w-full">
          {[
            { x: 46, h: 22 },
            { x: 84, h: 40 },
            { x: 122, h: 58 },
            { x: 160, h: 76 },
          ].map((b, i) => (
            <rect
              key={b.x}
              x={b.x}
              y={108 - b.h}
              width="28"
              height={b.h}
              rx="6"
              fill={i % 2 === 0 ? p.primary : p.secondary}
              stroke={p.ink}
              strokeWidth="2"
            />
          ))}
        </svg>
      );
    case 14: // অনুপাত, সদৃশতা, প্রতিসমতা — Nested Similar Triangles
      return (
        <svg viewBox="0 0 240 130" className="h-full w-full">
          <polygon points="120,20 56,108 184,108" fill={p.primary} opacity="0.45" stroke={p.ink} strokeWidth="2.5" />
          <polygon points="120,48 84,108 156,108" fill={p.secondary} opacity="0.65" stroke={p.ink} strokeWidth="2.5" />
          <line x1="120" y1="16" x2="120" y2="112" stroke={p.ink} strokeWidth="2" strokeDasharray="4 4" />
        </svg>
      );
    case 15: // ক্ষেত্রফল উপপাদ্য — Pythagorean Proof
      return (
        <svg viewBox="0 0 240 130" className="h-full w-full">
          <polygon points="94,92 146,92 94,48" fill={p.ink} opacity="0.85" />
          <rect x="64" y="48" width="30" height="44" rx="4" fill={p.primary} stroke={p.ink} strokeWidth="2" />
          <rect x="94" y="92" width="52" height="24" rx="4" fill={p.secondary} stroke={p.ink} strokeWidth="2" />
          <text x="158" y="64" fill={p.ink} fontSize="14" fontWeight="800">a²+b²=c²</text>
        </svg>
      );
    case 16: // পরিমিতি — 3D Cylinder
      return (
        <svg viewBox="0 0 240 130" className="h-full w-full">
          <ellipse cx="120" cy="34" rx="38" ry="13" fill={p.secondary} stroke={p.ink} strokeWidth="2.5" />
          <path d="M82 34 V96 A 38 13 0 0 0 158 96 V34" fill={p.primary} opacity="0.55" stroke={p.ink} strokeWidth="2.5" />
          <ellipse cx="120" cy="96" rx="38" ry="13" fill="none" stroke={p.ink} strokeWidth="2" strokeDasharray="4 4" />
        </svg>
      );
    default: // অধ্যায় ১৭: পরিসংখ্যান — Histogram + Ogive Curve
      return (
        <svg viewBox="0 0 240 130" className="h-full w-full">
          {[
            { x: 48, h: 30 },
            { x: 80, h: 58 },
            { x: 112, h: 74 },
            { x: 144, h: 48 },
            { x: 176, h: 24 },
          ].map((b, i) => (
            <rect
              key={b.x}
              x={b.x}
              y={108 - b.h}
              width="24"
              height={b.h}
              rx="4"
              fill={i === 2 ? p.secondary : p.primary}
              stroke={p.ink}
              strokeWidth="2"
            />
          ))}
          <path d="M58 96 Q 112 72, 188 26" fill="none" stroke={p.ink} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
  }
}

export function ChapterArtwork({
  chapterNumber,
  index,
  locked = false,
}: {
  chapterNumber: number;
  index: number;
  locked?: boolean;
}) {
  const palette =
    chapterNumber === 3
      ? { bg: "#CBF36A", primary: "#A6D13E", secondary: "#0096FF", ink: "#000B7F", badgeText: "#000B7F" }
      : PALETTES[index % PALETTES.length];
  const emblem = CHAPTER_EMBLEMS[chapterNumber] || "∑";

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[16px]"
      style={{
        backgroundColor: chapterNumber === 3 ? "#CBF36A" : locked ? "#EEF5FF" : palette.bg,
      }}
    >
      {/* Floating Subject/Topic Emblem Logo Badge */}
      <span
        className={`absolute left-3 top-3 z-10 inline-flex h-8 min-w-[34px] items-center justify-center rounded-full px-2 text-xs font-bold ${
          locked ? "bg-white text-[#000B7F]/60" : "bg-[#000B7F] text-[#FBFBFA]"
        }`}
        title={`অধ্যায় ${chapterNumber}`}
      >
        {emblem}
      </span>

      <div
        className={`h-full w-full p-2 transition-transform duration-300 ${
          locked ? "opacity-65" : "group-hover:scale-105"
        }`}
      >
        {renderTopicSvg(
          chapterNumber,
          locked
            ? {
                bg: "#EEF5FF",
                primary: "#C2CDFF",
                secondary: "#8691FF",
                ink: "#000B7F",
                badgeText: "#000B7F",
              }
            : palette
        )}
      </div>
    </div>
  );
}
