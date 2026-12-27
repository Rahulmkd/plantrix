"use client";

import { motion } from "framer-motion";
import { Roadmapsh } from "@/features/roadmap/components/roadmap";

export default function Roadmap() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="w-full space-y-6"
    >
      <Roadmapsh />
    </motion.div>
  );
}
