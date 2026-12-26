import { NextRequest } from "next/server";
import { weeklyService } from "@/server/modules/weekly/weekly.container";
import {
  GetWeeklyPlanDTO,
  getWeeklyPlanSchema,
} from "@/server/modules/weekly/weekly.schema";
import {
  parseQuery,
  requireAuth,
  sendResponse,
  withApiHandler,
} from "@/server/utils/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { weekStart } = parseQuery<GetWeeklyPlanDTO>(req, getWeeklyPlanSchema);
    const result = await weeklyService.getOrCreatePlan(user.id, weekStart);

    return sendResponse(200, {
      success: true,
      message: "Weekly plan fetched successfully.",
      data: result,
    });
  });
}
