import { NextRequest } from "next/server";
import { wishlistService } from "@/server/modules/wishlist/wishlist.container";
import {
  requireAuth,
  requireParamId,
  sendResponse,
  withApiHandler,
} from "@/server/utils/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const categoryId = requireParamId(id);

    await wishlistService.deleteCategory(user.id, categoryId);

    return sendResponse(200, {
      success: true,
      message: "Custom category deleted successfully",
    });
  });
}
