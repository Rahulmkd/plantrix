import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/redux/axiosBaseQuery";
import { API_PATHS } from "@/constants/api-paths";
import { ApiResponse } from "@/types/api.types";
import {
  ICreateJournalRequest,
  IJournalPreview,
  IJournalSummary,
  ISaveJournalRequest,
  IUpdateJournalRequest,
} from "../types/ai.types";

/**
 * RTK Query service for all AI-powered and Today's Story features.
 */
export const aiService = createApi({
  reducerPath: "aiService",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Journal"],
  keepUnusedDataFor: 120,

  endpoints: (builder) => ({
    generateJournal: builder.mutation<IJournalPreview, void>({
      query: () => ({
        url: API_PATHS.AI.GENERATE_JOURNAL,
        method: "POST",
      }),
      transformResponse: (response: ApiResponse<IJournalPreview>) =>
        response.data,
    }),

    saveJournal: builder.mutation<IJournalSummary, ISaveJournalRequest>({
      query: (body) => ({
        url: API_PATHS.AI.SAVE_JOURNAL,
        method: "POST",
        data: body,
      }),
      transformResponse: (response: ApiResponse<IJournalSummary>) =>
        response.data,
      invalidatesTags: [{ type: "Journal", id: "LIST" }],
    }),

    createJournal: builder.mutation<IJournalSummary, ICreateJournalRequest>({
      query: (body) => ({
        url: API_PATHS.AI.CREATE_JOURNAL,
        method: "POST",
        data: body,
      }),
      transformResponse: (response: ApiResponse<IJournalSummary>) =>
        response.data,
      invalidatesTags: [{ type: "Journal", id: "LIST" }],
    }),

    updateJournal: builder.mutation<
      IJournalSummary,
      { id: string; data: IUpdateJournalRequest }
    >({
      query: ({ id, data }) => ({
        url: API_PATHS.AI.UPDATE_JOURNAL(id),
        method: "PATCH",
        data,
      }),
      transformResponse: (response: ApiResponse<IJournalSummary>) =>
        response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Journal", id },
        { type: "Journal", id: "LIST" },
      ],
    }),

    deleteJournal: builder.mutation<void, string>({
      query: (id) => ({
        url: API_PATHS.AI.DELETE_JOURNAL(id),
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Journal", id },
        { type: "Journal", id: "LIST" },
      ],
    }),

    getJournals: builder.query<IJournalSummary[], void>({
      query: () => ({
        url: API_PATHS.AI.GET_JOURNALS,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<IJournalSummary[]>) =>
        response.data,
      providesTags: (result) =>
        result
          ? [
              ...result.map((journal) => ({
                type: "Journal" as const,
                id: journal.id,
              })),
              { type: "Journal" as const, id: "LIST" },
            ]
          : [{ type: "Journal" as const, id: "LIST" }],
    }),
  }),
});

export const {
  useGenerateJournalMutation,
  useSaveJournalMutation,
  useCreateJournalMutation,
  useUpdateJournalMutation,
  useDeleteJournalMutation,
  useGetJournalsQuery,
} = aiService;
