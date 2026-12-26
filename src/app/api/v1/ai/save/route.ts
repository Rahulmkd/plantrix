import { NextRequest } from "next/server";
import { aiService } from "@/server/modules/ai/ai.container";
import { SaveJournalDTO, saveJournalSchema } from "@/server/modules/ai/ai.schema";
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
    const body = await parseJsonBody<SaveJournalDTO>(req, saveJournalSchema);
    const result = await aiService.saveJournal(user.id, body);

    return sendResponse(200, {
      success: true,
      message: "Journal saved successfully.",
      data: result,
    });
  });
}
