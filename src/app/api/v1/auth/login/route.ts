import { NextRequest } from "next/server";
import { authService } from "@/server/modules/auth/auth.container";
import {
  LoginUserDTO,
  loginUserSchema,
} from "@/server/modules/auth/auth.schema";
import { setRefreshTokenCookie } from "@/server/utils/auth";
import { parseJsonBody, sendResponse, withApiHandler } from "@/server/utils/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  return withApiHandler(
    req,
    async () => {
      const body = await parseJsonBody<LoginUserDTO>(req, loginUserSchema);
      const result = await authService.loginUser(body);

      const response = sendResponse(200, {
        success: true,
        message: "User logged in successfully",
        data: {
          user: result.user,
          accessToken: result.accessToken,
        },
      });

      setRefreshTokenCookie(response, result.refreshToken);
      return response;
    },
    { authRateLimit: true },
  );
}
