import { JournalEntry } from "@prisma/client";
import { AppError } from "@/server/utils/api-error";
import { IJournalEntryRepository } from "./journal-entry.interface";
import {
  toJournalEntryListResponse,
  toJournalEntryResponse,
} from "./journal-entry.mapper";
import {
  CreateJournalEntryDTO,
  UpdateJournalEntryDTO,
} from "./journal-entry.schema";

export class JournalEntryService {
  constructor(private entryRepo: IJournalEntryRepository) {}

  async createEntry(userId: string, data: CreateJournalEntryDTO) {
    const entry = await this.entryRepo.createEntry({
      userId,
      title: data.title,
      date: data.date,
      description: data.description,
    });

    return toJournalEntryResponse(entry);
  }

  async getEntriesForUser(userId: string) {
    const entries = await this.entryRepo.getEntriesByUserId(userId);
    return toJournalEntryListResponse(entries);
  }

  async getEntryById(userId: string, entryId: string) {
    const entry = await this.assertOwnership(userId, entryId);
    return toJournalEntryResponse(entry);
  }

  async updateEntry(
    userId: string,
    entryId: string,
    data: UpdateJournalEntryDTO,
  ) {
    await this.assertOwnership(userId, entryId);

    const payload: Partial<{
      title: string;
      date: string;
      description: string;
    }> = {};

    if (data.title !== undefined) payload.title = data.title;
    if (data.date !== undefined) payload.date = data.date;
    if (data.description !== undefined) payload.description = data.description;

    if (Object.keys(payload).length === 0) {
      throw new AppError("Provide at least one field to update", 400);
    }

    const updated = await this.entryRepo.updateEntry(entryId, payload);
    return toJournalEntryResponse(updated);
  }

  async deleteEntry(userId: string, entryId: string) {
    await this.assertOwnership(userId, entryId);
    await this.entryRepo.deleteEntry(entryId);
    return true;
  }

  private async assertOwnership(
    userId: string,
    entryId: string,
  ): Promise<JournalEntry> {
    const entry = await this.entryRepo.getEntryById(entryId);

    if (!entry || entry.userId !== userId) {
      throw new AppError("Journal entry not found", 404);
    }

    return entry;
  }
}
