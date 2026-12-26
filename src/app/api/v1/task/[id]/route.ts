import { NextRequest } from "next/server";
import { taskService } from "@/server/modules/task/task.container";
import {
  UpdateTaskDTO,
  updateTaskSchema,
} from "@/server/modules/task/task.schema";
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
    const taskId = requireParamId(id);

    const result = await taskService.getTaskById(user.id, taskId);

    return sendResponse(200, {
      success: true,
      message: "Task fetched successfully",
      data: result,
    });
  });
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const taskId = requireParamId(id);
    const body = await parseJsonBody<UpdateTaskDTO>(req, updateTaskSchema);

    const result = await taskService.updateTask(user.id, taskId, body);

    return sendResponse(200, {
      success: true,
      message: "Task updated successfully",
      data: result,
    });
  });
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const taskId = requireParamId(id);

    await taskService.deleteTask(user.id, taskId);

    return sendResponse(200, {
      success: true,
      message: "Task deleted successfully",
    });
  });
}
