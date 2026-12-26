"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { MAX_TARGET_YEAR, MIN_TARGET_YEAR } from "../utils/vision-board.utils";

interface YearPickerProps {
  id?: string;
  value: number;
  onChange: (year: number) => void;
  minYear?: number;
  maxYear?: number;
  disabled?: boolean;
}

const YEARS_PER_PAGE = 12;

function getPageStart(year: number): number {
  return Math.floor(year / YEARS_PER_PAGE) * YEARS_PER_PAGE;
}

export function YearPicker({
  id,
  value,
  onChange,
  minYear = MIN_TARGET_YEAR,
  maxYear = MAX_TARGET_YEAR,
  disabled = false,
}: YearPickerProps) {
  const currentYear = new Date().getFullYear();
  const [open, setOpen] = useState(false);
  const [pageStart, setPageStart] = useState(() => getPageStart(value));
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width: number;
    openUp: boolean;
  } | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const estimatedHeight = 236;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < estimatedHeight && rect.top > estimatedHeight;
    const width = Math.max(rect.width, 240);
    const maxLeft = Math.max(8, window.innerWidth - width - 8);

    setCoords({
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      left: Math.min(Math.max(8, rect.left), maxLeft),
      width,
      openUp,
    });
  };

  const toggleOpen = () => {
    if (disabled) return;
    if (!open) {
      setPageStart(getPageStart(value));
      updatePosition();
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  // Close on outside click
  useEffect(() => {
    if (!open) return;

    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleReposition = () => updatePosition();

    document.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [open]);

  const years = Array.from({ length: YEARS_PER_PAGE }, (_, i) => pageStart + i);
  const canGoPrev = pageStart - 1 >= minYear;
  const canGoNext = pageStart + YEARS_PER_PAGE <= maxYear;
  const rangeLabel = `${years[0]} – ${years[years.length - 1]}`;

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        onClick={toggleOpen}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn(
          "flex h-10 w-full items-center justify-between rounded-lg border px-3 py-2 text-sm text-white",
          "bg-white/5 border-white/10 backdrop-blur-sm transition-all duration-200 cursor-pointer",
          "hover:border-white/20 hover:bg-white/[0.07]",
          "focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50",
          open && "ring-2 ring-violet-500/50 border-violet-500/50",
          "disabled:cursor-not-allowed disabled:opacity-50",
        )}
      >
        <span className="tabular-nums font-medium">{value}</span>
        <Calendar
          aria-hidden
          className={cn(
            "h-4 w-4 shrink-0 transition-colors",
            open ? "text-violet-400" : "text-white/40",
          )}
        />
      </button>

      {open &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label="Choose target year"
            style={{
              position: "fixed",
              top: coords.top,
              left: coords.left,
              width: coords.width,
              transform: coords.openUp ? "translateY(-100%)" : undefined,
            }}
            onClick={(e) => e.stopPropagation()}
            className="z-[100] rounded-xl border border-white/10 bg-[#12121b] p-3 shadow-[0_16px_48px_rgba(0,0,0,0.75)] backdrop-blur-xl"
          >
            {/* Header navigation */}
            <div className="flex items-center justify-between mb-2.5 px-1">
              <button
                type="button"
                disabled={!canGoPrev}
                onClick={() => setPageStart((prev) => prev - YEARS_PER_PAGE)}
                aria-label="Previous years"
                className="h-7 w-7 rounded-md flex items-center justify-center text-white/55 hover:text-white hover:bg-white/[0.08] disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <span className="text-xs font-semibold text-white/85 tabular-nums">
                {rangeLabel}
              </span>

              <button
                type="button"
                disabled={!canGoNext}
                onClick={() => setPageStart((prev) => prev + YEARS_PER_PAGE)}
                aria-label="Next years"
                className="h-7 w-7 rounded-md flex items-center justify-center text-white/55 hover:text-white hover:bg-white/[0.08] disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* 3x4 Calendar Year Grid */}
            <div className="grid grid-cols-3 gap-1.5">
              {years.map((yr) => {
                const isSelected = yr === value;
                const isCurrent = yr === currentYear;
                const isDisabled = yr < minYear || yr > maxYear;

                return (
                  <button
                    key={yr}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => {
                      onChange(yr);
                      setOpen(false);
                      triggerRef.current?.focus();
                    }}
                    className={cn(
                      "relative h-9 rounded-lg text-xs font-medium tabular-nums transition-all cursor-pointer",
                      "disabled:opacity-25 disabled:pointer-events-none",
                      isSelected
                        ? "bg-violet-600 text-white shadow-[0_0_12px_rgba(139,92,246,0.35)]"
                        : isCurrent
                          ? "border border-violet-500/40 bg-violet-500/10 text-violet-300 hover:bg-violet-500/20"
                          : "text-white/70 hover:text-white hover:bg-white/[0.08]",
                    )}
                  >
                    {yr}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
