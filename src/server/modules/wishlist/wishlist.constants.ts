export const DEFAULT_WISHLIST_CATEGORIES = [
  "Gym & Fitness",
  "Skincare & Personal Care",
  "Hair Care",
  "Electronics",
  "Clothing",
  "Footwear",
  "Health & Nutrition",
  "Home",
  "Work & Study",
] as const;

export const WISHLIST_STATUSES = ["want", "purchased", "all"] as const;
export type WishlistStatusFilter = (typeof WISHLIST_STATUSES)[number];
