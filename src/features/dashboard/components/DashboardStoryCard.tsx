"use client";

/* -------------------------------------------------------------------------- */
/*                            DASHBOARD STORY CARD                            */
/* -------------------------------------------------------------------------- */

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, Circle, ScrollText } from "lucide-react";
import { ROUTES } from "@/constants/constants";
import { cn } from "@/lib/utils";
import { useGetJournalsQuery } from "@/features/story/services/ai.service";
import { MiniScoreRing } from "@/features/story/components/MiniScoreRing";
import {
  formatStoryDate,
  formatStoryTime,
  getStoryScoreLabel,
} from "@/features/story/utils/today-story.utils";

export function DashboardStoryCard() {
  const { data: journals, isLoading, isError, refetch } = useGetJournalsQuery();

  const entries = journals ?? [];
  const latest = entries[0] ?? null;
  const previous = entries[1] ?? null;

  const badgeClass =
    latest && latest.productivityScore >= 75
      ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
      : latest && latest.productivityScore >= 50
        ? "text-violet-400 bg-violet-500/10 border-violet-500/20"
        : "text-red-400 bg-red-500/10 border-red-500/20";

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
              {isLoading
                ? "Loading…"
                : entries.length === 0
                  ? "Daily reflections"
                  : `${entries.length} ${entries.length === 1 ? "entry" : "entries"} · newest first`}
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
            <div className="flex items-center gap-2.5">
              <span className="h-9 w-9 animate-pulse rounded-full bg-white/[0.07] shrink-0" />
              <div className="space-y-1.5 flex-1">
                <span className="block h-3.5 w-28 animate-pulse rounded bg-white/[0.07]" />
                <span className="block h-2.5 w-16 animate-pulse rounded bg-white/[0.05]" />
              </div>
            </div>
            <span className="block h-3 w-full animate-pulse rounded bg-white/[0.06]" />
            <span className="block h-3 w-4/5 animate-pulse rounded bg-white/[0.06]" />
          </div>
        ) : isError ? (
          <div className="py-4 text-center space-y-2">
            <p className="text-xs text-red-400/80">
              Couldn&apos;t load your story entries.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="text-xs font-medium text-violet-400 hover:text-violet-300 underline underline-offset-4 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : !latest ? (
          <div className="py-4 space-y-2">
            <p className="text-white/40 text-xs">
              No story entries yet. Generate an AI summary from My Tasks to
              capture your day.
            </p>
            <Link
              href={ROUTES.MY_TASK}
              className="inline-flex items-center gap-1 text-xs font-medium text-violet-400 hover:text-violet-300 transition-colors"
            >
              <span>Go to My Tasks</span>
              <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <MiniScoreRing score={latest.productivityScore} />
                  <div className="min-w-0">
                    <p className="text-white text-xs font-semibold leading-none truncate">
                      {formatStoryDate(latest.createdAt)}
                    </p>
                    <p className="text-white/35 text-[11px] mt-1">
                      {formatStoryTime(latest.createdAt)}
                    </p>
                  </div>
                </div>

                <span
                  className={cn(
                    "shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                    badgeClass,
                  )}
                >
                  {getStoryScoreLabel(latest.productivityScore)}
                </span>
              </div>

              <div className="flex items-center gap-3 text-[11px]">
                <span className="flex items-center gap-1 text-emerald-400 tabular-nums">
                  <CheckCircle2 aria-hidden className="h-3 w-3" />
                  <span className="font-semibold">{latest.completedTasks}</span>
                  <span className="text-white/35 font-normal">done</span>
                </span>
                <span className="flex items-center gap-1 text-white/35 tabular-nums">
                  <Circle aria-hidden className="h-3 w-3" />
                  <span className="font-semibold text-white/55">
                    {latest.pendingTasks}
                  </span>
                  <span className="font-normal">pending</span>
                </span>
              </div>

              <p className="text-white/60 text-xs leading-relaxed line-clamp-3">
                {latest.summary}
              </p>
            </div>

            {previous && (
              <div className="flex items-center justify-between gap-2 px-1 text-[11px] text-white/40">
                <span className="truncate">
                  Previous · {formatStoryDate(previous.createdAt)}
                </span>
                <span className="shrink-0 font-semibold text-white/60 tabular-nums">
                  {previous.productivityScore}/100
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.section>
  );
}
