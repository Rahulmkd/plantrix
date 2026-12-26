"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { ListTodo } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  IWeeklyPlanStats,
  IWeeklyTask,
  WeekDay,
} from "@/features/schedule/types/weekly.types";
import { useGetWeeklyPlanQuery } from "@/features/schedule/services/weekly.service";
import { ScheduleHeader } from "./ScheduleHeader";
import { CategoryFilterBar } from "./CategoryFilterBar";
import { WeekStatsStrip } from "./WeekStatsStrip";
import { OverdueNotice } from "./OverdueNotice";
import { WeekGrid } from "./WeekGrid";
import { HighPriorityRemaining } from "./HighPriorityRemaining";
import { ScheduleSkeleton } from "./ScheduleSkeleton";
import { ScheduleError } from "./ScheduleError";
import { AddTaskModal } from "./AddTaskModal";
import {
  CategoryFilter,
  DAY_KEYS,
  getAllCategories,
  getMondayOf,
  shiftWeek,
} from "../utils/weekly-schedule.utils";

const WEEK_START_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function WeeklySchedule() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const weekParam = searchParams.get("week");
  const weekStart = useMemo(() => {
    if (weekParam && WEEK_START_REGEX.test(weekParam)) {
      return weekParam;
    }
    return getMondayOf(new Date());
  }, [weekParam]);

  const categoryFilter: CategoryFilter = searchParams.get("cat") || "All";

  const [showAddTask, setShowAddTask] = useState(false);
  const [preselectedDay, setPreselectedDay] = useState<WeekDay | undefined>();
  const [taskToEdit, setTaskToEdit] = useState<IWeeklyTask | undefined>();

  // Use `currentData` so switching weeks never flashes last week's tasks
  // under the newly selected week's header while fetching.
  const { currentData: plan, isLoading, isFetching, isError, refetch } =
    useGetWeeklyPlanQuery(weekStart);

  const tasks = useMemo<IWeeklyTask[]>(() => plan?.tasks ?? [], [plan?.tasks]);

  const stats = useMemo<IWeeklyPlanStats>(() => {
    return (
      plan?.stats ?? {
        total: 0,
        completed: 0,
        pending: 0,
        progressPercent: 0,
      }
    );
  }, [plan?.stats]);

  const todayDayKey = useMemo<WeekDay | null>(() => {
    const todayMonday = getMondayOf(new Date());
    if (todayMonday !== weekStart) return null;
    const jsDay = new Date().getDay();
    const keys: (WeekDay | null)[] = [
      "SUN",
      "MON",
      "TUE",
      "WED",
      "THU",
      "FRI",
      "SAT",
    ];
    return keys[jsDay];
  }, [weekStart]);

  const dynamicCategories = useMemo(() => {
    return ["All", ...getAllCategories(tasks)];
  }, [tasks]);

  const overdue = useMemo(() => {
    return tasks.filter((t) => {
      if (t.completed || !todayDayKey) return false;
      const idx = DAY_KEYS.indexOf(t.day as WeekDay);
      const todayIdx = DAY_KEYS.indexOf(todayDayKey);
      return idx < todayIdx;
    }).length;
  }, [tasks, todayDayKey]);

  const updateUrlParams = (updates: { week?: string; cat?: string }) => {
    const params = new URLSearchParams(searchParams.toString());
    const currentMonday = getMondayOf(new Date());

    if (updates.week !== undefined) {
      if (updates.week === currentMonday) params.delete("week");
      else params.set("week", updates.week);
    }

    if (updates.cat !== undefined) {
      if (!updates.cat || updates.cat === "All") params.delete("cat");
      else params.set("cat", updates.cat);
    }

    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const handlePrevWeek = () =>
    updateUrlParams({ week: shiftWeek(weekStart, -1) });
  const handleNextWeek = () =>
    updateUrlParams({ week: shiftWeek(weekStart, 1) });
  const handleCategoryChange = (cat: CategoryFilter) =>
    updateUrlParams({ cat });

  const handleAddForDay = (day: WeekDay) => {
    setTaskToEdit(undefined);
    setPreselectedDay(day);
    setShowAddTask(true);
  };

  const handleOpenAddTask = () => {
    setTaskToEdit(undefined);
    setPreselectedDay(undefined);
    setShowAddTask(true);
  };

  const handleEditTask = (task: IWeeklyTask) => {
    setTaskToEdit(task);
    setPreselectedDay(task.day as WeekDay);
    setShowAddTask(true);
  };

  const handleCloseAddTask = () => {
    setShowAddTask(false);
    setPreselectedDay(undefined);
    setTaskToEdit(undefined);
  };

  const isTransitioning = isFetching && !plan;

  if (isLoading || isTransitioning) return <ScheduleSkeleton />;

  if (isError) return <ScheduleError onRetry={() => refetch()} />;

  return (
    <div className="space-y-5">
      <ScheduleHeader
        weekStart={weekStart}
        onPrevWeek={handlePrevWeek}
        onNextWeek={handleNextWeek}
        onAddTask={handleOpenAddTask}
      />

      <CategoryFilterBar
        value={categoryFilter}
        categories={dynamicCategories}
        onChange={handleCategoryChange}
      />

      <WeekStatsStrip stats={stats} />

      <OverdueNotice count={overdue} />

      {/* ── Day columns ─────────────────────────────────────────────── */}
      {tasks.length === 0 ? (
        <EmptyState
          icon={ListTodo}
          title="No tasks this week"
          description="Add your first task to start planning your week."
          actionLabel="Add Task"
          onAction={handleOpenAddTask}
        />
      ) : (
        <WeekGrid
          tasks={tasks}
          weekStart={weekStart}
          categoryFilter={categoryFilter}
          todayDayKey={todayDayKey}
          onAddForDay={handleAddForDay}
          onEditTask={handleEditTask}
        />
      )}

      <HighPriorityRemaining tasks={tasks} />

      {/* ── Add / Edit Task Modal ──────────────────────────────────────────── */}
      <AnimatePresence>
        {showAddTask && (
          <AddTaskModal
            key={taskToEdit ? `edit-${taskToEdit.id}` : `add-${preselectedDay ?? "all"}`}
            weekStart={weekStart}
            defaultDay={preselectedDay}
            taskToEdit={taskToEdit}
            existingTasks={tasks}
            onClose={handleCloseAddTask}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
