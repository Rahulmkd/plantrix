import { WishlistCategory, WishlistItem } from "@prisma/client";
import {
  WishlistCategoryResponseDTO,
  WishlistItemResponseDTO,
} from "./wishlist.response";

export const toWishlistItemResponse = (
  item: WishlistItem,
): WishlistItemResponseDTO => ({
  id: item.id,
  userId: item.userId,
  name: item.name,
  productLink: item.productLink,
  notes: item.notes,
  category: item.category,
  purchased: item.purchased,
  purchasedAt: item.purchasedAt,
  createdAt: item.createdAt,
  updatedAt: item.updatedAt,
});

export const toWishlistItemListResponse = (
  items: WishlistItem[],
): WishlistItemResponseDTO[] => items.map(toWishlistItemResponse);

export const toWishlistCategoryResponse = (
  category: WishlistCategory,
): WishlistCategoryResponseDTO => ({
  id: category.id,
  userId: category.userId,
  name: category.name,
  createdAt: category.createdAt,
});

export const toWishlistCategoryListResponse = (
  categories: WishlistCategory[],
): WishlistCategoryResponseDTO[] =>
  categories.map(toWishlistCategoryResponse);
