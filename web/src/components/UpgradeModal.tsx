"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Check,
  CheckCircle2,
  Gift,
  MessageCircle,
  ShieldCheck,
  X,
} from "lucide-react";

const OWNER_WHATSAPP_LOCAL = "01797725697";
const OWNER_WHATSAPP_INTL = "8801797725697";

export interface StudentEnrollmentRecord {
  id: string;
  name: string;
  phone: string;
  studentClass: string;
  plan: string;
  status: "pending" | "active";
  createdAt: string;
}

type SelectedPlan = "trial_3d" | "monthly_249" | "yearly_1800";

const PLAN_DETAILS: Record<
  SelectedPlan,
  { label: string; price: string; sub: string; badge?: string }
> = {
  trial_3d: {
    label: "৩ দিনের ফ্রি ট্রায়াল",
    price: "৳০",
    sub: "৩ দিন ফ্রি যাচাই",
    badge: "ফ্রি ট্রায়াল",
  },
  monthly_249: {
    label: "মাসিক প্যাক",
    price: "৳২৪৯",
    sub: "/ ১ মাস",
  },
  yearly_1800: {
    label: "বার্ষিক প্যাক",
    price: "৳১,৮০০",
    sub: "/ ১ বছর",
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
  const [selectedPlan, setSelectedPlan] = useState<SelectedPlan>("yearly_1800");
  const [studentName, setStudentName] = useState("");
  const [phone, setPhone] = useState("");
  const [studentClass, setStudentClass] = useState<"নবম শ্রেণি" | "দশম শ্রেণি">("দশম শ্রেণি");
  const [orderSent, setOrderSent] = useState(false);

  const headline =
    triggerReason === "demo_finished"
      ? "ফ্রি ক্লাসটি কেমন লাগলো? পছন্দের প্যাক বেছে নিন"
      : triggerReason === "locked_lesson"
      ? "সম্পূর্ণ পাঠ্যক্রম আনলক করতে ভর্তি হোন"
      : "ভর্তি, ৩ দিন ফ্রি ট্রায়াল ও পরামর্শ";

  function handleSendWhatsApp(e: React.FormEvent) {
    e.preventDefault();

    const cleanName = studentName.trim();
    const cleanPhone = phone.trim();
    const planInfo = PLAN_DETAILS[selectedPlan];
    const planLabel = `${planInfo.label} (${planInfo.price}${planInfo.sub === "৩ দিন ফ্রি যাচাই" ? "" : ` ${planInfo.sub}`})`;

    // Log request in Admin Dashboard registry
    try {
      const existing: StudentEnrollmentRecord[] = JSON.parse(
        localStorage.getItem("rr_students_registry") || "[]"
      );
      const record: StudentEnrollmentRecord = {
        id: `STU-${Date.now().toString().slice(-6)}`,
        name: cleanName,
        phone: cleanPhone,
        studentClass,
        plan: planLabel,
        status: "pending",
        createdAt: new Date().toLocaleDateString("bn-BD"),
      };
      const updated = [record, ...existing.filter((s) => s.phone !== cleanPhone)];
      localStorage.setItem("rr_students_registry", JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }

    const intro =
      selectedPlan === "trial_3d"
        ? "আসসালামু আলাইকুম, আমি Robo Razeen SSC সাধারণ গণিতের ৩ দিনের ফ্রি ট্রায়াল নিতে চাই।"
        : `আসসালামু আলাইকুম, আমি Robo Razeen SSC সাধারণ গণিত — ${planLabel} প্যাকেজে ভর্তি হতে চাই।`;

    const closing =
      selectedPlan === "trial_3d"
        ? "অনুগ্রহ করে আমার ৩ দিনের ফ্রি ট্রায়াল অ্যাক্সেস চালু করে দিন।"
        : "অনুগ্রহ করে পেমেন্ট প্রক্রিয়া জানিয়ে আমার অ্যাক্সেস চালু করে দিন।";

    const message = [
      intro,
      "",
      `• শিক্ষার্থীর নাম: ${cleanName}`,
      `• মোবাইল নম্বর: ${cleanPhone}`,
      `• শ্রেণি: ${studentClass}`,
      `• নির্বাচিত প্যাক: ${planLabel}`,
      "",
      closing,
    ].join("\n");

    const url = `https://wa.me/${OWNER_WHATSAPP_INTL}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setOrderSent(true);
  }

  function openEducationalWhatsApp() {
    const msg =
      "আসসালামু আলাইকুম, আমি Robo Razeen থেকে নবম-দশম শ্রেণির গণিত পড়াশোনা ও কোর্স সম্পর্কে একটি পরামর্শ/সাজেশন জানতে চাই।";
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
              <span>৩ দিনের ফ্রি ট্রায়াল · সহজ WhatsApp ভর্তি</span>
            </span>

            <h3 className="mt-2 pr-10 text-2xl font-bold tracking-tight text-[#000B7F]">
              {headline}
            </h3>

            {/* 3 Selectable Packs: 3-Day Free Trial, Monthly ৳249, Yearly ৳1800 */}
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {(["trial_3d", "monthly_249", "yearly_1800"] as const).map((key) => {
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
                    className={`relative flex flex-col justify-between rounded-[20px] border p-3.5 text-left transition-all ${
                      active
                        ? key === "yearly_1800"
                          ? "border-[#000B7F] bg-[#000B7F] text-white shadow-md"
                          : "border-[#0096FF] bg-[#EEF5FF] text-[#000B7F] shadow-sm"
                        : "border-[#C2CDFF] bg-white text-[#000B7F] hover:bg-[#EEF5FF]/60"
                    }`}
                  >
                    {p.badge && (
                      <span
                        className={`mb-2 inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold ${
                          active && key === "yearly_1800"
                            ? "bg-[#CBF36A] text-[#000B7F]"
                            : "bg-[#E9FDB6] text-[#2F6855]"
                        }`}
                      >
                        {key === "trial_3d" && <Gift className="h-2.5 w-2.5" />}
                        <span>{p.badge}</span>
                      </span>
                    )}
                    <div className="text-xs font-semibold opacity-85">{p.label}</div>
                    <div className="mt-1 flex items-baseline gap-1">
                      <span className="text-xl font-bold">{p.price}</span>
                      <span className="text-[10px] opacity-75">{p.sub}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {orderSent ? (
              <div className="mt-5 space-y-4 rounded-[20px] bg-[#E9FDB6] p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#2F6855]" />
                <h4 className="text-lg font-bold text-[#000B7F]">
                  WhatsApp মেসেজ প্রস্তুত!
                </h4>
                <p className="text-sm leading-relaxed text-[#2F6855]">
                  <strong>{OWNER_WHATSAPP_LOCAL}</strong> নম্বরে মেসেজটি সেন্ড করুন। যাচাইয়ের সাথে সাথেই আপনার অ্যাক্সেস চালু করে দেওয়া হবে।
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
                    সরাসরি পড়াশোনা ও সাজেশন সহায়তা
                  </span>
                </div>

                <button type="submit" className="ymh-btn-lime w-full py-3 text-sm">
                  <MessageCircle className="h-4 w-4 text-[#2F6855]" />
                  <span>
                    {selectedPlan === "trial_3d"
                      ? `৩ দিনের ফ্রি ট্রায়াল শুরু করুন (${OWNER_WHATSAPP_LOCAL})`
                      : `WhatsApp-এ ভর্তি হোন (${PLAN_DETAILS[selectedPlan].price})`}
                  </span>
                </button>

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
