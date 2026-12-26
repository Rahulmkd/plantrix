"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Pencil,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { IVisionGoal } from "../types/vision-board.types";
import { formatGoalNumber } from "../utils/vision-board.utils";

interface VisionGoalCardProps {
  goal: IVisionGoal;
  index: number;
  totalCount: number;
  isDragging?: boolean;
  isDropTarget?: boolean;
  isReordering?: boolean;
  onToggle: (goal: IVisionGoal) => void;
  onEdit: (goal: IVisionGoal) => void;
  onDelete: (goal: IVisionGoal) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onDragStart: (index: number) => void;
  onDragOver: (e: React.DragEvent<HTMLDivElement>, index: number) => void;
  onDrop: (e: React.DragEvent<HTMLDivElement>, index: number) => void;
  onDragEnd: () => void;
}

export function VisionGoalCard({
  goal,
  index,
  totalCount,
  isDragging = false,
  isDropTarget = false,
  isReordering = false,
  onToggle,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: VisionGoalCardProps) {
  const [dragArmed, setDragArmed] = useState(false);

  const isFirst = index === 0;
  const isLast = index === totalCount - 1;

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
    >
      <div
        draggable={dragArmed && totalCount > 1}
        onDragStart={(e) => {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", goal.id);
          onDragStart(index);
        }}
        onDragOver={(e) => onDragOver(e, index)}
        onDrop={(e) => onDrop(e, index)}
        onDragEnd={() => {
          setDragArmed(false);
          onDragEnd();
        }}
        className={cn(
          "group relative rounded-xl border px-4 py-3.5 sm:px-5 sm:py-4 transition-all duration-150",
          goal.completed
            ? "border-white/[0.06] bg-white/[0.015] hover:border-emerald-500/25 hover:bg-emerald-500/[0.025]"
            : "border-white/[0.07] bg-white/[0.025] hover:border-violet-500/30 hover:bg-white/[0.04]",
          isDragging && "opacity-40 border-violet-500/50",
          isDropTarget &&
            "border-violet-400/60 bg-violet-500/[0.06] ring-1 ring-violet-500/25",
        )}
      >
        <div className="flex items-start gap-3 sm:gap-3.5">
          {/* Drag Handle & Minimal Index Number */}
          <div className="flex items-center gap-1 shrink-0 pt-0.5 select-none">
            {totalCount > 1 && (
              <span
                aria-hidden
                title="Drag to reorder"
                onMouseEnter={() => setDragArmed(true)}
                onMouseLeave={() => setDragArmed(false)}
                className="hidden sm:flex h-5 w-4 -ml-1.5 items-center justify-center rounded text-white/15 group-hover:text-white/35 hover:!text-violet-300 cursor-grab active:cursor-grabbing transition-colors"
              >
                <GripVertical className="h-3.5 w-3.5" />
              </span>
            )}

            <span
              className={cn(
                "w-6 font-mono text-xs font-medium tabular-nums transition-colors",
                goal.completed ? "text-emerald-400/70" : "text-violet-400/80",
              )}
            >
              {formatGoalNumber(index)}
            </span>
          </div>

          {/* Checkbox */}
          <button
            type="button"
            role="checkbox"
            aria-checked={goal.completed}
            aria-label={
              goal.completed
                ? `Mark "${goal.heading}" as incomplete`
                : `Mark "${goal.heading}" as complete`
            }
            onClick={() => onToggle(goal)}
            className={cn(
              "mt-[3px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-all duration-150 cursor-pointer active:scale-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60",
              goal.completed
                ? "border-emerald-500 bg-emerald-500 text-white"
                : "border-white/20 bg-transparent hover:border-violet-400 hover:bg-violet-500/10",
            )}
          >
            {goal.completed && <Check className="h-3 w-3 stroke-[3]" />}
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h3
              className={cn(
                "text-sm sm:text-[15px] font-medium leading-snug break-words transition-colors",
                goal.completed
                  ? "text-white/40 line-through decoration-white/25"
                  : "text-white/95",
              )}
            >
              {goal.heading}
            </h3>

            {goal.description && (
              <p
                className={cn(
                  "mt-1 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line break-words transition-colors",
                  goal.completed ? "text-white/25" : "text-white/50",
                )}
              >
                {goal.description}
              </p>
            )}

            {goal.completed && goal.completedAt && (
              <p className="mt-2 text-[11px] text-emerald-400/70 tabular-nums">
                Completed{" "}
                {new Date(goal.completedAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            )}
          </div>

          {/* Quiet Progressive-Disclosure Actions */}
          <div className="flex items-center gap-0.5 shrink-0 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
            {totalCount > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => onMoveUp(index)}
                  disabled={isFirst || isReordering}
                  aria-label={`Move goal ${index + 1} up`}
                  title="Move up"
                  className="h-7 w-7 rounded-md flex items-center justify-center text-white/35 hover:text-white hover:bg-white/[0.07] disabled:opacity-20 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <ChevronUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onMoveDown(index)}
                  disabled={isLast || isReordering}
                  aria-label={`Move goal ${index + 1} down`}
                  title="Move down"
                  className="h-7 w-7 rounded-md flex items-center justify-center text-white/35 hover:text-white hover:bg-white/[0.07] disabled:opacity-20 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
                <span
                  aria-hidden
                  className="hidden sm:inline-block h-3.5 w-px bg-white/[0.08] mx-1"
                />
              </>
            )}

            <button
              type="button"
              onClick={() => onEdit(goal)}
              aria-label={`Edit goal "${goal.heading}"`}
              title="Edit goal"
              className="h-7 w-7 rounded-md flex items-center justify-center text-white/35 hover:text-violet-300 hover:bg-violet-500/10 transition-colors cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(goal)}
              aria-label={`Delete goal "${goal.heading}"`}
              title="Delete goal"
              className="h-7 w-7 rounded-md flex items-center justify-center text-white/35 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
