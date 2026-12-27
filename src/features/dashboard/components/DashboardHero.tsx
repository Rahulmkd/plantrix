"use client";

/* -------------------------------------------------------------------------- */
/*                                DASHBOARD HERO                              */
/* -------------------------------------------------------------------------- */

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/redux/hooks";
import { useGetTasksQuery } from "@/features/tasks/services/task.service";
import { CreateTaskModal } from "@/features/tasks/components/CreateTaskModal";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function DashboardHero() {
  const { user } = useAppSelector((state) => state.auth);
  const { data: tasksData, isLoading } = useGetTasksQuery();
  const [showNewTask, setShowNewTask] = useState(false);

  const greeting = useMemo(() => getGreeting(), []);
  const firstName = user?.name?.split(" ")[0] || "there";

  const tasks = tasksData ?? [];
  const totalToday = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  // "Upcoming" = still-pending tasks that have a scheduled time.
  const upcoming = tasks.filter((t) => !t.completed && !!t.time).length;

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className={cn(
          "rounded-2xl",
          "border border-white/10",
          "bg-white/[0.04]",
          "backdrop-blur-xl",
          "p-5 sm:p-6",
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <LayoutDashboard
                aria-hidden
                className="h-5 w-5 shrink-0 text-violet-400"
              />
              <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-white">
                {greeting},{" "}
                <span className="text-gradient">{firstName}</span>
              </h1>
            </div>

            <p className="mt-1 ml-7 text-sm text-white/40">
              Your daily focus, goals, and reflections in one place.
            </p>

            {isLoading ? (
              <HeroStatsSkeleton />
            ) : (
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-zinc-400">
                <Stat
                  value={totalToday}
                  label={totalToday === 1 ? "task today" : "tasks today"}
                />
                <Dot />
                <Stat value={completed} label="completed" tone="emerald" />
                <Dot />
                <Stat
                  value={upcoming}
                  label={upcoming === 1 ? "upcoming task" : "upcoming tasks"}
                  tone="violet"
                />
              </div>
            )}
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowNewTask(true)}
            className={cn(
              "group relative flex shrink-0 items-center gap-1.5 cursor-pointer",
              "h-9 px-3.5",
              "rounded-lg",
              "text-xs font-semibold text-white",
              "overflow-hidden",
              "bg-linear-to-r from-violet-600 to-indigo-600",
              "border border-violet-500/30",
              "shadow-[0_3px_12px_rgba(109,40,217,0.22)]",
              "hover:shadow-[0_4px_16px_rgba(109,40,217,0.4)]",
              "transition-all duration-300",
              "focus:outline-none",
              "focus-visible:ring-2 focus-visible:ring-violet-500/60",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "absolute inset-0",
                "-translate-x-full skew-x-[-20deg]",
                "bg-linear-to-r from-transparent via-white/20 to-transparent",
                "transition-transform duration-700 ease-out",
                "group-hover:translate-x-full",
              )}
            />
            <Plus
              aria-hidden
              className="relative z-10 h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-90"
            />
            <span className="relative z-10 tracking-tight whitespace-nowrap">
              New Task
            </span>
          </motion.button>
        </div>
      </motion.header>

      <AnimatePresence>
        {showNewTask && (
          <CreateTaskModal onClose={() => setShowNewTask(false)} />
        )}
      </AnimatePresence>
    </>
  );
}

function Stat({
  value,
  label,
  tone,
}: {
  value: number;
  label: string;
  tone?: "emerald" | "violet";
}) {
  return (
    <span className="flex items-center gap-1.5">
      <span
        className={cn(
          "font-semibold tabular-nums",
          tone === "emerald"
            ? "text-emerald-400"
            : tone === "violet"
              ? "text-violet-400"
              : "text-white",
        )}
      >
        {value}
      </span>
      <span>{label}</span>
    </span>
  );
}

function Dot() {
  return (
    <span aria-hidden className="h-1 w-1 shrink-0 rounded-full bg-zinc-600" />
  );
}

function HeroStatsSkeleton() {
  return (
    <div className="mt-2.5 flex items-center gap-4">
      <span className="h-4 w-20 animate-pulse rounded bg-white/10" />
      <Dot />
      <span className="h-4 w-16 animate-pulse rounded bg-white/10" />
      <Dot />
      <span className="h-4 w-24 animate-pulse rounded bg-white/10" />
    </div>
  );
}
