import { prisma } from "@/server/lib/prisma";
import { getTodayRange } from "@/server/utils/date";

class AIRepository {
  async getTodayTasks(userId: string) {
    const { start, end } = getTodayRange();

    return prisma.task.findMany({
      where: {
        userId,
        createdAt: { gte: start, lt: end },
      },
      orderBy: { createdAt: "asc" },
    });
  }

  async getTodayJournal(userId: string) {
    const { start, end } = getTodayRange();

    return prisma.journal.findFirst({
      where: {
        userId,
        createdAt: { gte: start, lt: end },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async createJournal(data: {
    userId: string;
    summary: string;
    completedTasks: number;
    pendingTasks: number;
    productivityScore: number;
  }) {
    return prisma.journal.create({ data });
  }

  async getAllJournals(userId: string) {
    return prisma.journal.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }

  async getJournalById(journalId: string) {
    return prisma.journal.findUnique({
      where: { id: journalId },
    });
  }

  async updateJournal(
    journalId: string,
    data: Partial<{
      summary: string;
      completedTasks: number;
      pendingTasks: number;
      productivityScore: number;
    }>,
  ) {
    return prisma.journal.update({
      where: { id: journalId },
      data,
    });
  }

  async deleteJournal(journalId: string) {
    await prisma.journal.delete({
      where: { id: journalId },
    });
  }
}

const aiRepository = new AIRepository();
export default aiRepository;
