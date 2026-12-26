import { NextRequest } from "next/server";
import { authService } from "@/server/modules/auth/auth.container";
import { AppError } from "@/server/utils/api-error";
import {
  REFRESH_COOKIE_NAME,
  setRefreshTokenCookie,
} from "@/server/utils/auth";
import { sendResponse, withApiHandler } from "@/server/utils/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  return withApiHandler(
    req,
    async () => {
      const refreshToken = req.cookies.get(REFRESH_COOKIE_NAME)?.value;

      if (!refreshToken) {
        throw new AppError("No refresh token provided", 403);
      }

      const result = await authService.refreshToken(refreshToken);

      const response = sendResponse(200, {
        success: true,
        message: "Token refreshed successfully",
        data: {
          accessToken: result.accessToken,
        },
      });

      setRefreshTokenCookie(response, result.refreshToken);
      return response;
    },
    { refreshRateLimit: true },
  );
}
