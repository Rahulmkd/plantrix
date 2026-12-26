import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from "axios";

import { tokenService } from "./auth-token";
import { API_PATHS } from "@/constants/api-paths";

const API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL || "";

interface RetryRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

/* -------------------------------------------------------------------------- */
/*                                AXIOS INSTANCE                              */
/* -------------------------------------------------------------------------- */

export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

/* -------------------------------------------------------------------------- */
/*                          REQUEST INTERCEPTOR                               */
/* -------------------------------------------------------------------------- */

api.interceptors.request.use((config) => {
  const token = tokenService.getToken();

  if (token && config.headers && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

/* -------------------------------------------------------------------------- */
/*                     SINGLE-FLIGHT REFRESH TOKEN HELPER                     */
/* -------------------------------------------------------------------------- */

let refreshPromise: Promise<string> | null = null;

/**
 * Deduplicates concurrent refresh-token calls across AuthInitializer and
 * the Axios 401 response interceptor so single-use rotated refresh tokens
 * never race each other.
 */
export const refreshAccessToken = (): Promise<string> => {
  if (refreshPromise) {
    return refreshPromise;
  }

  const versionAtStart = tokenService.getSessionVersion();

  refreshPromise = api
    .post(API_PATHS.AUTH.REFRESH_TOKEN, {}, { withCredentials: true })
    .then((response) => {
      const newAccessToken: unknown = response.data?.data?.accessToken;

      if (typeof newAccessToken !== "string" || !newAccessToken) {
        throw new Error("No access token returned from refresh");
      }

      // If the user explicitly logged in/out while refresh was in flight,
      // do not overwrite their newer session state.
      if (tokenService.getSessionVersion() === versionAtStart) {
        tokenService.setToken(newAccessToken);
      }

      return tokenService.getToken() ?? newAccessToken;
    })
    .catch((error) => {
      if (tokenService.getSessionVersion() === versionAtStart) {
        tokenService.clearToken();
      }
      throw error;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
};

/* -------------------------------------------------------------------------- */
/*                           AUTH ROUTES SKIP LIST                            */
/* -------------------------------------------------------------------------- */

const AUTH_ROUTES = [
  API_PATHS.AUTH.LOGIN,
  API_PATHS.AUTH.REGISTER,
  API_PATHS.AUTH.REFRESH_TOKEN,
  API_PATHS.AUTH.LOGOUT,
];

/* -------------------------------------------------------------------------- */
/*                          RESPONSE INTERCEPTOR                              */
/* -------------------------------------------------------------------------- */

api.interceptors.response.use(
  (response: AxiosResponse) => response,

  async (error: AxiosError) => {
    const originalRequest = error.config as RetryRequestConfig | undefined;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    const status = error.response?.status;

    const isAuthRoute = AUTH_ROUTES.some((route) =>
      originalRequest.url?.includes(route),
    );

    if (status !== 401 || originalRequest._retry || isAuthRoute) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const newAccessToken = await refreshAccessToken();

      if (originalRequest.headers) {
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      }

      return api(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  },
);
