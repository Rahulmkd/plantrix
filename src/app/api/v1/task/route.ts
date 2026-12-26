import { NextRequest } from "next/server";
import { taskService } from "@/server/modules/task/task.container";
import {
  CreateTaskDTO,
  createTaskSchema,
} from "@/server/modules/task/task.schema";
import {
  parseJsonBody,
  requireAuth,
  sendResponse,
  withApiHandler,
} from "@/server/utils/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const body = await parseJsonBody<CreateTaskDTO>(req, createTaskSchema);
    const result = await taskService.createTask(user.id, body);

    return sendResponse(201, {
      success: true,
      message: "Task created successfully",
      data: result,
    });
  });
}

export async function GET(req: NextRequest) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const result = await taskService.getTasksForUser(user.id);

    return sendResponse(200, {
      success: true,
      message: "Tasks fetched successfully",
      data: result,
    });
  });
}
