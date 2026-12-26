import { NextRequest } from "next/server";
import { aiService } from "@/server/modules/ai/ai.container";
import { requireAuth, sendResponse, withApiHandler } from "@/server/utils/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const result = await aiService.generateJournal(user.id);

    return sendResponse(200, {
      success: true,
      message: "Journal generated successfully.",
      data: result,
    });
  });
}
