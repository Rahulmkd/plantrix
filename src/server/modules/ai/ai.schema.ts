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

export const createJournalSchema = z
  .object({
    summary: z
      .string()
      .trim()
      .min(1, "Summary is required")
      .max(2000, "Summary must be 2000 characters or fewer"),
    completedTasks: z.number().int().min(0, "Completed tasks cannot be negative"),
    pendingTasks: z.number().int().min(0, "Pending tasks cannot be negative"),
    productivityScore: z
      .number()
      .int()
      .min(0, "Score must be between 0 and 100")
      .max(100, "Score must be between 0 and 100"),
  })
  .strict();

export type CreateJournalDTO = z.infer<typeof createJournalSchema>;

export const updateJournalSchema = z
  .object({
    summary: z
      .string()
      .trim()
      .min(1, "Summary is required")
      .max(2000, "Summary must be 2000 characters or fewer")
      .optional(),
    completedTasks: z
      .number()
      .int()
      .min(0, "Completed tasks cannot be negative")
      .optional(),
    pendingTasks: z
      .number()
      .int()
      .min(0, "Pending tasks cannot be negative")
      .optional(),
    productivityScore: z
      .number()
      .int()
      .min(0, "Score must be between 0 and 100")
      .max(100, "Score must be between 0 and 100")
      .optional(),
  })
  .strict();

export type UpdateJournalDTO = z.infer<typeof updateJournalSchema>;

export const journalAIResponseSchema = z.object({
  summary: z.string().trim().min(1),
  completedTasks: z.number().int().min(0),
  pendingTasks: z.number().int().min(0),
  productivityScore: z.number().int().min(0).max(100),
  suggestion: z.string().trim().min(1),
});

export type JournalAIResponse = z.infer<typeof journalAIResponseSchema>;
