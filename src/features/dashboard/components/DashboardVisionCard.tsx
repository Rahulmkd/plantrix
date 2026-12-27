"use client";

/* -------------------------------------------------------------------------- */
/*                            DASHBOARD VISION CARD                           */
/* -------------------------------------------------------------------------- */

import { useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Target } from "lucide-react";
import { ROUTES } from "@/constants/constants";
import { cn } from "@/lib/utils";
import { useGetVisionBoardsQuery } from "@/features/vision-board/services/vision-board.service";

const MAX_PREVIEW_BOARDS = 3;

export function DashboardVisionCard() {
  const { data, isLoading, isError, refetch } = useGetVisionBoardsQuery();
  const boards = useMemo(() => data?.boards ?? [], [data?.boards]);

  const totals = useMemo(() => {
    let totalGoals = 0;
    let completedGoals = 0;
    for (const board of boards) {
      totalGoals += board.progress.totalGoals;
      completedGoals += board.progress.completedGoals;
    }
    return { totalGoals, completedGoals };
  }, [boards]);

  const previewBoards = useMemo(
    () => boards.slice(0, MAX_PREVIEW_BOARDS),
    [boards],
  );

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.18, ease: "easeOut" }}
      aria-labelledby="dashboard-vision-heading"
      className="flex h-full min-w-0 flex-col rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-lg bg-violet-500/15 border border-violet-500/20 flex items-center justify-center shrink-0">
            <Target aria-hidden className="h-4 w-4 text-violet-400" />
          </div>
          <div className="min-w-0">
            <h2
              id="dashboard-vision-heading"
              className="text-white text-sm font-semibold leading-none"
            >
              My Vision
            </h2>
            <p className="text-white/40 text-xs mt-1 truncate tabular-nums">
              {isLoading
                ? "Loading…"
                : boards.length === 0
                  ? "Long-term goals"
                  : `${boards.length} ${boards.length === 1 ? "vision" : "visions"} · ${totals.completedGoals}/${totals.totalGoals} goals`}
            </p>
          </div>
        </div>

        <Link
          href={ROUTES.MY_VISION}
          className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-white/50 hover:text-violet-300 hover:bg-white/[0.05] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60"
        >
          <span>View all</span>
          <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Body */}
      <div className="flex-1 min-w-0">
        {isLoading ? (
          <div className="space-y-3.5">
            {[0, 1, 2].map((item) => (
              <div key={item} className="space-y-2">
                <div className="flex justify-between gap-3">
                  <span className="h-3.5 w-32 animate-pulse rounded bg-white/[0.07]" />
                  <span className="h-3.5 w-10 animate-pulse rounded bg-white/[0.07]" />
                </div>
                <span className="block h-1.5 w-full animate-pulse rounded-full bg-white/[0.06]" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="py-4 text-center space-y-2">
            <p className="text-xs text-red-400/80">
              Couldn&apos;t load your visions.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="text-xs font-medium text-violet-400 hover:text-violet-300 underline underline-offset-4 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : boards.length === 0 ? (
          <div className="py-4 space-y-2">
            <p className="text-white/40 text-xs">
              No visions yet. Define your target year and milestones.
            </p>
            <Link
              href={ROUTES.MY_VISION}
              className="inline-flex items-center gap-1 text-xs font-medium text-violet-400 hover:text-violet-300 transition-colors"
            >
              <span>Create a vision</span>
              <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {previewBoards.map((board) => {
              const isComplete =
                board.progress.totalGoals > 0 &&
                board.progress.progressPercent === 100;

              return (
                <Link
                  key={board.id}
                  href={`${ROUTES.MY_VISION}?board=${board.id}`}
                  className="group block rounded-xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-3 hover:border-violet-500/30 hover:bg-white/[0.045] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60"
                >
                  <div className="flex items-center justify-between gap-2 mb-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-medium text-white/90 group-hover:text-white truncate">
                        {board.title}
                      </span>
                      <span className="shrink-0 text-[11px] text-white/35 tabular-nums">
                        {board.targetYear}
                      </span>
                    </div>

                    <span
                      className={cn(
                        "shrink-0 text-xs font-semibold tabular-nums",
                        isComplete ? "text-emerald-400" : "text-violet-400",
                      )}
                    >
                      {board.progress.progressPercent}%
                    </span>
                  </div>

                  <div
                    role="progressbar"
                    aria-valuenow={board.progress.progressPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${board.title} progress`}
                    className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden"
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${board.progress.progressPercent}%` }}
                      transition={{ duration: 0.45, ease: "easeOut" }}
                      className={cn(
                        "h-full rounded-full",
                        isComplete ? "bg-emerald-500" : "bg-violet-500",
                      )}
                    />
                  </div>
                </Link>
              );
            })}

            {boards.length > MAX_PREVIEW_BOARDS && (
              <p className="text-[11px] text-white/35 px-1 tabular-nums">
                +{boards.length - MAX_PREVIEW_BOARDS} more{" "}
                {boards.length - MAX_PREVIEW_BOARDS === 1 ? "vision" : "visions"}
              </p>
            )}
          </div>
        )}
      </div>
    </motion.section>
  );
}
