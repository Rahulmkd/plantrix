import { WishlistCategory, WishlistItem } from "@prisma/client";
import { WishlistStatusFilter } from "./wishlist.constants";

export interface WishlistItemCreateData {
  userId: string;
  name: string;
  productLink: string | null;
  notes: string | null;
  category: string | null;
}

export interface WishlistItemUpdateData {
  name?: string;
  productLink?: string | null;
  notes?: string | null;
  category?: string | null;
  purchased?: boolean;
  purchasedAt?: Date | null;
}

export interface WishlistQueryFilters {
  status?: WishlistStatusFilter;
  category?: string;
  search?: string;
}

export interface WishlistSummaryCounts {
  wantToBuy: number;
  purchased: number;
  total: number;
}

export interface IWishlistRepository {
  createItem(data: WishlistItemCreateData): Promise<WishlistItem>;
  getItemsByUserId(
    userId: string,
    filters?: WishlistQueryFilters,
  ): Promise<WishlistItem[]>;
  getSummaryForUser(userId: string): Promise<WishlistSummaryCounts>;
  getItemById(itemId: string): Promise<WishlistItem | null>;
  updateItem(
    itemId: string,
    data: WishlistItemUpdateData,
  ): Promise<WishlistItem>;
  deleteItem(itemId: string): Promise<void>;

  getCategoriesByUserId(userId: string): Promise<WishlistCategory[]>;
  getCategoryById(categoryId: string): Promise<WishlistCategory | null>;
  findCategoryByName(
    userId: string,
    name: string,
  ): Promise<WishlistCategory | null>;
  createCategory(userId: string, name: string): Promise<WishlistCategory>;
  deleteCategory(categoryId: string): Promise<void>;
}
