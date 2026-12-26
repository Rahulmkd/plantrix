"use client";

import { Suspense } from "react";
import { motion } from "framer-motion";
import { VisionBoardPage, VisionBoardSkeleton } from "@/features/vision-board";

export default function MyVisionRoute() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
    >
      <Suspense fallback={<VisionBoardSkeleton />}>
        <VisionBoardPage />
      </Suspense>
    </motion.div>
  );
}
