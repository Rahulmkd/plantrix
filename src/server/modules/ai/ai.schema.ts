import { z } from "zod";

export const saveJournalSchema = z
  .object({
    summary: z.string().trim().min(1, "summary is required").max(2000),
    completedTasks: z.number().int().min(0),
    pendingTasks: z.number().int().min(0),
    productivityScore: z.number().int().min(0).max(100),
  })
  .strict();

export type SaveJournalDTO = z.infer<typeof saveJournalSchema>;

export const journalAIResponseSchema = z.object({
  summary: z.string().trim().min(1),
  completedTasks: z.number().int().min(0),
  pendingTasks: z.number().int().min(0),
  productivityScore: z.number().int().min(0).max(100),
  suggestion: z.string().trim().min(1),
});

export type JournalAIResponse = z.infer<typeof journalAIResponseSchema>;
