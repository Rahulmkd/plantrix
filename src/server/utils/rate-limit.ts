import { NextRequest } from "next/server";
import { AppError } from "./api-error";

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

interface RateLimitConfig {
  bucket: string;
  windowMs: number;
  limit: number;
  message: string;
}

const globalStore = globalThis as unknown as {
  __plantrixRateLimitStore?: Map<string, RateLimitBucket>;
  __plantrixRateLimitLastSweep?: number;
};

const getStore = (): Map<string, RateLimitBucket> => {
  if (!globalStore.__plantrixRateLimitStore) {
    globalStore.__plantrixRateLimitStore = new Map();
  }
  return globalStore.__plantrixRateLimitStore;
};

const getClientIp = (req: NextRequest): string => {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
};

const sweepExpired = (store: Map<string, RateLimitBucket>, now: number) => {
  const lastSweep = globalStore.__plantrixRateLimitLastSweep ?? 0;
  if (now - lastSweep < 60_000) return;

  globalStore.__plantrixRateLimitLastSweep = now;
  for (const [key, entry] of store.entries()) {
    if (entry.resetAt <= now) {
      store.delete(key);
    }
  }
};

export const checkRateLimit = (
  req: NextRequest,
  config: RateLimitConfig,
): void => {
  const now = Date.now();
  const store = getStore();
  sweepExpired(store, now);

  const key = `${config.bucket}:${getClientIp(req)}`;
  const existing = store.get(key);

  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + config.windowMs });
    return;
  }

  existing.count += 1;

  if (existing.count > config.limit) {
    throw new AppError(config.message, 429);
  }
};

export const enforceApiRateLimit = (req: NextRequest): void => {
  checkRateLimit(req, {
    bucket: "api",
    windowMs: 60 * 1000,
    limit: 300,
    message: "Too many requests. Please slow down and try again shortly.",
  });
};

export const enforceAuthRateLimit = (req: NextRequest): void => {
  checkRateLimit(req, {
    bucket: "auth",
    windowMs: 60 * 1000,
    limit: 20,
    message: "Too many attempts. Please try again in a few minutes.",
  });
};

export const enforceRefreshRateLimit = (req: NextRequest): void => {
  checkRateLimit(req, {
    bucket: "auth-refresh",
    windowMs: 60 * 1000,
    limit: 60,
    message: "Too many session refresh attempts. Please try again shortly.",
  });
};
