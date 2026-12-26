"use client";

import { motion } from "framer-motion";
import { Progress } from "@/features/progress";

export default function ProgressPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="mb-8"
    >
      <Progress />
    </motion.div>
  );
}
