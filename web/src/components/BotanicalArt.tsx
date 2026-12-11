"use client";

import React from "react";

const THEMES = [
  { bg: "#558B59", shape1: "#3F7243", shape2: "#6CA570", stem: "#2C5230", kind: "leaf" },
  { bg: "#F4CDE0", shape1: "#E5B4CD", shape2: "#FAE2EE", stem: "#52525B", kind: "lotus" },
  { bg: "#D85A43", shape1: "#B7422D", shape2: "#EE765F", stem: "#7F2A1B", kind: "duo" },
  { bg: "#F9DC6F", shape1: "#E5C148", shape2: "#FCE899", stem: "#6B5A1E", kind: "bloom" },
  { bg: "#3B74E8", shape1: "#2A5DC7", shape2: "#6294F5", stem: "#1B3F8A", kind: "petal" },
] as const;

export function BotanicalCardHeader({ index }: { index: number }) {
  const t = THEMES[index % THEMES.length];

  return (
    <div
      className="relative flex h-36 w-full items-end justify-center overflow-hidden rounded-xl"
      style={{ backgroundColor: t.bg }}
    >
      {t.kind === "leaf" && (
        <svg viewBox="0 0 220 140" className="h-full w-full">
          <path d="M110 140 V64" stroke={t.stem} strokeWidth="7" strokeLinecap="round" />
          <path d="M110 105 C78 105 64 78 74 56 C98 56 112 78 110 105 Z" fill={t.shape2} />
          <path d="M110 88 C148 88 164 56 150 28 C122 30 106 58 110 88 Z" fill={t.shape1} />
          <circle cx="96" cy="40" r="14" fill={t.shape2} opacity="0.65" />
        </svg>
      )}

      {t.kind === "lotus" && (
        <svg viewBox="0 0 220 140" className="h-full w-full">
          <path d="M110 140 V82" stroke={t.stem} strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="110" cy="54" rx="22" ry="38" fill={t.shape2} />
          <ellipse cx="82" cy="68" rx="22" ry="32" transform="rotate(-32 82 68)" fill={t.shape1} />
          <ellipse cx="138" cy="68" rx="22" ry="32" transform="rotate(32 138 68)" fill={t.shape1} />
          <ellipse cx="66" cy="86" rx="18" ry="26" transform="rotate(-62 66 86)" fill={t.shape2} />
          <ellipse cx="154" cy="86" rx="18" ry="26" transform="rotate(62 154 86)" fill={t.shape2} />
        </svg>
      )}

      {t.kind === "duo" && (
        <svg viewBox="0 0 220 140" className="h-full w-full">
          <path d="M112 140 V62" stroke={t.stem} strokeWidth="7" strokeLinecap="round" />
          <path d="M112 92 C148 92 162 62 152 28 C120 32 104 60 112 92 Z" fill={t.shape1} />
          <path d="M112 114 C82 114 70 90 80 68 C104 70 116 90 112 114 Z" fill={t.shape2} />
        </svg>
      )}

      {t.kind === "bloom" && (
        <svg viewBox="0 0 220 140" className="h-full w-full">
          <path d="M110 140 V92" stroke={t.stem} strokeWidth="7" strokeLinecap="round" />
          <circle cx="88" cy="66" r="28" fill={t.shape1} />
          <circle cx="132" cy="66" r="28" fill={t.shape1} />
          <circle cx="110" cy="48" r="28" fill={t.shape2} />
          <circle cx="110" cy="80" r="24" fill={t.shape2} opacity="0.9" />
        </svg>
      )}

      {t.kind === "petal" && (
        <svg viewBox="0 0 220 140" className="h-full w-full">
          <path d="M110 140 V74" stroke={t.stem} strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="110" cy="52" rx="24" ry="34" fill={t.shape2} />
          <ellipse cx="78" cy="76" rx="24" ry="20" transform="rotate(-24 78 76)" fill={t.shape1} />
          <ellipse cx="142" cy="76" rx="24" ry="20" transform="rotate(24 142 76)" fill={t.shape1} />
        </svg>
      )}
    </div>
  );
}
