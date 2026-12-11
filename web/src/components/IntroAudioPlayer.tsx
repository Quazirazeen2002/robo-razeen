"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Pause, Play, Volume2 } from "lucide-react";

function fmt(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

const BARS = [14, 24, 18, 30, 22, 34, 16, 28, 20, 32, 24, 18, 28, 22, 16, 26];

export function IntroAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const onMeta = () => setDuration(a.duration || 0);
    const onTime = () => setCurrent(a.currentTime || 0);
    const onEnd = () => setPlaying(false);
    a.addEventListener("loadedmetadata", onMeta);
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("ended", onEnd);
    return () => {
      a.removeEventListener("loadedmetadata", onMeta);
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("ended", onEnd);
    };
  }, []);

  function toggle() {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      a.play().catch(() => {});
      setPlaying(true);
    } else {
      a.pause();
      setPlaying(false);
    }
  }

  function seek(val: number) {
    const a = audioRef.current;
    if (!a) return;
    a.currentTime = val;
    setCurrent(val);
  }

  const pct = duration > 0 ? Math.min(100, (current / duration) * 100) : 0;

  return (
    <section className="my-10 overflow-hidden rounded-[28px] border border-[#C2CDFF] bg-[#000B7F] p-5 text-white shadow-lg sm:p-8">
      <audio ref={audioRef} src="/media/robo-razeen-intro.m4a" preload="metadata" />

      <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "বিরতি" : "শুনুন"}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#CBF36A] text-[#000B7F] shadow-md transition-transform hover:scale-105 active:scale-95"
          >
            {playing ? (
              <Pause className="h-6 w-6 fill-current" />
            ) : (
              <Play className="ml-0.5 h-6 w-6 fill-current" />
            )}
          </button>

          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-[#CBF36A]">
              <Volume2 className="h-3.5 w-3.5" />
              <span>আমাদের মূলমন্ত্র</span>
            </div>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-white sm:text-2xl">
              “ভয় নয়, এবার অঙ্ক হোক বন্ধু”
            </h2>
          </div>
        </div>

        {/* Subtle Animated Waveform */}
        <div className="hidden items-end gap-1 sm:flex" aria-hidden="true">
          {BARS.map((h, i) => (
            <motion.span
              key={i}
              animate={
                playing
                  ? { height: [Math.max(8, h * 0.45), h, Math.max(8, h * 0.5)] }
                  : { height: Math.max(8, h * 0.45) }
              }
              transition={{
                duration: 0.7 + (i % 4) * 0.15,
                repeat: playing ? Infinity : 0,
                ease: "easeInOut",
              }}
              className="w-1 rounded-full bg-[#CBF36A]/80"
              style={{ height: Math.max(8, h * 0.45) }}
            />
          ))}
        </div>
      </div>

      {/* Minimal Scrubber */}
      <div className="mt-5 flex items-center gap-3">
        <span className="font-mono-code text-[11px] text-[#EEF5FF]/80">{fmt(current)}</span>
        <input
          type="range"
          min={0}
          max={Math.max(1, duration)}
          step={0.5}
          value={current}
          onChange={(e) => seek(Number(e.target.value))}
          aria-label="অডিও অগ্রগতি"
          className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/25 accent-[#CBF36A]"
          style={{
            background: `linear-gradient(to right, #CBF36A ${pct}%, rgba(255,255,255,0.22) ${pct}%)`,
          }}
        />
        <span className="font-mono-code text-[11px] text-[#EEF5FF]/80">{fmt(duration)}</span>
      </div>
    </section>
  );
}
