"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, FolderKanban } from "lucide-react";
import { cn } from "@/lib/utils";
import { getCategoryBadgeClass } from "../utils/wishlist.utils";

interface WishlistCategorySelectProps {
  id?: string;
  value: string;
  categories: string[];
  onChange: (value: string) => void;
  /** Optional "All Categories" row used by the filter bar. */
  includeAllOption?: boolean;
  /** "inline" expands in-flow (safe inside scrollable modals); "popover" floats. */
  placement?: "inline" | "popover";
  className?: string;
  ariaLabel?: string;
}

export function WishlistCategorySelect({
  id,
  value,
  categories,
  onChange,
  includeAllOption = false,
  placement = "popover",
  className,
  ariaLabel,
}: WishlistCategorySelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [open]);

  const displayLabel =
    includeAllOption && value === "All"
      ? "All Categories"
      : value || "Select category";

  const handleSelect = (next: string) => {
    onChange(next);
    setOpen(false);
  };

  const menuContent = (
    <div className="rounded-xl border border-white/10 bg-[#12121b] shadow-[0_16px_40px_rgba(0,0,0,0.55)] overflow-hidden">
      <div
        role="listbox"
        aria-label={ariaLabel ?? "Category options"}
        className="p-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5"
      >
        {includeAllOption && (
          <button
            type="button"
            role="option"
            aria-selected={value === "All"}
            onClick={() => handleSelect("All")}
            className={cn(
              "sm:col-span-2 w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs border transition-all cursor-pointer text-left",
              value === "All"
                ? "bg-violet-500/15 border-violet-500/40 text-violet-200 font-medium"
                : "border-white/[0.06] bg-white/[0.02] text-white/70 hover:bg-white/[0.06] hover:border-white/15 hover:text-white",
            )}
          >
            <span className="truncate">All Categories</span>
            {value === "All" && (
              <Check className="h-3.5 w-3.5 text-violet-400 shrink-0" />
            )}
          </button>
        )}

        {categories.map((cat) => {
          const selected = value === cat;
          const badgeClass = getCategoryBadgeClass(cat);
          // Reuse the text color class to tint the dot indicator cleanly.
          const textColor =
            badgeClass.split(" ").find((c) => c.startsWith("text-")) ??
            "text-white/50";

          return (
            <button
              key={cat}
              type="button"
              role="option"
              aria-selected={selected}
              onClick={() => handleSelect(cat)}
              className={cn(
                "w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs border transition-all cursor-pointer text-left",
                selected
                  ? "bg-violet-500/15 border-violet-500/40 text-white font-medium"
                  : "border-white/[0.06] bg-white/[0.02] text-white/75 hover:bg-white/[0.06] hover:border-white/15 hover:text-white",
              )}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  aria-hidden
                  className={cn("h-2 w-2 rounded-full bg-current shrink-0", textColor)}
                />
                <span className="truncate">{cat}</span>
              </span>
              {selected && (
                <Check className="h-3.5 w-3.5 text-violet-400 shrink-0" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "w-full h-10 rounded-xl border px-3 flex items-center justify-between gap-2 text-xs transition-all cursor-pointer",
          open
            ? "border-violet-500/60 bg-white/[0.07] ring-1 ring-violet-500/30 text-white"
            : "border-white/10 bg-white/[0.04] hover:border-white/20 text-white/85",
        )}
      >
        <span className="flex items-center gap-2 min-w-0">
          <FolderKanban className="h-3.5 w-3.5 text-white/35 shrink-0" />
          <span className={cn("truncate", !value && !includeAllOption && "text-white/40")}>
            {displayLabel}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-white/40 shrink-0 transition-transform duration-200",
            open && "rotate-180 text-violet-300",
          )}
        />
      </button>

      <AnimatePresence initial={false}>
        {open &&
          (placement === "popover" ? (
            <motion.div
              key="cat-popover"
              initial={{ opacity: 0, y: -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.14, ease: "easeOut" }}
              className="absolute right-0 mt-1.5 z-40 w-full sm:w-[360px]"
            >
              {menuContent}
            </motion.div>
          ) : (
            <motion.div
              key="cat-inline"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="overflow-hidden mt-2"
            >
              {menuContent}
            </motion.div>
          ))}
      </AnimatePresence>
    </div>
  );
}
