"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, KeyRound, MessageCircle, Sparkles } from "lucide-react";
import { EASE_PREMIUM, ScrollProgressBar } from "@/components/MotionPrimitives";
import { Navbar } from "@/components/Navbar";
import { RoboRazeenMascot } from "@/components/RoboRazeenMascot";
import { UpgradeModal } from "@/components/UpgradeModal";
import {
  DEMO_STUDENT_CREDENTIALS,
  getStudentSession,
  loginStudentAsync,
} from "@/lib/student-auth";

export default function StudentLoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [enrollOpen, setEnrollOpen] = useState(false);

  useEffect(() => {
    if (getStudentSession()) {
      router.replace("/student");
    }
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await loginStudentAsync(identifier, password);
      if (res.ok) {
        router.push("/student");
      } else {
        setError(res.error);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoAccount() {
    setIdentifier(DEMO_STUDENT_CREDENTIALS.username);
    setPassword(DEMO_STUDENT_CREDENTIALS.password);
    setError("");
  }

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#17152F]">
      <ScrollProgressBar />
      <Navbar />
      <UpgradeModal
        open={enrollOpen}
        onClose={() => setEnrollOpen(false)}
        triggerReason="pricing"
      />

      <main className="mx-auto max-w-5xl px-6 py-8 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_PREMIUM }}
          className="grid grid-cols-1 overflow-hidden rounded-[32px] border border-[#C2CDFF] bg-white shadow-[0_24px_60px_rgba(0,11,127,0.08)] lg:grid-cols-12"
        >
          {/* Left Mascot Welcome Panel */}
          <div className="flex flex-col justify-between bg-[#000B7F] p-8 text-[#EEF5FF] sm:p-10 lg:col-span-6">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-[#CBF36A]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>শিক্ষার্থী পোর্টাল</span>
              </span>
              <h1 className="mt-4 text-3xl font-bold leading-snug text-white">
                তোমার ব্যক্তিগত গণিত ড্যাশবোর্ডে স্বাগতম
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#EEF5FF]/80">
                লগইন করে সকল অধ্যায়, অগ্রগতি ট্র্যাকার এবং ফোকাস টাইমারসহ নিজের গতিতে পড়াশোনা চালিয়ে যাও।
              </p>
            </div>

            <div className="my-6">
              <RoboRazeenMascot />
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-xs text-[#EEF5FF]/90">
              <div className="font-bold text-[#CBF36A]">ডেমো লগইন তথ্য:</div>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 font-mono-code">
                <span>আইডি: {DEMO_STUDENT_CREDENTIALS.username}</span>
                <span>পাসওয়ার্ড: {DEMO_STUDENT_CREDENTIALS.password}</span>
              </div>
            </div>
          </div>

          {/* Right Login Form */}
          <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-6">
            <span className="ymh-eyebrow">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0096FF]" />
              <span>শিক্ষার্থী লগইন</span>
            </span>
            <h2 className="mt-2 text-2xl font-bold text-[#000B7F] sm:text-3xl">
              অ্যাকাউন্টে প্রবেশ করুন
            </h2>
            <p className="mt-1.5 text-sm text-[#6B6889]">
              ভর্তি হওয়ার পর প্রাপ্ত আইডি বা মোবাইল নম্বর ও পাসওয়ার্ড দিন।
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#000B7F]">
                  স্টুডেন্ট আইডি বা মোবাইল নম্বর
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="student অথবা 017XXXXXXXX"
                  className="w-full rounded-2xl border border-[#C2CDFF] bg-[#FBFBFA] px-4 py-3 text-sm text-[#17152F] outline-none focus:border-[#0096FF]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#000B7F]">
                  পাসওয়ার্ড
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-[#C2CDFF] bg-[#FBFBFA] px-4 py-3 text-sm text-[#17152F] outline-none focus:border-[#0096FF]"
                />
              </div>

              {error && (
                <p className="rounded-2xl bg-[#FFF0D9] px-4 py-2.5 text-xs font-semibold text-[#000B7F]">
                  {error}
                </p>
              )}

              <button type="submit" disabled={submitting} className="ymh-btn-primary w-full py-3 disabled:opacity-60">
                <KeyRound className="h-4 w-4" />
                <span>{submitting ? "যাচাই হচ্ছে..." : "ড্যাশবোর্ডে প্রবেশ করুন"}</span>
              </button>

              <button
                type="button"
                onClick={fillDemoAccount}
                className="ymh-btn-lime w-full py-2.5 text-xs"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#2F6855]" />
                <span>১ ক্লিকে ডেমো আইডি পূরণ করুন (student / math2026)</span>
              </button>
            </form>

            <div className="mt-7 border-t border-[#DDD4F9] pt-5 text-center">
              <p className="text-xs text-[#6B6889]">এখনো ভর্তি হননি?</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setEnrollOpen(true)}
                  className="ymh-btn-outline h-10 px-4 text-xs"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#0096FF]" />
                  <span>WhatsApp-এ ভর্তি হোন (৳১,৮০০)</span>
                </button>
                <Link
                  href="/course?chapter=ssc-math-c03"
                  className="inline-flex h-10 items-center gap-1 rounded-full bg-[#EEF5FF] px-4 text-xs font-semibold text-[#000B7F] hover:bg-[#D6DDFB]"
                >
                  <span>ফ্রি অধ্যায় ৩</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
