import { prisma } from "@/server/lib/prisma";
import { IActionRepository } from "./action.interface";

export class ActionRepository implements IActionRepository {
  async createAction(data: { userId: string; actionName: string }) {
    return prisma.action.create({ data });
  }

  async getActionsByUserId(userId: string) {
    return prisma.action.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
      include: {
        _count: { select: { tasks: true } },
      },
    });
  }

  async getActionById(actionId: string) {
    return prisma.action.findUnique({
      where: { id: actionId },
      include: {
        _count: { select: { tasks: true } },
      },
    });
  }

  async updateAction(
    actionId: string,
    data: Partial<{
      actionName: string;
    }>,
  ) {
    return prisma.action.update({
      where: { id: actionId },
      data,
    });
  }

  async countTasksForAction(actionId: string) {
    return prisma.task.count({ where: { actionId } });
  }

  async deleteAction(actionId: string) {
    await prisma.action.delete({
      where: { id: actionId },
    });
  }
}
