"use client";

import { Suspense } from "react";
import { motion } from "framer-motion";
import { TodaysTasksCard } from "@/features/tasks/components/TodaysTasksCard";
import { WeeklySchedule } from "@/features/schedule";
import { ScheduleSkeleton } from "@/features/schedule/components/ScheduleSkeleton";
import { MyTaskHeader } from "@/features/tasks/components/MyTaskHeader";

export default function MyTasksPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <div className="space-y-6">
        <MyTaskHeader />
        <TodaysTasksCard />
        <Suspense fallback={<ScheduleSkeleton />}>
          <WeeklySchedule />
        </Suspense>
      </div>
    </motion.div>
  );
}
