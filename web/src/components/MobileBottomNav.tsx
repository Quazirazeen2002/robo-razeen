"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Home, Info, LayoutDashboard, LogIn } from "lucide-react";
import { getStudentSession } from "@/lib/student-auth";

export function MobileBottomNav() {
  const pathname = usePathname();
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    setLoggedIn(Boolean(getStudentSession()));
  }, [pathname]);

  // Hide on admin page so admin has full viewport
  if (pathname?.startsWith("/admin")) return null;

  const items = [
    { href: "/", label: "হোম", icon: Home, active: pathname === "/" },
    {
      href: "/course?chapter=ssc-math-c03",
      label: "অধ্যায় ৩",
      icon: BookOpen,
      active: pathname === "/course",
    },
    { href: "/about", label: "সম্পর্কে", icon: Info, active: pathname === "/about" },
    loggedIn
      ? {
          href: "/student",
          label: "ড্যাশবোর্ড",
          icon: LayoutDashboard,
          active: pathname === "/student",
        }
      : {
          href: "/login",
          label: "লগইন",
          icon: LogIn,
          active: pathname === "/login",
        },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#C2CDFF]/70 bg-[#FBFBFA]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 px-2 py-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-semibold transition-colors active:scale-95 ${
                item.active
                  ? "bg-[#EEF5FF] text-[#000B7F]"
                  : "text-[#6B6889] hover:text-[#000B7F]"
              }`}
            >
              <Icon
                className={`h-[18px] w-[18px] ${
                  item.active ? "text-[#0096FF]" : "text-[#6B6889]"
                }`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
