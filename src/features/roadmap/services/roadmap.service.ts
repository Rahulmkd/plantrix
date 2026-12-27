import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/redux/axiosBaseQuery";
import { API_PATHS } from "@/constants/api-paths";
import { ApiResponse } from "@/types/api.types";
import {
  CreateRoadmapResourcePayload,
  IRoadmapResource,
  UpdateRoadmapResourcePayload,
} from "../types/roadmap.types";

export const roadmapService = createApi({
  reducerPath: "roadmapService",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Roadmap"],
  keepUnusedDataFor: 120,

  endpoints: (builder) => ({
    getRoadmaps: builder.query<IRoadmapResource[], void>({
      query: () => ({
        url: API_PATHS.ROADMAPS.GET_ALL,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<IRoadmapResource[]>) =>
        response.data,
      providesTags: (result) =>
        result
          ? [
              ...result.map((resource) => ({
                type: "Roadmap" as const,
                id: resource.id,
              })),
              { type: "Roadmap" as const, id: "LIST" },
            ]
          : [{ type: "Roadmap" as const, id: "LIST" }],
    }),

    createRoadmap: builder.mutation<
      IRoadmapResource,
      CreateRoadmapResourcePayload
    >({
      query: (data) => ({
        url: API_PATHS.ROADMAPS.CREATE,
        method: "POST",
        data,
      }),
      transformResponse: (response: ApiResponse<IRoadmapResource>) =>
        response.data,
      invalidatesTags: [{ type: "Roadmap", id: "LIST" }],
    }),

    updateRoadmap: builder.mutation<
      IRoadmapResource,
      { id: string; data: UpdateRoadmapResourcePayload }
    >({
      query: ({ id, data }) => ({
        url: API_PATHS.ROADMAPS.UPDATE(id),
        method: "PATCH",
        data,
      }),
      transformResponse: (response: ApiResponse<IRoadmapResource>) =>
        response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Roadmap", id },
        { type: "Roadmap", id: "LIST" },
      ],
    }),

    deleteRoadmap: builder.mutation<void, string>({
      query: (id) => ({
        url: API_PATHS.ROADMAPS.DELETE(id),
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Roadmap", id },
        { type: "Roadmap", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetRoadmapsQuery,
  useCreateRoadmapMutation,
  useUpdateRoadmapMutation,
  useDeleteRoadmapMutation,
} = roadmapService;
