"use client";

import { BookOpen } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";

interface TodayStoryEmptyProps {
  onAddStory?: () => void;
}

export function TodayStoryEmpty({ onAddStory }: TodayStoryEmptyProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl">
      <EmptyState
        icon={BookOpen}
        title="No stories yet"
        description="Add a daily story here or generate an AI summary from My Tasks."
        actionLabel={onAddStory ? "+ Add Story" : undefined}
        onAction={onAddStory}
      />
    </div>
  );
}
