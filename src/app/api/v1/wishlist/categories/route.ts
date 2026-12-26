import { NextRequest } from "next/server";
import { wishlistService } from "@/server/modules/wishlist/wishlist.container";
import {
  CreateWishlistCategoryDTO,
  createWishlistCategorySchema,
} from "@/server/modules/wishlist/wishlist.schema";
import {
  parseJsonBody,
  requireAuth,
  sendResponse,
  withApiHandler,
} from "@/server/utils/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const result = await wishlistService.getCategories(user.id);

    return sendResponse(200, {
      success: true,
      message: "Wishlist categories fetched successfully",
      data: result,
    });
  });
}

export async function POST(req: NextRequest) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const body = await parseJsonBody<CreateWishlistCategoryDTO>(
      req,
      createWishlistCategorySchema,
    );
    const result = await wishlistService.createCategory(user.id, body);

    return sendResponse(201, {
      success: true,
      message: "Custom category created successfully",
      data: result,
    });
  });
}
