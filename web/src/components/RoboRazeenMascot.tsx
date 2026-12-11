"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const GREETINGS = [
  "হ্যালো! আমি রোবো, আর আমার পাশে রাজিন — আজ কোন অধ্যায় শিখবে?",
  "গণিত মুখস্থ নয়, যুক্তি দিয়ে বুঝলে সবই সহজ!",
  "ক্লিক করেছো! চলো অধ্যায় ৩-এর নমুনা ক্লাসটা দেখি।",
  "বোর্ড প্রশ্নে ভালো করতে প্রতিদিন একটি করে সৃজনশীল অনুশীলন করো।",
];

export function RoboRazeenMascot({ className = "" }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [msgIdx, setMsgIdx] = useState(0);
  const [excited, setExcited] = useState(false);

  // Smooth cursor-tracking eyes for both Razeen and Robo
  useEffect(() => {
    function handleMove(e: MouseEvent) {
      const el = wrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 260));
      const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 220));
      setEyeOffset({ x: dx * 3.5, y: dy * 2.8 });
    }
    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  function handlePoke() {
    setExcited(true);
    setMsgIdx((prev) => (prev + 1) % GREETINGS.length);
    setTimeout(() => setExcited(false), 750);
  }

  return (
    <div
      ref={wrapRef}
      onClick={handlePoke}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") handlePoke();
      }}
      aria-label="Robo Razeen interactive mascot — click to interact"
      className={`group relative cursor-pointer select-none ${className}`}
    >
      {/* Interactive Floating Speech Bubble */}
      <div className="mb-3 flex justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={msgIdx}
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="relative max-w-xs rounded-2xl border border-[#5CD2FF]/35 bg-[#0D1F40]/95 px-4 py-2 text-center text-xs font-medium text-[#F2F7FC] shadow-lg"
          >
            {GREETINGS[msgIdx]}
            <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-[#5CD2FF]/35 bg-[#0D1F40]" />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Live Animated SVG Duo: Razeen + Robo */}
      <motion.div
        animate={excited ? { y: [0, -10, 0], scale: [1, 1.03, 1] } : { y: [0, -4, 0] }}
        transition={
          excited
            ? { duration: 0.55, ease: "easeOut" }
            : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
        }
        className="mx-auto w-full max-w-[360px]"
      >
        <svg viewBox="0 0 380 265" className="h-auto w-full drop-shadow-xl">
          <defs>
            <filter id="cyanGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="redGlow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* ================= RAZEEN (Left Character) ================= */}
          <g>
            {/* Waving Left Arm */}
            <motion.g
              style={{ transformOrigin: "82px 158px" }}
              animate={
                excited
                  ? { rotate: [0, -24, 14, -18, 0] }
                  : { rotate: [0, -11, 4, -8, 0] }
              }
              transition={{
                duration: excited ? 0.65 : 2.8,
                repeat: excited ? 0 : Infinity,
                ease: "easeInOut",
              }}
            >
              <path
                d="M84 164 L44 128"
                stroke="#52B7C6"
                strokeWidth="22"
                strokeLinecap="round"
              />
              <circle cx="38" cy="120" r="11" fill="#FDE0C8" />
            </motion.g>

            {/* Torso & Aqua Teal Jacket */}
            <rect x="74" y="142" width="84" height="92" rx="22" fill="#52B7C6" />
            <rect x="98" y="144" width="36" height="88" fill="#F8FAFC" />
            {/* Right Arm resting */}
            <path
              d="M152 162 L170 212"
              stroke="#52B7C6"
              strokeWidth="20"
              strokeLinecap="round"
            />
            <circle cx="172" cy="220" r="10" fill="#FDE0C8" />

            {/* Neck */}
            <rect x="106" y="128" width="20" height="20" rx="6" fill="#F0C7AA" />

            {/* Head */}
            <circle cx="116" cy="86" r="46" fill="#FDE0C8" />
            {/* Ears */}
            <circle cx="70" cy="90" r="9" fill="#FDE0C8" />
            <circle cx="162" cy="90" r="9" fill="#FDE0C8" />

            {/* Hair */}
            <path
              d="M68 82 C66 42, 94 26, 126 30 C154 34, 166 56, 164 82 C154 66, 142 56, 124 58 C104 60, 86 72, 68 82 Z"
              fill="#1E2530"
            />
            <path d="M72 64 L54 58 L70 46 Z" fill="#1E2530" />

            {/* Eyebrows */}
            <path d="M90 72 Q99 67 108 72" stroke="#1E2530" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            <path d="M124 72 Q133 67 142 72" stroke="#1E2530" strokeWidth="3.2" fill="none" strokeLinecap="round" />

            {/* Cursor-tracking Eyes */}
            <g transform={`translate(${eyeOffset.x}, ${eyeOffset.y})`}>
              <ellipse cx="99" cy="88" rx="4.5" ry="6" fill="#1E2530" />
              <ellipse cx="133" cy="88" rx="4.5" ry="6" fill="#1E2530" />
              <circle cx="97.5" cy="86" r="1.4" fill="#FFFFFF" />
              <circle cx="131.5" cy="86" r="1.4" fill="#FFFFFF" />
            </g>

            {/* Round Teal Glasses */}
            <circle cx="99" cy="88" r="14" fill="none" stroke="#3F7487" strokeWidth="3" />
            <circle cx="133" cy="88" r="14" fill="none" stroke="#3F7487" strokeWidth="3" />
            <line x1="113" y1="88" x2="119" y2="88" stroke="#3F7487" strokeWidth="3" />

            {/* Smile */}
            <path d="M107 109 Q116 116 125 109" stroke="#1E2530" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          </g>

          {/* ================= ROBO (Right Character) ================= */}
          <g>
            {/* Glowing Coral-Red Antenna */}
            <line x1="274" y1="62" x2="274" y2="34" stroke="#E2E8F0" strokeWidth="5" strokeLinecap="round" />
            <motion.circle
              cx="274"
              cy="28"
              r="7.5"
              fill="#FF6B5B"
              filter="url(#redGlow)"
              animate={{ opacity: [0.65, 1, 0.65], scale: [0.92, 1.15, 0.92] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            />
            <rect x="254" y="58" width="40" height="12" rx="6" fill="#E2E8F0" />

            {/* Waving Left Robot Arm */}
            <motion.g
              style={{ transformOrigin: "228px 168px" }}
              animate={
                excited
                  ? { rotate: [0, 22, -16, 18, 0] }
                  : { rotate: [0, 10, -5, 8, 0] }
              }
              transition={{
                duration: excited ? 0.65 : 2.6,
                repeat: excited ? 0 : Infinity,
                ease: "easeInOut",
              }}
            >
              <path
                d="M226 172 L192 142"
                stroke="#F1F5F9"
                strokeWidth="22"
                strokeLinecap="round"
              />
              <circle cx="187" cy="136" r="12" fill="#FFFFFF" />
            </motion.g>

            {/* Right Robot Arm */}
            <path d="M322 172 L346 210" stroke="#F1F5F9" strokeWidth="20" strokeLinecap="round" />
            <circle cx="350" cy="218" r="11" fill="#FFFFFF" />

            {/* Robot Body */}
            <rect x="220" y="152" width="108" height="84" rx="28" fill="#F8FAFC" />

            {/* Robot Chest Progress Screen */}
            <rect x="242" y="168" width="64" height="36" rx="10" fill="#17345A" />
            <rect x="249" y="180" width="50" height="12" rx="6" fill="none" stroke="#5CD2FF" strokeWidth="1.6" />
            <motion.rect
              x="252"
              y="183"
              height="6"
              rx="3"
              fill="#5CD2FF"
              filter="url(#cyanGlow)"
              animate={{ width: [16, 44, 28, 44] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Pastel Belly Buttons */}
            <circle cx="240" cy="218" r="5" fill="#E58E9A" />
            <circle cx="255" cy="218" r="5" fill="#F4CA64" />
            <circle cx="295" cy="218" r="5" fill="#E2E8F0" />
            <circle cx="310" cy="218" r="5" fill="#88C999" />

            {/* Robot Head */}
            <rect x="210" y="66" width="128" height="84" rx="34" fill="#FFFFFF" />
            {/* Side Ear Pods */}
            <rect x="200" y="92" width="12" height="32" rx="6" fill="#E2E8F0" />
            <rect x="336" y="92" width="12" height="32" rx="6" fill="#E2E8F0" />

            {/* Robot Visor Screen */}
            <rect x="226" y="80" width="96" height="56" rx="20" fill="#17345A" />

            {/* Glowing Cyan Eyes + Smile (Cursor Tracking!) */}
            <g transform={`translate(${eyeOffset.x}, ${eyeOffset.y})`} filter="url(#cyanGlow)">
              <ellipse cx="254" cy="105" rx="7.5" ry="9" fill="#5CD2FF" />
              <ellipse cx="294" cy="105" rx="7.5" ry="9" fill="#5CD2FF" />
              <path
                d="M266 119 Q274 126 282 119"
                stroke="#5CD2FF"
                strokeWidth="3.2"
                fill="none"
                strokeLinecap="round"
              />
            </g>
          </g>
        </svg>
      </motion.div>

      <div className="mt-1 text-center text-[11px] font-medium text-[#B9D4EB]/75">
        রোবো ও রাজিনের সাথে কথা বলতে ক্লিক করো
      </div>
    </div>
  );
}
