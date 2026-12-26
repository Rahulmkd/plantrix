"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchUser, logout, setAuthResolved } from "@/redux/slices/auth.slice";
import { tokenService } from "@/lib/auth-token";
import { refreshAccessToken } from "@/lib/axios";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ROUTES } from "@/constants/constants";

const PUBLIC_ROUTES = [ROUTES.HOME, ROUTES.LOGIN, ROUTES.REGISTER];

export function AuthInitializer({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const isLoading = useAppSelector((state) => state.auth.isLoading);
  const pathname = usePathname();
  const ran = useRef(false);

  const isPublicRoute = PUBLIC_ROUTES.includes(
    pathname as (typeof PUBLIC_ROUTES)[number],
  );

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const versionAtStart = tokenService.getSessionVersion();

    const restore = async () => {
      try {
        const token = tokenService.getToken();

        if (token) {
          try {
            await dispatch(fetchUser()).unwrap();
            return;
          } catch {
            // In-memory token present but stale — fall through to cookie refresh
            // only if the user hasn't started a newer login/logout session.
            if (tokenService.getSessionVersion() !== versionAtStart) {
              return;
            }
          }
        }

        const versionBeforeRefresh = tokenService.getSessionVersion();
        const newAccessToken = await refreshAccessToken();

        // A user-initiated login/logout occurred while refreshing — do not clobber it.
        if (
          tokenService.getSessionVersion() !== versionBeforeRefresh &&
          tokenService.getToken() !== newAccessToken
        ) {
          return;
        }

        await dispatch(fetchUser()).unwrap();
      } catch (err) {
        // Ignore failures if the user already logged in during background restore.
        if (
          tokenService.getSessionVersion() !== versionAtStart &&
          tokenService.getToken()
        ) {
          return;
        }

        const status =
          err && typeof err === "object" && "status" in err
            ? (err as { status?: number }).status
            : undefined;

        // Clear session on auth rejection (401/403) or when no token exists
        if (!tokenService.getToken() || status === 401 || status === 403) {
          dispatch(logout());
        }
      } finally {
        dispatch(setAuthResolved());
      }
    };

    restore();
  }, [dispatch]);

  // Public routes render immediately — session restore is silent/background.
  if (isPublicRoute) {
    return <>{children}</>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <LoadingSpinner size="lg" label="Restoring session..." />
      </div>
    );
  }

  return <>{children}</>;
}
