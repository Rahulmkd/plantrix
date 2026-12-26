import { NextRequest } from "next/server";
import { authService } from "@/server/modules/auth/auth.container";
import {
  REFRESH_COOKIE_NAME,
  clearRefreshTokenCookie,
} from "@/server/utils/auth";
import { requireAuth, sendResponse, withApiHandler } from "@/server/utils/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  return withApiHandler(
    req,
    async () => {
      requireAuth(req);

      const refreshToken = req.cookies.get(REFRESH_COOKIE_NAME)?.value;
      if (refreshToken) {
        await authService.logout(refreshToken);
      }

      const response = sendResponse(200, {
        success: true,
        message: "User logged out successfully",
      });

      clearRefreshTokenCookie(response);
      return response;
    },
    { authRateLimit: true },
  );
}
