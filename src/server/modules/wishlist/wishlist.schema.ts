import { z } from "zod";
import { WISHLIST_STATUSES } from "./wishlist.constants";

const isValidHttpUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const optionalProductLinkSchema = z
  .string()
  .trim()
  .max(2048, "Product link is too long")
  .refine(
    (val) => val === "" || isValidHttpUrl(val),
    "Product link must be a valid http:// or https:// URL",
  )
  .nullable()
  .optional();

const optionalNotesSchema = z
  .string()
  .trim()
  .max(2000, "Notes must be 2000 characters or less")
  .nullable()
  .optional();

const categoryNameSchema = z
  .string()
  .trim()
  .min(1, "Category name cannot be empty")
  .max(60, "Category name must be 60 characters or less");

export const createWishlistItemSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Item name is required")
      .max(160, "Item name must be 160 characters or less"),
    productLink: optionalProductLinkSchema,
    notes: optionalNotesSchema,
    category: categoryNameSchema.nullable().optional(),
  })
  .strict();

export const updateWishlistItemSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Item name is required")
      .max(160, "Item name must be 160 characters or less")
      .optional(),
    productLink: optionalProductLinkSchema,
    notes: optionalNotesSchema,
    category: categoryNameSchema.nullable().optional(),
    purchased: z.boolean().optional(),
  })
  .strict();

export const queryWishlistSchema = z
  .object({
    status: z.enum(WISHLIST_STATUSES).optional(),
    category: z.string().trim().max(60).optional(),
    search: z.string().trim().max(160).optional(),
  })
  .strict();

export const createWishlistCategorySchema = z
  .object({
    name: categoryNameSchema,
  })
  .strict();

export type CreateWishlistItemDTO = z.infer<typeof createWishlistItemSchema>;
export type UpdateWishlistItemDTO = z.infer<typeof updateWishlistItemSchema>;
export type QueryWishlistDTO = z.infer<typeof queryWishlistSchema>;
export type CreateWishlistCategoryDTO = z.infer<
  typeof createWishlistCategorySchema
>;
