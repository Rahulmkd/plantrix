import { NextRequest } from "next/server";
import { roadmapResourceService } from "@/server/modules/roadmap-resource/roadmap-resource.container";
import {
  CreateRoadmapResourceDTO,
  createRoadmapResourceSchema,
} from "@/server/modules/roadmap-resource/roadmap-resource.schema";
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
    const result = await roadmapResourceService.getResourcesForUser(user.id);

    return sendResponse(200, {
      success: true,
      message: "Roadmaps fetched successfully.",
      data: result,
    });
  });
}

export async function POST(req: NextRequest) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const body = await parseJsonBody<CreateRoadmapResourceDTO>(
      req,
      createRoadmapResourceSchema,
    );
    const result = await roadmapResourceService.createResource(user.id, body);

    return sendResponse(201, {
      success: true,
      message: "Roadmap added successfully.",
      data: result,
    });
  });
}
