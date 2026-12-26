import { NextRequest } from "next/server";
import { visionBoardService } from "@/server/modules/vision-board/vision-board.container";
import {
  CreateVisionGoalDTO,
  createVisionGoalSchema,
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

export async function POST(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const boardId = requireParamId(id, "board id");
    const body = await parseJsonBody<CreateVisionGoalDTO>(
      req,
      createVisionGoalSchema,
    );

    const result = await visionBoardService.addGoal(user.id, boardId, body);

    return sendResponse(201, {
      success: true,
      message: "Goal added successfully",
      data: result,
    });
  });
}
