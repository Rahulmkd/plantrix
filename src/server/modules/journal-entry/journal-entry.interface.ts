import { JournalEntry } from "@prisma/client";

export interface IJournalEntryRepository {
  createEntry(data: {
    userId: string;
    title: string;
    date: string;
    description: string;
  }): Promise<JournalEntry>;
  getEntriesByUserId(userId: string): Promise<JournalEntry[]>;
  getEntryById(entryId: string): Promise<JournalEntry | null>;
  updateEntry(
    entryId: string,
    data: Partial<{
      title: string;
      date: string;
      description: string;
    }>,
  ): Promise<JournalEntry>;
  deleteEntry(entryId: string): Promise<void>;
}
