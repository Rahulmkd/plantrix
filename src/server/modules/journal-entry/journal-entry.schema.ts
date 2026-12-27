import { z } from "zod";

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const isValidCalendarDate = (value: string): boolean => {
  if (!ISO_DATE_REGEX.test(value)) return false;
  const [yearStr, monthStr, dayStr] = value.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (year < 1900 || year > 2100) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;

  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

const dateField = z
  .string()
  .trim()
  .refine(isValidCalendarDate, "Date must be a valid YYYY-MM-DD date");

export const createJournalEntrySchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title cannot be empty")
      .max(160, "Title must be 160 characters or fewer"),
    date: dateField,
    description: z
      .string()
      .trim()
      .min(1, "Description cannot be empty")
      .max(5000, "Description must be 5000 characters or fewer"),
  })
  .strict();

export const updateJournalEntrySchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title cannot be empty")
      .max(160, "Title must be 160 characters or fewer")
      .optional(),
    date: dateField.optional(),
    description: z
      .string()
      .trim()
      .min(1, "Description cannot be empty")
      .max(5000, "Description must be 5000 characters or fewer")
      .optional(),
  })
  .strict();

export type CreateJournalEntryDTO = z.infer<typeof createJournalEntrySchema>;
export type UpdateJournalEntryDTO = z.infer<typeof updateJournalEntrySchema>;
