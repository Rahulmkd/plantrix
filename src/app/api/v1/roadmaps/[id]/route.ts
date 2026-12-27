import { NextRequest } from "next/server";
import { roadmapResourceService } from "@/server/modules/roadmap-resource/roadmap-resource.container";
import {
  UpdateRoadmapResourceDTO,
  updateRoadmapResourceSchema,
} from "@/server/modules/roadmap-resource/roadmap-resource.schema";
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
    const resourceId = requireParamId(id);

    const result = await roadmapResourceService.getResourceById(
      user.id,
      resourceId,
    );

    return sendResponse(200, {
      success: true,
      message: "Roadmap fetched successfully.",
      data: result,
    });
  });
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const resourceId = requireParamId(id);
    const body = await parseJsonBody<UpdateRoadmapResourceDTO>(
      req,
      updateRoadmapResourceSchema,
    );

    const result = await roadmapResourceService.updateResource(
      user.id,
      resourceId,
      body,
    );

    return sendResponse(200, {
      success: true,
      message: "Roadmap updated successfully.",
      data: result,
    });
  });
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const { id } = await context.params;
    const resourceId = requireParamId(id);

    await roadmapResourceService.deleteResource(user.id, resourceId);

    return sendResponse(200, {
      success: true,
      message: "Roadmap deleted successfully.",
    });
  });
}
