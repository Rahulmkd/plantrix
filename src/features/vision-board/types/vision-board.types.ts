export interface IVisionGoal {
  id: string;
  visionBoardId: string;
  heading: string;
  description: string | null;
  completed: boolean;
  completedAt: string | null;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface IVisionBoardProgress {
  totalGoals: number;
  completedGoals: number;
  progressPercent: number;
}

export interface IVisionBoard {
  id: string;
  userId: string;
  title: string;
  targetYear: number;
  goals: IVisionGoal[];
  progress: IVisionBoardProgress;
  createdAt: string;
  updatedAt: string;
}

export interface IVisionBoardListResponse {
  boards: IVisionBoard[];
}

export interface CreateVisionGoalInput {
  heading: string;
  description?: string | null;
  completed?: boolean;
}

export interface CreateVisionBoardPayload {
  title: string;
  targetYear: number;
  goals?: CreateVisionGoalInput[];
}

export interface UpdateVisionBoardPayload {
  title?: string;
  targetYear?: number;
}

export interface UpdateVisionGoalPayload {
  heading?: string;
  description?: string | null;
  completed?: boolean;
}

export interface ReorderVisionGoalsPayload {
  goalIds: string[];
}
