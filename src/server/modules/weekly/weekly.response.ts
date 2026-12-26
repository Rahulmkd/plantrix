export interface WeeklyTaskResponseDTO {
  id: string;
  weeklyPlanId: string;
  title: string;
  description?: string | null;
  day: string;
  priority: string;
  category: string;
  duration: number;
  startTime: string;
  repeatWeekly: boolean;
  sourceTaskId?: string | null;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface WeeklyPlanResponseDTO {
  id: string;
  userId: string;
  weekStart: string;
  tasks: WeeklyTaskResponseDTO[];
  stats: {
    total: number;
    completed: number;
    pending: number;
    progressPercent: number;
  };
  createdAt: Date;
  updatedAt: Date;
}
