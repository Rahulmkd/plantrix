import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/redux/axiosBaseQuery";
import { API_PATHS } from "@/constants/api-paths";
import { ApiResponse } from "@/types/api.types";
import {
  CreateVisionBoardPayload,
  CreateVisionGoalInput,
  IVisionBoard,
  IVisionBoardListResponse,
  IVisionGoal,
  ReorderVisionGoalsPayload,
  UpdateVisionBoardPayload,
  UpdateVisionGoalPayload,
} from "../types/vision-board.types";
import { calculateGoalProgress } from "../utils/vision-board.utils";

export const visionBoardService = createApi({
  reducerPath: "visionBoardService",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["VisionBoard"],
  keepUnusedDataFor: 120,

  endpoints: (builder) => ({
    getVisionBoards: builder.query<IVisionBoardListResponse, void>({
      query: () => ({
        url: API_PATHS.VISION_BOARD.GET_ALL,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<IVisionBoardListResponse>) =>
        response.data,
      providesTags: (result) =>
        result
          ? [
              ...result.boards.map((board) => ({
                type: "VisionBoard" as const,
                id: board.id,
              })),
              { type: "VisionBoard" as const, id: "LIST" },
            ]
          : [{ type: "VisionBoard" as const, id: "LIST" }],
    }),

    createVisionBoard: builder.mutation<IVisionBoard, CreateVisionBoardPayload>({
      query: (data) => ({
        url: API_PATHS.VISION_BOARD.CREATE,
        method: "POST",
        data,
      }),
      transformResponse: (response: ApiResponse<IVisionBoard>) => response.data,
      invalidatesTags: [{ type: "VisionBoard", id: "LIST" }],
    }),

    updateVisionBoard: builder.mutation<
      IVisionBoard,
      { id: string; data: UpdateVisionBoardPayload }
    >({
      query: ({ id, data }) => ({
        url: API_PATHS.VISION_BOARD.UPDATE(id),
        method: "PATCH",
        data,
      }),
      transformResponse: (response: ApiResponse<IVisionBoard>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "VisionBoard", id },
        { type: "VisionBoard", id: "LIST" },
      ],
    }),

    deleteVisionBoard: builder.mutation<void, string>({
      query: (id) => ({
        url: API_PATHS.VISION_BOARD.DELETE(id),
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "VisionBoard", id },
        { type: "VisionBoard", id: "LIST" },
      ],
    }),

    addVisionGoal: builder.mutation<
      IVisionGoal,
      { boardId: string; data: CreateVisionGoalInput }
    >({
      query: ({ boardId, data }) => ({
        url: API_PATHS.VISION_BOARD.CREATE_GOAL(boardId),
        method: "POST",
        data,
      }),
      transformResponse: (response: ApiResponse<IVisionGoal>) => response.data,
      invalidatesTags: (_result, _error, { boardId }) => [
        { type: "VisionBoard", id: boardId },
        { type: "VisionBoard", id: "LIST" },
      ],
    }),

    updateVisionGoal: builder.mutation<
      IVisionGoal,
      { boardId: string; goalId: string; data: UpdateVisionGoalPayload }
    >({
      query: ({ boardId, goalId, data }) => ({
        url: API_PATHS.VISION_BOARD.UPDATE_GOAL(boardId, goalId),
        method: "PATCH",
        data,
      }),
      transformResponse: (response: ApiResponse<IVisionGoal>) => response.data,
      invalidatesTags: (_result, _error, { boardId }) => [
        { type: "VisionBoard", id: boardId },
        { type: "VisionBoard", id: "LIST" },
      ],
    }),

    toggleVisionGoal: builder.mutation<
      IVisionGoal,
      { boardId: string; goalId: string }
    >({
      query: ({ boardId, goalId }) => ({
        url: API_PATHS.VISION_BOARD.TOGGLE_GOAL(boardId, goalId),
        method: "PATCH",
      }),
      transformResponse: (response: ApiResponse<IVisionGoal>) => response.data,
      async onQueryStarted({ boardId, goalId }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          visionBoardService.util.updateQueryData(
            "getVisionBoards",
            undefined,
            (draft) => {
              const board = draft.boards.find((b) => b.id === boardId);
              if (!board) return;
              const goal = board.goals.find((g) => g.id === goalId);
              if (!goal) return;
              goal.completed = !goal.completed;
              goal.completedAt = goal.completed
                ? new Date().toISOString()
                : null;
              board.progress = calculateGoalProgress(board.goals);
            },
          ),
        );

        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: (_result, _error, { boardId }) => [
        { type: "VisionBoard", id: boardId },
        { type: "VisionBoard", id: "LIST" },
      ],
    }),

    deleteVisionGoal: builder.mutation<
      void,
      { boardId: string; goalId: string }
    >({
      query: ({ boardId, goalId }) => ({
        url: API_PATHS.VISION_BOARD.DELETE_GOAL(boardId, goalId),
        method: "DELETE",
      }),
      async onQueryStarted({ boardId, goalId }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          visionBoardService.util.updateQueryData(
            "getVisionBoards",
            undefined,
            (draft) => {
              const board = draft.boards.find((b) => b.id === boardId);
              if (!board) return;
              board.goals = board.goals
                .filter((g) => g.id !== goalId)
                .map((g, index) => ({ ...g, position: index }));
              board.progress = calculateGoalProgress(board.goals);
            },
          ),
        );

        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: (_result, _error, { boardId }) => [
        { type: "VisionBoard", id: boardId },
        { type: "VisionBoard", id: "LIST" },
      ],
    }),

    reorderVisionGoals: builder.mutation<
      IVisionGoal[],
      { boardId: string; data: ReorderVisionGoalsPayload }
    >({
      query: ({ boardId, data }) => ({
        url: API_PATHS.VISION_BOARD.REORDER_GOALS(boardId),
        method: "PATCH",
        data,
      }),
      transformResponse: (response: ApiResponse<IVisionGoal[]>) =>
        response.data,
      async onQueryStarted({ boardId, data }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          visionBoardService.util.updateQueryData(
            "getVisionBoards",
            undefined,
            (draft) => {
              const board = draft.boards.find((b) => b.id === boardId);
              if (!board) return;
              const goalMap = new Map(board.goals.map((g) => [g.id, g]));
              const nextGoals = data.goalIds
                .map((id, index) => {
                  const goal = goalMap.get(id);
                  return goal ? { ...goal, position: index } : null;
                })
                .filter((g): g is IVisionGoal => g !== null);

              if (nextGoals.length === board.goals.length) {
                board.goals = nextGoals;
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
      invalidatesTags: (_result, _error, { boardId }) => [
        { type: "VisionBoard", id: boardId },
        { type: "VisionBoard", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetVisionBoardsQuery,
  useCreateVisionBoardMutation,
  useUpdateVisionBoardMutation,
  useDeleteVisionBoardMutation,
  useAddVisionGoalMutation,
  useUpdateVisionGoalMutation,
  useToggleVisionGoalMutation,
  useDeleteVisionGoalMutation,
  useReorderVisionGoalsMutation,
} = visionBoardService;
