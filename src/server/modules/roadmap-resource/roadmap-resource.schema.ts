import { z } from "zod";

const isValidHttpUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const urlField = z
  .string()
  .trim()
  .min(1, "Website URL is required")
  .max(2048, "URL must be 2048 characters or fewer")
  .refine(isValidHttpUrl, "URL must start with http:// or https://");

export const createRoadmapResourceSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Page title is required")
      .max(120, "Title must be 120 characters or fewer"),
    url: urlField,
  })
  .strict();

export const updateRoadmapResourceSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Page title is required")
      .max(120, "Title must be 120 characters or fewer")
      .optional(),
    url: urlField.optional(),
  })
  .strict();

export type CreateRoadmapResourceDTO = z.infer<
  typeof createRoadmapResourceSchema
>;
export type UpdateRoadmapResourceDTO = z.infer<
  typeof updateRoadmapResourceSchema
>;
