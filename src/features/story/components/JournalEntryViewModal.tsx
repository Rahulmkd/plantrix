"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, Pencil, Trash2, X } from "lucide-react";
import { Backdrop } from "@/components/ui/Backdrop";
import { ModalPanel } from "@/components/ui/ModalPanel";
import { Button } from "@/components/ui/button";
import { IJournalEntry } from "../types/journal-entry.types";
import { formatJournalDate } from "../utils/journal-entry.utils";

interface JournalEntryViewModalProps {
  entry: IJournalEntry;
  onEdit: (entry: IJournalEntry) => void;
  onDelete: (entry: IJournalEntry) => void;
  onClose: () => void;
}

export function JournalEntryViewModal({
  entry,
  onEdit,
  onDelete,
  onClose,
}: JournalEntryViewModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  if (typeof document === "undefined") return null;

  return createPortal(
    <Backdrop onClick={onClose}>
      <ModalPanel className="max-w-lg my-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-white/[0.06] bg-[#0e0e16]">
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-violet-300/90 tabular-nums">
              <CalendarDays aria-hidden className="h-3.5 w-3.5 shrink-0" />
              <span>{formatJournalDate(entry.date)}</span>
            </div>
            <h3 className="text-white text-base sm:text-lg font-semibold leading-snug break-words">
              {entry.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="h-8 w-8 shrink-0 rounded-lg bg-white/[0.05] hover:bg-white/10 border border-white/10 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5 text-white/60" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 max-h-[60vh] overflow-y-auto">
          <p className="text-sm text-white/75 leading-relaxed whitespace-pre-line break-words">
            {entry.description}
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-t border-white/[0.06] bg-[#0e0e16]">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9 px-3 cursor-pointer"
              onClick={() => {
                onClose();
                onEdit(entry);
              }}
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-9 px-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 cursor-pointer"
              onClick={() => {
                onClose();
                onDelete(entry);
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </Button>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 px-4 cursor-pointer"
            onClick={onClose}
          >
            Close
          </Button>
        </div>
      </ModalPanel>
    </Backdrop>,
    document.body,
  );
}
