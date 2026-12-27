"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  useDeleteJournalMutation,
  useGetJournalsQuery,
} from "@/features/story/services/ai.service";
import { IJournalSummary } from "@/features/story/types/ai.types";
import { formatStoryDate } from "@/features/story/utils/today-story.utils";
import { getJournalApiErrorMessage } from "@/features/story/utils/journal-entry.utils";

import { TodayStoryHeader } from "./TodayStoryHeader";
import { TodayStorySkeleton } from "./TodayStorySkeleton";
import { TodayStoryError } from "./TodayStoryError";
import { TodayStoryEmpty } from "./TodayStoryEmpty";
import { TodayStoryCard } from "./TodayStoryCard";
import { StoryFormModal } from "./StoryFormModal";
import { StoryDeleteModal } from "./StoryDeleteModal";

/**
 * Root component: fetches Today's Story entries and supports creating,
 * editing, and deleting stories alongside AI-generated summaries.
 */
export function TodayStory() {
  const { data: journals, isLoading, isError, refetch } = useGetJournalsQuery();
  const [deleteJournal, { isLoading: isDeleting }] = useDeleteJournalMutation();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [storyToEdit, setStoryToEdit] = useState<IJournalSummary | null>(null);
  const [storyToDelete, setStoryToDelete] = useState<IJournalSummary | null>(
    null,
  );

  const handleConfirmDelete = async () => {
    if (!storyToDelete) return;
    try {
      await deleteJournal(storyToDelete.id).unwrap();
      toast.success("Story deleted.");
      setStoryToDelete(null);
    } catch (err) {
      toast.error(getJournalApiErrorMessage(err, "Couldn't delete story."));
    }
  };

  return (
    <section className="space-y-3">
      {/* section header */}
      <TodayStoryHeader
        isLoading={isLoading}
        entryCount={journals?.length ?? 0}
        onAddStory={() => setIsCreateOpen(true)}
      />

      {/* states */}
      {isLoading && <TodayStorySkeleton />}

      {isError && <TodayStoryError onRetry={() => refetch()} />}

      {!isLoading && !isError && (!journals || journals.length === 0) && (
        <TodayStoryEmpty onAddStory={() => setIsCreateOpen(true)} />
      )}

      {/* card grid — 2 columns on md+ to keep cards compact */}
      {!isLoading && !isError && journals && journals.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence initial={false}>
            {journals.map((journal, i) => (
              <TodayStoryCard
                key={journal.id}
                journal={journal}
                index={i}
                onEdit={setStoryToEdit}
                onDelete={setStoryToDelete}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {(isCreateOpen || storyToEdit) && (
          <StoryFormModal
            storyToEdit={storyToEdit}
            onClose={() => {
              setIsCreateOpen(false);
              setStoryToEdit(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {storyToDelete && (
          <StoryDeleteModal
            label={formatStoryDate(storyToDelete.createdAt)}
            isDeleting={isDeleting}
            onConfirm={handleConfirmDelete}
            onClose={() => setStoryToDelete(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
