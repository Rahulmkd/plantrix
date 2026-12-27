"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MyStoryHeader } from "@/features/story/components/MyStoryHeader";
import { MyJournalSection } from "@/features/story/components/MyJournalSection";
import { TodayStory } from "@/features/story/components/TodayStory";
import { useGetJournalEntriesQuery } from "@/features/story/services/journal-entry.service";
import { useGetJournalsQuery } from "@/features/story/services/ai.service";

export default function StoryPage() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data: journalEntries, isLoading: isLoadingEntries } =
    useGetJournalEntriesQuery();
  const { data: aiJournals, isLoading: isLoadingAi } = useGetJournalsQuery();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="w-full space-y-6"
    >
      <MyStoryHeader
        journalCount={journalEntries?.length ?? 0}
        aiCount={aiJournals?.length ?? 0}
        isLoading={isLoadingEntries && isLoadingAi}
        onNewEntry={() => setIsCreateOpen(true)}
      />

      <MyJournalSection
        isCreateOpen={isCreateOpen}
        onCreateRequested={() => setIsCreateOpen(true)}
        onCloseCreate={() => setIsCreateOpen(false)}
      />

      <div className="border-t border-white/[0.06] pt-6">
        <TodayStory />
      </div>
    </motion.div>
  );
}
