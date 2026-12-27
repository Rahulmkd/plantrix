const AUTH_BASE = "/api/v1/auth";
const ACTIONS_BASE = "/api/v1/action";
const TASKS_BASE = "/api/v1/task";
const AI_BASE = "/api/v1/ai";
const WEEKLY_BASE = "/api/v1/weekly";
const WISHLIST_BASE = "/api/v1/wishlist";
const VISION_BOARD_BASE = "/api/v1/vision-boards";
const JOURNAL_ENTRIES_BASE = "/api/v1/journal-entries";
const ROADMAPS_BASE = "/api/v1/roadmaps";

export const API_PATHS = {
  AUTH: {
    REGISTER: `${AUTH_BASE}/register`,
    LOGIN: `${AUTH_BASE}/login`,
    LOGOUT: `${AUTH_BASE}/logout`,
    ME: `${AUTH_BASE}/me`,
    UPDATE_PROFILE: `${AUTH_BASE}/me`,
    DELETE_ACCOUNT: `${AUTH_BASE}/me`,
    CHANGE_PASSWORD: `${AUTH_BASE}/change-password`,
    FORGOT_PASSWORD: `${AUTH_BASE}/forgot-password`,
    RESET_PASSWORD: `${AUTH_BASE}/reset-password-token`,
    REFRESH_TOKEN: `${AUTH_BASE}/refresh-token`,
  },

  ACTIONS: {
    BASE: ACTIONS_BASE,
    CREATE: `${ACTIONS_BASE}`,
    GET_ALL: `${ACTIONS_BASE}`,
    GET_BY_ID: (id: string) => `${ACTIONS_BASE}/${id}`,
    UPDATE: (id: string) => `${ACTIONS_BASE}/${id}`,
    DELETE: (id: string) => `${ACTIONS_BASE}/${id}`,
  },

  TASKS: {
    BASE: TASKS_BASE,
    CREATE: `${TASKS_BASE}`,
    GET_ALL: `${TASKS_BASE}`,
    GET_BY_ID: (id: string) => `${TASKS_BASE}/${id}`,
    UPDATE: (id: string) => `${TASKS_BASE}/${id}`,
    TOGGLE: (id: string) => `${TASKS_BASE}/${id}/toggle`,
    DELETE: (id: string) => `${TASKS_BASE}/${id}`,
  },

  AI: {
    GENERATE_JOURNAL: `${AI_BASE}/journal`,
    SAVE_JOURNAL: `${AI_BASE}/save`,
    GET_JOURNALS: `${AI_BASE}/journals`,
    CREATE_JOURNAL: `${AI_BASE}/journals`,
    GET_JOURNAL_BY_ID: (id: string) => `${AI_BASE}/journals/${id}`,
    UPDATE_JOURNAL: (id: string) => `${AI_BASE}/journals/${id}`,
    DELETE_JOURNAL: (id: string) => `${AI_BASE}/journals/${id}`,
  },

  WEEKLY: {
    GET_PLAN: `${WEEKLY_BASE}`,
    CREATE_TASK: `${WEEKLY_BASE}/tasks`,
    UPDATE_TASK: (id: string) => `${WEEKLY_BASE}/tasks/${id}`,
    TOGGLE_TASK: (id: string) => `${WEEKLY_BASE}/tasks/${id}/toggle`,
    DELETE_TASK: (id: string) => `${WEEKLY_BASE}/tasks/${id}`,
  },

  WISHLIST: {
    BASE: WISHLIST_BASE,
    CREATE: `${WISHLIST_BASE}`,
    GET_ALL: `${WISHLIST_BASE}`,
    GET_BY_ID: (id: string) => `${WISHLIST_BASE}/${id}`,
    UPDATE: (id: string) => `${WISHLIST_BASE}/${id}`,
    TOGGLE: (id: string) => `${WISHLIST_BASE}/${id}/toggle`,
    DELETE: (id: string) => `${WISHLIST_BASE}/${id}`,
    CATEGORIES: `${WISHLIST_BASE}/categories`,
    DELETE_CATEGORY: (id: string) => `${WISHLIST_BASE}/categories/${id}`,
  },

  VISION_BOARD: {
    BASE: VISION_BOARD_BASE,
    CREATE: `${VISION_BOARD_BASE}`,
    GET_ALL: `${VISION_BOARD_BASE}`,
    GET_BY_ID: (id: string) => `${VISION_BOARD_BASE}/${id}`,
    UPDATE: (id: string) => `${VISION_BOARD_BASE}/${id}`,
    DELETE: (id: string) => `${VISION_BOARD_BASE}/${id}`,
    CREATE_GOAL: (boardId: string) => `${VISION_BOARD_BASE}/${boardId}/goals`,
    UPDATE_GOAL: (boardId: string, goalId: string) =>
      `${VISION_BOARD_BASE}/${boardId}/goals/${goalId}`,
    TOGGLE_GOAL: (boardId: string, goalId: string) =>
      `${VISION_BOARD_BASE}/${boardId}/goals/${goalId}/toggle`,
    DELETE_GOAL: (boardId: string, goalId: string) =>
      `${VISION_BOARD_BASE}/${boardId}/goals/${goalId}`,
    REORDER_GOALS: (boardId: string) =>
      `${VISION_BOARD_BASE}/${boardId}/goals/reorder`,
  },

  JOURNAL_ENTRIES: {
    BASE: JOURNAL_ENTRIES_BASE,
    CREATE: `${JOURNAL_ENTRIES_BASE}`,
    GET_ALL: `${JOURNAL_ENTRIES_BASE}`,
    GET_BY_ID: (id: string) => `${JOURNAL_ENTRIES_BASE}/${id}`,
    UPDATE: (id: string) => `${JOURNAL_ENTRIES_BASE}/${id}`,
    DELETE: (id: string) => `${JOURNAL_ENTRIES_BASE}/${id}`,
  },

  ROADMAPS: {
    BASE: ROADMAPS_BASE,
    CREATE: `${ROADMAPS_BASE}`,
    GET_ALL: `${ROADMAPS_BASE}`,
    GET_BY_ID: (id: string) => `${ROADMAPS_BASE}/${id}`,
    UPDATE: (id: string) => `${ROADMAPS_BASE}/${id}`,
    DELETE: (id: string) => `${ROADMAPS_BASE}/${id}`,
  },
} as const;
