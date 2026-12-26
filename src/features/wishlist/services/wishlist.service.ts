import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/redux/axiosBaseQuery";
import { API_PATHS } from "@/constants/api-paths";
import { ApiResponse } from "@/types/api.types";
import {
  CreateWishlistItemPayload,
  IWishlistCategory,
  IWishlistItem,
  IWishlistResponse,
  UpdateWishlistItemPayload,
  WishlistQueryParams,
} from "../types/wishlist.types";

const buildQueryParams = (params?: WishlistQueryParams) => {
  if (!params) return undefined;
  const cleaned: Record<string, string> = {};

  if (params.status) cleaned.status = params.status;
  if (params.category && params.category !== "All") {
    cleaned.category = params.category;
  }
  if (params.search?.trim()) cleaned.search = params.search.trim();

  return Object.keys(cleaned).length > 0 ? cleaned : undefined;
};

export const wishlistService = createApi({
  reducerPath: "wishlistService",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Wishlist", "WishlistCategory"],
  keepUnusedDataFor: 120,

  endpoints: (builder) => ({
    getWishlist: builder.query<IWishlistResponse, WishlistQueryParams | void>({
      query: (params) => ({
        url: API_PATHS.WISHLIST.GET_ALL,
        method: "GET",
        params: buildQueryParams(params ?? undefined),
      }),
      transformResponse: (response: ApiResponse<IWishlistResponse>) =>
        response.data,
      providesTags: (result) =>
        result
          ? [
              ...result.items.map((item) => ({
                type: "Wishlist" as const,
                id: item.id,
              })),
              { type: "Wishlist" as const, id: "LIST" },
              { type: "WishlistCategory" as const, id: "LIST" },
            ]
          : [
              { type: "Wishlist" as const, id: "LIST" },
              { type: "WishlistCategory" as const, id: "LIST" },
            ],
    }),

    createWishlistItem: builder.mutation<
      IWishlistItem,
      CreateWishlistItemPayload
    >({
      query: (data) => ({
        url: API_PATHS.WISHLIST.CREATE,
        method: "POST",
        data,
      }),
      transformResponse: (response: ApiResponse<IWishlistItem>) =>
        response.data,
      invalidatesTags: [
        { type: "Wishlist", id: "LIST" },
        { type: "WishlistCategory", id: "LIST" },
      ],
    }),

    updateWishlistItem: builder.mutation<
      IWishlistItem,
      { id: string; data: UpdateWishlistItemPayload }
    >({
      query: ({ id, data }) => ({
        url: API_PATHS.WISHLIST.UPDATE(id),
        method: "PATCH",
        data,
      }),
      transformResponse: (response: ApiResponse<IWishlistItem>) =>
        response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Wishlist", id },
        { type: "Wishlist", id: "LIST" },
        { type: "WishlistCategory", id: "LIST" },
      ],
    }),

    toggleWishlistItem: builder.mutation<
      IWishlistItem,
      { id: string; queryArgs?: WishlistQueryParams }
    >({
      query: ({ id }) => ({
        url: API_PATHS.WISHLIST.TOGGLE(id),
        method: "PATCH",
      }),
      transformResponse: (response: ApiResponse<IWishlistItem>) =>
        response.data,
      async onQueryStarted({ id, queryArgs }, { dispatch, queryFulfilled }) {
        if (!queryArgs) return;

        const patch = dispatch(
          wishlistService.util.updateQueryData(
            "getWishlist",
            queryArgs,
            (draft) => {
              const idx = draft.items.findIndex((item) => item.id === id);
              if (idx === -1) return;

              const item = draft.items[idx];
              const nextPurchased = !item.purchased;
              item.purchased = nextPurchased;

              if (nextPurchased) {
                draft.counts.wantToBuy = Math.max(0, draft.counts.wantToBuy - 1);
                draft.counts.purchased += 1;
              } else {
                draft.counts.purchased = Math.max(0, draft.counts.purchased - 1);
                draft.counts.wantToBuy += 1;
              }

              if (
                (queryArgs.status === "want" && nextPurchased) ||
                (queryArgs.status === "purchased" && !nextPurchased)
              ) {
                draft.items.splice(idx, 1);
              }
            },
          ),
        );

        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Wishlist", id },
        { type: "Wishlist", id: "LIST" },
      ],
    }),

    deleteWishlistItem: builder.mutation<void, string>({
      query: (id) => ({
        url: API_PATHS.WISHLIST.DELETE(id),
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Wishlist", id },
        { type: "Wishlist", id: "LIST" },
      ],
    }),

    createWishlistCategory: builder.mutation<IWishlistCategory, string>({
      query: (name) => ({
        url: API_PATHS.WISHLIST.CATEGORIES,
        method: "POST",
        data: { name },
      }),
      transformResponse: (response: ApiResponse<IWishlistCategory>) =>
        response.data,
      invalidatesTags: [{ type: "WishlistCategory", id: "LIST" }],
    }),

    deleteWishlistCategory: builder.mutation<void, string>({
      query: (id) => ({
        url: API_PATHS.WISHLIST.DELETE_CATEGORY(id),
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "WishlistCategory", id: "LIST" }],
    }),
  }),
});

export const {
  useGetWishlistQuery,
  useCreateWishlistItemMutation,
  useUpdateWishlistItemMutation,
  useToggleWishlistItemMutation,
  useDeleteWishlistItemMutation,
  useCreateWishlistCategoryMutation,
  useDeleteWishlistCategoryMutation,
} = wishlistService;
