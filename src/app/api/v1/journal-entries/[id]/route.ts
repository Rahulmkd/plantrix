import { NextRequest } from "next/server";
import { journalEntryService } from "@/server/modules/journal-entry/journal-entry.container";
import {
  UpdateJournalEntryDTO,
  updateJournalEntrySchema,
} from "@/server/modules/journal-entry/journal-entry.schema";
import {
  parseJsonBody,
  requireAuth,
  requireParamId,
  sendResponse,
  withApiHandler,
} from "@/server/utils/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_JOURNAL_BODY_BYTES = 32 * 1024;

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const entryId = requireParamId(id);

    const result = await journalEntryService.getEntryById(user.id, entryId);

    return sendResponse(200, {
      success: true,
      message: "Journal entry fetched successfully",
      data: result,
    });
  });
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const entryId = requireParamId(id);
    const body = await parseJsonBody<UpdateJournalEntryDTO>(
      req,
      updateJournalEntrySchema,
      MAX_JOURNAL_BODY_BYTES,
    );

    const result = await journalEntryService.updateEntry(
      user.id,
      entryId,
      body,
    );

    return sendResponse(200, {
      success: true,
      message: "Journal entry updated successfully",
      data: result,
    });
  });
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const entryId = requireParamId(id);

    await journalEntryService.deleteEntry(user.id, entryId);

    return sendResponse(200, {
      success: true,
      message: "Journal entry deleted successfully",
    });
  });
}
