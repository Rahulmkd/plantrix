import { NextRequest } from "next/server";
import { actionService } from "@/server/modules/action/action.container";
import {
  UpdateActionDTO,
  updateActionSchema,
} from "@/server/modules/action/action.schema";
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
    const actionId = requireParamId(id);

    const result = await actionService.getActionById(user.id, actionId);

    return sendResponse(200, {
      success: true,
      message: "Action fetched successfully",
      data: result,
    });
  });
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const actionId = requireParamId(id);
    const body = await parseJsonBody<UpdateActionDTO>(req, updateActionSchema);

    const result = await actionService.updateAction(user.id, actionId, body);

    return sendResponse(200, {
      success: true,
      message: "Action updated successfully",
      data: result,
    });
  });
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const actionId = requireParamId(id);

    await actionService.deleteAction(user.id, actionId);

    return sendResponse(200, {
      success: true,
      message: "Action deleted successfully",
    });
  });
}
