"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Plus, Target, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Backdrop } from "@/components/ui/Backdrop";
import { ModalPanel } from "@/components/ui/ModalPanel";
import { FormField } from "@/components/shared/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateVisionBoardMutation,
  useUpdateVisionBoardMutation,
} from "../services/vision-board.service";
import {
  CreateVisionGoalInput,
  IVisionBoard,
} from "../types/vision-board.types";
import {
  formatGoalNumber,
  getApiErrorMessage,
} from "../utils/vision-board.utils";
import { YearPicker } from "./YearPicker";

interface DraftGoalRow {
  localId: string;
  heading: string;
  description: string;
}

interface VisionBoardModalProps {
  boardToEdit?: IVisionBoard | null;
  onCreated?: (board: IVisionBoard) => void;
  onClose: () => void;
}

const createDraftRow = (suffix: number): DraftGoalRow => ({
  localId: `draft-${suffix}`,
  heading: "",
  description: "",
});

export function VisionBoardModal({
  boardToEdit,
  onCreated,
  onClose,
}: VisionBoardModalProps) {
  const isEditing = Boolean(boardToEdit);
  const defaultYear = new Date().getFullYear() + 1;

  const [title, setTitle] = useState(boardToEdit?.title ?? "");
  const [targetYear, setTargetYear] = useState<number>(
    boardToEdit?.targetYear ?? defaultYear,
  );
  const [nextRowId, setNextRowId] = useState(2);
  const [draftGoals, setDraftGoals] = useState<DraftGoalRow[]>(() =>
    isEditing ? [] : [createDraftRow(1)],
  );
  const [errors, setErrors] = useState<{ title?: string; general?: string }>(
    {},
  );

  const titleInputRef = useRef<HTMLInputElement>(null);

  const [createBoard, { isLoading: isCreating }] =
    useCreateVisionBoardMutation();
  const [updateBoard, { isLoading: isUpdating }] =
    useUpdateVisionBoardMutation();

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

  const handleAddGoalRow = () => {
    setDraftGoals((prev) => [...prev, createDraftRow(nextRowId)]);
    setNextRowId((prev) => prev + 1);
  };

  const handleUpdateGoalRow = (
    localId: string,
    field: "heading" | "description",
    value: string,
  ) => {
    setDraftGoals((prev) =>
      prev.map((row) =>
        row.localId === localId ? { ...row, [field]: value } : row,
      ),
    );
  };

  const handleRemoveGoalRow = (localId: string) => {
    setDraftGoals((prev) => prev.filter((row) => row.localId !== localId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrors({ title: "Title is required." });
      return;
    }

    setErrors({});

    try {
      if (isEditing && boardToEdit) {
        await updateBoard({
          id: boardToEdit.id,
          data: {
            title: trimmedTitle,
            targetYear,
          },
        }).unwrap();
        toast.success("Vision updated.");
        onClose();
        return;
      }

      const cleanedGoals: CreateVisionGoalInput[] = [];
      for (const row of draftGoals) {
        const heading = row.heading.trim();
        const description = row.description.trim();

        if (!heading && !description) continue;
        if (!heading && description) {
          setErrors({
            general: "Every goal with a description needs a heading.",
          });
          return;
        }

        cleanedGoals.push({
          heading,
          description: description || null,
        });
      }

      const created = await createBoard({
        title: trimmedTitle,
        targetYear,
        goals: cleanedGoals,
      }).unwrap();

      toast.success(`"${created.title}" created.`);
      onCreated?.(created);
      onClose();
    } catch (err) {
      setErrors({
        general: getApiErrorMessage(
          err,
          isEditing ? "Couldn't update vision." : "Couldn't create vision.",
        ),
      });
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <Backdrop onClick={() => !isSubmitting && onClose()}>
      <ModalPanel className="max-w-md max-h-[85vh] flex flex-col my-auto">
        {/* Header — matches WishlistItemModal */}
        <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-white/[0.06] bg-[#0e0e16]">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-violet-500/15 border border-violet-500/20 flex items-center justify-center shrink-0">
              <Target className="h-4 w-4 text-violet-400" />
            </div>
            <h3 className="text-white text-sm font-semibold leading-none">
              {isEditing ? "Edit Vision" : "New Vision"}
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

        {/* Scrollable Body */}
        <form
          id="my-vision-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 space-y-4 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.15)_transparent]"
        >
          {errors.general && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300"
            >
              {errors.general}
            </div>
          )}

          <FormField
            id="mv-title"
            label="Title"
            required
            error={errors.title}
          >
            <Input
              ref={titleInputRef}
              id="mv-title"
              placeholder="e.g. Career & Personal Growth"
              value={title}
              maxLength={120}
              error={errors.title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) {
                  setErrors((prev) => ({ ...prev, title: undefined }));
                }
              }}
            />
          </FormField>

          <FormField id="mv-year" label="Target Year" required>
            <YearPicker
              id="mv-year"
              value={targetYear}
              onChange={setTargetYear}
              disabled={isSubmitting}
            />
          </FormField>

          {/* Optional Goals (Create Mode) */}
          {!isEditing && (
            <div className="space-y-3 pt-3 border-t border-white/[0.06]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-white/65">
                  Goals{" "}
                  <span className="text-white/35 font-normal">(optional)</span>
                </span>
                <button
                  type="button"
                  onClick={handleAddGoalRow}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-violet-300 hover:bg-violet-500/10 transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>

              {draftGoals.length === 0 ? (
                <p className="text-xs text-white/35 text-center py-3 rounded-lg border border-dashed border-white/10">
                  No goals added yet. You can add them anytime later.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {draftGoals.map((row, idx) => (
                    <div
                      key={row.localId}
                      className="rounded-lg border border-white/10 bg-white/[0.03] p-3 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-5 font-mono text-[11px] font-medium text-violet-400/80 tabular-nums shrink-0 text-center">
                          {formatGoalNumber(idx)}
                        </span>
                        <Input
                          placeholder="Goal heading"
                          value={row.heading}
                          maxLength={160}
                          onChange={(e) =>
                            handleUpdateGoalRow(
                              row.localId,
                              "heading",
                              e.target.value,
                            )
                          }
                          className="h-9 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveGoalRow(row.localId)}
                          aria-label="Remove goal"
                          className="h-8 w-8 shrink-0 rounded-lg flex items-center justify-center text-white/35 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <Textarea
                        placeholder="Description (optional)"
                        value={row.description}
                        maxLength={2000}
                        rows={2}
                        onChange={(e) =>
                          handleUpdateGoalRow(
                            row.localId,
                            "description",
                            e.target.value,
                          )
                        }
                        className="min-h-[60px] text-xs"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </form>

        {/* Pinned Footer */}
        <div className="shrink-0 flex gap-3 px-5 py-4 border-t border-white/[0.06] bg-[#0e0e16]">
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
            form="my-vision-form"
            variant="gradient"
            className="flex-1 h-10 cursor-pointer"
            loading={isSubmitting}
          >
            {isEditing ? "Save Changes" : "Create Vision"}
          </Button>
        </div>
      </ModalPanel>
    </Backdrop>,
    document.body,
  );
}
