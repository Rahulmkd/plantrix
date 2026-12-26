"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Pencil,
  Plus,
  Target,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  useDeleteVisionBoardMutation,
  useDeleteVisionGoalMutation,
  useGetVisionBoardsQuery,
  useReorderVisionGoalsMutation,
  useToggleVisionGoalMutation,
} from "../services/vision-board.service";
import { IVisionBoard, IVisionGoal } from "../types/vision-board.types";
import { getApiErrorMessage } from "../utils/vision-board.utils";
import { VisionBoardHeader } from "./VisionBoardHeader";
import { VisionGoalCard } from "./VisionGoalCard";
import { VisionBoardModal } from "./VisionBoardModal";
import { VisionGoalModal } from "./VisionBoardGoalModal";
import { VisionBoardDeleteModal } from "./VisionBoardDeleteModal";
import { VisionBoardSkeleton } from "./VisionBoardSkeleton";

export function VisionBoardPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestedBoardId = searchParams.get("board");

  const { data, isLoading, isError, refetch } = useGetVisionBoardsQuery();
  const boards = useMemo(() => data?.boards ?? [], [data?.boards]);

  const activeBoard = useMemo<IVisionBoard | null>(() => {
    if (boards.length === 0) return null;
    if (requestedBoardId) {
      const match = boards.find((board) => board.id === requestedBoardId);
      if (match) return match;
    }
    return boards[0];
  }, [boards, requestedBoardId]);

  const totals = useMemo(() => {
    let totalGoals = 0;
    let completedGoals = 0;
    for (const board of boards) {
      totalGoals += board.progress.totalGoals;
      completedGoals += board.progress.completedGoals;
    }
    return { totalGoals, completedGoals };
  }, [boards]);

  // Modals state
  const [isCreateBoardOpen, setIsCreateBoardOpen] = useState(false);
  const [boardToEdit, setBoardToEdit] = useState<IVisionBoard | null>(null);
  const [boardToDelete, setBoardToDelete] = useState<IVisionBoard | null>(null);
  const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);
  const [goalToEdit, setGoalToEdit] = useState<IVisionGoal | null>(null);
  const [goalToDelete, setGoalToDelete] = useState<IVisionGoal | null>(null);

  // Drag-and-drop state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);

  const [toggleGoal] = useToggleVisionGoalMutation();
  const [reorderGoals, { isLoading: isReordering }] =
    useReorderVisionGoalsMutation();
  const [deleteBoard, { isLoading: isDeletingBoard }] =
    useDeleteVisionBoardMutation();
  const [deleteGoal, { isLoading: isDeletingGoal }] =
    useDeleteVisionGoalMutation();

  const selectBoard = (boardId: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!boardId) params.delete("board");
    else params.set("board", boardId);
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const handleToggleGoal = async (goal: IVisionGoal) => {
    if (!activeBoard) return;
    try {
      await toggleGoal({
        boardId: activeBoard.id,
        goalId: goal.id,
      }).unwrap();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't update goal status."));
    }
  };

  const commitReorder = async (fromIndex: number, toIndex: number) => {
    if (!activeBoard || fromIndex === toIndex) return;
    const goals = activeBoard.goals;
    if (
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= goals.length ||
      toIndex >= goals.length
    ) {
      return;
    }

    const nextGoals = [...goals];
    const [moved] = nextGoals.splice(fromIndex, 1);
    nextGoals.splice(toIndex, 0, moved);

    try {
      await reorderGoals({
        boardId: activeBoard.id,
        data: { goalIds: nextGoals.map((g) => g.id) },
      }).unwrap();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't reorder goals."));
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    index: number,
  ) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (draggedIndex !== null && draggedIndex !== index) {
      setDropTargetIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    const from = draggedIndex;
    setDraggedIndex(null);
    setDropTargetIndex(null);
    if (from !== null && from !== index) {
      void commitReorder(from, index);
    }
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDropTargetIndex(null);
  };

  const handleConfirmDeleteBoard = async () => {
    if (!boardToDelete) return;
    try {
      const deletedId = boardToDelete.id;
      await deleteBoard(deletedId).unwrap();
      toast.success(`"${boardToDelete.title}" deleted.`);
      setBoardToDelete(null);

      if (requestedBoardId === deletedId) {
        const nextBoard = boards.find((b) => b.id !== deletedId);
        selectBoard(nextBoard?.id ?? null);
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't delete vision."));
    }
  };

  const handleConfirmDeleteGoal = async () => {
    if (!activeBoard || !goalToDelete) return;
    try {
      await deleteGoal({
        boardId: activeBoard.id,
        goalId: goalToDelete.id,
      }).unwrap();
      toast.success("Goal removed.");
      setGoalToDelete(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't delete goal."));
    }
  };

  const isComplete =
    activeBoard !== null &&
    activeBoard.progress.totalGoals > 0 &&
    activeBoard.progress.progressPercent === 100;

  return (
    <div className="space-y-6">
      <VisionBoardHeader
        boardCount={boards.length}
        totalGoals={totals.totalGoals}
        completedGoals={totals.completedGoals}
        isLoading={isLoading}
        onCreateBoard={() => setIsCreateBoardOpen(true)}
      />

      {isLoading ? (
        <VisionBoardSkeleton />
      ) : isError ? (
        <div className="rounded-xl border border-red-500/20 bg-red-500/[0.04] p-8 flex flex-col items-center text-center gap-3">
          <AlertCircle className="h-6 w-6 text-red-400" />
          <div>
            <h3 className="text-white font-medium text-sm">
              Couldn&apos;t load My Vision
            </h3>
            <p className="text-white/45 text-xs mt-1">
              Please check your connection and try again.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="cursor-pointer mt-1"
          >
            Retry
          </Button>
        </div>
      ) : boards.length === 0 ? (
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02]">
          <EmptyState
            icon={Target}
            title="No visions yet"
            description="Create your first vision with a title, target year, and numbered goals."
            actionLabel="+ New Vision"
            onAction={() => setIsCreateBoardOpen(true)}
          />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Minimal Underline Tab Switcher */}
          <div
            className="flex items-center gap-1 border-b border-white/[0.07] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="tablist"
            aria-label="Your visions"
          >
            {boards.map((board) => {
              const isSelected = activeBoard?.id === board.id;
              const boardComplete =
                board.progress.totalGoals > 0 &&
                board.progress.progressPercent === 100;

              return (
                <button
                  key={board.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => selectBoard(board.id)}
                  className={cn(
                    "relative shrink-0 flex items-center gap-2 px-3.5 py-2.5 text-sm transition-colors cursor-pointer whitespace-nowrap",
                    isSelected
                      ? "text-white font-medium"
                      : "text-white/45 hover:text-white/75",
                  )}
                >
                  <span className="max-w-[180px] truncate">{board.title}</span>
                  <span
                    className={cn(
                      "text-[11px] tabular-nums",
                      isSelected ? "text-violet-300/90" : "text-white/30",
                    )}
                  >
                    {board.targetYear}
                  </span>
                  {boardComplete && (
                    <span
                      aria-label="Completed"
                      className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0"
                    />
                  )}
                  {isSelected && (
                    <motion.span
                      layoutId="my-vision-active-tab"
                      transition={{
                        type: "spring",
                        stiffness: 480,
                        damping: 36,
                      }}
                      className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-violet-500"
                    />
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setIsCreateBoardOpen(true)}
              aria-label="Create another vision"
              title="New Vision"
              className="shrink-0 ml-1 mb-1 h-7 w-7 rounded-md flex items-center justify-center text-white/35 hover:text-violet-300 hover:bg-violet-500/10 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {/* Active Vision Section */}
          {activeBoard && (
            <motion.section
              key={activeBoard.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="space-y-5"
            >
              {/* Minimal Overview & Progress Panel */}
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0 flex items-center flex-wrap gap-2.5">
                    <h2 className="text-lg sm:text-xl font-semibold text-white tracking-tight break-words">
                      {activeBoard.title}
                    </h2>
                    <span className="inline-flex items-center rounded-md border border-violet-500/20 bg-violet-500/10 px-2 py-0.5 text-[11px] font-medium text-violet-300 tabular-nums">
                      {activeBoard.targetYear}
                    </span>
                    {isComplete && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        Done
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsAddGoalOpen(true)}
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-white/10 bg-white/[0.04] hover:border-violet-500/40 hover:bg-violet-500/10 text-xs font-medium text-white/90 hover:text-violet-200 transition-colors cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Goal
                    </button>

                    <button
                      type="button"
                      onClick={() => setBoardToEdit(activeBoard)}
                      aria-label={`Edit "${activeBoard.title}"`}
                      title="Edit vision"
                      className="h-8 w-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setBoardToDelete(activeBoard)}
                      aria-label={`Delete "${activeBoard.title}"`}
                      title="Delete vision"
                      className="h-8 w-8 rounded-lg flex items-center justify-center text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Clean Progress Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white/45 tabular-nums">
                      <span
                        className={cn(
                          "font-medium",
                          isComplete ? "text-emerald-400" : "text-white/80",
                        )}
                      >
                        {activeBoard.progress.completedGoals}
                      </span>{" "}
                      of{" "}
                      <span className="font-medium text-white/80">
                        {activeBoard.progress.totalGoals}
                      </span>{" "}
                      {activeBoard.progress.totalGoals === 1 ? "goal" : "goals"}{" "}
                      completed
                    </span>
                    <span
                      className={cn(
                        "font-semibold tabular-nums",
                        isComplete ? "text-emerald-400" : "text-violet-300",
                      )}
                    >
                      {activeBoard.progress.progressPercent}%
                    </span>
                  </div>

                  <div
                    role="progressbar"
                    aria-valuenow={activeBoard.progress.progressPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${activeBoard.title} progress`}
                    className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden"
                  >
                    <motion.div
                      initial={false}
                      animate={{
                        width: `${activeBoard.progress.progressPercent}%`,
                      }}
                      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                      className={cn(
                        "h-full rounded-full",
                        isComplete ? "bg-emerald-500" : "bg-violet-500",
                      )}
                    />
                  </div>
                </div>
              </div>

              {/* Goals List */}
              {activeBoard.goals.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/[0.08] bg-white/[0.015]">
                  <EmptyState
                    icon={Target}
                    title="No goals added yet"
                    description="Start by adding the first milestone for this vision."
                    actionLabel="+ Add Goal"
                    onAction={() => setIsAddGoalOpen(true)}
                  />
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-white/30">
                      Goals
                    </span>
                    <span className="text-[11px] text-white/30">
                      {isReordering
                        ? "Saving order…"
                        : activeBoard.goals.length > 1
                          ? "Drag or use arrows to reorder"
                          : ""}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    <AnimatePresence initial={false}>
                      {activeBoard.goals.map((goal, index) => (
                        <VisionGoalCard
                          key={goal.id}
                          goal={goal}
                          index={index}
                          totalCount={activeBoard.goals.length}
                          isDragging={draggedIndex === index}
                          isDropTarget={
                            dropTargetIndex === index && draggedIndex !== index
                          }
                          isReordering={isReordering}
                          onToggle={handleToggleGoal}
                          onEdit={setGoalToEdit}
                          onDelete={setGoalToDelete}
                          onMoveUp={(idx) => void commitReorder(idx, idx - 1)}
                          onMoveDown={(idx) => void commitReorder(idx, idx + 1)}
                          onDragStart={handleDragStart}
                          onDragOver={handleDragOver}
                          onDrop={handleDrop}
                          onDragEnd={handleDragEnd}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              )}
            </motion.section>
          )}
        </div>
      )}

      {/* Create / Edit Vision Modal */}
      <AnimatePresence>
        {(isCreateBoardOpen || boardToEdit) && (
          <VisionBoardModal
            boardToEdit={boardToEdit}
            onCreated={(created) => selectBoard(created.id)}
            onClose={() => {
              setIsCreateBoardOpen(false);
              setBoardToEdit(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Add / Edit Goal Modal */}
      <AnimatePresence>
        {activeBoard && (isAddGoalOpen || goalToEdit) && (
          <VisionGoalModal
            boardId={activeBoard.id}
            goalToEdit={goalToEdit}
            onClose={() => {
              setIsAddGoalOpen(false);
              setGoalToEdit(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Delete Vision Confirmation */}
      <AnimatePresence>
        {boardToDelete && (
          <VisionBoardDeleteModal
            title="Delete Vision"
            targetName={boardToDelete.title}
            description={
              boardToDelete.goals.length > 0
                ? `All ${boardToDelete.goals.length} ${
                    boardToDelete.goals.length === 1 ? "goal" : "goals"
                  } inside it will also be removed.`
                : "This action cannot be undone."
            }
            isDeleting={isDeletingBoard}
            onConfirm={handleConfirmDeleteBoard}
            onClose={() => setBoardToDelete(null)}
          />
        )}
      </AnimatePresence>

      {/* Delete Goal Confirmation */}
      <AnimatePresence>
        {goalToDelete && (
          <VisionBoardDeleteModal
            title="Delete Goal"
            targetName={goalToDelete.heading}
            description="Remaining goals will be renumbered automatically."
            isDeleting={isDeletingGoal}
            onConfirm={handleConfirmDeleteGoal}
            onClose={() => setGoalToDelete(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
