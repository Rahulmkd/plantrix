import { NextRequest } from "next/server";
import { visionBoardService } from "@/server/modules/vision-board/vision-board.container";
import {
  UpdateVisionBoardDTO,
  updateVisionBoardSchema,
} from "@/server/modules/vision-board/vision-board.schema";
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
    const boardId = requireParamId(id, "board id");

    const result = await visionBoardService.getBoardById(user.id, boardId);

    return sendResponse(200, {
      success: true,
      message: "Vision fetched successfully",
      data: result,
    });
  });
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const boardId = requireParamId(id, "board id");
    const body = await parseJsonBody<UpdateVisionBoardDTO>(
      req,
      updateVisionBoardSchema,
    );

    const result = await visionBoardService.updateBoard(user.id, boardId, body);

    return sendResponse(200, {
      success: true,
      message: "Vision updated successfully",
      data: result,
    });
  });
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const boardId = requireParamId(id, "board id");

    await visionBoardService.deleteBoard(user.id, boardId);

    return sendResponse(200, {
      success: true,
      message: "Vision deleted successfully",
    });
  });
}
