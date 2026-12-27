"use client";

/* -------------------------------------------------------------------------- */
/*                            DASHBOARD STORY CARD                            */
/* -------------------------------------------------------------------------- */

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, Circle, ScrollText } from "lucide-react";
import { ROUTES } from "@/constants/constants";
import { cn } from "@/lib/utils";
import { useGetJournalEntriesQuery } from "@/features/story/services/journal-entry.service";
import { useGetJournalsQuery } from "@/features/story/services/ai.service";
import { MiniScoreRing } from "@/features/story/components/MiniScoreRing";
import { formatJournalDate } from "@/features/story/utils/journal-entry.utils";
import {
  formatStoryDate,
  formatStoryTime,
  getStoryScoreLabel,
} from "@/features/story/utils/today-story.utils";

export function DashboardStoryCard() {
  const {
    data: journalEntries,
    isLoading: isLoadingEntries,
    isError: isErrorEntries,
    refetch: refetchEntries,
  } = useGetJournalEntriesQuery();
  const {
    data: journals,
    isLoading: isLoadingAi,
    isError: isErrorAi,
    refetch: refetchAi,
  } = useGetJournalsQuery();

  const personalEntries = journalEntries ?? [];
  const latestEntry = personalEntries[0] ?? null;
  const secondEntry = personalEntries[1] ?? null;

  const aiEntries = journals ?? [];
  const latestAi = aiEntries[0] ?? null;

  const isLoading = isLoadingEntries && isLoadingAi;
  const isError = isErrorEntries && isErrorAi;

  const badgeClass =
    latestAi && latestAi.productivityScore >= 75
      ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
      : latestAi && latestAi.productivityScore >= 50
        ? "text-violet-400 bg-violet-500/10 border-violet-500/20"
        : "text-red-400 bg-red-500/10 border-red-500/20";

  const subtitle = isLoading
    ? "Loading…"
    : personalEntries.length === 0 && aiEntries.length === 0
      ? "Journal & daily reflections"
      : `${personalEntries.length} journal · ${aiEntries.length} AI`;

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.26, ease: "easeOut" }}
      aria-labelledby="dashboard-story-heading"
      className="flex h-full min-w-0 flex-col rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5 sm:col-span-2 lg:col-span-1"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-lg bg-violet-500/15 border border-violet-500/20 flex items-center justify-center shrink-0">
            <ScrollText aria-hidden className="h-4 w-4 text-violet-400" />
          </div>
          <div className="min-w-0">
            <h2
              id="dashboard-story-heading"
              className="text-white text-sm font-semibold leading-none"
            >
              My Story
            </h2>
            <p className="text-white/40 text-xs mt-1 truncate tabular-nums">
              {subtitle}
            </p>
          </div>
        </div>

        <Link
          href={ROUTES.STORY}
          className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-white/50 hover:text-violet-300 hover:bg-white/[0.05] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60"
        >
          <span>View all</span>
          <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Body */}
      <div className="flex-1 min-w-0">
        {isLoading ? (
          <div className="space-y-3">
            <div className="space-y-2 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3.5">
              <span className="block h-3 w-24 animate-pulse rounded bg-white/[0.06]" />
              <span className="block h-3.5 w-3/4 animate-pulse rounded bg-white/[0.08]" />
              <span className="block h-3 w-full animate-pulse rounded bg-white/[0.06]" />
            </div>
            <span className="block h-3 w-2/3 animate-pulse rounded bg-white/[0.05]" />
          </div>
        ) : isError ? (
          <div className="py-4 text-center space-y-2">
            <p className="text-xs text-red-400/80">
              Couldn&apos;t load your story entries.
            </p>
            <button
              type="button"
              onClick={() => {
                void refetchEntries();
                void refetchAi();
              }}
              className="text-xs font-medium text-violet-400 hover:text-violet-300 underline underline-offset-4 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : !latestEntry && !latestAi ? (
          <div className="py-4 space-y-2">
            <p className="text-white/40 text-xs">
              No journal entries yet. Write about your day or generate an AI
              summary from My Tasks.
            </p>
            <Link
              href={ROUTES.STORY}
              className="inline-flex items-center gap-1 text-xs font-medium text-violet-400 hover:text-violet-300 transition-colors"
            >
              <span>Write an entry</span>
              <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Personal My Journal Preview (prioritized, latest first) */}
            {isLoadingEntries ? (
              <div className="space-y-2 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3.5">
                <span className="block h-3 w-24 animate-pulse rounded bg-white/[0.06]" />
                <span className="block h-3.5 w-3/4 animate-pulse rounded bg-white/[0.08]" />
                <span className="block h-3 w-full animate-pulse rounded bg-white/[0.06]" />
              </div>
            ) : isErrorEntries ? (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-red-500/20 bg-red-500/[0.05] px-3 py-2 text-xs">
                <span className="text-red-300/90">
                  Couldn&apos;t load journal entries.
                </span>
                <button
                  type="button"
                  onClick={() => void refetchEntries()}
                  className="shrink-0 font-medium text-violet-300 hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  Retry
                </button>
              </div>
            ) : latestEntry ? (
              <div className="space-y-2">
                <Link
                  href={ROUTES.STORY}
                  className="group block rounded-xl border border-white/[0.06] bg-white/[0.025] p-3.5 space-y-1.5 hover:border-violet-500/30 hover:bg-white/[0.045] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-violet-300/90 tabular-nums">
                      {formatJournalDate(latestEntry.date)}
                    </span>
                    <span className="text-[10px] text-white/30">Journal</span>
                  </div>
                  <p className="text-sm font-medium text-white/90 group-hover:text-white truncate">
                    {latestEntry.title}
                  </p>
                  <p className="text-xs text-white/55 leading-relaxed line-clamp-2 whitespace-pre-line break-words">
                    {latestEntry.description}
                  </p>
                </Link>

                {secondEntry && (
                  <Link
                    href={ROUTES.STORY}
                    className="flex items-center justify-between gap-2 px-1 text-[11px] text-white/45 hover:text-white/75 transition-colors min-w-0"
                  >
                    <span className="truncate">{secondEntry.title}</span>
                    <span className="shrink-0 text-white/35 tabular-nums">
                      {formatJournalDate(secondEntry.date)}
                    </span>
                  </Link>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 px-1 text-xs">
                <span className="text-white/40">No journal entries yet.</span>
                <Link
                  href={ROUTES.STORY}
                  className="shrink-0 font-medium text-violet-400 hover:text-violet-300 transition-colors"
                >
                  Add entry
                </Link>
              </div>
            )}

            {/* Existing AI Reflection Preview */}
            {latestAi && (
              <div
                className={cn(
                  "rounded-xl border border-white/[0.06] bg-white/[0.025] p-3",
                  latestEntry ? "space-y-1.5" : "space-y-2.5",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MiniScoreRing score={latestAi.productivityScore} />
                    <div className="min-w-0">
                      <p className="text-white text-xs font-semibold leading-none truncate">
                        {formatStoryDate(latestAi.createdAt)}
                      </p>
                      <p className="text-white/35 text-[11px] mt-1">
                        {latestEntry
                          ? "AI reflection"
                          : formatStoryTime(latestAi.createdAt)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={cn(
                      "shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                      badgeClass,
                    )}
                  >
                    {getStoryScoreLabel(latestAi.productivityScore)}
                  </span>
                </div>

                {!latestEntry && (
                  <>
                    <div className="flex items-center gap-3 text-[11px]">
                      <span className="flex items-center gap-1 text-emerald-400 tabular-nums">
                        <CheckCircle2 aria-hidden className="h-3 w-3" />
                        <span className="font-semibold">
                          {latestAi.completedTasks}
                        </span>
                        <span className="text-white/35 font-normal">done</span>
                      </span>
                      <span className="flex items-center gap-1 text-white/35 tabular-nums">
                        <Circle aria-hidden className="h-3 w-3" />
                        <span className="font-semibold text-white/55">
                          {latestAi.pendingTasks}
                        </span>
                        <span className="font-normal">pending</span>
                      </span>
                    </div>

                    <p className="text-white/60 text-xs leading-relaxed line-clamp-3">
                      {latestAi.summary}
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </motion.section>
  );
}
