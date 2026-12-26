import { prisma } from "@/server/lib/prisma";
import { IAuthRepository } from "./auth.interface";

export class AuthRepository implements IAuthRepository {
  async getUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  async getUserById(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
    });
  }

  async createUser(data: {
    name: string;
    email: string;
    password: string;
    phoneNumber: string;
  }) {
    return prisma.user.create({ data });
  }

  async updateUser(
    userId: string,
    data: { name?: string; phoneNumber?: string },
  ) {
    return prisma.user.update({
      where: { id: userId },
      data,
    });
  }

  async deleteUser(userId: string) {
    return prisma.$transaction(async (tx) => {
      await tx.refreshToken.deleteMany({ where: { userId } });
      await tx.task.deleteMany({ where: { userId } });
      await tx.action.deleteMany({ where: { userId } });
      await tx.journal.deleteMany({ where: { userId } });
      await tx.wishlistItem.deleteMany({ where: { userId } });
      await tx.wishlistCategory.deleteMany({ where: { userId } });

      await tx.weeklyTask.deleteMany({
        where: {
          weeklyPlan: {
            userId,
          },
        },
      });

      await tx.weeklyPlan.deleteMany({ where: { userId } });

      return tx.user.delete({
        where: { id: userId },
      });
    });
  }

  async createRefreshToken(data: {
    token: string;
    userId: string;
    expiresAt: Date;
  }) {
    return prisma.refreshToken.create({ data });
  }

  async findRefreshToken(hashedRefreshToken: string) {
    return prisma.refreshToken.findUnique({
      where: { token: hashedRefreshToken },
    });
  }

  async deleteRefreshTokenByToken(
    hashedRefreshToken: string,
  ): Promise<boolean> {
    const result = await prisma.refreshToken.deleteMany({
      where: { token: hashedRefreshToken },
    });

    return result.count > 0;
  }

  async deleteAllRefreshTokenByUserId(userId: string) {
    return prisma.refreshToken.deleteMany({
      where: { userId },
    });
  }
}
