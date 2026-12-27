import { prisma } from "@/server/lib/prisma";
import { IJournalEntryRepository } from "./journal-entry.interface";

export class JournalEntryRepository implements IJournalEntryRepository {
  async createEntry(data: {
    userId: string;
    title: string;
    date: string;
    description: string;
  }) {
    return prisma.journalEntry.create({ data });
  }

  async getEntriesByUserId(userId: string) {
    return prisma.journalEntry.findMany({
      where: { userId },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });
  }

  async getEntryById(entryId: string) {
    return prisma.journalEntry.findUnique({
      where: { id: entryId },
    });
  }

  async updateEntry(
    entryId: string,
    data: Partial<{
      title: string;
      date: string;
      description: string;
    }>,
  ) {
    return prisma.journalEntry.update({
      where: { id: entryId },
      data,
    });
  }

  async deleteEntry(entryId: string) {
    await prisma.journalEntry.delete({
      where: { id: entryId },
    });
  }
}
