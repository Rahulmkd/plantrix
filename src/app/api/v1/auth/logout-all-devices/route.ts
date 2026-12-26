import { NextRequest } from "next/server";
import { authService } from "@/server/modules/auth/auth.container";
import { clearRefreshTokenCookie } from "@/server/utils/auth";
import { requireAuth, sendResponse, withApiHandler } from "@/server/utils/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  return withApiHandler(
    req,
    async () => {
      const user = requireAuth(req);
      await authService.logoutAllDevices(user.id);

      const response = sendResponse(200, {
        success: true,
        message: "User logged out of all devices",
      });

      clearRefreshTokenCookie(response);
      return response;
    },
    { authRateLimit: true },
  );
}
