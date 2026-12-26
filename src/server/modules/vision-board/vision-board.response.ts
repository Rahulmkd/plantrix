export type VisionGoalResponseDTO = {
  id: string;
  visionBoardId: string;
  heading: string;
  description: string | null;
  completed: boolean;
  completedAt: Date | null;
  position: number;
  createdAt: Date;
  updatedAt: Date;
};

export type VisionBoardProgressDTO = {
  totalGoals: number;
  completedGoals: number;
  progressPercent: number;
};

export type VisionBoardResponseDTO = {
  id: string;
  userId: string;
  title: string;
  targetYear: number;
  goals: VisionGoalResponseDTO[];
  progress: VisionBoardProgressDTO;
  createdAt: Date;
  updatedAt: Date;
};

export type VisionBoardListResponseDTO = {
  boards: VisionBoardResponseDTO[];
};
