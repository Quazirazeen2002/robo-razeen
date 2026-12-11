"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard, LogIn, Menu, MessageCircle, X } from "lucide-react";
import { UpgradeModal } from "@/components/UpgradeModal";
import { getStudentSession, type StudentSession } from "@/lib/student-auth";

const NAV_LINKS = [
  { href: "/#free-preview", label: "ফ্রি ক্লাস", color: "#0096FF" },
  { href: "/#curriculum", label: "পাঠ্যক্রম", color: "#CBF36A" },
  { href: "/about", label: "আমাদের সম্পর্কে", color: "#5F69E1" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [studentSession, setStudentSession] = useState<StudentSession | null>(null);

  useEffect(() => {
    setStudentSession(getStudentSession());
  }, [pathname]);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > 110 && y > lastY + 8) setHidden(true);
      else if (y < lastY - 6 || y < 60) setHidden(false);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <UpgradeModal
        open={enrollOpen}
        onClose={() => setEnrollOpen(false)}
        triggerReason="pricing"
      />

      {/* Spacer for fixed floating navbar */}
      <div className="h-[78px] sm:h-[104px]" />

      <motion.header
        initial={false}
        animate={{ y: hidden ? -120 : 0, opacity: hidden ? 0 : 1 }}
        transition={{ duration: 0.32, ease: [0.38, 0.02, 0.2, 1] }}
        className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-5"
      >
        <nav className="ymh-nav-shell pointer-events-auto mx-auto flex h-[60px] max-w-[1060px] items-center justify-between gap-3 px-4 sm:h-[74px] sm:gap-6 sm:px-8">
          {/* Left: Robo Razeen Emblem + Brand */}
          <Link href="/" className="group flex items-center gap-3">
            <span className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-[#0096FF] bg-[#000B7F] transition-transform duration-300 group-hover:scale-105">
              <img
                src="/brand/robo-razeen-wave.jpg"
                alt="Robo Razeen"
                className="h-full w-full object-cover"
              />
            </span>
            <div className="flex flex-col leading-none">
              <span className="text-[16px] font-bold tracking-[-0.02em] text-[#000B7F]">
                Robo Razeen
              </span>
              <span className="mt-0.5 text-[11px] font-medium text-[#6B6889]">
                মাধ্যমিক গণিত
              </span>
            </div>
          </Link>

          {/* Center: Clean Sentence-Case Links with Rising Organic Blob */}
          <div className="hidden items-center gap-9 lg:flex">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/#curriculum"
                  ? pathname === "/course"
                  : pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group relative flex flex-col items-center py-2 text-[14px] font-semibold text-[#17152F] transition-colors hover:text-[#000B7F]"
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: item.color }}
                    className={`pointer-events-none absolute -bottom-1 h-[9px] w-[14px] rounded-[50%_50%_40%_60%/60%_40%_60%_40%] transition-all duration-300 ease-[cubic-bezier(0.34,1.28,0.64,1)] ${
                      active
                        ? "translate-y-0 scale-100 opacity-100"
                        : "translate-y-3 scale-50 opacity-0 group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100"
                    }`}
                  />
                </Link>
              );
            })}
          </div>

          {/* Right: Student Login / Dashboard + WhatsApp Enrollment */}
          <div className="hidden items-center gap-2.5 lg:flex">
            {studentSession ? (
              <Link href="/student" className="ymh-btn-lime h-[42px] px-5 text-[13px]">
                <LayoutDashboard className="h-4 w-4 text-[#2F6855]" />
                <span>আমার ড্যাশবোর্ড</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex h-[42px] items-center gap-1.5 rounded-full bg-[#EEF5FF] px-4 text-[13px] font-semibold text-[#000B7F] transition-colors hover:bg-[#D6DDFB]"
                >
                  <LogIn className="h-3.5 w-3.5 text-[#0047BB]" />
                  <span>লগইন</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setEnrollOpen(true)}
                  className="ymh-btn-outline h-[42px] px-5 text-[13px]"
                >
                  <MessageCircle className="h-4 w-4 text-[#0096FF]" />
                  <span>ভর্তি হোন</span>
                </button>
              </>
            )}
          </div>

          {/* Mobile Quick Enroll + Hamburger */}
          <div className="flex items-center gap-2 lg:hidden">
            {!studentSession && (
              <button
                type="button"
                onClick={() => setEnrollOpen(true)}
                className="inline-flex h-9 items-center gap-1 rounded-full bg-[#CBF36A] px-3.5 text-xs font-bold text-[#000B7F] active:scale-95"
              >
                <span>ভর্তি হোন</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C2CDFF] bg-white text-[#000B7F]"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto mx-auto mt-2.5 max-w-[1060px] rounded-[22px] border border-[#C2CDFF] bg-[#FBFBFA] p-4 shadow-lg lg:hidden"
            >
              <div className="space-y-1">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold text-[#000B7F] hover:bg-[#EEF5FF]"
                  >
                    <span>{item.label}</span>
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                  </Link>
                ))}
                {studentSession ? (
                  <Link
                    href="/student"
                    onClick={() => setMobileOpen(false)}
                    className="ymh-btn-lime mt-2 w-full"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#2F6855]" />
                    <span>আমার ড্যাশবোর্ড</span>
                  </Link>
                ) : (
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="ymh-btn-outline w-full text-xs"
                    >
                      <LogIn className="h-3.5 w-3.5 text-[#0096FF]" />
                      <span>লগইন</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        setEnrollOpen(true);
                      }}
                      className="ymh-btn-lime w-full text-xs"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#2F6855]" />
                      <span>ভর্তি হোন</span>
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}
