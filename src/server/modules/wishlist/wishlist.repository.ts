import { Prisma } from "@prisma/client";
import { prisma } from "@/server/lib/prisma";
import {
  IWishlistRepository,
  WishlistItemCreateData,
  WishlistItemUpdateData,
  WishlistQueryFilters,
  WishlistSummaryCounts,
} from "./wishlist.interface";

export class WishlistRepository implements IWishlistRepository {
  async createItem(data: WishlistItemCreateData) {
    return prisma.wishlistItem.create({
      data: {
        userId: data.userId,
        name: data.name,
        productLink: data.productLink,
        notes: data.notes,
        category: data.category,
      },
    });
  }

  async getItemsByUserId(userId: string, filters: WishlistQueryFilters = {}) {
    const where: Prisma.WishlistItemWhereInput = { userId };

    if (filters.status === "want") {
      where.purchased = false;
    } else if (filters.status === "purchased") {
      where.purchased = true;
    }

    if (filters.category && filters.category.toLowerCase() !== "all") {
      where.category = {
        equals: filters.category,
        mode: "insensitive",
      };
    }

    const items = await prisma.wishlistItem.findMany({
      where,
      orderBy: [{ purchased: "asc" }, { createdAt: "desc" }],
    });

    const normalizedSearch = filters.search?.trim().toLowerCase();

    if (!normalizedSearch) {
      return items;
    }

    return items.filter((item) => {
      const haystack = [item.name, item.notes ?? "", item.category ?? ""]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedSearch);
    });
  }

  async getSummaryForUser(userId: string): Promise<WishlistSummaryCounts> {
    const [wantToBuy, purchased] = await Promise.all([
      prisma.wishlistItem.count({ where: { userId, purchased: false } }),
      prisma.wishlistItem.count({ where: { userId, purchased: true } }),
    ]);

    return {
      wantToBuy,
      purchased,
      total: wantToBuy + purchased,
    };
  }

  async getItemById(itemId: string) {
    return prisma.wishlistItem.findUnique({
      where: { id: itemId },
    });
  }

  async updateItem(itemId: string, data: WishlistItemUpdateData) {
    const updateData: Prisma.WishlistItemUpdateInput = {};

    if (data.name !== undefined) updateData.name = data.name;
    if (data.productLink !== undefined)
      updateData.productLink = data.productLink;
    if (data.notes !== undefined) updateData.notes = data.notes;
    if (data.category !== undefined) updateData.category = data.category;
    if (data.purchased !== undefined) updateData.purchased = data.purchased;
    if (data.purchasedAt !== undefined)
      updateData.purchasedAt = data.purchasedAt;

    return prisma.wishlistItem.update({
      where: { id: itemId },
      data: updateData,
    });
  }

  async deleteItem(itemId: string) {
    await prisma.wishlistItem.delete({
      where: { id: itemId },
    });
  }

  async getCategoriesByUserId(userId: string) {
    return prisma.wishlistCategory.findMany({
      where: { userId },
      orderBy: { name: "asc" },
    });
  }

  async getCategoryById(categoryId: string) {
    return prisma.wishlistCategory.findUnique({
      where: { id: categoryId },
    });
  }

  async findCategoryByName(userId: string, name: string) {
    return prisma.wishlistCategory.findFirst({
      where: {
        userId,
        name: {
          equals: name,
          mode: "insensitive",
        },
      },
    });
  }

  async createCategory(userId: string, name: string) {
    return prisma.wishlistCategory.create({
      data: { userId, name },
    });
  }

  async deleteCategory(categoryId: string) {
    await prisma.wishlistCategory.delete({
      where: { id: categoryId },
    });
  }
}
