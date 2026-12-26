import { IWishlistCategory } from "../types/wishlist.types";

export const DEFAULT_WISHLIST_CATEGORIES: readonly string[] = [
  "Gym & Fitness",
  "Skincare & Personal Care",
  "Hair Care",
  "Electronics",
  "Clothing",
  "Footwear",
  "Health & Nutrition",
  "Home",
  "Work & Study",
];

const CATEGORY_COLOR_PALETTE: string[] = [
  "text-violet-300 bg-violet-500/10 border-violet-500/20",
  "text-sky-300 bg-sky-500/10 border-sky-500/20",
  "text-emerald-300 bg-emerald-500/10 border-emerald-500/20",
  "text-amber-300 bg-amber-500/10 border-amber-500/20",
  "text-pink-300 bg-pink-500/10 border-pink-500/20",
  "text-cyan-300 bg-cyan-500/10 border-cyan-500/20",
  "text-indigo-300 bg-indigo-500/10 border-indigo-500/20",
];

const DEFAULT_CATEGORY_STYLES: Record<string, string> = {
  "Gym & Fitness": "text-emerald-300 bg-emerald-500/10 border-emerald-500/20",
  "Skincare & Personal Care": "text-pink-300 bg-pink-500/10 border-pink-500/20",
  "Hair Care": "text-fuchsia-300 bg-fuchsia-500/10 border-fuchsia-500/20",
  Electronics: "text-sky-300 bg-sky-500/10 border-sky-500/20",
  Clothing: "text-violet-300 bg-violet-500/10 border-violet-500/20",
  Footwear: "text-indigo-300 bg-indigo-500/10 border-indigo-500/20",
  "Health & Nutrition": "text-teal-300 bg-teal-500/10 border-teal-500/20",
  Home: "text-amber-300 bg-amber-500/10 border-amber-500/20",
  "Work & Study": "text-cyan-300 bg-cyan-500/10 border-cyan-500/20",
};

export function getCategoryBadgeClass(category: string): string {
  const preset = DEFAULT_CATEGORY_STYLES[category];
  if (preset) return preset;

  let hash = 0;
  for (let i = 0; i < category.length; i++) {
    hash = (hash * 31 + category.charCodeAt(i)) | 0;
  }
  return CATEGORY_COLOR_PALETTE[Math.abs(hash) % CATEGORY_COLOR_PALETTE.length];
}

export function mergeWishlistCategories(
  customCategories: IWishlistCategory[] = [],
  extraCategory?: string | null,
): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  const add = (name?: string) => {
    const trimmed = name?.trim();
    if (!trimmed) return;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    result.push(trimmed);
  };

  DEFAULT_WISHLIST_CATEGORIES.forEach((cat) => add(cat));
  customCategories.forEach((cat) => add(cat.name));
  if (extraCategory) add(extraCategory);

  return result;
}

export function isValidProductUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function getLinkHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./i, "");
  } catch {
    return "Link";
  }
}

export function getApiErrorMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (
    err &&
    typeof err === "object" &&
    "data" in err &&
    err.data &&
    typeof err.data === "object" &&
    "message" in err.data &&
    typeof err.data.message === "string"
  ) {
    return err.data.message;
  }
  return fallback;
}
