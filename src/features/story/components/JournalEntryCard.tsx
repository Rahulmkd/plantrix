"use client";

import { motion } from "framer-motion";
import { CalendarDays, Eye, Pencil, Trash2 } from "lucide-react";
import { IJournalEntry } from "../types/journal-entry.types";
import { formatJournalDate } from "../utils/journal-entry.utils";

interface JournalEntryCardProps {
  entry: IJournalEntry;
  index: number;
  onView: (entry: IJournalEntry) => void;
  onEdit: (entry: IJournalEntry) => void;
  onDelete: (entry: IJournalEntry) => void;
}

export function JournalEntryCard({
  entry,
  index,
  onView,
  onEdit,
  onDelete,
}: JournalEntryCardProps) {
  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{
        duration: 0.25,
        delay: Math.min(index * 0.04, 0.2),
        ease: "easeOut",
      }}
      className="group flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-xl overflow-hidden hover:border-violet-500/30 hover:bg-white/[0.055] transition-colors duration-200 min-w-0"
    >
      {/* Card body (click to read full entry) */}
      <button
        type="button"
        onClick={() => onView(entry)}
        className="flex-1 w-full text-left px-4 pt-4 pb-3 space-y-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500/50"
      >
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-violet-300/90 tabular-nums">
          <CalendarDays aria-hidden className="h-3.5 w-3.5 shrink-0" />
          <span>{formatJournalDate(entry.date)}</span>
        </div>

        <h3 className="text-sm font-semibold text-white leading-snug line-clamp-1 break-words">
          {entry.title}
        </h3>

        <p className="text-xs text-white/55 leading-relaxed line-clamp-3 whitespace-pre-line break-words">
          {entry.description}
        </p>
      </button>

      {/* Footer actions */}
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-t border-white/[0.06]">
        <button
          type="button"
          onClick={() => onView(entry)}
          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/45 hover:text-violet-300 transition-colors cursor-pointer"
        >
          <Eye aria-hidden className="h-3.5 w-3.5" />
          <span>Read</span>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(entry)}
            aria-label={`Edit "${entry.title}"`}
            title="Edit entry"
            className="h-7 w-7 rounded-lg flex items-center justify-center text-white/40 hover:text-violet-300 hover:bg-violet-500/10 transition-colors cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(entry)}
            aria-label={`Delete "${entry.title}"`}
            title="Delete entry"
            className="h-7 w-7 rounded-lg flex items-center justify-center text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
