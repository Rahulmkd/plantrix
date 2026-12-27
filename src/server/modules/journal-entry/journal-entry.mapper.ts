import { JournalEntry } from "@prisma/client";
import { JournalEntryResponseDTO } from "./journal-entry.response";

export const toJournalEntryResponse = (
  entry: JournalEntry,
): JournalEntryResponseDTO => ({
  id: entry.id,
  userId: entry.userId,
  title: entry.title,
  date: entry.date,
  description: entry.description,
  createdAt: entry.createdAt,
  updatedAt: entry.updatedAt,
});

export const toJournalEntryListResponse = (
  entries: JournalEntry[],
): JournalEntryResponseDTO[] => entries.map(toJournalEntryResponse);
