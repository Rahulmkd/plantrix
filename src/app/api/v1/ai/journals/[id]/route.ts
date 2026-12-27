import { NextRequest } from "next/server";
import { aiService } from "@/server/modules/ai/ai.container";
import {
  UpdateJournalDTO,
  updateJournalSchema,
} from "@/server/modules/ai/ai.schema";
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
    const journalId = requireParamId(id);

    const result = await aiService.getJournalById(user.id, journalId);

    return sendResponse(200, {
      success: true,
      message: "Story fetched successfully.",
      data: result,
    });
  });
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const journalId = requireParamId(id);
    const body = await parseJsonBody<UpdateJournalDTO>(
      req,
      updateJournalSchema,
    );

    const result = await aiService.updateJournal(user.id, journalId, body);

    return sendResponse(200, {
      success: true,
      message: "Story updated successfully.",
      data: result,
    });
  });
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const journalId = requireParamId(id);

    await aiService.deleteJournal(user.id, journalId);

    return sendResponse(200, {
      success: true,
      message: "Story deleted successfully.",
    });
  });
}
