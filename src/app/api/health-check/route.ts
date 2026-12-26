import { NextRequest } from "next/server";
import { sendResponse, withApiHandler } from "@/server/utils/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return withApiHandler(req, async () => {
    return sendResponse(200, {
      success: true,
      message: "Plantrix API is working fine",
    });
  });
}
