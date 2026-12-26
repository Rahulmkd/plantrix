import { VisionGoal } from "@prisma/client";
import { AppError } from "@/server/utils/api-error";
import {
  IVisionBoardRepository,
  VisionBoardUpdateData,
  VisionBoardWithGoals,
  VisionGoalUpdateData,
} from "./vision-board.interface";
import {
  toVisionBoardListResponse,
  toVisionBoardResponse,
  toVisionGoalListResponse,
  toVisionGoalResponse,
} from "./vision-board.mapper";
import { VisionBoardListResponseDTO } from "./vision-board.response";
import {
  CreateVisionBoardDTO,
  CreateVisionGoalDTO,
  MAX_GOALS_PER_BOARD,
  ReorderVisionGoalsDTO,
  UpdateVisionBoardDTO,
  UpdateVisionGoalDTO,
} from "./vision-board.schema";

const normalizeNullableString = (
  value: string | null | undefined,
): string | null => {
  if (value === undefined || value === null) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

export class VisionBoardService {
  constructor(private visionBoardRepo: IVisionBoardRepository) {}

  async createBoard(userId: string, data: CreateVisionBoardDTO) {
    const initialGoals = (data.goals ?? []).map((goal) => {
      const completed = Boolean(goal.completed);
      return {
        heading: goal.heading,
        description: normalizeNullableString(goal.description),
        completed,
        completedAt: completed ? new Date() : null,
      };
    });

    const board = await this.visionBoardRepo.createBoard({
      userId,
      title: data.title,
      targetYear: data.targetYear,
      goals: initialGoals,
    });

    return toVisionBoardResponse(board);
  }

  async getBoardsForUser(userId: string): Promise<VisionBoardListResponseDTO> {
    const boards = await this.visionBoardRepo.getBoardsByUserId(userId);
    return {
      boards: toVisionBoardListResponse(boards),
    };
  }

  async getBoardById(userId: string, boardId: string) {
    const board = await this.assertBoardOwnership(userId, boardId);
    return toVisionBoardResponse(board);
  }

  async updateBoard(
    userId: string,
    boardId: string,
    data: UpdateVisionBoardDTO,
  ) {
    await this.assertBoardOwnership(userId, boardId);

    const updatePayload: VisionBoardUpdateData = {};
    if (data.title !== undefined) updatePayload.title = data.title;
    if (data.targetYear !== undefined) updatePayload.targetYear = data.targetYear;

    const updated = await this.visionBoardRepo.updateBoard(
      boardId,
      updatePayload,
    );
    return toVisionBoardResponse(updated);
  }

  async deleteBoard(userId: string, boardId: string) {
    await this.assertBoardOwnership(userId, boardId);
    await this.visionBoardRepo.deleteBoard(boardId);
    return true;
  }

  async addGoal(userId: string, boardId: string, data: CreateVisionGoalDTO) {
    const board = await this.assertBoardOwnership(userId, boardId);

    if (board.goals.length >= MAX_GOALS_PER_BOARD) {
      throw new AppError(
        `A vision can have at most ${MAX_GOALS_PER_BOARD} goals.`,
        400,
      );
    }

    const completed = Boolean(data.completed);
    const goal = await this.visionBoardRepo.createGoal({
      visionBoardId: boardId,
      heading: data.heading,
      description: normalizeNullableString(data.description),
      completed,
      completedAt: completed ? new Date() : null,
    });

    return toVisionGoalResponse(goal);
  }

  async updateGoal(
    userId: string,
    boardId: string,
    goalId: string,
    data: UpdateVisionGoalDTO,
  ) {
    const { goal } = await this.assertGoalOwnership(userId, boardId, goalId);

    const updatePayload: VisionGoalUpdateData = {};
    if (data.heading !== undefined) updatePayload.heading = data.heading;
    if (data.description !== undefined) {
      updatePayload.description = normalizeNullableString(data.description);
    }
    if (data.completed !== undefined && data.completed !== goal.completed) {
      updatePayload.completed = data.completed;
      updatePayload.completedAt = data.completed ? new Date() : null;
    }

    const updated = await this.visionBoardRepo.updateGoal(goalId, updatePayload);
    return toVisionGoalResponse(updated);
  }

  async toggleGoal(userId: string, boardId: string, goalId: string) {
    const { goal } = await this.assertGoalOwnership(userId, boardId, goalId);
    const nextCompleted = !goal.completed;

    const updated = await this.visionBoardRepo.updateGoal(goalId, {
      completed: nextCompleted,
      completedAt: nextCompleted ? new Date() : null,
    });

    return toVisionGoalResponse(updated);
  }

  async deleteGoal(userId: string, boardId: string, goalId: string) {
    await this.assertGoalOwnership(userId, boardId, goalId);
    await this.visionBoardRepo.deleteGoalAndReindex(boardId, goalId);
    return true;
  }

  async reorderGoals(
    userId: string,
    boardId: string,
    data: ReorderVisionGoalsDTO,
  ) {
    const board = await this.assertBoardOwnership(userId, boardId);

    if (board.goals.length !== data.goalIds.length) {
      throw new AppError(
        "Reorder list must include all goals in this vision.",
        400,
      );
    }

    const validIds = new Set(board.goals.map((goal) => goal.id));
    for (const id of data.goalIds) {
      if (!validIds.has(id)) {
        throw new AppError("One or more goals do not belong to this vision.", 400);
      }
    }

    const reordered = await this.visionBoardRepo.reorderGoals(
      boardId,
      data.goalIds,
    );
    return toVisionGoalListResponse(reordered);
  }

  private async assertBoardOwnership(
    userId: string,
    boardId: string,
  ): Promise<VisionBoardWithGoals> {
    const board = await this.visionBoardRepo.getBoardById(boardId);
    if (!board || board.userId !== userId) {
      throw new AppError("Vision not found", 404);
    }
    return board;
  }

  private async assertGoalOwnership(
    userId: string,
    boardId: string,
    goalId: string,
  ): Promise<{ board: VisionBoardWithGoals; goal: VisionGoal }> {
    const board = await this.assertBoardOwnership(userId, boardId);
    const goal = await this.visionBoardRepo.getGoalById(goalId);
    if (!goal || goal.visionBoardId !== board.id) {
      throw new AppError("Vision goal not found", 404);
    }
    return { board, goal };
  }
}
