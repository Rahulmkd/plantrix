"use client";

/* -------------------------------------------------------------------------- */
/*                                UPCOMING CARD                               */
/* -------------------------------------------------------------------------- */

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { useGetTasksQuery } from "@/features/tasks/services/task.service";

export function UpcomingCard() {
  const { data: tasksData, isLoading } = useGetTasksQuery();

  const upcoming = useMemo(
    () =>
      (tasksData ?? [])
        .filter((t) => !t.completed && !!t.time)
        .sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""))
        .slice(0, 5),
    [tasksData],
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.1, ease: "easeOut" }}
      className="flex h-full min-w-0 flex-col rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5"
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <h3 className="text-white text-sm font-semibold">Upcoming</h3>
        {!isLoading && upcoming.length > 0 && (
          <span className="text-xs text-white/40 tabular-nums">
            {upcoming.length}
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
      ) : upcoming.length === 0 ? (
        <p className="text-white/40 text-xs">
          Nothing scheduled. Enjoy the calm.
        </p>
      ) : (
        <div className="space-y-2.5">
          {upcoming.map((task) => (
            <div key={task.id} className="flex items-center gap-3 min-w-0">
              <span className="flex items-center gap-1 text-xs font-medium text-white/45 tabular-nums w-14 shrink-0">
                <Clock aria-hidden className="h-3 w-3 shrink-0" />
                {task.time}
              </span>
              <span className="text-sm text-white/80 truncate">
                {task.title}
              </span>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
