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

export async function PATCH(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const itemId = requireParamId(id);

    const result = await wishlistService.togglePurchased(user.id, itemId);

    return sendResponse(200, {
      success: true,
      message: "Wishlist item status updated",
      data: result,
    });
  });
}
