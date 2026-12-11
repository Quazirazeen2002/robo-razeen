"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Check, CheckCircle2, LogIn, MessageCircle, ShieldCheck, X } from "lucide-react";
import {
  getPlanLabel,
  type StudentEnrollmentRecord,
  type SubscriptionPlanType,
} from "@/lib/student-auth";

export type { StudentEnrollmentRecord };

const OWNER_WHATSAPP_LOCAL = "01797725697";
const OWNER_WHATSAPP_INTL = "8801797725697";

const PLAN_DETAILS: Record<
  SubscriptionPlanType,
  { label: string; price: string; sub: string; durationNote: string; badge?: string }
> = {
  monthly: {
    label: "মাসিক প্যাক",
    price: "৳৩৫০",
    sub: "/ ১ মাস",
    durationNote: "৩০ দিন স্বয়ংক্রিয় মেয়াদ",
  },
  yearly: {
    label: "বার্ষিক প্যাক",
    price: "৳২,৪৯৯",
    sub: "/ ১ বছর",
    durationNote: "৩৬৫ দিন · মাসে মাত্র ৳২০৮",
    badge: "সেরা মান · ৪০% সাশ্রয়",
  },
};

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  triggerReason?: "demo_finished" | "locked_lesson" | "pricing";
  onUnlocked?: () => void;
}

export function UpgradeModal({
  open,
  onClose,
  triggerReason = "pricing",
}: UpgradeModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlanType>("yearly");
  const [studentName, setStudentName] = useState("");
  const [phone, setPhone] = useState("");
  const [studentClass, setStudentClass] = useState<"নবম শ্রেণি" | "দশম শ্রেণি">("দশম শ্রেণি");
  const [orderSent, setOrderSent] = useState(false);

  const headline =
    triggerReason === "demo_finished"
      ? "অধ্যায় ৩ কেমন লাগলো? সম্পূর্ণ কোর্সে ভর্তি হোন"
      : triggerReason === "locked_lesson"
      ? "সম্পূর্ণ পাঠ্যক্রম আনলক করতে ভর্তি হোন"
      : "ভর্তি ও সাবস্ক্রিপশন প্যাক";

  function handleSendWhatsApp(e: React.FormEvent) {
    e.preventDefault();

    const cleanName = studentName.trim();
    const cleanPhone = phone.trim();
    const planLabel = getPlanLabel(selectedPlan);

    // Sync pending enrollment to Supabase (cross-device) + localStorage fallback
    fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: cleanName,
        phone: cleanPhone,
        studentClass,
        planType: selectedPlan,
        status: "pending",
      }),
    }).catch(() => {});

    try {
      const existing: StudentEnrollmentRecord[] = JSON.parse(
        localStorage.getItem("rr_students_registry") || "[]"
      );
      const record: StudentEnrollmentRecord = {
        id: `STU-${Date.now().toString().slice(-6)}`,
        name: cleanName,
        phone: cleanPhone,
        studentClass,
        planType: selectedPlan,
        plan: planLabel,
        status: "pending",
        createdAt: new Date().toLocaleDateString("bn-BD"),
        startedAtIso: null,
        expiresAtIso: null,
      };
      const updated = [record, ...existing.filter((s) => s.phone !== cleanPhone)];
      localStorage.setItem("rr_students_registry", JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }

    const message = [
      `আসসালামু আলাইকুম, আমি Robo Razeen SSC সাধারণ গণিত — ${planLabel} প্যাকেজে ভর্তি হতে চাই।`,
      "",
      `• শিক্ষার্থীর নাম: ${cleanName}`,
      `• মোবাইল নম্বর: ${cleanPhone}`,
      `• শ্রেণি: ${studentClass}`,
      `• নির্বাচিত প্যাক: ${planLabel}`,
      "",
      "অনুগ্রহ করে পেমেন্ট প্রক্রিয়া জানিয়ে আমার অ্যাক্সেস চালু করে দিন।",
    ].join("\n");

    const url = `https://wa.me/${OWNER_WHATSAPP_INTL}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setOrderSent(true);
  }

  function openEducationalWhatsApp() {
    const msg =
      "আসসালামু আলাইকুম, আমি Robo Razeen থেকে নবম-দশম শ্রেণির গণিত পড়াশোনা ও সাজেশন সম্পর্কে পরামর্শ জানতে চাই।";
    window.open(
      `https://wa.me/${OWNER_WHATSAPP_INTL}?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#000B7F]/45 px-4 py-6 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ duration: 0.25, ease: [0.34, 1.28, 0.64, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[28px] border border-[#C2CDFF] bg-[#FBFBFA] p-6 sm:p-7"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C2CDFF] bg-white text-[#000B7F] transition-colors hover:bg-[#EEF5FF]"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="ymh-eyebrow">
              <span className="h-2.5 w-2.5 rounded-full bg-[#CBF36A] ring-2 ring-[#000B7F]/15" />
              <span>মাসিক ৳৩৫০ · বার্ষিক ৳২,৪৯৯</span>
            </span>

            <h3 className="mt-2 pr-10 text-2xl font-bold tracking-tight text-[#000B7F]">
              {headline}
            </h3>

            {/* ONLY 2 Packs: Monthly ৳250 & Yearly ৳1,800 */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(["monthly", "yearly"] as const).map((key) => {
                const p = PLAN_DETAILS[key];
                const active = selectedPlan === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setSelectedPlan(key);
                      setOrderSent(false);
                    }}
                    className={`relative flex flex-col justify-between rounded-[22px] border p-4 text-left transition-all ${
                      active
                        ? key === "yearly"
                          ? "border-[#000B7F] bg-[#000B7F] text-white shadow-md"
                          : "border-[#0096FF] bg-[#EEF5FF] text-[#000B7F] shadow-sm"
                        : "border-[#C2CDFF] bg-white text-[#000B7F] hover:bg-[#EEF5FF]/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold opacity-85">{p.label}</span>
                      {p.badge && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                            active && key === "yearly"
                              ? "bg-[#CBF36A] text-[#000B7F]"
                              : "bg-[#E9FDB6] text-[#2F6855]"
                          }`}
                        >
                          {p.badge}
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-2xl font-bold">{p.price}</span>
                      <span className="text-xs opacity-75">{p.sub}</span>
                    </div>
                    <div className="mt-1 text-[11px] opacity-75">{p.durationNote}</div>
                  </button>
                );
              })}
            </div>

            {orderSent ? (
              <div className="mt-5 space-y-4 rounded-[20px] bg-[#E9FDB6] p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#2F6855]" />
                <h4 className="text-lg font-bold text-[#000B7F]">
                  WhatsApp অর্ডার মেসেজ প্রস্তুত!
                </h4>
                <p className="text-sm leading-relaxed text-[#2F6855]">
                  <strong>{OWNER_WHATSAPP_LOCAL}</strong> নম্বরে মেসেজটি সেন্ড করুন। পেমেন্ট নিশ্চিত হলে আপনার সাবস্ক্রিপশন টাইমারসহ অ্যাক্সেস চালু করে দেওয়া হবে।
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOrderSent(false);
                    onClose();
                  }}
                  className="ymh-btn-primary w-full"
                >
                  ঠিক আছে
                </button>
              </div>
            ) : (
              <form onSubmit={handleSendWhatsApp} className="mt-5 space-y-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#000B7F]">
                      শিক্ষার্থীর নাম
                    </label>
                    <input
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="আপনার পূর্ণ নাম লিখুন"
                      className="w-full rounded-2xl border border-[#C2CDFF] bg-white px-4 py-2.5 text-sm text-[#17152F] outline-none focus:border-[#0096FF]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#000B7F]">
                      মোবাইল নম্বর
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="w-full rounded-2xl border border-[#C2CDFF] bg-white px-4 py-2.5 text-sm text-[#17152F] outline-none focus:border-[#0096FF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#000B7F]">
                    শ্রেণি
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(["নবম শ্রেণি", "দশম শ্রেণি"] as const).map((cls) => (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => setStudentClass(cls)}
                        className={`rounded-2xl border py-2.5 text-xs font-semibold transition-all ${
                          studentClass === cls
                            ? "border-[#000B7F] bg-[#000B7F] text-white"
                            : "border-[#C2CDFF] bg-white text-[#000B7F] hover:bg-[#EEF5FF]"
                        }`}
                      >
                        {cls}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 rounded-2xl bg-[#EEF5FF] px-4 py-2.5 text-[11px] font-medium text-[#000B7F]">
                  <span className="inline-flex items-center gap-1">
                    <Check className="h-3.5 w-3.5 text-[#0096FF]" />
                    সকল প্রকাশিত অধ্যায় অ্যাক্সেস
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Check className="h-3.5 w-3.5 text-[#0096FF]" />
                    অটো সাবস্ক্রিপশন কাউন্টডাউন
                  </span>
                </div>

                <button type="submit" className="ymh-btn-lime w-full py-3 text-sm">
                  <MessageCircle className="h-4 w-4 text-[#2F6855]" />
                  <span>
                    WhatsApp-এ ভর্তি হোন ({PLAN_DETAILS[selectedPlan].price})
                  </span>
                </button>

                {/* Existing Paid Student Login Shortcut */}
                <Link
                  href="/login"
                  onClick={onClose}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#EEF5FF] py-2.5 text-xs font-bold text-[#000B7F] transition-colors hover:bg-[#D6DDFB]"
                >
                  <LogIn className="h-3.5 w-3.5 text-[#0047BB]" />
                  <span>ইতিমধ্যে ভর্তি আছেন? শিক্ষার্থী লগইন করুন</span>
                </Link>

                {/* Direct Educational / Study Guidance WhatsApp Option */}
                <button
                  type="button"
                  onClick={openEducationalWhatsApp}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#C2CDFF] bg-white py-2.5 text-xs font-semibold text-[#000B7F] transition-colors hover:bg-[#EEF5FF]"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#0096FF]" />
                  <span>পেমেন্ট ছাড়াও পড়াশোনা বা সাজেশনের জন্য WhatsApp-এ কথা বলুন</span>
                </button>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#6B6889]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#0096FF]" />
                  <span>WhatsApp: {OWNER_WHATSAPP_LOCAL} · পেমেন্ট ও পড়াশোনা উভয় সহায়তা</span>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
