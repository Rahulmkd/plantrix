"use client";

/* -------------------------------------------------------------------------- */
/*                               PROGRESS CARD                                */
/* -------------------------------------------------------------------------- */

import { motion } from "framer-motion";
import { useGetTasksQuery } from "@/features/tasks/services/task.service";

export function ProgressCard() {
  const { data: tasksData, isLoading } = useGetTasksQuery();

  const tasks = tasksData ?? [];
  const completed = tasks.filter((t) => t.completed).length;
  const total = tasks.length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.05, ease: "easeOut" }}
      className="flex h-full min-w-0 flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5"
    >
      <div>
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="text-white text-sm font-semibold">
            Today&apos;s Progress
          </h3>
          <span className="text-xs font-semibold text-violet-400 tabular-nums">
            {isLoading ? "—" : `${percent}%`}
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Today's task progress"
          className="h-2 rounded-full bg-white/[0.07] overflow-hidden"
        >
          <motion.div
            className={
              percent === 100 && total > 0
                ? "h-full rounded-full bg-emerald-500"
                : "h-full rounded-full bg-violet-500"
            }
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        </div>
      </div>

      <p className="text-white/40 text-xs mt-4 tabular-nums">
        {isLoading
          ? "Loading…"
          : total === 0
            ? "No tasks yet today"
            : `${completed} / ${total} completed`}
      </p>
    </motion.div>
  );
}
