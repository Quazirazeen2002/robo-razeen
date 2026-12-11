"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, MessageSquareHeart, Send, Star, X } from "lucide-react";

const FAVORITE_OPTIONS = [
  "ভিডিওর সহজ ব্যাখ্যা",
  "বোর্ডের ফাঁদ ও CQ ধাপ-খোলো",
  "সূত্র চিট-শিট",
  "ওয়েবসাইটের ডিজাইন ও গতি",
];

function FeedbackFormBody({
  source,
  onSubmitted,
}: {
  source: "landing_form" | "welcome_modal";
  onSubmitted?: () => void;
}) {
  const [name, setName] = useState("");
  const [studentClass, setStudentClass] = useState("দশম শ্রেণি");
  const [rating, setRating] = useState(5);
  const [favoritePart, setFavoritePart] = useState(FAVORITE_OPTIONS[0]);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      setError("অনুগ্রহ করে আপনার নাম এবং মতামত লিখুন।");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          student_class: studentClass,
          rating,
          favorite_part: favoritePart,
          message: message.trim(),
          source,
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "জমা দিতে সমস্যা হয়েছে");
      }
      setDone(true);
      onSubmitted?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "জমা দিতে সমস্যা হয়েছে");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-[#10B981]/30 bg-[#ECFDF5] p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#059669]" />
        <h4 className="mt-3 text-lg font-bold text-[#065F46]">
          ধন্যবাদ! আপনার মূল্যবান মতামত জমা হয়েছে
        </h4>
        <p className="mt-1 text-xs text-[#065F46]/80">
          আপনার ফিডব্যাক সরাসরি আমাদের টিমের কাছে পৌঁছে গেছে।
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#000B7F]">
            আপনার নাম <span className="text-[#EF4444]">*</span>
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="যেমন: তানভীর আহমেদ"
            className="w-full rounded-xl border border-[#C2CDFF] bg-[#FBFBFA] px-3.5 py-2.5 text-sm text-[#000B7F] outline-none focus:border-[#0096FF] focus:bg-white"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#000B7F]">শ্রেণি / পরিচয়</label>
          <select
            value={studentClass}
            onChange={(e) => setStudentClass(e.target.value)}
            className="w-full rounded-xl border border-[#C2CDFF] bg-[#FBFBFA] px-3.5 py-2.5 text-sm text-[#000B7F] outline-none focus:border-[#0096FF] focus:bg-white"
          >
            <option value="নবম শ্রেণি">নবম শ্রেণি</option>
            <option value="দশম শ্রেণি">দশম শ্রেণি</option>
            <option value="এসএসসি পরীক্ষার্থী">এসএসসি পরীক্ষার্থী</option>
            <option value="অভিভাবক / শিক্ষক">অভিভাবক / শিক্ষক</option>
          </select>
        </div>
      </div>

      {/* Star Rating */}
      <div>
        <label className="mb-1.5 block text-xs font-bold text-[#000B7F]">
          আপনার রেটিং দিন ({rating}/৫)
        </label>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`${star} স্টার`}
              className="rounded-lg p-1 transition-transform hover:scale-110"
            >
              <Star
                className={`h-6 w-6 ${
                  star <= rating
                    ? "fill-[#FFAD32] text-[#FFAD32]"
                    : "text-[#C2CDFF]"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Favorite part chips */}
      <div>
        <label className="mb-1.5 block text-xs font-bold text-[#000B7F]">
          কোন দিকটি সবচেয়ে ভালো লেগেছে?
        </label>
        <div className="flex flex-wrap gap-2">
          {FAVORITE_OPTIONS.map((opt) => {
            const active = favoritePart === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setFavoritePart(opt)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "border-[#000B7F] bg-[#000B7F] text-[#CBF36A]"
                    : "border-[#C2CDFF] bg-white text-[#000B7F]/75 hover:border-[#0096FF]"
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-bold text-[#000B7F]">
          আপনার মতামত বা পরামর্শ <span className="text-[#EF4444]">*</span>
        </label>
        <textarea
          rows={3}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="আমাদের কোন বিষয়টি আরও ভালো করলে আপনার উপকার হবে, বা কোথায় আটকে যান তা লিখুন..."
          className="w-full rounded-xl border border-[#C2CDFF] bg-[#FBFBFA] px-3.5 py-2.5 text-sm text-[#000B7F] outline-none focus:border-[#0096FF] focus:bg-white"
        />
      </div>

      {error && (
        <div className="rounded-xl bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#000B7F] px-6 py-3 text-sm font-bold text-[#CBF36A] shadow-sm transition-transform hover:scale-[1.01] disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        <span>{submitting ? "জমা দেওয়া হচ্ছে..." : "মতামত জমা দিন"}</span>
      </button>
    </form>
  );
}

/** Google-Form-Style Clean Feedback Section on the Landing Page */
export function LandingFeedbackSection() {
  return (
    <section id="feedback" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-12 sm:px-6 sm:py-16">
      <div className="overflow-hidden rounded-[28px] border border-[#C2CDFF] bg-white shadow-sm">
        {/* Google-Form-inspired accent top bar */}
        <div className="h-2.5 w-full bg-gradient-to-r from-[#000B7F] via-[#0047BB] to-[#CBF36A]" />
        <div className="p-5 sm:p-9">
          <div className="mb-6 border-b border-[#E5E9FA] pb-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF5FF] px-3 py-1 text-xs font-bold text-[#0047BB]">
              <MessageSquareHeart className="h-3.5 w-3.5" />
              <span>শিক্ষার্থী ও অভিভাবক মতামত ফর্ম</span>
            </span>
            <h2 className="mt-2.5 text-2xl font-bold text-[#000B7F] sm:text-3xl">
              আপনার রিভিউ ও পরামর্শ দিন
            </h2>
            <p className="mt-1 text-xs text-[#6B6889] sm:text-sm">
              আপনার কথা শুনেই আমরা প্রতিটি অধ্যায় আরও সহজ ও কার্যকর করে তুলি।
            </p>
          </div>

          <FeedbackFormBody source="landing_form" />
        </div>
      </div>
    </section>
  );
}

/** Auto-opening Welcome Popup when entering/reloading the website */
export function FeedbackWelcomeModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const t = setTimeout(() => {
      setOpen(true);
    }, 650);
    return () => clearTimeout(t);
  }, []);

  function scrollToFeedback() {
    setOpen(false);
    const el = document.getElementById("feedback");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#000B7F]/50 p-4 backdrop-blur-xs"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-[28px] border border-[#C2CDFF] bg-white shadow-2xl"
          >
            <div className="h-2 w-full bg-gradient-to-r from-[#000B7F] via-[#0096FF] to-[#CBF36A]" />
            <div className="p-6 text-center sm:p-7">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF5FF] text-[#0047BB]">
                <MessageSquareHeart className="h-6 w-6" />
              </div>

              <span className="mt-3 inline-flex items-center rounded-full bg-[#CBF36A] px-3 py-1 text-[11px] font-bold text-[#000B7F]">
                স্বাগতম · Welcome
              </span>

              <h3 className="mt-3 text-xl font-bold text-[#000B7F]">
                Robo Razeen-এ স্বাগতম!
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-[#6B6889]">
                ওয়েবসাইটটি ঘুরে দেখা হয়ে গেলে নিচের দিকে থাকা ছোট্ট মতামত ফর্মটি একটু পূরণ করে
                দেবেন। আপনার মতামত আমাদের আরও ভালো করতে সাহায্য করবে।
              </p>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center justify-center rounded-full bg-[#000B7F] px-6 py-2.5 text-xs font-bold text-[#CBF36A] transition-transform hover:scale-[1.02]"
                >
                  ঠিক আছে, ঘুরে দেখি
                </button>
                <button
                  type="button"
                  onClick={scrollToFeedback}
                  className="inline-flex items-center justify-center rounded-full border border-[#C2CDFF] bg-[#FBFBFA] px-5 py-2.5 text-xs font-bold text-[#000B7F] hover:bg-[#EEF5FF]"
                >
                  ফর্মে যান ↓
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
