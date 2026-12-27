import { Journal } from "@prisma/client";
import { AppError } from "@/server/utils/api-error";
import { AIMapper } from "./ai.mapper";
import aiRepository from "./ai.repository";
import {
  CreateJournalDTO,
  journalAIResponseSchema,
  SaveJournalDTO,
  UpdateJournalDTO,
} from "./ai.schema";
import { JsonParser } from "./parsers/json.parser";
import { journalPrompt } from "./prompts/journal.prompt";
import { TaskFormatter } from "./utils/taskFormatter";

class AIService {
  async generateJournal(userId: string) {
    const tasks = await aiRepository.getTodayTasks(userId);

    if (!tasks.length) {
      throw new AppError(
        "No tasks found for today. Add some tasks first before generating a summary.",
        404,
      );
    }

    const formattedTasks = TaskFormatter.format(tasks);
    const prompt = journalPrompt(formattedTasks);

    const { default: aiProvider } = await import("./providers");

    let aiResponse;
    try {
      aiResponse = await aiProvider.invoke(prompt);
    } catch {
      throw new AppError(
        "The AI service is temporarily unavailable. Please try again shortly.",
        502,
      );
    }

    const parsedJson = JsonParser.parse(aiResponse.content.toString());
    const result = journalAIResponseSchema.safeParse(parsedJson);

    if (!result.success) {
      throw new AppError(
        "The AI returned an unexpected response. Please try again.",
        502,
      );
    }

    return result.data;
  }

  async saveJournal(userId: string, data: SaveJournalDTO) {
    const existing = await aiRepository.getTodayJournal(userId);

    if (existing) {
      throw new AppError(
        "You've already saved a journal entry for today. Check your Journal history.",
        409,
      );
    }

    const journal = await aiRepository.createJournal({
      userId,
      ...data,
    });

    return AIMapper.toResponse(journal);
  }

  async createJournal(userId: string, data: CreateJournalDTO) {
    const journal = await aiRepository.createJournal({
      userId,
      summary: data.summary,
      completedTasks: data.completedTasks,
      pendingTasks: data.pendingTasks,
      productivityScore: data.productivityScore,
    });

    return AIMapper.toResponse(journal);
  }

  async getAllJournals(userId: string) {
    const journals = await aiRepository.getAllJournals(userId);
    return AIMapper.toListResponse(journals);
  }

  async getJournalById(userId: string, journalId: string) {
    const journal = await this.assertOwnership(userId, journalId);
    return AIMapper.toResponse(journal);
  }

  async updateJournal(
    userId: string,
    journalId: string,
    data: UpdateJournalDTO,
  ) {
    await this.assertOwnership(userId, journalId);

    const payload: Partial<{
      summary: string;
      completedTasks: number;
      pendingTasks: number;
      productivityScore: number;
    }> = {};

    if (data.summary !== undefined) payload.summary = data.summary;
    if (data.completedTasks !== undefined) {
      payload.completedTasks = data.completedTasks;
    }
    if (data.pendingTasks !== undefined) {
      payload.pendingTasks = data.pendingTasks;
    }
    if (data.productivityScore !== undefined) {
      payload.productivityScore = data.productivityScore;
    }

    if (Object.keys(payload).length === 0) {
      throw new AppError("Provide at least one field to update", 400);
    }

    const updated = await aiRepository.updateJournal(journalId, payload);
    return AIMapper.toResponse(updated);
  }

  async deleteJournal(userId: string, journalId: string) {
    await this.assertOwnership(userId, journalId);
    await aiRepository.deleteJournal(journalId);
    return true;
  }

  private async assertOwnership(
    userId: string,
    journalId: string,
  ): Promise<Journal> {
    const journal = await aiRepository.getJournalById(journalId);

    if (!journal || journal.userId !== userId) {
      throw new AppError("Story not found", 404);
    }

    return journal;
  }
}

const aiService = new AIService();
export default aiService;
