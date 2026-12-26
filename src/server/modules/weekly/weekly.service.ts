import { AppError } from "@/server/utils/api-error";
import { WeeklyMapper } from "./weekly.mapper";
import weeklyRepository from "./weekly.repository";
import { CreateWeeklyTaskDTO, UpdateWeeklyTaskDTO } from "./weekly.schema";

class WeeklyService {
  async getOrCreatePlan(userId: string, weekStart: string) {
    const plan = await weeklyRepository.upsertPlan(userId, weekStart);

    await this.syncRecurringTasks(userId, weekStart, plan.id);

    const fullPlan = await weeklyRepository.getPlan(userId, weekStart);

    if (!fullPlan) throw new AppError("Weekly plan not found", 404);

    return WeeklyMapper.toPlanResponse(fullPlan);
  }

  async createTask(userId: string, data: CreateWeeklyTaskDTO) {
    const { weekStart, ...taskData } = data;

    const plan = await weeklyRepository.upsertPlan(userId, weekStart);

    const task = await weeklyRepository.createTask({
      weeklyPlanId: plan.id,
      ...taskData,
    });

    return WeeklyMapper.toTaskResponse(task);
  }

  async updateTask(userId: string, taskId: string, data: UpdateWeeklyTaskDTO) {
    await this.assertOwnership(userId, taskId);
    const updated = await weeklyRepository.updateTask(taskId, data);
    return WeeklyMapper.toTaskResponse(updated);
  }

  async toggleTask(userId: string, taskId: string) {
    const existing = await this.assertOwnership(userId, taskId);

    const updated = await weeklyRepository.updateTask(taskId, {
      completed: !existing.completed,
    });

    return WeeklyMapper.toTaskResponse(updated);
  }

  async deleteTask(userId: string, taskId: string) {
    await this.assertOwnership(userId, taskId);
    await weeklyRepository.deleteTask(taskId);
    return true;
  }

  private async syncRecurringTasks(
    userId: string,
    targetWeekStart: string,
    targetPlanId: string,
  ) {
    const recurringTasks = await weeklyRepository.findRecurringTasksForUser(
      userId,
      targetWeekStart,
    );

    if (!recurringTasks.length) return;

    const priorRecurring = recurringTasks.filter(
      (t) => t.weeklyPlan.weekStart < targetWeekStart,
    );

    if (!priorRecurring.length) return;

    const rootMap = new Map<string, (typeof priorRecurring)[0]>();
    for (const task of priorRecurring) {
      const rootId = task.sourceTaskId || task.id;
      const existing = rootMap.get(rootId);
      if (
        !existing ||
        new Date(task.updatedAt) > new Date(existing.updatedAt)
      ) {
        rootMap.set(rootId, task);
      }
    }

    const currentPlan = await weeklyRepository.getPlan(userId, targetWeekStart);
    const existingTasks = currentPlan?.weeklyTasks ?? [];

    for (const [rootId, template] of rootMap.entries()) {
      if (!template.repeatWeekly) continue;

      const alreadyScheduled = existingTasks.some(
        (t) =>
          t.id === rootId ||
          t.sourceTaskId === rootId ||
          (t.title === template.title &&
            t.day === template.day &&
            t.startTime === template.startTime),
      );

      if (!alreadyScheduled) {
        await weeklyRepository.createTask({
          weeklyPlanId: targetPlanId,
          title: template.title,
          description: template.description,
          day: template.day,
          priority: template.priority,
          category: template.category,
          duration: template.duration,
          startTime: template.startTime,
          repeatWeekly: true,
          sourceTaskId: rootId,
        });
      }
    }
  }

  private async assertOwnership(userId: string, taskId: string) {
    const task = await weeklyRepository.getTaskById(taskId);

    if (!task) throw new AppError("Weekly task not found", 404);

    const belongsToUser = await weeklyRepository.planExistsForUser(
      task.weeklyPlanId,
      userId,
    );

    if (!belongsToUser) throw new AppError("Weekly task not found", 404);

    return task;
  }
}

const weeklyService = new WeeklyService();
export default weeklyService;
