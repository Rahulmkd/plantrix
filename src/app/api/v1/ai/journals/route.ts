import { NextRequest } from "next/server";
import { aiService } from "@/server/modules/ai/ai.container";
import {
  CreateJournalDTO,
  createJournalSchema,
} from "@/server/modules/ai/ai.schema";
import {
  parseJsonBody,
  requireAuth,
  sendResponse,
  withApiHandler,
} from "@/server/utils/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const result = await aiService.getAllJournals(user.id);

    return sendResponse(200, {
      success: true,
      message: "Journals fetched successfully.",
      data: result,
    });
  });
}

export async function POST(req: NextRequest) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const body = await parseJsonBody<CreateJournalDTO>(
      req,
      createJournalSchema,
    );
    const result = await aiService.createJournal(user.id, body);

    return sendResponse(201, {
      success: true,
      message: "Story created successfully.",
      data: result,
    });
  });
}
