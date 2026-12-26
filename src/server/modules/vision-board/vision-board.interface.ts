import { VisionBoard, VisionGoal } from "@prisma/client";

export type VisionBoardWithGoals = VisionBoard & {
  goals: VisionGoal[];
};

export interface VisionGoalInputData {
  heading: string;
  description: string | null;
  completed?: boolean;
  completedAt?: Date | null;
}

export interface VisionBoardCreateData {
  userId: string;
  title: string;
  targetYear: number;
  goals: VisionGoalInputData[];
}

export interface VisionBoardUpdateData {
  title?: string;
  targetYear?: number;
}

export interface VisionGoalCreateData {
  visionBoardId: string;
  heading: string;
  description: string | null;
  completed: boolean;
  completedAt: Date | null;
}

export interface VisionGoalUpdateData {
  heading?: string;
  description?: string | null;
  completed?: boolean;
  completedAt?: Date | null;
}

export interface IVisionBoardRepository {
  createBoard(data: VisionBoardCreateData): Promise<VisionBoardWithGoals>;
  getBoardsByUserId(userId: string): Promise<VisionBoardWithGoals[]>;
  getBoardById(boardId: string): Promise<VisionBoardWithGoals | null>;
  updateBoard(
    boardId: string,
    data: VisionBoardUpdateData,
  ): Promise<VisionBoardWithGoals>;
  deleteBoard(boardId: string): Promise<void>;

  getGoalById(goalId: string): Promise<VisionGoal | null>;
  createGoal(data: VisionGoalCreateData): Promise<VisionGoal>;
  updateGoal(goalId: string, data: VisionGoalUpdateData): Promise<VisionGoal>;
  deleteGoalAndReindex(boardId: string, goalId: string): Promise<void>;
  reorderGoals(boardId: string, orderedGoalIds: string[]): Promise<VisionGoal[]>;
}
