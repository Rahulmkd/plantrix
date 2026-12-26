import { NextRequest } from "next/server";
import { wishlistService } from "@/server/modules/wishlist/wishlist.container";
import {
  UpdateWishlistItemDTO,
  updateWishlistItemSchema,
} from "@/server/modules/wishlist/wishlist.schema";
import {
  parseJsonBody,
  requireAuth,
  requireParamId,
  sendResponse,
  withApiHandler,
} from "@/server/utils/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const itemId = requireParamId(id);

    const result = await wishlistService.getItemById(user.id, itemId);

    return sendResponse(200, {
      success: true,
      message: "Wishlist item fetched successfully",
      data: result,
    });
  });
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const itemId = requireParamId(id);
    const body = await parseJsonBody<UpdateWishlistItemDTO>(
      req,
      updateWishlistItemSchema,
    );

    const result = await wishlistService.updateItem(user.id, itemId, body);

    return sendResponse(200, {
      success: true,
      message: "Wishlist item updated successfully",
      data: result,
    });
  });
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const itemId = requireParamId(id);

    await wishlistService.deleteItem(user.id, itemId);

    return sendResponse(200, {
      success: true,
      message: "Wishlist item deleted successfully",
    });
  });
}
