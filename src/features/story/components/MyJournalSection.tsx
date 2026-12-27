"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { AlertCircle, BookOpen } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import {
  useDeleteJournalEntryMutation,
  useGetJournalEntriesQuery,
} from "../services/journal-entry.service";
import { IJournalEntry } from "../types/journal-entry.types";
import { getJournalApiErrorMessage } from "../utils/journal-entry.utils";
import { JournalEntryCard } from "./JournalEntryCard";
import { JournalEntryDeleteModal } from "./JournalEntryDeleteModal";
import { JournalEntryModal } from "./JournalEntryModal";
import { JournalEntryViewModal } from "./JournalEntryViewModal";

interface MyJournalSectionProps {
  onCreateRequested: () => void;
  isCreateOpen: boolean;
  onCloseCreate: () => void;
}

export function MyJournalSection({
  onCreateRequested,
  isCreateOpen,
  onCloseCreate,
}: MyJournalSectionProps) {
  const {
    data: entries,
    isLoading,
    isError,
    refetch,
  } = useGetJournalEntriesQuery();
  const [deleteEntry, { isLoading: isDeleting }] =
    useDeleteJournalEntryMutation();

  const [entryToView, setEntryToView] = useState<IJournalEntry | null>(null);
  const [entryToEdit, setEntryToEdit] = useState<IJournalEntry | null>(null);
  const [entryToDelete, setEntryToDelete] = useState<IJournalEntry | null>(
    null,
  );

  const list = entries ?? [];

  const handleConfirmDelete = async () => {
    if (!entryToDelete) return;
    try {
      await deleteEntry(entryToDelete.id).unwrap();
      toast.success("Journal entry deleted.");
      setEntryToDelete(null);
    } catch (err) {
      toast.error(
        getJournalApiErrorMessage(err, "Couldn't delete journal entry."),
      );
    }
  };

  return (
    <section className="space-y-3" aria-labelledby="my-journal-heading">
      {/* Section Header */}
      <div className="flex items-center gap-2">
        <div className="h-7 w-7 rounded-lg bg-violet-500/15 border border-violet-500/20 flex items-center justify-center shrink-0">
          <BookOpen aria-hidden className="h-3.5 w-3.5 text-violet-400" />
        </div>
        <div>
          <h2
            id="my-journal-heading"
            className="text-white text-sm font-semibold leading-none"
          >
            My Journal
          </h2>
          <p className="text-white/35 text-[10px] mt-0.5 tabular-nums">
            {isLoading
              ? "Loading…"
              : list.length > 0
                ? `${list.length} entr${list.length === 1 ? "y" : "ies"} · latest first`
                : "Private daily entries"}
          </p>
        </div>
      </div>

      {/* States */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="h-36 rounded-xl bg-white/[0.03] border border-white/[0.06] animate-pulse"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-red-500/20 bg-red-500/[0.05] p-6 flex flex-col items-center text-center gap-2.5">
          <AlertCircle className="h-5 w-5 text-red-400" />
          <p className="text-red-300 text-xs">
            Couldn&apos;t load your journal entries. Please try again.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="cursor-pointer mt-1"
          >
            Retry
          </Button>
        </div>
      ) : list.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl">
          <EmptyState
            icon={BookOpen}
            title="No journal entries yet"
            description="Write down your thoughts, wins, or lessons from the day."
            actionLabel="+ New Entry"
            onAction={onCreateRequested}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence initial={false}>
            {list.map((entry, index) => (
              <JournalEntryCard
                key={entry.id}
                entry={entry}
                index={index}
                onView={setEntryToView}
                onEdit={setEntryToEdit}
                onDelete={setEntryToDelete}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {(isCreateOpen || entryToEdit) && (
          <JournalEntryModal
            entryToEdit={entryToEdit}
            onClose={() => {
              onCloseCreate();
              setEntryToEdit(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* View Modal */}
      <AnimatePresence>
        {entryToView && (
          <JournalEntryViewModal
            entry={entryToView}
            onEdit={setEntryToEdit}
            onDelete={setEntryToDelete}
            onClose={() => setEntryToView(null)}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {entryToDelete && (
          <JournalEntryDeleteModal
            title={entryToDelete.title}
            isDeleting={isDeleting}
            onConfirm={handleConfirmDelete}
            onClose={() => setEntryToDelete(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
