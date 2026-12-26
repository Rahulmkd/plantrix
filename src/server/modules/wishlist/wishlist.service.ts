import { WishlistCategory, WishlistItem } from "@prisma/client";
import { AppError } from "@/server/utils/api-error";
import { DEFAULT_WISHLIST_CATEGORIES } from "./wishlist.constants";
import {
  IWishlistRepository,
  WishlistItemUpdateData,
} from "./wishlist.interface";
import {
  toWishlistCategoryListResponse,
  toWishlistCategoryResponse,
  toWishlistItemListResponse,
  toWishlistItemResponse,
} from "./wishlist.mapper";
import {
  WishlistCategoriesResponseDTO,
  WishlistListResponseDTO,
} from "./wishlist.response";
import {
  CreateWishlistCategoryDTO,
  CreateWishlistItemDTO,
  QueryWishlistDTO,
  UpdateWishlistItemDTO,
} from "./wishlist.schema";

const normalizeNullableString = (
  value: string | null | undefined,
): string | null => {
  if (value === undefined || value === null) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const findMatchingDefaultCategory = (name: string): string | undefined =>
  DEFAULT_WISHLIST_CATEGORIES.find(
    (defaultCat) => defaultCat.toLowerCase() === name.toLowerCase(),
  );

export class WishlistService {
  constructor(private wishlistRepo: IWishlistRepository) {}

  async createItem(userId: string, data: CreateWishlistItemDTO) {
    const category = await this.resolveAndPersistCategory(
      userId,
      data.category,
    );

    const item = await this.wishlistRepo.createItem({
      userId,
      name: data.name,
      productLink: normalizeNullableString(data.productLink),
      notes: normalizeNullableString(data.notes),
      category,
    });

    return toWishlistItemResponse(item);
  }

  async getItemsForUser(
    userId: string,
    filters: QueryWishlistDTO = {},
  ): Promise<WishlistListResponseDTO> {
    const [items, summary, customCategories] = await Promise.all([
      this.wishlistRepo.getItemsByUserId(userId, filters),
      this.wishlistRepo.getSummaryForUser(userId),
      this.wishlistRepo.getCategoriesByUserId(userId),
    ]);

    return {
      items: toWishlistItemListResponse(items),
      counts: {
        wantToBuy: summary.wantToBuy,
        purchased: summary.purchased,
        total: summary.total,
      },
      customCategories: toWishlistCategoryListResponse(customCategories),
    };
  }

  async getItemById(userId: string, itemId: string) {
    const item = await this.assertItemOwnership(userId, itemId);
    return toWishlistItemResponse(item);
  }

  async updateItem(
    userId: string,
    itemId: string,
    data: UpdateWishlistItemDTO,
  ) {
    const existing = await this.assertItemOwnership(userId, itemId);

    const updatePayload: WishlistItemUpdateData = {};

    if (data.name !== undefined) updatePayload.name = data.name;
    if (data.productLink !== undefined) {
      updatePayload.productLink = normalizeNullableString(data.productLink);
    }
    if (data.notes !== undefined) {
      updatePayload.notes = normalizeNullableString(data.notes);
    }
    if (data.category !== undefined) {
      updatePayload.category = await this.resolveAndPersistCategory(
        userId,
        data.category,
      );
    }
    if (data.purchased !== undefined && data.purchased !== existing.purchased) {
      updatePayload.purchased = data.purchased;
      updatePayload.purchasedAt = data.purchased ? new Date() : null;
    }

    const updated = await this.wishlistRepo.updateItem(itemId, updatePayload);
    return toWishlistItemResponse(updated);
  }

  async togglePurchased(userId: string, itemId: string) {
    const existing = await this.assertItemOwnership(userId, itemId);
    const nextPurchased = !existing.purchased;

    const updated = await this.wishlistRepo.updateItem(itemId, {
      purchased: nextPurchased,
      purchasedAt: nextPurchased ? new Date() : null,
    });

    return toWishlistItemResponse(updated);
  }

  async deleteItem(userId: string, itemId: string) {
    await this.assertItemOwnership(userId, itemId);
    await this.wishlistRepo.deleteItem(itemId);
    return true;
  }

  async getCategories(userId: string): Promise<WishlistCategoriesResponseDTO> {
    const customCategories =
      await this.wishlistRepo.getCategoriesByUserId(userId);
    return {
      defaultCategories: DEFAULT_WISHLIST_CATEGORIES,
      customCategories: toWishlistCategoryListResponse(customCategories),
    };
  }

  async createCategory(userId: string, data: CreateWishlistCategoryDTO) {
    const trimmed = data.name.trim();

    if (findMatchingDefaultCategory(trimmed)) {
      throw new AppError("This category already exists.", 409);
    }

    const existing = await this.wishlistRepo.findCategoryByName(
      userId,
      trimmed,
    );
    if (existing) {
      throw new AppError("This custom category already exists.", 409);
    }

    const created = await this.wishlistRepo.createCategory(userId, trimmed);
    return toWishlistCategoryResponse(created);
  }

  async deleteCategory(userId: string, categoryId: string) {
    await this.assertCategoryOwnership(userId, categoryId);
    await this.wishlistRepo.deleteCategory(categoryId);
    return true;
  }

  private async resolveAndPersistCategory(
    userId: string,
    rawCategory?: string | null,
  ): Promise<string | null> {
    const trimmed = rawCategory?.trim();
    if (!trimmed) return null;

    const defaultMatch = findMatchingDefaultCategory(trimmed);
    if (defaultMatch) return defaultMatch;

    const existing = await this.wishlistRepo.findCategoryByName(
      userId,
      trimmed,
    );
    if (existing) return existing.name;

    const created = await this.wishlistRepo.createCategory(userId, trimmed);
    return created.name;
  }

  private async assertItemOwnership(
    userId: string,
    itemId: string,
  ): Promise<WishlistItem> {
    const item = await this.wishlistRepo.getItemById(itemId);

    if (!item || item.userId !== userId) {
      throw new AppError("Wishlist item not found", 404);
    }

    return item;
  }

  private async assertCategoryOwnership(
    userId: string,
    categoryId: string,
  ): Promise<WishlistCategory> {
    const category = await this.wishlistRepo.getCategoryById(categoryId);

    if (!category || category.userId !== userId) {
      throw new AppError("Wishlist category not found", 404);
    }

    return category;
  }
}
