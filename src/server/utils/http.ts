import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { ZodType } from "zod";
import { isProduction } from "@/server/config/env";
import { ApiResponse, IJwtPayload } from "@/server/types";
import { AppError } from "./api-error";
import { verifyAccessToken } from "./jwt";
import {
  enforceApiRateLimit,
  enforceAuthRateLimit,
  enforceRefreshRateLimit,
} from "./rate-limit";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const MAX_BODY_BYTES = 10 * 1024;

const formatIssues = (issues: { path: PropertyKey[]; message: string }[]) =>
  issues
    .map((issue) => `${issue.path.join(".") || "value"}: ${issue.message}`)
    .join(", ");

export const sendResponse = <T>(
  statusCode: number,
  payload: ApiResponse<T>,
): NextResponse => {
  return NextResponse.json(payload, { status: statusCode });
};

/**
 * Verifies the Bearer access token from the Authorization header.
 */
export const requireAuth = (req: NextRequest): IJwtPayload => {
  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length)
    : null;

  if (!token) {
    throw new AppError("Unauthorized request", 401);
  }

  try {
    const decoded = verifyAccessToken(token);
    return {
      id: decoded.id,
      email: decoded.email,
    };
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }
};

/**
 * Validates a UUID dynamic route parameter.
 */
export const requireParamId = (id: string, paramName = "id"): string => {
  if (!id || !UUID_REGEX.test(id)) {
    throw new AppError(`Invalid ${paramName}`, 400);
  }
  return id;
};

/**
 * Reads JSON body with a 10KB size cap (matching Express json limit)
 * and validates strictly against the provided Zod object schema.
 */
export const parseJsonBody = async <T>(
  req: NextRequest,
  schema: ZodType<T>,
  maxBytes: number = MAX_BODY_BYTES,
): Promise<T> => {
  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number.parseInt(contentLengthHeader, 10);
    if (!Number.isNaN(declaredLength) && declaredLength > maxBytes) {
      throw new AppError("Request payload is too large", 413);
    }
  }

  let rawText: string;
  try {
    rawText = await req.text();
  } catch {
    throw new AppError("Unable to read request body", 400);
  }

  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    throw new AppError("Request payload is too large", 413);
  }

  let body: unknown;
  try {
    body = rawText ? JSON.parse(rawText) : {};
  } catch {
    throw new AppError("Invalid JSON body", 400);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new AppError(formatIssues(parsed.error.issues), 400);
  }

  return parsed.data as T;
};

/**
 * Extracts query string parameters and validates against a Zod object schema.
 */
export const parseQuery = <T>(
  req: NextRequest,
  schema: ZodType<T>,
): T => {
  const params = Object.fromEntries(req.nextUrl.searchParams.entries());
  const parsed = schema.safeParse(params);

  if (!parsed.success) {
    throw new AppError(formatIssues(parsed.error.issues), 400);
  }

  return parsed.data as T;
};

const fromPrismaError = (
  err: Prisma.PrismaClientKnownRequestError,
): AppError => {
  switch (err.code) {
    case "P2002": {
      const target = Array.isArray(err.meta?.target)
        ? err.meta.target.join(", ")
        : "field";
      return new AppError(`A record with this ${target} already exists.`, 409);
    }
    case "P2025":
      return new AppError("The requested record was not found.", 404);
    case "P2003":
      return new AppError(
        "This action references a record that doesn't exist.",
        400,
      );
    default:
      return new AppError("A database error occurred.", 500);
  }
};

export const handleRouteError = (err: unknown): NextResponse => {
  let error: AppError;

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    error = fromPrismaError(err);
  } else if (err instanceof AppError) {
    error = err;
  } else if (err instanceof Error) {
    error = new AppError(err.message, 500);
    error.isOperational = false;
  } else {
    error = new AppError("Something went wrong", 500);
    error.isOperational = false;
  }

  if (!isProduction()) {
    return NextResponse.json(
      {
        success: false,
        status: error.status,
        message: error.message,
        stack: err instanceof Error ? err.stack : undefined,
      },
      { status: error.statusCode },
    );
  }

  if (error.isOperational) {
    return NextResponse.json(
      {
        success: false,
        status: error.status,
        message: error.message,
      },
      { status: error.statusCode },
    );
  }

  return NextResponse.json(
    {
      success: false,
      message: "Something went wrong",
    },
    { status: 500 },
  );
};

export const withApiHandler = async (
  req: NextRequest,
  handler: () => Promise<NextResponse>,
  options: { authRateLimit?: boolean; refreshRateLimit?: boolean } = {},
): Promise<NextResponse> => {
  try {
    enforceApiRateLimit(req);
    if (options.authRateLimit) {
      enforceAuthRateLimit(req);
    }
    if (options.refreshRateLimit) {
      enforceRefreshRateLimit(req);
    }
    return await handler();
  } catch (err) {
    return handleRouteError(err);
  }
};
