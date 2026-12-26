import { NextRequest } from "next/server";
import { visionBoardService } from "@/server/modules/vision-board/vision-board.container";
import {
  CreateVisionBoardDTO,
  createVisionBoardSchema,
} from "@/server/modules/vision-board/vision-board.schema";
import {
  parseJsonBody,
  requireAuth,
  sendResponse,
  withApiHandler,
} from "@/server/utils/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CREATE_BOARD_MAX_BYTES = 64 * 1024;

export async function POST(req: NextRequest) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const body = await parseJsonBody<CreateVisionBoardDTO>(
      req,
      createVisionBoardSchema,
      CREATE_BOARD_MAX_BYTES,
    );
    const result = await visionBoardService.createBoard(user.id, body);

    return sendResponse(201, {
      success: true,
      message: "Vision created successfully",
      data: result,
    });
  });
}

export async function GET(req: NextRequest) {
  return withApiHandler(req, async () => {
    const user = requireAuth(req);
    const result = await visionBoardService.getBoardsForUser(user.id);

    return sendResponse(200, {
      success: true,
      message: "Visions fetched successfully",
      data: result,
    });
  });
}
