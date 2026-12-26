import { NextRequest } from "next/server";
import { authService } from "@/server/modules/auth/auth.container";
import { clearRefreshTokenCookie } from "@/server/utils/auth";
import { requireAuth, sendResponse, withApiHandler } from "@/server/utils/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(req: NextRequest) {
  return withApiHandler(
    req,
    async () => {
      const user = requireAuth(req);
      await authService.deleteAccount(user.id);

      const response = sendResponse(200, {
        success: true,
        message: "Account deleted successfully",
      });

      clearRefreshTokenCookie(response);
      return response;
    },
    { authRateLimit: true },
  );
}
