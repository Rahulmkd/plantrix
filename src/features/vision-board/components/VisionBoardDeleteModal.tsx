"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Trash2, X } from "lucide-react";
import { Backdrop } from "@/components/ui/Backdrop";
import { ModalPanel } from "@/components/ui/ModalPanel";
import { Button } from "@/components/ui/button";

interface VisionBoardDeleteModalProps {
  title: string;
  targetName: string;
  description?: string;
  isDeleting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function VisionBoardDeleteModal({
  title,
  targetName,
  description,
  isDeleting,
  onConfirm,
  onClose,
}: VisionBoardDeleteModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, isDeleting]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  if (typeof document === "undefined") return null;

  return createPortal(
    <Backdrop onClick={() => !isDeleting && onClose()}>
      <ModalPanel className="max-w-sm my-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06] bg-[#0e0e16]">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-red-500/15 border border-red-500/20 flex items-center justify-center">
              <Trash2 className="h-4 w-4 text-red-400" />
            </div>
            <h3 className="text-white text-sm font-semibold leading-none">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            aria-label="Close"
            className="h-8 w-8 rounded-lg bg-white/[0.05] hover:bg-white/10 border border-white/10 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="h-3.5 w-3.5 text-white/60" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <p className="text-sm text-white/65 leading-relaxed">
            Delete{" "}
            <span className="font-semibold text-white">
              &ldquo;{targetName}&rdquo;
            </span>
            ? {description ?? "This action cannot be undone."}
          </p>

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-10 cursor-pointer"
              onClick={onClose}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="flex-1 h-10 cursor-pointer"
              onClick={onConfirm}
              loading={isDeleting}
            >
              Delete
            </Button>
          </div>
        </div>
      </ModalPanel>
    </Backdrop>,
    document.body,
  );
}
