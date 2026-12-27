import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/redux/axiosBaseQuery";
import { API_PATHS } from "@/constants/api-paths";
import { ApiResponse } from "@/types/api.types";
import {
  CreateJournalEntryPayload,
  IJournalEntry,
  UpdateJournalEntryPayload,
} from "../types/journal-entry.types";

export const journalEntryService = createApi({
  reducerPath: "journalEntryService",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["JournalEntry"],
  keepUnusedDataFor: 120,

  endpoints: (builder) => ({
    getJournalEntries: builder.query<IJournalEntry[], void>({
      query: () => ({
        url: API_PATHS.JOURNAL_ENTRIES.GET_ALL,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<IJournalEntry[]>) =>
        response.data,
      providesTags: (result) =>
        result
          ? [
              ...result.map((entry) => ({
                type: "JournalEntry" as const,
                id: entry.id,
              })),
              { type: "JournalEntry" as const, id: "LIST" },
            ]
          : [{ type: "JournalEntry" as const, id: "LIST" }],
    }),

    createJournalEntry: builder.mutation<
      IJournalEntry,
      CreateJournalEntryPayload
    >({
      query: (data) => ({
        url: API_PATHS.JOURNAL_ENTRIES.CREATE,
        method: "POST",
        data,
      }),
      transformResponse: (response: ApiResponse<IJournalEntry>) =>
        response.data,
      invalidatesTags: [{ type: "JournalEntry", id: "LIST" }],
    }),

    updateJournalEntry: builder.mutation<
      IJournalEntry,
      { id: string; data: UpdateJournalEntryPayload }
    >({
      query: ({ id, data }) => ({
        url: API_PATHS.JOURNAL_ENTRIES.UPDATE(id),
        method: "PATCH",
        data,
      }),
      transformResponse: (response: ApiResponse<IJournalEntry>) =>
        response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "JournalEntry", id },
        { type: "JournalEntry", id: "LIST" },
      ],
    }),

    deleteJournalEntry: builder.mutation<void, string>({
      query: (id) => ({
        url: API_PATHS.JOURNAL_ENTRIES.DELETE(id),
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "JournalEntry", id },
        { type: "JournalEntry", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetJournalEntriesQuery,
  useCreateJournalEntryMutation,
  useUpdateJournalEntryMutation,
  useDeleteJournalEntryMutation,
} = journalEntryService;
