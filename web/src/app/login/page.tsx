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
import { getStudentSession, loginStudentAsync } from "@/lib/student-auth";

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

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#17152F]">
      <ScrollProgressBar />
      <Navbar />
      <UpgradeModal
        open={enrollOpen}
        onClose={() => setEnrollOpen(false)}
        triggerReason="pricing"
      />

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_PREMIUM }}
          className="grid grid-cols-1 overflow-hidden rounded-[28px] border border-[#C2CDFF] bg-white shadow-[0_24px_60px_rgba(0,11,127,0.08)] sm:rounded-[32px] lg:grid-cols-12"
        >
          {/* Left Mascot Welcome Panel (Desktop & Compact on Mobile) */}
          <div className="hidden flex-col justify-between bg-[#000B7F] p-8 text-[#EEF5FF] sm:p-10 lg:col-span-6 lg:flex">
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

            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-xs leading-relaxed text-[#EEF5FF]/85">
              ভর্তি নিশ্চিত হলে WhatsApp (<strong>01797725697</strong>)-এ আপনার মোবাইল নম্বর ও ব্যক্তিগত পাসওয়ার্ড পাঠিয়ে দেওয়া হয়।
            </div>
          </div>

          {/* Right Real Production Login Form */}
          <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-6">
            <span className="ymh-eyebrow">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0096FF]" />
              <span>শিক্ষার্থী লগইন</span>
            </span>
            <h2 className="mt-2 text-2xl font-bold text-[#000B7F] sm:text-3xl">
              অ্যাকাউন্টে প্রবেশ করুন
            </h2>
            <p className="mt-1.5 text-sm text-[#6B6889]">
              ভর্তি হওয়ার পর প্রাপ্ত মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে লগইন করুন।
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#000B7F]">
                  মোবাইল নম্বর বা স্টুডেন্ট আইডি
                </label>
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="017XXXXXXXX"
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
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="আপনার পাসওয়ার্ড দিন"
                  className="w-full rounded-2xl border border-[#C2CDFF] bg-[#FBFBFA] px-4 py-3 text-sm text-[#17152F] outline-none focus:border-[#0096FF]"
                />
              </div>

              {error && (
                <p className="rounded-2xl bg-[#FFF0D9] px-4 py-2.5 text-xs font-semibold text-[#000B7F]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="ymh-btn-primary w-full py-3 disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4" />
                <span>{submitting ? "যাচাই হচ্ছে..." : "ড্যাশবোর্ডে প্রবেশ করুন"}</span>
              </button>
            </form>

            <div className="mt-7 border-t border-[#DDD4F9] pt-5 text-center">
              <p className="text-xs text-[#6B6889]">এখনো ভর্তি হননি?</p>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:justify-center">
                <button
                  type="button"
                  onClick={() => setEnrollOpen(true)}
                  className="ymh-btn-lime h-10 px-4 text-xs"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#2F6855]" />
                  <span>WhatsApp-এ ভর্তি হোন</span>
                </button>
                <Link
                  href="/course?chapter=ssc-math-c03"
                  className="inline-flex h-10 items-center justify-center gap-1 rounded-full bg-[#EEF5FF] px-4 text-xs font-semibold text-[#000B7F] hover:bg-[#D6DDFB]"
                >
                  <span>ফ্রি অধ্যায় ৩ দেখুন</span>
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
