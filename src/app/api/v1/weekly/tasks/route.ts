import { NextRequest } from "next/server";
import { weeklyService } from "@/server/modules/weekly/weekly.container";
import {
  CreateWeeklyTaskDTO,
  createWeeklyTaskSchema,
} from "@/server/modules/weekly/weekly.schema";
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
    const body = await parseJsonBody<CreateWeeklyTaskDTO>(
      req,
      createWeeklyTaskSchema,
    );
    const result = await weeklyService.createTask(user.id, body);

    return sendResponse(201, {
      success: true,
      message: "Weekly task created successfully.",
      data: result,
    });
  });
}
