"use client";

import { Plus, Sparkles } from "lucide-react";

interface TodayStoryHeaderProps {
  isLoading: boolean;
  entryCount: number;
  onAddStory?: () => void;
}

export function TodayStoryHeader({
  isLoading,
  entryCount,
  onAddStory,
}: TodayStoryHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 min-w-0">
        <div className="h-7 w-7 rounded-lg bg-violet-500/15 border border-violet-500/20 flex items-center justify-center shrink-0">
          <Sparkles aria-hidden className="h-3.5 w-3.5 text-violet-400" />
        </div>
        <div className="min-w-0">
          <h2 className="text-white text-sm font-semibold leading-none">
            Today&apos;s Story
          </h2>
          <p className="text-white/35 text-[10px] mt-0.5 tabular-nums">
            {isLoading
              ? "Loading…"
              : entryCount > 0
                ? `${entryCount} entr${entryCount === 1 ? "y" : "ies"} · newest first`
                : "No entries yet"}
          </p>
        </div>
      </div>

      {onAddStory && (
        <button
          type="button"
          onClick={onAddStory}
          className="inline-flex shrink-0 items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium text-violet-300 bg-violet-500/10 border border-violet-500/20 hover:bg-violet-500/15 transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60"
        >
          <Plus aria-hidden className="h-3.5 w-3.5" />
          <span>Add Story</span>
        </button>
      )}
    </div>
  );
}
