"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, CheckCircle2, X } from "lucide-react";
import {
  ALL_CHAPTER_CHEATSHEETS,
  getCheatSheetForChapter,
} from "@/lib/study-toolkit-data";

interface FormulaCheatSheetModalProps {
  open: boolean;
  onClose: () => void;
  initialChapterNumber?: number;
}

export function FormulaCheatSheetModal({
  open,
  onClose,
  initialChapterNumber = 1,
}: FormulaCheatSheetModalProps) {
  const [selectedChapter, setSelectedChapter] = useState<number>(initialChapterNumber);

  useEffect(() => {
    if (open) {
      setSelectedChapter(initialChapterNumber);
    }
  }, [open, initialChapterNumber]);

  const currentSheet = getCheatSheetForChapter(selectedChapter);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#000B7F]/60 p-3 backdrop-blur-xs sm:p-5"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-[26px] border border-[#C2CDFF] bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[#E5E9FA] bg-[#F4F7FC] px-5 py-4 sm:px-7">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CBF36A] px-3 py-1 text-[11px] font-bold text-[#000B7F]">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>সকল অধ্যায়ের সূত্র চিট-শিট</span>
                </span>
                <h3 className="mt-2 text-lg font-bold text-[#000B7F] sm:text-xl">
                  অধ্যায় {currentSheet.chapterNumber}: {currentSheet.chapterTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#C2CDFF] bg-white p-2 text-[#000B7F] hover:bg-[#EEF5FF]"
                aria-label="বন্ধ করুন"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Chapter Selector Strip (Chapters 1-17) */}
            <div className="border-b border-[#E5E9FA] bg-white px-4 py-3 sm:px-7">
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {ALL_CHAPTER_CHEATSHEETS.map((ch) => {
                  const active = ch.chapterNumber === selectedChapter;
                  return (
                    <button
                      key={ch.chapterNumber}
                      type="button"
                      onClick={() => setSelectedChapter(ch.chapterNumber)}
                      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                        active
                          ? "bg-[#000B7F] text-[#CBF36A]"
                          : "border border-[#E5E9FA] bg-[#FBFBFA] text-[#000B7F]/75 hover:border-[#0096FF] hover:text-[#000B7F]"
                      }`}
                    >
                      অধ্যায় {ch.chapterNumber}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Formula Groups */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7">
              {currentSheet.groups.map((group) => (
                <div key={group.title} className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-[#000B7F]">{group.title}</h4>
                    <span className="rounded-full bg-[#EEF5FF] px-2.5 py-0.5 text-[10px] font-bold text-[#0047BB]">
                      {group.badge}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {group.formulas.map((f, i) => (
                      <div
                        key={i}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E9FA] bg-[#FBFBFA] px-3.5 py-3"
                      >
                        <span className="font-mono-code text-xs font-bold text-[#000B7F] sm:text-sm">
                          {f.expr}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#6B6889] ring-1 ring-[#E5E9FA]">
                          <CheckCircle2 className="h-3 w-3 text-[#0096FF]" />
                          {f.useCase}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
