import { NextRequest } from "next/server";
import { visionBoardService } from "@/server/modules/vision-board/vision-board.container";
import {
  requireAuth,
  requireParamId,
  sendResponse,
  withApiHandler,
} from "@/server/utils/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string; goalId: string }> };

export async function PATCH(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id, goalId } = await context.params;
    const boardId = requireParamId(id, "board id");
    const validGoalId = requireParamId(goalId, "goal id");

    const result = await visionBoardService.toggleGoal(
      user.id,
      boardId,
      validGoalId,
    );

    return sendResponse(200, {
      success: true,
      message: "Goal status updated",
      data: result,
    });
  });
}
