import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../slices/auth.slice";
import { taskService } from "@/features/tasks/services/task.service";
import { actionService } from "@/features/actions/services/action.service";
import { aiService } from "@/features/story/services/ai.service";
import { weeklyService } from "@/features/schedule/services/weekly.service";
import { wishlistService } from "@/features/wishlist/services/wishlist.service";
import { visionBoardService } from "@/features/vision-board/services/vision-board.service";
import { journalEntryService } from "@/features/story/services/journal-entry.service";
import { roadmapService } from "@/features/roadmap/services/roadmap.service";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [actionService.reducerPath]: actionService.reducer,
    [taskService.reducerPath]: taskService.reducer,
    [aiService.reducerPath]: aiService.reducer,
    [weeklyService.reducerPath]: weeklyService.reducer,
    [wishlistService.reducerPath]: wishlistService.reducer,
    [visionBoardService.reducerPath]: visionBoardService.reducer,
    [journalEntryService.reducerPath]: journalEntryService.reducer,
    [roadmapService.reducerPath]: roadmapService.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      actionService.middleware,
      taskService.middleware,
      aiService.middleware,
      weeklyService.middleware,
      wishlistService.middleware,
      visionBoardService.middleware,
      journalEntryService.middleware,
      roadmapService.middleware,
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
