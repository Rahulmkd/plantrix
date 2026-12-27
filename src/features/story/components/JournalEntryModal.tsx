"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BookOpen, X } from "lucide-react";
import { toast } from "sonner";
import { Backdrop } from "@/components/ui/Backdrop";
import { ModalPanel } from "@/components/ui/ModalPanel";
import { FormField } from "@/components/shared/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateJournalEntryMutation,
  useUpdateJournalEntryMutation,
} from "../services/journal-entry.service";
import { IJournalEntry } from "../types/journal-entry.types";
import {
  getJournalApiErrorMessage,
  getTodayDateString,
} from "../utils/journal-entry.utils";

interface JournalEntryModalProps {
  entryToEdit?: IJournalEntry | null;
  onClose: () => void;
}

interface FormErrors {
  title?: string;
  date?: string;
  description?: string;
  general?: string;
}

export function JournalEntryModal({
  entryToEdit,
  onClose,
}: JournalEntryModalProps) {
  const isEditing = Boolean(entryToEdit);

  const [title, setTitle] = useState(entryToEdit?.title ?? "");
  const [date, setDate] = useState(
    entryToEdit?.date ?? getTodayDateString(),
  );
  const [description, setDescription] = useState(
    entryToEdit?.description ?? "",
  );
  const [errors, setErrors] = useState<FormErrors>({});

  const titleInputRef = useRef<HTMLInputElement>(null);

  const [createEntry, { isLoading: isCreating }] =
    useCreateJournalEntryMutation();
  const [updateEntry, { isLoading: isUpdating }] =
    useUpdateJournalEntryMutation();

  const isSubmitting = isCreating || isUpdating;

  useEffect(() => {
    const t = setTimeout(() => titleInputRef.current?.focus(), 80);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, isSubmitting]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedTitle = title.trim();
    const trimmedDate = date.trim();
    const trimmedDescription = description.trim();
    const nextErrors: FormErrors = {};

    if (!trimmedTitle) {
      nextErrors.title = "Title is required.";
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmedDate)) {
      nextErrors.date = "Please choose a valid date.";
    }
    if (!trimmedDescription) {
      nextErrors.description = "Description is required.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    try {
      if (isEditing && entryToEdit) {
        await updateEntry({
          id: entryToEdit.id,
          data: {
            title: trimmedTitle,
            date: trimmedDate,
            description: trimmedDescription,
          },
        }).unwrap();
        toast.success("Journal entry updated.");
      } else {
        await createEntry({
          title: trimmedTitle,
          date: trimmedDate,
          description: trimmedDescription,
        }).unwrap();
        toast.success("Journal entry saved.");
      }
      onClose();
    } catch (err) {
      setErrors({
        general: getJournalApiErrorMessage(
          err,
          isEditing
            ? "Couldn't update journal entry."
            : "Couldn't save journal entry.",
        ),
      });
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <Backdrop onClick={() => !isSubmitting && onClose()}>
      <ModalPanel className="max-w-lg my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06] bg-[#0e0e16]">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-violet-500/15 border border-violet-500/20 flex items-center justify-center shrink-0">
              <BookOpen className="h-4 w-4 text-violet-400" />
            </div>
            <h3 className="text-white text-sm font-semibold leading-none">
              {isEditing ? "Edit Journal Entry" : "New Journal Entry"}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close"
            className="h-8 w-8 rounded-lg bg-white/[0.05] hover:bg-white/10 border border-white/10 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="h-3.5 w-3.5 text-white/60" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errors.general && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300"
            >
              {errors.general}
            </div>
          )}

          <FormField
            id="journal-title"
            label="Title"
            required
            error={errors.title}
          >
            <Input
              ref={titleInputRef}
              id="journal-title"
              placeholder="e.g. Focused morning and a small breakthrough"
              value={title}
              maxLength={160}
              error={errors.title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) {
                  setErrors((prev) => ({ ...prev, title: undefined }));
                }
              }}
            />
          </FormField>

          <FormField
            id="journal-date"
            label="Date"
            required
            error={errors.date}
          >
            <Input
              id="journal-date"
              type="date"
              value={date}
              error={errors.date}
              className="[color-scheme:dark]"
              onChange={(e) => {
                setDate(e.target.value);
                if (errors.date) {
                  setErrors((prev) => ({ ...prev, date: undefined }));
                }
              }}
            />
          </FormField>

          <FormField
            id="journal-description"
            label="Description"
            required
            error={errors.description}
            hint={`${description.length}/5000`}
          >
            <Textarea
              id="journal-description"
              placeholder="Write about your day, thoughts, wins, or lessons..."
              value={description}
              maxLength={5000}
              rows={6}
              error={errors.description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) {
                  setErrors((prev) => ({ ...prev, description: undefined }));
                }
              }}
            />
          </FormField>

          <div className="flex gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-10 cursor-pointer"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="gradient"
              className="flex-1 h-10 cursor-pointer"
              loading={isSubmitting}
            >
              {isEditing ? "Save Changes" : "Save Entry"}
            </Button>
          </div>
        </form>
      </ModalPanel>
    </Backdrop>,
    document.body,
  );
}
