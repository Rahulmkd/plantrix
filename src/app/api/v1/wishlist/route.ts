import { NextRequest } from "next/server";
import { wishlistService } from "@/server/modules/wishlist/wishlist.container";
import {
  CreateWishlistItemDTO,
  QueryWishlistDTO,
  createWishlistItemSchema,
  queryWishlistSchema,
} from "@/server/modules/wishlist/wishlist.schema";
import {
  parseJsonBody,
  parseQuery,
  requireAuth,
  sendResponse,
  withApiHandler,
} from "@/server/utils/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const body = await parseJsonBody<CreateWishlistItemDTO>(
      req,
      createWishlistItemSchema,
    );
    const result = await wishlistService.createItem(user.id, body);

    return sendResponse(201, {
      success: true,
      message: "Wishlist item added successfully",
      data: result,
    });
  });
}

export async function GET(req: NextRequest) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const filters = parseQuery<QueryWishlistDTO>(req, queryWishlistSchema);
    const result = await wishlistService.getItemsForUser(user.id, filters);

    return sendResponse(200, {
      success: true,
      message: "Wishlist fetched successfully",
      data: result,
    });
  });
}
