import { NextRequest } from "next/server";
import { actionService } from "@/server/modules/action/action.container";
import {
  CreateActionDTO,
  createActionSchema,
} from "@/server/modules/action/action.schema";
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
    const body = await parseJsonBody<CreateActionDTO>(req, createActionSchema);
    const result = await actionService.createAction(user.id, body);

    return sendResponse(201, {
      success: true,
      message: "Action created successfully",
      data: result,
    });
  });
}

export async function GET(req: NextRequest) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const result = await actionService.getActionsForUser(user.id);

    return sendResponse(200, {
      success: true,
      message: "Actions fetched successfully",
      data: result,
    });
  });
}
