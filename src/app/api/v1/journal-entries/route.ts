import { NextRequest } from "next/server";
import { journalEntryService } from "@/server/modules/journal-entry/journal-entry.container";
import {
  CreateJournalEntryDTO,
  createJournalEntrySchema,
} from "@/server/modules/journal-entry/journal-entry.schema";
import {
  parseJsonBody,
  requireAuth,
  sendResponse,
  withApiHandler,
} from "@/server/utils/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_JOURNAL_BODY_BYTES = 32 * 1024;

export async function POST(req: NextRequest) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const body = await parseJsonBody<CreateJournalEntryDTO>(
      req,
      createJournalEntrySchema,
      MAX_JOURNAL_BODY_BYTES,
    );
    const result = await journalEntryService.createEntry(user.id, body);

    return sendResponse(201, {
      success: true,
      message: "Journal entry created successfully",
      data: result,
    });
  });
}

export async function GET(req: NextRequest) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const result = await journalEntryService.getEntriesForUser(user.id);

    return sendResponse(200, {
      success: true,
      message: "Journal entries fetched successfully",
      data: result,
    });
  });
}
