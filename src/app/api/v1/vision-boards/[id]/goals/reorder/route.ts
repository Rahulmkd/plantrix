import { NextRequest } from "next/server";
import { visionBoardService } from "@/server/modules/vision-board/vision-board.container";
import {
  ReorderVisionGoalsDTO,
  reorderVisionGoalsSchema,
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

export async function PATCH(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const boardId = requireParamId(id, "board id");
    const body = await parseJsonBody<ReorderVisionGoalsDTO>(
      req,
      reorderVisionGoalsSchema,
    );

    const result = await visionBoardService.reorderGoals(user.id, boardId, body);

    return sendResponse(200, {
      success: true,
      message: "Goals reordered successfully",
      data: result,
    });
  });
}
