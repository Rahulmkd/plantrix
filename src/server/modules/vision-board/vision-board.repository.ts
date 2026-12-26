import { Prisma } from "@prisma/client";
import { prisma } from "@/server/lib/prisma";
import {
  IVisionBoardRepository,
  VisionBoardCreateData,
  VisionBoardUpdateData,
  VisionGoalCreateData,
  VisionGoalUpdateData,
} from "./vision-board.interface";

const goalOrderBy: Prisma.VisionGoalOrderByWithRelationInput[] = [
  { position: "asc" },
  { createdAt: "asc" },
];

export class VisionBoardRepository implements IVisionBoardRepository {
  async createBoard(data: VisionBoardCreateData) {
    return prisma.visionBoard.create({
      data: {
        userId: data.userId,
        title: data.title,
        targetYear: data.targetYear,
        goals:
          data.goals.length > 0
            ? {
                create: data.goals.map((goal, index) => ({
                  heading: goal.heading,
                  description: goal.description,
                  completed: Boolean(goal.completed),
                  completedAt: goal.completed ? (goal.completedAt ?? new Date()) : null,
                  position: index,
                })),
              }
            : undefined,
      },
      include: {
        goals: { orderBy: goalOrderBy },
      },
    });
  }

  async getBoardsByUserId(userId: string) {
    return prisma.visionBoard.findMany({
      where: { userId },
      include: {
        goals: { orderBy: goalOrderBy },
      },
      orderBy: [{ targetYear: "desc" }, { createdAt: "desc" }],
    });
  }

  async getBoardById(boardId: string) {
    return prisma.visionBoard.findUnique({
      where: { id: boardId },
      include: {
        goals: { orderBy: goalOrderBy },
      },
    });
  }

  async updateBoard(boardId: string, data: VisionBoardUpdateData) {
    const updateData: Prisma.VisionBoardUpdateInput = {};

    if (data.title !== undefined) updateData.title = data.title;
    if (data.targetYear !== undefined) updateData.targetYear = data.targetYear;

    return prisma.visionBoard.update({
      where: { id: boardId },
      data: updateData,
      include: {
        goals: { orderBy: goalOrderBy },
      },
    });
  }

  async deleteBoard(boardId: string) {
    await prisma.visionBoard.delete({
      where: { id: boardId },
    });
  }

  async getGoalById(goalId: string) {
    return prisma.visionGoal.findUnique({
      where: { id: goalId },
    });
  }

  async createGoal(data: VisionGoalCreateData) {
    return prisma.$transaction(async (tx) => {
      const agg = await tx.visionGoal.aggregate({
        where: { visionBoardId: data.visionBoardId },
        _max: { position: true },
      });

      const nextPosition = (agg._max.position ?? -1) + 1;

      return tx.visionGoal.create({
        data: {
          visionBoardId: data.visionBoardId,
          heading: data.heading,
          description: data.description,
          completed: data.completed,
          completedAt: data.completedAt,
          position: nextPosition,
        },
      });
    });
  }

  async updateGoal(goalId: string, data: VisionGoalUpdateData) {
    const updateData: Prisma.VisionGoalUpdateInput = {};

    if (data.heading !== undefined) updateData.heading = data.heading;
    if (data.description !== undefined)
      updateData.description = data.description;
    if (data.completed !== undefined) updateData.completed = data.completed;
    if (data.completedAt !== undefined)
      updateData.completedAt = data.completedAt;

    return prisma.visionGoal.update({
      where: { id: goalId },
      data: updateData,
    });
  }

  async deleteGoalAndReindex(boardId: string, goalId: string) {
    await prisma.$transaction(async (tx) => {
      await tx.visionGoal.delete({
        where: { id: goalId },
      });

      const remaining = await tx.visionGoal.findMany({
        where: { visionBoardId: boardId },
        orderBy: goalOrderBy,
        select: { id: true, position: true },
      });

      await Promise.all(
        remaining.map((goal, index) =>
          goal.position !== index
            ? tx.visionGoal.update({
                where: { id: goal.id },
                data: { position: index },
              })
            : Promise.resolve(),
        ),
      );
    });
  }

  async reorderGoals(boardId: string, orderedGoalIds: string[]) {
    return prisma.$transaction(async (tx) => {
      await Promise.all(
        orderedGoalIds.map((goalId, index) =>
          tx.visionGoal.update({
            where: { id: goalId },
            data: { position: index },
          }),
        ),
      );

      return tx.visionGoal.findMany({
        where: { visionBoardId: boardId },
        orderBy: goalOrderBy,
      });
    });
  }
}
