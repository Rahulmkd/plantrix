export type WishlistCategoryResponseDTO = {
  id: string;
  userId: string;
  name: string;
  createdAt: Date;
};

export type WishlistItemResponseDTO = {
  id: string;
  userId: string;
  name: string;
  productLink: string | null;
  notes: string | null;
  category: string | null;
  purchased: boolean;
  purchasedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type WishlistCountsDTO = {
  wantToBuy: number;
  purchased: number;
  total: number;
};

export type WishlistListResponseDTO = {
  items: WishlistItemResponseDTO[];
  counts: WishlistCountsDTO;
  customCategories: WishlistCategoryResponseDTO[];
};

export type WishlistCategoriesResponseDTO = {
  defaultCategories: readonly string[];
  customCategories: WishlistCategoryResponseDTO[];
};
