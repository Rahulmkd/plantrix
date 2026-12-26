"use client";

import { motion } from "framer-motion";
import { TodayStory } from "@/features/story/components/TodayStory";

export default function JournalPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <TodayStory />
    </motion.div>
  );
}
