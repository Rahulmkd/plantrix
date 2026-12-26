import { WeeklyPlan, WeeklyTask } from "@prisma/client";

export type WeeklyPlanWithTasks = WeeklyPlan & {
  weeklyTasks: WeeklyTask[];
};

export interface IWeeklyRepository {
  upsertPlan(userId: string, weekStart: string): Promise<WeeklyPlan>;
  getPlan(
    userId: string,
    weekStart: string,
  ): Promise<WeeklyPlanWithTasks | null>;
  createTask(data: {
    weeklyPlanId: string;
    title: string;
    description?: string | null;
    day: string;
    priority: string;
    category: string;
    duration: number;
    startTime?: string | null;
    repeatWeekly?: boolean;
    sourceTaskId?: string | null;
  }): Promise<WeeklyTask>;
  updateTask(
    taskId: string,
    data: Partial<{
      title: string;
      description: string | null;
      day: string;
      priority: string;
      category: string;
      duration: number;
      startTime: string;
      repeatWeekly: boolean;
      sourceTaskId: string | null;
      completed: boolean;
    }>,
  ): Promise<WeeklyTask>;
  getTaskById(taskId: string): Promise<WeeklyTask | null>;
  planExistsForUser(planId: string, userId: string): Promise<boolean>;
  deleteTask(taskId: string): Promise<void>;
  findRecurringTasksForUser(
    userId: string,
    beforeOrOnWeekStart?: string,
  ): Promise<(WeeklyTask & { weeklyPlan: { weekStart: string } })[]>;
}
