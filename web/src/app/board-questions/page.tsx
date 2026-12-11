"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Lock, MessageCircle } from "lucide-react";
import { EASE_PREMIUM, ScrollProgressBar } from "@/components/MotionPrimitives";
import { Navbar } from "@/components/Navbar";
import { UpgradeModal } from "@/components/UpgradeModal";

export default function BoardQuestionsPage() {
  const [enrollOpen, setEnrollOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#17152F]">
      <ScrollProgressBar />
      <Navbar />
      <UpgradeModal
        open={enrollOpen}
        onClose={() => setEnrollOpen(false)}
        triggerReason="locked_lesson"
      />

      <main className="mx-auto flex max-w-3xl flex-col items-center justify-center px-6 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_PREMIUM }}
          className="w-full rounded-[32px] bg-[#000B7F] p-10 text-[#EEF5FF] sm:p-14"
        >
          <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#CBF36A] text-[#000B7F]">
            <Lock className="h-7 w-7" />
          </div>

          <h1 className="mt-6 text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
            বোর্ড প্রশ্ন সেকশনটি বর্তমানে লক করা রয়েছে
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#EEF5FF]/80">
            এই সেকশনটি শুধুমাত্র অনুমোদিত শিক্ষার্থীদের জন্য শীঘ্রই উন্মুক্ত করা হবে। এখনই অধ্যায় ৩-এর ফ্রি ক্লাসগুলো দেখতে পারেন অথবা ৳১,৮০০ বার্ষিক কোর্সে ভর্তি হতে পারেন।
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/course?chapter=ssc-math-c03" className="ymh-btn-lime">
              <span>ফ্রি অধ্যায় ৩ দেখুন</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setEnrollOpen(true)}
              className="ymh-btn-primary"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp-এ ভর্তি হোন</span>
            </button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
