"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  CloudUpload,
  Eye,
  EyeOff,
  Link2,
  Lock,
  LogOut,
  MessageCircle,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  Video,
  XCircle,
} from "lucide-react";
import { EASE_PREMIUM, ScrollProgressBar } from "@/components/MotionPrimitives";
import { Navbar } from "@/components/Navbar";
import {
  computeRemainingTime,
  generateStudentPassword,
  getPlanDurationMs,
  getPlanLabel,
  sweepExpiredStudents,
  type StudentEnrollmentRecord,
  type SubscriptionPlanType,
} from "@/lib/student-auth";
import { DEFAULT_SSC_CHAPTERS } from "@/lib/ssc-curriculum";
import type { Chapter, CourseResponse, DoubtItem, Lesson } from "@/lib/types";

interface BatchReport {
  accepted: { filename: string; lesson_id: string; kind: string }[];
  rejected: { filename: string; reason: string }[];
}

const ADMIN_USER = "razeen";
const ADMIN_PASS = "robo2026";

export default function AdminStudioPage() {
  const [isAdminAuthed, setIsAdminAuthed] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState("");

  const [activeTab, setActiveTab] = useState<"students" | "videos" | "feedback" | "doubts">("students");
  const [chapters, setChapters] = useState<Chapter[]>(DEFAULT_SSC_CHAPTERS);
  const [report, setReport] = useState<BatchReport | null>(null);
  const [uploading, setUploading] = useState(false);
  const [ytInputs, setYtInputs] = useState<Record<string, string>>({});
  const [doubts, setDoubts] = useState<DoubtItem[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [feedbacks, setFeedbacks] = useState<
    {
      id: string;
      name: string;
      student_class: string;
      rating: number;
      favorite_part: string;
      message: string;
      source: string;
      created_at: string;
    }[]
  >([]);

  // Student Access Management State
  const [students, setStudents] = useState<StudentEnrollmentRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "active" | "expired">("all");
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newClass, setNewClass] = useState<"নবম শ্রেণি" | "দশম শ্রেণি">("দশম শ্রেণি");
  const [newPlanType, setNewPlanType] = useState<SubscriptionPlanType>("monthly");
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [supabaseConnected, setSupabaseConnected] = useState(false);
  const [showPricing, setShowPricing] = useState(false);
  const [togglingPricing, setTogglingPricing] = useState(false);
  const [localPreviewPro, setLocalPreviewPro] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  async function loadAll() {
    try {
      const [courseRes, doubtsRes] = await Promise.all([
        fetch("/api/course").then((r) => (r.ok ? r.json() : null)) as Promise<CourseResponse | null>,
        fetch("/api/course/doubts").then((r) => (r.ok ? r.json() : [])) as Promise<DoubtItem[]>,
      ]);
      if (courseRes?.chapters?.length) setChapters(courseRes.chapters);
      setDoubts(Array.isArray(doubtsRes) ? doubtsRes : []);
    } catch {
      // keep fallback
    }
  }

  async function loadStudentsFromCloud() {
    try {
      const res = await fetch("/api/students");
      if (res.ok) {
        const data = await res.json();
        if (data.configured && Array.isArray(data.students)) {
          setSupabaseConnected(true);
          setStudents(data.students);
          return true;
        }
      }
    } catch {
      // fall back to localStorage
    }
    return false;
  }

  useEffect(() => {
    setIsAdminAuthed(sessionStorage.getItem("rr_admin_authed") === "true");
    setAuthChecked(true);
    loadAll();
    setLocalPreviewPro(localStorage.getItem("educa_pro_unlocked") === "true");

    loadStudentsFromCloud().then((connected) => {
      if (!connected) setStudents(sweepExpiredStudents());
    });

    fetch("/api/settings", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.configured) setShowPricing(Boolean(data.showPricing));
        else setShowPricing(localStorage.getItem("rr_show_pricing") === "true");
      })
      .catch(() => {});

    fetch("/api/feedback", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.items)) setFeedbacks(data.items);
      })
      .catch(() => {});

    // Live 1-second timer to update countdowns and auto-expire finished subscriptions
    const timer = setInterval(() => {
      setNowMs(Date.now());
      setStudents((prev) => {
        if (!prev.length) return prev;
        const now = Date.now();
        return prev.map((s) =>
          s.status === "active" && s.expiresAtIso && new Date(s.expiresAtIso).getTime() <= now
            ? { ...s, status: "expired" as const }
            : s
        );
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    if (loginUser.trim().toLowerCase() === ADMIN_USER && loginPass === ADMIN_PASS) {
      sessionStorage.setItem("rr_admin_authed", "true");
      setIsAdminAuthed(true);
      setLoginError("");
      setLoginPass("");
    } else {
      setLoginError("ইউজারনেম বা পাসওয়ার্ড সঠিক নয়।");
    }
  }

  function handleAdminLogout() {
    sessionStorage.removeItem("rr_admin_authed");
    setIsAdminAuthed(false);
  }

  function persistStudents(next: StudentEnrollmentRecord[]) {
    setStudents(next);
    localStorage.setItem("rr_students_registry", JSON.stringify(next));
  }

  async function handleAddStudent(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    const now = Date.now();
    const assignedPassword = newPassword.trim() || generateStudentPassword();
    const record: StudentEnrollmentRecord = {
      id: `STU-${now.toString().slice(-6)}`,
      name: newName.trim(),
      phone: newPhone.trim(),
      studentClass: newClass,
      password: assignedPassword,
      planType: newPlanType,
      plan: getPlanLabel(newPlanType),
      status: "active",
      createdAt: new Date(now).toLocaleDateString("bn-BD"),
      startedAtIso: new Date(now).toISOString(),
      expiresAtIso: new Date(now + getPlanDurationMs(newPlanType)).toISOString(),
    };

    if (supabaseConnected) {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      });
      if (res.ok) {
        await loadStudentsFromCloud();
        setNewName("");
        setNewPhone("");
        setNewPassword("");
        return;
      }
    }

    persistStudents([record, ...students]);
    setNewName("");
    setNewPhone("");
    setNewPassword("");
  }

  async function toggleStudentAccess(id: string) {
    const target = students.find((s) => s.id === id);
    if (!target) return;
    const nextStatus = target.status === "active" ? "pending" : "active";
    const pType: SubscriptionPlanType = target.planType || "monthly";

    if (supabaseConnected) {
      const res = await fetch(`/api/students/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, planType: pType }),
      });
      if (res.ok) {
        await loadStudentsFromCloud();
        return;
      }
    }

    const now = Date.now();
    const next = students.map((s) => {
      if (s.id !== id) return s;
      if (s.status === "active") {
        return { ...s, status: "pending" as const };
      }
      return {
        ...s,
        planType: pType,
        plan: s.plan || getPlanLabel(pType),
        status: "active" as const,
        startedAtIso: new Date(now).toISOString(),
        expiresAtIso: new Date(now + getPlanDurationMs(pType)).toISOString(),
      };
    });
    persistStudents(next);
  }

  async function deleteStudent(id: string) {
    if (supabaseConnected) {
      const res = await fetch(`/api/students/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await loadStudentsFromCloud();
        return;
      }
    }
    persistStudents(students.filter((s) => s.id !== id));
  }

  function notifyStudentWhatsApp(student: StudentEnrollmentRecord) {
    const digits = student.phone.replace(/\D/g, "");
    const intl = digits.startsWith("880")
      ? digits
      : digits.startsWith("0")
      ? `88${digits}`
      : `880${digits}`;
    const msg =
      student.status === "active"
        ? `আসসালামু আলাইকুম ${student.name}, অভিনন্দন! আপনার Robo Razeen SSC গণিত (${student.plan}) অ্যাক্সেস চালু করা হয়েছে।\n\nলগইন লিংক: https://robo-razeen.vercel.app/login\n• মোবাইল নম্বর: ${student.phone}\n• পাসওয়ার্ড: ${student.password || "RR1234"}\n\nএখনই লগইন করে পড়াশোনা শুরু করুন!`
        : `আসসালামু আলাইকুম ${student.name}, Robo Razeen-এ আপনার ভর্তির আবেদনটি পেয়েছি। পেমেন্ট সম্পন্ন করে জানালে আপনার অ্যাক্সেস চালু করে দেওয়া হবে।`;
    window.open(`https://wa.me/${intl}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  }

  function toggleLocalBrowserPro() {
    const next = !localPreviewPro;
    setLocalPreviewPro(next);
    localStorage.setItem("educa_pro_unlocked", next ? "true" : "false");
  }

  async function handleTogglePricingVisibility() {
    if (togglingPricing) return;
    const next = !showPricing;
    setTogglingPricing(true);
    setShowPricing(next);
    localStorage.setItem("rr_show_pricing", next ? "true" : "false");
    try {
      await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ showPricing: next }),
      });
    } finally {
      setTogglingPricing(false);
    }
  }

  async function handleBatchUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("files", f));
      const res = await fetch("/api/course/admin/batch-upload", {
        method: "POST",
        body: fd,
      });
      const data: BatchReport = await res.json();
      setReport(data);
      await loadAll();
    } finally {
      setUploading(false);
    }
  }

  async function saveYouTubeLink(lessonId: string) {
    const url = (ytInputs[lessonId] || "").trim();
    if (!url) return;
    const res = await fetch(`/api/course/admin/lessons/${encodeURIComponent(lessonId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ video_url: url, status: "published" }),
    });
    if (res.ok) {
      setYtInputs((prev) => ({ ...prev, [lessonId]: "" }));
      await loadAll();
    }
  }

  async function patchStatus(lessonId: string, status: "published" | "scheduled") {
    const res = await fetch(`/api/course/admin/lessons/${encodeURIComponent(lessonId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) await loadAll();
  }

  async function submitAnswer(doubtId: number) {
    const text = (answers[doubtId] || "").trim();
    if (!text) return;
    const res = await fetch(`/api/course/admin/doubts/${doubtId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer: text }),
    });
    if (res.ok) {
      setAnswers((prev) => ({ ...prev, [doubtId]: "" }));
      await loadAll();
    }
  }

  const flat: { ch: Chapter; l: Lesson }[] = [];
  chapters.forEach((ch) => ch.lessons.forEach((l) => flat.push({ ch, l })));
  const publishedVideoCount = flat.filter((f) => Boolean(f.l.video_url)).length;

  const activeStudentsCount = students.filter((s) => s.status === "active").length;
  const pendingStudentsCount = students.filter((s) => s.status === "pending").length;

  const filteredStudents = students.filter((s) => {
    const matchesStatus = statusFilter === "all" || s.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.phone.toLowerCase().includes(q) ||
      s.id.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#FBFBFA] text-[#17152F]">
        <Navbar />
      </div>
    );
  }

  if (!isAdminAuthed) {
    return (
      <div className="min-h-screen bg-[#FBFBFA] text-[#17152F]">
        <ScrollProgressBar />
        <Navbar />
        <main className="mx-auto flex max-w-md flex-col items-center justify-center px-6 py-16">
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: EASE_PREMIUM }}
            className="w-full rounded-[28px] border border-[#C2CDFF] bg-white p-8 shadow-[0_20px_50px_rgba(0,11,127,0.08)]"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#000B7F] text-[#CBF36A]">
              <Lock className="h-5 w-5" />
            </div>

            <div className="mt-5 text-center">
              <span className="ymh-eyebrow justify-center">অ্যাডমিন পোর্টাল</span>
              <h1 className="mt-1.5 text-2xl font-bold text-[#000B7F]">অ্যাডমিন সাইন ইন</h1>
              <p className="mt-1 text-xs text-[#6B6889]">
                শিক্ষার্থী অ্যাক্সেস ও কোর্স পরিচালনার জন্য সাইন ইন করুন।
              </p>
            </div>

            <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#000B7F]">
                  ইউজারনেম
                </label>
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  placeholder="আপনার ইউজারনেম"
                  className="w-full rounded-2xl border border-[#C2CDFF] bg-[#FBFBFA] px-4 py-2.5 text-sm text-[#17152F] outline-none focus:border-[#0096FF]"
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
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-[#C2CDFF] bg-[#FBFBFA] px-4 py-2.5 text-sm text-[#17152F] outline-none focus:border-[#0096FF]"
                />
              </div>

              {loginError && (
                <p className="rounded-xl bg-[#FFF0D9] px-3.5 py-2 text-xs font-semibold text-[#000B7F]">
                  {loginError}
                </p>
              )}

              <button type="submit" className="ymh-btn-primary w-full">
                <ShieldCheck className="h-4 w-4" />
                <span>ড্যাশবোর্ডে প্রবেশ করুন</span>
              </button>
            </form>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#17152F]">
      <ScrollProgressBar />
      <Navbar />

      <main className="mx-auto max-w-6xl space-y-8 px-6 py-6 lg:px-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_PREMIUM }}
          className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DDD4F9] pb-6"
        >
          <div>
            <span className="ymh-eyebrow">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0096FF]" />
              <span>অ্যাডমিন কন্ট্রোল প্যানেল</span>
            </span>
            <h1 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#000B7F] sm:text-4xl">
              Robo Razeen অ্যাডমিন ড্যাশবোর্ড
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold ${
                supabaseConnected
                  ? "bg-[#E9FDB6] text-[#2F6855]"
                  : "bg-[#FFF0D9] text-[#000B7F]"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  supabaseConnected ? "bg-[#2F6855]" : "bg-[#FFAD32]"
                }`}
              />
              <span>{supabaseConnected ? "Supabase লাইভ" : "লোকাল মোড"}</span>
            </span>

            <button
              type="button"
              onClick={toggleLocalBrowserPro}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                localPreviewPro
                  ? "bg-[#CBF36A] text-[#2F6855]"
                  : "border border-[#C2CDFF] bg-white text-[#000B7F]"
              }`}
            >
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  localPreviewPro ? "bg-[#2F6855]" : "bg-[#6B6889]"
                }`}
              />
              <span>
                লোকাল প্রিভিউ অ্যাক্সেস: {localPreviewPro ? "চালু (ON)" : "বন্ধ (OFF)"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleAdminLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C2CDFF] bg-white px-4 py-2 text-xs font-semibold text-[#000B7F] transition-colors hover:bg-[#FFF0D9]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>লগআউট</span>
            </button>
          </div>
        </motion.div>

        {/* Master Pricing Visibility Switch (Synced via Supabase) */}
        <section
          className={`flex flex-col items-start justify-between gap-4 rounded-[24px] border p-5 sm:flex-row sm:items-center sm:p-6 ${
            showPricing
              ? "border-[#2F6855]/30 bg-[#E9FDB6]"
              : "border-[#C2CDFF] bg-[#EEF5FF]"
          }`}
        >
          <div className="flex items-start gap-3.5">
            <span
              className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                showPricing ? "bg-[#000B7F] text-[#CBF36A]" : "bg-white text-[#000B7F]"
              }`}
            >
              {showPricing ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
            </span>
            <div>
              <div className="text-sm font-bold text-[#000B7F]">
                ওয়েবসাইটে প্রাইসিং ও ভর্তি সেকশন:{" "}
                <span className={showPricing ? "text-[#2F6855]" : "text-[#0047BB]"}>
                  {showPricing ? "চালু (VISIBLE)" : "হাইড করা (HIDDEN)"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#6B6889]">
                {showPricing
                  ? "বর্তমানে সবাই ওয়েবসাইটে মাসিক (৳৩৫০) ও বার্ষিক (৳২,৪৯৯) প্রাইসিং কার্ড দেখতে পাচ্ছে।"
                  : "বর্তমানে প্রাইসিং ও ভর্তি বাটনগুলো পুরো ওয়েবসাইট থেকে লুকানো আছে। যখন চাইবেন তখন ১ ক্লিকে আনহাইড করতে পারবেন।"}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={togglingPricing}
            onClick={handleTogglePricingVisibility}
            className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-bold transition-all active:scale-95 ${
              showPricing
                ? "border border-[#000B7F]/20 bg-white text-[#000B7F] hover:bg-[#FFF0D9]"
                : "bg-[#000B7F] text-[#CBF36A] hover:bg-[#0047BB]"
            }`}
          >
            {togglingPricing
              ? "আপডেট হচ্ছে..."
              : showPricing
              ? "প্রাইসিং হাইড করুন"
              : "প্রাইসিং আনহাইড করুন"}
          </button>
        </section>

        {/* Quick Stats Row */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-[22px] bg-[#EEF5FF] p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#0047BB]">
              <span>মোট শিক্ষার্থী</span>
              <Users className="h-4 w-4" />
            </div>
            <div className="mt-2 text-3xl font-bold text-[#000B7F]">{students.length}</div>
          </div>

          <div className="rounded-[22px] bg-[#E9FDB6] p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#2F6855]">
              <span>সক্রিয় অ্যাক্সেস</span>
              <UserCheck className="h-4 w-4" />
            </div>
            <div className="mt-2 text-3xl font-bold text-[#000B7F]">{activeStudentsCount}</div>
          </div>

          <div className="rounded-[22px] bg-[#FFF0D9] p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#000B7F]">
              <span>অপেক্ষমাণ (Pending)</span>
              <MessageCircle className="h-4 w-4 text-[#FFAD32]" />
            </div>
            <div className="mt-2 text-3xl font-bold text-[#000B7F]">{pendingStudentsCount}</div>
          </div>

          <div className="rounded-[22px] bg-[#EDF0FD] p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#5F69E1]">
              <span>প্রকাশিত ভিডিও</span>
              <Video className="h-4 w-4" />
            </div>
            <div className="mt-2 text-3xl font-bold text-[#000B7F]">{publishedVideoCount}</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-[#C2CDFF] bg-[#EEF5FF] p-1.5">
          {[
            { id: "students" as const, label: "শিক্ষার্থী ও অ্যাক্সেস কন্ট্রোল" },
            { id: "videos" as const, label: "ভিডিও ও YouTube লিংক" },
            { id: "feedback" as const, label: `ফিডব্যাক ও রিভিউ (${feedbacks.length})` },
            { id: "doubts" as const, label: `প্রশ্নোত্তর (${doubts.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-5 py-2 text-xs font-semibold transition-all ${
                activeTab === tab.id
                  ? "bg-[#000B7F] text-white"
                  : "text-[#000B7F]/75 hover:text-[#000B7F]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: EASY STUDENT ACCESS MANAGEMENT */}
        {activeTab === "students" && (
          <div className="space-y-6">
            {/* Quick Add Student Form */}
            <section className="rounded-[24px] border border-[#C2CDFF]/70 bg-white p-6">
              <div className="flex items-center gap-2 text-sm font-bold text-[#000B7F]">
                <UserPlus className="h-4 w-4 text-[#0096FF]" />
                <span>নতুন শিক্ষার্থী যুক্ত করুন ও অ্যাক্সেস চালু করুন</span>
              </div>
              <form
                onSubmit={handleAddStudent}
                className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12"
              >
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="শিক্ষার্থীর নাম"
                  className="rounded-2xl border border-[#C2CDFF] bg-[#FBFBFA] px-4 py-2.5 text-sm outline-none focus:border-[#0096FF] sm:col-span-3"
                />
                <input
                  type="tel"
                  required
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="মোবাইল নম্বর (017...)"
                  className="rounded-2xl border border-[#C2CDFF] bg-[#FBFBFA] px-4 py-2.5 text-sm outline-none focus:border-[#0096FF] sm:col-span-3"
                />
                <input
                  type="text"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="পাসওয়ার্ড (খালি রাখলে অটো)"
                  className="rounded-2xl border border-[#C2CDFF] bg-[#FBFBFA] px-4 py-2.5 text-sm outline-none focus:border-[#0096FF] sm:col-span-2"
                />
                <select
                  value={newClass}
                  onChange={(e) => setNewClass(e.target.value as "নবম শ্রেণি" | "দশম শ্রেণি")}
                  className="rounded-2xl border border-[#C2CDFF] bg-[#FBFBFA] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#0096FF] sm:col-span-2"
                >
                  <option value="নবম শ্রেণি">নবম শ্রেণি</option>
                  <option value="দশম শ্রেণি">দশম শ্রেণি</option>
                </select>
                <select
                  value={newPlanType}
                  onChange={(e) => setNewPlanType(e.target.value as SubscriptionPlanType)}
                  className="rounded-2xl border border-[#C2CDFF] bg-[#FBFBFA] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#0096FF] sm:col-span-2"
                >
                  <option value="monthly">মাসিক · ৳৩৫০</option>
                  <option value="yearly">বার্ষিক · ৳২,৪৯৯</option>
                </select>
                <button type="submit" className="ymh-btn-primary sm:col-span-12 lg:col-span-12">
                  যুক্ত ও অ্যাক্সেস ON
                </button>
              </form>
            </section>

            {/* Student Directory & 1-Click Access Toggle */}
            <section className="overflow-hidden rounded-[24px] border border-[#C2CDFF]/70 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DDD4F9] p-5">
                <div className="relative w-full max-w-xs">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6889]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="নাম বা নম্বর দিয়ে খুঁজুন..."
                    className="w-full rounded-full border border-[#C2CDFF] bg-[#FBFBFA] py-2 pl-10 pr-4 text-xs outline-none focus:border-[#0096FF]"
                  />
                </div>

                <div className="flex gap-1.5">
                  {(
                    [
                      { id: "all", label: "সবাই" },
                      { id: "pending", label: "অপেক্ষমাণ" },
                      { id: "active", label: "সক্রিয়" },
                      { id: "expired", label: "মেয়াদ শেষ" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setStatusFilter(f.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                        statusFilter === f.id
                          ? "bg-[#000B7F] text-white"
                          : "bg-[#EEF5FF] text-[#000B7F]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredStudents.length === 0 ? (
                <div className="p-12 text-center text-sm text-[#6B6889]">
                  এখনো কোনো শিক্ষার্থী যুক্ত হয়নি। কেউ WhatsApp ফর্ম পূরণ করলে অথবা আপনি ওপর থেকে যুক্ত করলেই এখানে তালিকা দেখা যাবে।
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#DDD4F9] bg-[#EEF5FF]/60 text-[#000B7F]">
                        <th className="px-5 py-3.5 font-semibold">শিক্ষার্থী</th>
                        <th className="px-5 py-3.5 font-semibold">মোবাইল</th>
                        <th className="px-5 py-3.5 font-semibold">শ্রেণি ও প্যাকেজ</th>
                        <th className="px-5 py-3.5 font-semibold">অ্যাক্সেস স্ট্যাটাস</th>
                        <th className="px-5 py-3.5 font-semibold text-right">কন্ট্রোল</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DDD4F9]/60">
                      {filteredStudents.map((stu) => {
                        const isActive = stu.status === "active";
                        const isExpired = stu.status === "expired";
                        const rem = computeRemainingTime(stu.startedAtIso, stu.expiresAtIso, nowMs);
                        return (
                          <tr key={stu.id} className="hover:bg-[#FBFBFA]">
                            <td className="px-5 py-4">
                              <div className="text-sm font-semibold text-[#000B7F]">
                                {stu.name}
                              </div>
                              <div className="font-mono-code text-[11px] text-[#6B6889]">
                                {stu.id} · {stu.createdAt}
                              </div>
                            </td>
                            <td className="font-mono-code px-5 py-4 font-medium text-[#17152F]">
                              <div>{stu.phone}</div>
                              {stu.password && (
                                <div className="mt-0.5 text-[11px] font-bold text-[#0047BB]">
                                  পাস: {stu.password}
                                </div>
                              )}
                            </td>
                            <td className="px-5 py-4">
                              <div className="font-semibold text-[#000B7F]">
                                {stu.studentClass}
                              </div>
                              <div className="text-[11px] text-[#6B6889]">{stu.plan}</div>
                            </td>
                            <td className="px-5 py-4">
                              <div className="space-y-1">
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${
                                    isActive
                                      ? "bg-[#CBF36A] text-[#2F6855]"
                                      : isExpired
                                      ? "bg-red-100 text-red-700"
                                      : "bg-[#FFF0D9] text-[#000B7F]"
                                  }`}
                                >
                                  <span
                                    className={`h-1.5 w-1.5 rounded-full ${
                                      isActive
                                        ? "bg-[#2F6855]"
                                        : isExpired
                                        ? "bg-red-600"
                                        : "bg-[#FFAD32]"
                                    }`}
                                  />
                                  <span>
                                    {isActive
                                      ? "অ্যাক্সেস চালু (ON)"
                                      : isExpired
                                      ? "মেয়াদ শেষ (AUTO OFF)"
                                      : "অপেক্ষমাণ (OFF)"}
                                  </span>
                                </span>
                                {isActive && !rem.expired && (
                                  <div className="font-mono-code flex items-center gap-1 text-[10px] font-semibold text-[#0047BB]">
                                    <Clock className="h-3 w-3" />
                                    <span>
                                      {rem.days}দি {String(rem.hours).padStart(2, "0")}ঘ:
                                      {String(rem.minutes).padStart(2, "0")}মি:
                                      {String(rem.seconds).padStart(2, "0")}সে বাকি
                                    </span>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => toggleStudentAccess(stu.id)}
                                  className={`rounded-full px-3.5 py-1.5 text-[11px] font-bold transition-all ${
                                    isActive
                                      ? "border border-[#C2CDFF] bg-white text-[#000B7F] hover:bg-[#FFF0D9]"
                                      : "bg-[#000B7F] text-[#CBF36A] hover:bg-[#0047BB]"
                                  }`}
                                >
                                  {isActive ? "অ্যাক্সেস বন্ধ করুন" : "অ্যাক্সেস চালু করুন"}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => notifyStudentWhatsApp(stu)}
                                  title="WhatsApp-এ মেসেজ দিন"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#E9FDB6] text-[#2F6855] hover:bg-[#CBF36A]"
                                >
                                  <MessageCircle className="h-3.5 w-3.5" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => deleteStudent(stu.id)}
                                  title="মুছে ফেলুন"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#EEF5FF] text-[#6B6889] hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 2: YOUTUBE UNLISTED & VIDEO MANAGER */}
        {activeTab === "videos" && (
          <div className="space-y-6">
            <section>
              <input
                ref={inputRef}
                type="file"
                multiple
                accept=".mp4,.webm,.mov,.vtt,.json"
                className="hidden"
                onChange={(e) => handleBatchUpload(e.target.files)}
              />
              <div
                onClick={() => inputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleBatchUpload(e.dataTransfer.files);
                }}
                className="flex cursor-pointer flex-col items-center justify-center rounded-[24px] border-2 border-dashed border-[#C2CDFF] bg-[#EEF5FF]/60 px-6 py-8 text-center transition-colors hover:bg-white"
              >
                <CloudUpload className="mb-2 h-6 w-6 text-[#0096FF]" />
                <div className="text-sm font-semibold text-[#000B7F]">
                  {uploading ? "আপলোড হচ্ছে..." : "লোকাল MP4 / VTT / JSON ফাইল ড্রপ করুন"}
                </div>
              </div>

              {report && (
                <div className="mt-4 space-y-1.5 rounded-[20px] border border-[#C2CDFF] bg-white p-4 text-xs">
                  {report.accepted.map((a, i) => (
                    <div key={i} className="flex items-center gap-2 text-[#2F6855]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>
                        {a.filename} → {a.lesson_id}
                      </span>
                    </div>
                  ))}
                  {report.rejected.map((r, i) => (
                    <div key={i} className="flex items-center gap-2 text-red-600">
                      <XCircle className="h-3.5 w-3.5" />
                      <span>
                        {r.filename} — {r.reason}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="overflow-hidden rounded-[24px] border border-[#C2CDFF]/70 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#DDD4F9] bg-[#EEF5FF]/60 text-[#000B7F]">
                      <th className="px-4 py-3 font-semibold">আইডি</th>
                      <th className="px-4 py-3 font-semibold">অধ্যায় ও পাঠ</th>
                      <th className="px-4 py-3 font-semibold">YouTube Unlisted লিংক / ID</th>
                      <th className="px-4 py-3 font-semibold">স্ট্যাটাস</th>
                      <th className="px-4 py-3 font-semibold">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDD4F9]/60">
                    {flat.map(({ ch, l }) => (
                      <tr key={l.id} className="hover:bg-[#FBFBFA]">
                        <td className="font-mono-code whitespace-nowrap px-4 py-3 text-[#6B6889]">
                          {l.id}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-[#000B7F]">{l.title}</div>
                          <div className="text-[11px] text-[#6B6889]">
                            অধ্যায় {ch.number}: {ch.title}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={ytInputs[l.id] || ""}
                              onChange={(e) =>
                                setYtInputs((prev) => ({ ...prev, [l.id]: e.target.value }))
                              }
                              placeholder={l.video_url || "https://youtu.be/... বা Video ID"}
                              className="w-52 rounded-full border border-[#C2CDFF] bg-white px-3 py-1.5 text-xs outline-none focus:border-[#0096FF]"
                            />
                            <button
                              type="button"
                              onClick={() => saveYouTubeLink(l.id)}
                              className="inline-flex items-center gap-1 rounded-full bg-[#0096FF] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#0047BB]"
                            >
                              <Link2 className="h-3 w-3" />
                              <span>যুক্ত</span>
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-[#EEF5FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#000B7F]">
                            {l.status}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => patchStatus(l.id, "published")}
                              className="rounded-full bg-[#000B7F] px-3 py-1 text-[11px] font-semibold text-white"
                            >
                              প্রকাশ
                            </button>
                            <button
                              type="button"
                              onClick={() => patchStatus(l.id, "scheduled")}
                              className="rounded-full border border-[#C2CDFF] bg-white px-3 py-1 text-[11px] font-semibold text-[#000B7F]"
                            >
                              শিডিউল
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: USER FEEDBACK & REVIEWS INBOX */}
        {activeTab === "feedback" && (
          <section className="rounded-[24px] border border-[#C2CDFF]/70 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="ymh-eyebrow">ইউজার ফিডব্যাক ও রিভিউ</span>
                <h2 className="mt-1 text-lg font-bold text-[#000B7F]">
                  জমা পড়া মতামত ({feedbacks.length}টি)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  fetch("/api/feedback", { cache: "no-store" })
                    .then((r) => (r.ok ? r.json() : null))
                    .then((data) => {
                      if (Array.isArray(data?.items)) setFeedbacks(data.items);
                    })
                    .catch(() => {});
                }}
                className="rounded-full border border-[#C2CDFF] bg-[#EEF5FF] px-4 py-1.5 text-xs font-bold text-[#000B7F] hover:bg-[#CBF36A]"
              >
                রিফ্রেশ করুন
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {feedbacks.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-[#C2CDFF] bg-[#FBFBFA] p-6 text-center text-sm text-[#6B6889]">
                  এখনো কোনো ইউজার ফিডব্যাক জমা পড়েনি।
                </p>
              ) : (
                feedbacks.map((fb) => (
                  <div
                    key={fb.id}
                    className="rounded-2xl border border-[#C2CDFF]/70 bg-[#FBFBFA] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[#000B7F]">{fb.name}</span>
                          <span className="rounded-full bg-[#EEF5FF] px-2.5 py-0.5 text-[10px] font-bold text-[#0047BB]">
                            {fb.student_class}
                          </span>
                          <span className="rounded-full bg-[#FFF0D9] px-2.5 py-0.5 text-[10px] font-bold text-[#9A4B00]">
                            ★ {fb.rating}/5
                          </span>
                          {fb.favorite_part && (
                            <span className="rounded-full bg-[#E9FDB6] px-2.5 py-0.5 text-[10px] font-bold text-[#2F6855]">
                              {fb.favorite_part}
                            </span>
                          )}
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-[#17152F]">
                          {fb.message}
                        </p>
                        <div className="mt-1.5 text-[10px] text-[#6B6889]">
                          {new Date(fb.created_at).toLocaleString("bn-BD")} •{" "}
                          {fb.source === "welcome_modal" ? "ওয়েলকাম মোডাল" : "হোমপেজ ফর্ম"}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/feedback?id=${encodeURIComponent(fb.id)}`, {
                            method: "DELETE",
                          }).catch(() => {});
                          setFeedbacks((prev) => prev.filter((item) => item.id !== fb.id));
                        }}
                        className="rounded-full border border-[#EF4444]/30 bg-white px-3 py-1 text-[11px] font-semibold text-[#DC2626] hover:bg-[#FEF2F2]"
                      >
                        মুছুন
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* TAB 4: DOUBTS QUEUE */}
        {activeTab === "doubts" && (
          <section className="rounded-[24px] border border-[#C2CDFF]/70 bg-white p-6">
            <span className="ymh-eyebrow">প্রশ্নোত্তর কিউ</span>
            <div className="mt-4 space-y-3">
              {doubts.length === 0 ? (
                <p className="text-sm text-[#6B6889]">এখনো কোনো প্রশ্ন জমা পড়েনি।</p>
              ) : (
                doubts.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-2xl border border-[#C2CDFF]/70 bg-[#FBFBFA] p-4 text-sm"
                  >
                    <div className="font-semibold text-[#000B7F]">{d.text}</div>
                    {d.answer ? (
                      <div className="mt-2 text-[#2F6855]">উত্তর: {d.answer}</div>
                    ) : (
                      <div className="mt-3 flex gap-2">
                        <input
                          type="text"
                          value={answers[d.id] || ""}
                          onChange={(e) =>
                            setAnswers((prev) => ({ ...prev, [d.id]: e.target.value }))
                          }
                          placeholder="উত্তর লিখুন..."
                          className="w-full rounded-full border border-[#C2CDFF] bg-white px-4 py-1.5 text-xs outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => submitAnswer(d.id)}
                          className="ymh-btn-primary h-8 px-4 text-xs"
                        >
                          উত্তর দিন
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
