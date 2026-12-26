import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

import { authService } from "@/features/auth/services/auth.service";
import { LoginUserFormData } from "@/features/auth/schemas/auth.schema";
import {
  IUser,
  AuthResponse,
  UpdateProfilePayload,
} from "@/features/auth/types/user.types";
import { RegisterPayload } from "@/features/auth/types/auth.types";
import { tokenService } from "@/lib/auth-token";
import { actionService } from "@/features/actions/services/action.service";
import { taskService } from "@/features/tasks/services/task.service";
import { aiService } from "@/features/story/services/ai.service";
import { weeklyService } from "@/features/schedule/services/weekly.service";
import { wishlistService } from "@/features/wishlist/services/wishlist.service";

interface ApiErrorResponse {
  message?: string;
}

interface FetchUserError {
  message: string;
  status?: number;
}

interface AuthState {
  user: IUser | null;
  isAuthenticated: boolean;
  /** True only during initial session restoration before auth state is known. */
  isLoading: boolean;
  /** True while fetching the current user profile after initialization. */
  isFetchingUser: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  isFetchingUser: false,
  error: null,
};

const resetAllApiCaches = (
  dispatch: (action: { type: string }) => unknown,
) => {
  dispatch(actionService.util.resetApiState());
  dispatch(taskService.util.resetApiState());
  dispatch(aiService.util.resetApiState());
  dispatch(weeklyService.util.resetApiState());
  dispatch(wishlistService.util.resetApiState());
};

/* -------------------------------------------------------------------------- */
/*                                   THUNKS                                   */
/* -------------------------------------------------------------------------- */

export const registerUserThunk = createAsyncThunk<
  AuthResponse,
  RegisterPayload,
  { rejectValue: string }
>("auth/register", async (data, { dispatch, rejectWithValue }) => {
  try {
    const response = await authService.register(data);

    resetAllApiCaches(dispatch);
    tokenService.setToken(response.accessToken);

    return response;
  } catch (error) {
    const axiosError = error as AxiosError<{
      message?: string;
    }>;

    return rejectWithValue(
      axiosError.response?.data?.message ?? "Registration failed",
    );
  }
});

export const loginUserThunk = createAsyncThunk<
  AuthResponse,
  LoginUserFormData,
  { rejectValue: string }
>("auth/login", async (data, { dispatch, rejectWithValue }) => {
  try {
    const response = await authService.login(data);

    resetAllApiCaches(dispatch);
    tokenService.setToken(response.accessToken);

    return response;
  } catch (error) {
    const axiosError = error as AxiosError<{
      message?: string;
    }>;

    return rejectWithValue(
      axiosError.response?.data?.message ?? "Invalid email or password",
    );
  }
});

export const fetchUser = createAsyncThunk<
  IUser,
  void,
  { rejectValue: FetchUserError }
>("auth/fetchUser", async (_, { rejectWithValue }) => {
  try {
    return await authService.getMe();
  } catch (error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;

    return rejectWithValue({
      message: axiosError.response?.data?.message ?? "Failed to fetch user",
      status: axiosError.response?.status,
    });
  }
});

export const updateProfileThunk = createAsyncThunk<
  IUser,
  UpdateProfilePayload,
  { rejectValue: string }
>("auth/updateProfile", async (data, { rejectWithValue }) => {
  try {
    return await authService.updateProfile(data);
  } catch (error) {
    const axiosError = error as AxiosError<{
      message?: string;
    }>;

    return rejectWithValue(
      axiosError.response?.data?.message ?? "Failed to update profile",
    );
  }
});

export const deleteAccountThunk = createAsyncThunk<
  void,
  void,
  { rejectValue: string }
>("auth/deleteAccount", async (_, { dispatch, rejectWithValue }) => {
  try {
    await authService.deleteAccount();
    tokenService.clearToken();
    resetAllApiCaches(dispatch);
  } catch (error) {
    const axiosError = error as AxiosError<{
      message?: string;
    }>;

    return rejectWithValue(
      axiosError.response?.data?.message ?? "Failed to delete account",
    );
  }
});

export const logoutThunk = createAsyncThunk<void, void>(
  "auth/logout",
  async (_, { dispatch }) => {
    try {
      await authService.logout();
    } catch {
      // Ignore errors — always clear local state regardless.
    } finally {
      tokenService.clearToken();
      resetAllApiCaches(dispatch);
    }
  },
);

/* -------------------------------------------------------------------------- */
/*                                    SLICE                                   */
/* -------------------------------------------------------------------------- */

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    logout: (state) => {
      tokenService.clearToken();

      state.user = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.isFetchingUser = false;
      state.error = null;
    },

    setAuthResolved: (state) => {
      state.isLoading = false;
    },

    clearAuthError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      /* --------------------------- FETCH CURRENT USER -------------------------- */

      .addCase(fetchUser.pending, (state) => {
        // Never flip global `isLoading` if already initialized/authenticated,
        // so background profile checks do not unmount the whole app shell.
        state.isFetchingUser = true;
        state.error = null;
      })

      .addCase(fetchUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isLoading = false;
        state.isFetchingUser = false;
      })

      .addCase(fetchUser.rejected, (state, action) => {
        state.isFetchingUser = false;
        state.isLoading = false;
        state.error = action.payload?.message ?? null;

        const status = action.payload?.status;
        // Only invalidate the authenticated session on explicit auth failures.
        // Transient network/429/500 errors must not unexpectedly log users out.
        if (status === 401 || status === 403 || !state.user) {
          state.user = null;
          state.isAuthenticated = false;
        }
      })

      /* -------------------------------- LOGIN -------------------------------- */

      .addCase(loginUserThunk.pending, (state) => {
        state.error = null;
      })

      .addCase(loginUserThunk.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.isLoading = false;
        state.isFetchingUser = false;
      })

      .addCase(loginUserThunk.rejected, (state, action) => {
        state.error = action.payload ?? "Login failed";
      })

      /* ------------------------------- REGISTER ------------------------------- */

      .addCase(registerUserThunk.pending, (state) => {
        state.error = null;
      })

      .addCase(registerUserThunk.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.isLoading = false;
        state.isFetchingUser = false;
      })

      .addCase(registerUserThunk.rejected, (state, action) => {
        state.error = action.payload ?? "Registration failed";
      })

      /* ---------------------------- UPDATE PROFILE ---------------------------- */
      .addCase(updateProfileThunk.pending, (state) => {
        state.error = null;
      })

      .addCase(updateProfileThunk.fulfilled, (state, action) => {
        state.user = action.payload;
        state.error = null;
      })

      .addCase(updateProfileThunk.rejected, (state, action) => {
        state.error = action.payload ?? "Failed to update profile";
      })

      /* ---------------------------- DELETE ACCOUNT ---------------------------- */
      .addCase(deleteAccountThunk.pending, (state) => {
        state.error = null;
      })

      .addCase(deleteAccountThunk.fulfilled, (state) => {
        tokenService.clearToken();
        state.user = null;
        state.isAuthenticated = false;
        state.isLoading = false;
        state.isFetchingUser = false;
        state.error = null;
      })

      .addCase(deleteAccountThunk.rejected, (state, action) => {
        state.error = action.payload ?? "Failed to delete account";
      })

      /* -------------------------------- LOGOUT -------------------------------- */

      .addCase(logoutThunk.fulfilled, (state) => {
        tokenService.clearToken();
        state.user = null;
        state.isAuthenticated = false;
        state.isLoading = false;
        state.isFetchingUser = false;
        state.error = null;
      })

      .addCase(logoutThunk.rejected, (state) => {
        tokenService.clearToken();
        state.user = null;
        state.isAuthenticated = false;
        state.isLoading = false;
        state.isFetchingUser = false;
        state.error = null;
      });
  },
});

export const { logout, setAuthResolved, clearAuthError } = authSlice.actions;

export default authSlice.reducer;
