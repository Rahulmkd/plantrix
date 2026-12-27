"use client";

import { motion } from "framer-motion";
import { DashboardHero } from "@/features/dashboard/components/DashboardHero";
import { ProgressCard } from "@/features/dashboard/components/ProgressCard";
import { RecentActivityCard } from "@/features/dashboard/components/RecentActivityCard";
import { UpcomingCard } from "@/features/dashboard/components/UpcomingCard";
import { DashboardVisionCard } from "@/features/dashboard/components/DashboardVisionCard";
import { DashboardWishlistCard } from "@/features/dashboard/components/DashboardWishlistCard";
import { DashboardStoryCard } from "@/features/dashboard/components/DashboardStoryCard";

export default function DashboardPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="w-full space-y-6"
    >
      <DashboardHero />

      {/* Today's overview: progress, upcoming, recent activity */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <ProgressCard />
        <UpcomingCard />
        <RecentActivityCard />
      </div>

      {/* Personal sections: My Vision, Wishlist, My Story */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardVisionCard />
        <DashboardWishlistCard />
        <DashboardStoryCard />
      </div>
    </motion.div>
  );
}
