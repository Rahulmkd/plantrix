import { VisionGoal } from "@prisma/client";
import { VisionBoardWithGoals } from "./vision-board.interface";
import {
  VisionBoardProgressDTO,
  VisionBoardResponseDTO,
  VisionGoalResponseDTO,
} from "./vision-board.response";

export const computeBoardProgress = (
  goals: Pick<VisionGoal, "completed">[],
): VisionBoardProgressDTO => {
  const totalGoals = goals.length;
  const completedGoals = goals.filter((goal) => goal.completed).length;
  const progressPercent =
    totalGoals === 0 ? 0 : Math.round((completedGoals / totalGoals) * 100);

  return {
    totalGoals,
    completedGoals,
    progressPercent,
  };
};

export const toVisionGoalResponse = (
  goal: VisionGoal,
): VisionGoalResponseDTO => ({
  id: goal.id,
  visionBoardId: goal.visionBoardId,
  heading: goal.heading,
  description: goal.description,
  completed: goal.completed,
  completedAt: goal.completedAt,
  position: goal.position,
  createdAt: goal.createdAt,
  updatedAt: goal.updatedAt,
});

export const toVisionGoalListResponse = (
  goals: VisionGoal[],
): VisionGoalResponseDTO[] => goals.map(toVisionGoalResponse);

export const toVisionBoardResponse = (
  board: VisionBoardWithGoals,
): VisionBoardResponseDTO => {
  const orderedGoals = [...board.goals].sort((a, b) => {
    if (a.position !== b.position) return a.position - b.position;
    return a.createdAt.getTime() - b.createdAt.getTime();
  });

  return {
    id: board.id,
    userId: board.userId,
    title: board.title,
    targetYear: board.targetYear,
    goals: toVisionGoalListResponse(orderedGoals),
    progress: computeBoardProgress(orderedGoals),
    createdAt: board.createdAt,
    updatedAt: board.updatedAt,
  };
};

export const toVisionBoardListResponse = (
  boards: VisionBoardWithGoals[],
): VisionBoardResponseDTO[] => boards.map(toVisionBoardResponse);
