"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { LayoutDashboard, LogIn, MessageCircle } from "lucide-react";
import { UpgradeModal } from "@/components/UpgradeModal";
import { getStudentSession, type StudentSession } from "@/lib/student-auth";
import { useShowPricing } from "@/lib/use-site-settings";

const NAV_LINKS = [
  { href: "/#free-preview", label: "ফ্রি ক্লাস", color: "#0096FF" },
  { href: "/#curriculum", label: "পাঠ্যক্রম", color: "#CBF36A" },
  { href: "/about", label: "আমাদের সম্পর্কে", color: "#5F69E1" },
];

export function Navbar() {
  const pathname = usePathname();
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [studentSession, setStudentSession] = useState<StudentSession | null>(null);
  const showPricing = useShowPricing();

  useEffect(() => {
    setStudentSession(getStudentSession());
  }, [pathname]);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > 140 && y > lastY + 10) setHidden(true);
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

      {/* Spacer for fixed header */}
      <div className="h-[58px] lg:h-[104px]" />

      {/* MOBILE: Ultra-clean edge-to-edge slim app bar (works with MobileBottomNav) */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[#C2CDFF]/55 bg-[#FBFBFA]/95 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex h-[58px] max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-8 w-8 overflow-hidden rounded-full border-2 border-[#0096FF] bg-[#000B7F]">
              <img
                src="/brand/robo-razeen-wave.jpg"
                alt="Robo Razeen"
                className="h-full w-full object-cover"
              />
            </span>
            <div className="leading-none">
              <div className="text-[15px] font-bold tracking-[-0.02em] text-[#000B7F]">
                Robo Razeen
              </div>
              <div className="mt-0.5 text-[10px] font-medium text-[#6B6889]">
                মাধ্যমিক গণিত
              </div>
            </div>
          </Link>

          {studentSession ? (
            <Link
              href="/student"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#CBF36A] px-3.5 text-xs font-bold text-[#000B7F]"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-[#2F6855]" />
              <span>ড্যাশবোর্ড</span>
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex h-9 items-center gap-1 rounded-full bg-[#EEF5FF] px-3.5 text-xs font-bold text-[#000B7F] active:scale-95"
              >
                <LogIn className="h-3.5 w-3.5 text-[#0047BB]" />
                <span>লগইন</span>
              </Link>
              {showPricing && (
                <button
                  type="button"
                  onClick={() => setEnrollOpen(true)}
                  className="inline-flex h-9 items-center gap-1 rounded-full bg-[#000B7F] px-3.5 text-xs font-bold text-[#CBF36A] active:scale-95"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>ভর্তি হোন</span>
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* DESKTOP: Signature Floating Asymmetric Pill Navbar */}
      <motion.header
        initial={false}
        animate={{ y: hidden ? -120 : 0, opacity: hidden ? 0 : 1 }}
        transition={{ duration: 0.32, ease: [0.38, 0.02, 0.2, 1] }}
        className="pointer-events-none fixed inset-x-0 top-0 z-40 hidden px-6 pt-5 lg:block"
      >
        <nav className="ymh-nav-shell pointer-events-auto mx-auto flex h-[74px] max-w-[1060px] items-center justify-between gap-6 px-8">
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

          <div className="flex items-center gap-9">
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

          <div className="flex items-center gap-2.5">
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
                {showPricing && (
                  <button
                    type="button"
                    onClick={() => setEnrollOpen(true)}
                    className="ymh-btn-outline h-[42px] px-5 text-[13px]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#0096FF]" />
                    <span>ভর্তি হোন</span>
                  </button>
                )}
              </>
            )}
          </div>
        </nav>
      </motion.header>
    </>
  );
}
