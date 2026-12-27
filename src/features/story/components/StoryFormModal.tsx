"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { Backdrop } from "@/components/ui/Backdrop";
import { ModalPanel } from "@/components/ui/ModalPanel";
import { FormField } from "@/components/shared/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateJournalMutation,
  useUpdateJournalMutation,
} from "../services/ai.service";
import { IJournalSummary } from "../types/ai.types";
import { getJournalApiErrorMessage } from "../utils/journal-entry.utils";

interface StoryFormModalProps {
  storyToEdit?: IJournalSummary | null;
  onClose: () => void;
}

interface FormErrors {
  summary?: string;
  productivityScore?: string;
  completedTasks?: string;
  pendingTasks?: string;
  general?: string;
}

export function StoryFormModal({ storyToEdit, onClose }: StoryFormModalProps) {
  const isEditing = Boolean(storyToEdit);

  const [summary, setSummary] = useState(storyToEdit?.summary ?? "");
  const [productivityScore, setProductivityScore] = useState(
    String(storyToEdit?.productivityScore ?? 75),
  );
  const [completedTasks, setCompletedTasks] = useState(
    String(storyToEdit?.completedTasks ?? 0),
  );
  const [pendingTasks, setPendingTasks] = useState(
    String(storyToEdit?.pendingTasks ?? 0),
  );
  const [errors, setErrors] = useState<FormErrors>({});

  const summaryRef = useRef<HTMLTextAreaElement>(null);

  const [createJournal, { isLoading: isCreating }] = useCreateJournalMutation();
  const [updateJournal, { isLoading: isUpdating }] = useUpdateJournalMutation();

  const isSubmitting = isCreating || isUpdating;

  useEffect(() => {
    const t = setTimeout(() => summaryRef.current?.focus(), 80);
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

  const parseNonNegativeInt = (raw: string): number | null => {
    if (!/^\d+$/.test(raw.trim())) return null;
    const value = Number.parseInt(raw.trim(), 10);
    return Number.isNaN(value) || value < 0 ? null : value;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedSummary = summary.trim();
    const parsedScore = parseNonNegativeInt(productivityScore);
    const parsedCompleted = parseNonNegativeInt(completedTasks);
    const parsedPending = parseNonNegativeInt(pendingTasks);

    const nextErrors: FormErrors = {};

    if (!trimmedSummary) {
      nextErrors.summary = "Summary is required.";
    }
    if (parsedScore === null || parsedScore > 100) {
      nextErrors.productivityScore = "Enter 0–100.";
    }
    if (parsedCompleted === null) {
      nextErrors.completedTasks = "Enter 0 or more.";
    }
    if (parsedPending === null) {
      nextErrors.pendingTasks = "Enter 0 or more.";
    }

    if (
      Object.keys(nextErrors).length > 0 ||
      parsedScore === null ||
      parsedCompleted === null ||
      parsedPending === null
    ) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    try {
      if (isEditing && storyToEdit) {
        await updateJournal({
          id: storyToEdit.id,
          data: {
            summary: trimmedSummary,
            productivityScore: parsedScore,
            completedTasks: parsedCompleted,
            pendingTasks: parsedPending,
          },
        }).unwrap();
        toast.success("Story updated.");
      } else {
        await createJournal({
          summary: trimmedSummary,
          productivityScore: parsedScore,
          completedTasks: parsedCompleted,
          pendingTasks: parsedPending,
        }).unwrap();
        toast.success("Story created.");
      }
      onClose();
    } catch (err) {
      setErrors({
        general: getJournalApiErrorMessage(
          err,
          isEditing ? "Couldn't update story." : "Couldn't create story.",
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
              <Sparkles className="h-4 w-4 text-violet-400" />
            </div>
            <h3 className="text-white text-sm font-semibold leading-none">
              {isEditing ? "Edit Story" : "Add Story"}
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
            id="story-summary"
            label="Summary"
            required
            error={errors.summary}
            hint={`${summary.length}/2000`}
          >
            <Textarea
              ref={summaryRef}
              id="story-summary"
              placeholder="Summarize how your day went, key progress, or takeaways..."
              value={summary}
              maxLength={2000}
              rows={5}
              error={errors.summary}
              onChange={(e) => {
                setSummary(e.target.value);
                if (errors.summary) {
                  setErrors((prev) => ({ ...prev, summary: undefined }));
                }
              }}
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <FormField
              id="story-score"
              label="Score (0–100)"
              required
              error={errors.productivityScore}
            >
              <Input
                id="story-score"
                type="number"
                min={0}
                max={100}
                step={1}
                value={productivityScore}
                error={errors.productivityScore}
                onChange={(e) => {
                  setProductivityScore(e.target.value);
                  if (errors.productivityScore) {
                    setErrors((prev) => ({
                      ...prev,
                      productivityScore: undefined,
                    }));
                  }
                }}
              />
            </FormField>

            <FormField
              id="story-completed"
              label="Completed"
              required
              error={errors.completedTasks}
            >
              <Input
                id="story-completed"
                type="number"
                min={0}
                step={1}
                value={completedTasks}
                error={errors.completedTasks}
                onChange={(e) => {
                  setCompletedTasks(e.target.value);
                  if (errors.completedTasks) {
                    setErrors((prev) => ({
                      ...prev,
                      completedTasks: undefined,
                    }));
                  }
                }}
              />
            </FormField>

            <FormField
              id="story-pending"
              label="Pending"
              required
              error={errors.pendingTasks}
            >
              <Input
                id="story-pending"
                type="number"
                min={0}
                step={1}
                value={pendingTasks}
                error={errors.pendingTasks}
                onChange={(e) => {
                  setPendingTasks(e.target.value);
                  if (errors.pendingTasks) {
                    setErrors((prev) => ({ ...prev, pendingTasks: undefined }));
                  }
                }}
              />
            </FormField>
          </div>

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
              {isEditing ? "Save Changes" : "Save Story"}
            </Button>
          </div>
        </form>
      </ModalPanel>
    </Backdrop>,
    document.body,
  );
}
