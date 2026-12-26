"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { Backdrop } from "@/components/ui/Backdrop";
import { ModalPanel } from "@/components/ui/ModalPanel";
import { FormField } from "@/components/shared/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  useAddVisionGoalMutation,
  useUpdateVisionGoalMutation,
} from "../services/vision-board.service";
import { IVisionGoal } from "../types/vision-board.types";
import { getApiErrorMessage } from "../utils/vision-board.utils";

interface VisionGoalModalProps {
  boardId: string;
  goalToEdit?: IVisionGoal | null;
  onClose: () => void;
}

export function VisionGoalModal({
  boardId,
  goalToEdit,
  onClose,
}: VisionGoalModalProps) {
  const isEditing = Boolean(goalToEdit);

  const [heading, setHeading] = useState(goalToEdit?.heading ?? "");
  const [description, setDescription] = useState(goalToEdit?.description ?? "");
  const [completed, setCompleted] = useState(goalToEdit?.completed ?? false);
  const [errors, setErrors] = useState<{ heading?: string; general?: string }>(
    {},
  );

  const headingInputRef = useRef<HTMLInputElement>(null);

  const [addGoal, { isLoading: isAdding }] = useAddVisionGoalMutation();
  const [updateGoal, { isLoading: isUpdating }] = useUpdateVisionGoalMutation();

  const isSubmitting = isAdding || isUpdating;

  useEffect(() => {
    const t = setTimeout(() => headingInputRef.current?.focus(), 80);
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

    const trimmedHeading = heading.trim();
    if (!trimmedHeading) {
      setErrors({ heading: "Goal heading is required." });
      return;
    }

    setErrors({});
    const cleanedDescription = description.trim() || null;

    try {
      if (isEditing && goalToEdit) {
        await updateGoal({
          boardId,
          goalId: goalToEdit.id,
          data: {
            heading: trimmedHeading,
            description: cleanedDescription,
            completed,
          },
        }).unwrap();
        toast.success("Goal updated.");
      } else {
        await addGoal({
          boardId,
          data: {
            heading: trimmedHeading,
            description: cleanedDescription,
            completed,
          },
        }).unwrap();
        toast.success("Goal added.");
      }
      onClose();
    } catch (err) {
      setErrors({
        general: getApiErrorMessage(
          err,
          isEditing ? "Couldn't update goal." : "Couldn't add goal.",
        ),
      });
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <Backdrop onClick={() => !isSubmitting && onClose()}>
      <ModalPanel className="max-w-md my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06] bg-[#0e0e16]">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-violet-500/15 border border-violet-500/20 flex items-center justify-center shrink-0">
              <Sparkles className="h-4 w-4 text-violet-400" />
            </div>
            <h3 className="text-white text-sm font-semibold leading-none">
              {isEditing ? "Edit Goal" : "Add Goal"}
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
            id="goal-heading"
            label="Heading"
            required
            error={errors.heading}
          >
            <Input
              ref={headingInputRef}
              id="goal-heading"
              placeholder="e.g. Run a half marathon"
              value={heading}
              maxLength={160}
              error={errors.heading}
              onChange={(e) => {
                setHeading(e.target.value);
                if (errors.heading) {
                  setErrors((prev) => ({ ...prev, heading: undefined }));
                }
              }}
            />
          </FormField>

          <FormField id="goal-description" label="Description">
            <Textarea
              id="goal-description"
              placeholder="Add context or key milestones (optional)"
              value={description}
              maxLength={2000}
              rows={3}
              onChange={(e) => setDescription(e.target.value)}
            />
          </FormField>

          <button
            type="button"
            role="checkbox"
            aria-checked={completed}
            onClick={() => setCompleted((prev) => !prev)}
            className="flex items-center gap-2.5 w-full rounded-lg border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] px-3 py-2.5 text-left transition-colors cursor-pointer"
          >
            <span
              className={cn(
                "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors",
                completed
                  ? "border-emerald-500 bg-emerald-500 text-white"
                  : "border-white/25 bg-transparent",
              )}
            >
              {completed && <Check className="h-3 w-3 stroke-[3]" />}
            </span>
            <span className="text-xs font-medium text-white/75">
              Mark as completed
            </span>
          </button>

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
              {isEditing ? "Save Goal" : "Add Goal"}
            </Button>
          </div>
        </form>
      </ModalPanel>
    </Backdrop>,
    document.body,
  );
}
