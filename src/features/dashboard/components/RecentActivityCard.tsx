"use client";

/* -------------------------------------------------------------------------- */
/*                             RECENT ACTIVITY CARD                           */
/* -------------------------------------------------------------------------- */

import { useMemo } from "react";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { useGetTasksQuery } from "@/features/tasks/services/task.service";

export function RecentActivityCard() {
  const { data: tasksData, isLoading } = useGetTasksQuery();

  const recent = useMemo(
    () =>
      (tasksData ?? [])
        .filter((t) => t.completed)
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        )
        .slice(0, 5),
    [tasksData],
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.15, ease: "easeOut" }}
      className="flex h-full min-w-0 flex-col rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5 sm:col-span-2 lg:col-span-1"
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <h3 className="text-white text-sm font-semibold">Recent Activity</h3>
        {!isLoading && recent.length > 0 && (
          <span className="text-xs text-emerald-400/80 tabular-nums">
            {recent.length}
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-2.5">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-4 w-full animate-pulse rounded bg-white/[0.06]"
            />
          ))}
        </div>
      ) : recent.length === 0 ? (
        <p className="text-white/40 text-xs">Nothing completed yet today.</p>
      ) : (
        <div className="space-y-2.5">
          {recent.map((task) => (
            <div key={task.id} className="flex items-center gap-2.5 min-w-0">
              <CheckCircle2
                aria-hidden
                className="h-3.5 w-3.5 text-emerald-400 shrink-0"
              />
              <span className="text-sm text-white/60 truncate line-through decoration-white/25">
                {task.title}
              </span>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
