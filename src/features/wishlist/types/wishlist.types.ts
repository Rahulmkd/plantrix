export type WishlistTab = "want" | "purchased";

export interface IWishlistCategory {
  id: string;
  userId: string;
  name: string;
  createdAt: string;
}

export interface IWishlistItem {
  id: string;
  userId: string;
  name: string;
  productLink: string | null;
  notes: string | null;
  category: string | null;
  purchased: boolean;
  purchasedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IWishlistCounts {
  wantToBuy: number;
  purchased: number;
  total: number;
}

export interface IWishlistResponse {
  items: IWishlistItem[];
  counts: IWishlistCounts;
  customCategories: IWishlistCategory[];
}

export interface WishlistQueryParams {
  status?: WishlistTab | "all";
  category?: string;
  search?: string;
}

export interface CreateWishlistItemPayload {
  name: string;
  productLink?: string | null;
  notes?: string | null;
  category?: string | null;
}

export interface UpdateWishlistItemPayload {
  name?: string;
  productLink?: string | null;
  notes?: string | null;
  category?: string | null;
  purchased?: boolean;
}
