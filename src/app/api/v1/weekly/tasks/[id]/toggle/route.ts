import { NextRequest } from "next/server";
import { weeklyService } from "@/server/modules/weekly/weekly.container";
import {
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

    const result = await weeklyService.toggleTask(user.id, taskId);

    return sendResponse(200, {
      success: true,
      message: "Weekly task status updated.",
      data: result,
    });
  });
}
