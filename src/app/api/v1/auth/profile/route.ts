import { NextRequest } from "next/server";
import { authService } from "@/server/modules/auth/auth.container";
import {
  UpdateProfileDTO,
  updateProfileSchema,
} from "@/server/modules/auth/auth.schema";
import {
  parseJsonBody,
  requireAuth,
  sendResponse,
  withApiHandler,
} from "@/server/utils/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest) {
  return withApiHandler(
    req,
    async () => {
      const user = requireAuth(req);
      const body = await parseJsonBody<UpdateProfileDTO>(
        req,
        updateProfileSchema,
      );
      const result = await authService.updateProfile(user.id, body);

      return sendResponse(200, {
        success: true,
        message: "Profile updated successfully",
        data: result,
      });
    },
    { authRateLimit: true },
  );
}
