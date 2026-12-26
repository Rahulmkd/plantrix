"use client";

import { Suspense } from "react";
import { motion } from "framer-motion";
import { WishlistPage } from "@/features/wishlist";
import { WishlistSkeleton } from "@/features/wishlist/components/WishlistSkeleton";

export default function WishlistRoute() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <Suspense fallback={<WishlistSkeleton />}>
        <WishlistPage />
      </Suspense>
    </motion.div>
  );
}
