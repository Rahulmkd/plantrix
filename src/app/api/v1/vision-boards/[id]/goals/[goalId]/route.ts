import { NextRequest } from "next/server";
import { visionBoardService } from "@/server/modules/vision-board/vision-board.container";
import {
  UpdateVisionGoalDTO,
  updateVisionGoalSchema,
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

type RouteContext = { params: Promise<{ id: string; goalId: string }> };

export async function PATCH(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id, goalId } = await context.params;
    const boardId = requireParamId(id, "board id");
    const validGoalId = requireParamId(goalId, "goal id");
    const body = await parseJsonBody<UpdateVisionGoalDTO>(
      req,
      updateVisionGoalSchema,
    );

    const result = await visionBoardService.updateGoal(
      user.id,
      boardId,
      validGoalId,
      body,
    );

    return sendResponse(200, {
      success: true,
      message: "Goal updated successfully",
      data: result,
    });
  });
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id, goalId } = await context.params;
    const boardId = requireParamId(id, "board id");
    const validGoalId = requireParamId(goalId, "goal id");

    await visionBoardService.deleteGoal(user.id, boardId, validGoalId);

    return sendResponse(200, {
      success: true,
      message: "Goal deleted successfully",
    });
  });
}
