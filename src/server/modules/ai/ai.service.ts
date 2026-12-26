import { AppError } from "@/server/utils/api-error";
import { AIMapper } from "./ai.mapper";
import aiRepository from "./ai.repository";
import { journalAIResponseSchema, SaveJournalDTO } from "./ai.schema";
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

  async getAllJournals(userId: string) {
    const journals = await aiRepository.getAllJournals(userId);
    return AIMapper.toListResponse(journals);
  }
}

const aiService = new AIService();
export default aiService;
