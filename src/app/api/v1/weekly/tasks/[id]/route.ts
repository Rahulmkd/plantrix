import { NextRequest } from "next/server";
import { weeklyService } from "@/server/modules/weekly/weekly.container";
import {
  UpdateWeeklyTaskDTO,
  updateWeeklyTaskSchema,
} from "@/server/modules/weekly/weekly.schema";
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
    const taskId = requireParamId(id);
    const body = await parseJsonBody<UpdateWeeklyTaskDTO>(
      req,
      updateWeeklyTaskSchema,
    );

    const result = await weeklyService.updateTask(user.id, taskId, body);

    return sendResponse(200, {
      success: true,
      message: "Weekly task updated successfully.",
      data: result,
    });
  });
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const taskId = requireParamId(id);

    await weeklyService.deleteTask(user.id, taskId);

    return sendResponse(200, {
      success: true,
      message: "Weekly task deleted successfully.",
    });
  });
}
