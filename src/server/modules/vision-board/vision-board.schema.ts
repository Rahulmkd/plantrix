import { z } from "zod";

export const MIN_TARGET_YEAR = 2000;
export const MAX_TARGET_YEAR = 2100;
export const MAX_GOALS_PER_BOARD = 100;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const boardTitleSchema = z
  .string()
  .trim()
  .min(1, "Vision title is required")
  .max(120, "Vision title must be 120 characters or less");

const targetYearSchema = z.coerce
  .number()
  .int("Target year must be a whole number")
  .min(MIN_TARGET_YEAR, `Target year must be ${MIN_TARGET_YEAR} or later`)
  .max(MAX_TARGET_YEAR, `Target year must be ${MAX_TARGET_YEAR} or earlier`);

const goalHeadingSchema = z
  .string()
  .trim()
  .min(1, "Goal heading is required")
  .max(160, "Goal heading must be 160 characters or less");

const goalDescriptionSchema = z
  .string()
  .trim()
  .max(2000, "Description must be 2000 characters or less")
  .nullable()
  .optional();

export const createVisionGoalSchema = z
  .object({
    heading: goalHeadingSchema,
    description: goalDescriptionSchema,
    completed: z.boolean().optional(),
  })
  .strict();

export const updateVisionGoalSchema = z
  .object({
    heading: goalHeadingSchema.optional(),
    description: goalDescriptionSchema,
    completed: z.boolean().optional(),
  })
  .strict();

export const createVisionBoardSchema = z
  .object({
    title: boardTitleSchema,
    targetYear: targetYearSchema,
    goals: z
      .array(createVisionGoalSchema)
      .max(
        MAX_GOALS_PER_BOARD,
        `A vision can have at most ${MAX_GOALS_PER_BOARD} goals`,
      )
      .optional(),
  })
  .strict();

export const updateVisionBoardSchema = z
  .object({
    title: boardTitleSchema.optional(),
    targetYear: targetYearSchema.optional(),
  })
  .strict();

export const reorderVisionGoalsSchema = z
  .object({
    goalIds: z
      .array(z.string().regex(UUID_REGEX, "Invalid goal ID"))
      .min(1, "At least one goal ID is required")
      .max(MAX_GOALS_PER_BOARD, "Too many goal IDs")
      .refine(
        (ids) => new Set(ids).size === ids.length,
        "Goal IDs must be unique",
      ),
  })
  .strict();

export type CreateVisionGoalDTO = z.infer<typeof createVisionGoalSchema>;
export type UpdateVisionGoalDTO = z.infer<typeof updateVisionGoalSchema>;
export type CreateVisionBoardDTO = z.infer<typeof createVisionBoardSchema>;
export type UpdateVisionBoardDTO = z.infer<typeof updateVisionBoardSchema>;
export type ReorderVisionGoalsDTO = z.infer<typeof reorderVisionGoalsSchema>;
