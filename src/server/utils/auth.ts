import bcrypt from "bcrypt";
import crypto from "crypto";
import { NextResponse } from "next/server";
import { isProduction } from "@/server/config/env";
import { prisma } from "@/server/lib/prisma";

const SALT_ROUNDS = 10;

export const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const REFRESH_TOKEN_TTL_SECONDS = Math.floor(REFRESH_TOKEN_TTL_MS / 1000);
export const REFRESH_COOKIE_NAME = "refreshToken";

export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, SALT_ROUNDS);
};

export const comparePassword = async (
  password: string,
  hashedPassword: string,
): Promise<boolean> => {
  return bcrypt.compare(password, hashedPassword);
};

export const hashRefreshToken = (refreshToken: string): string => {
  return crypto.createHash("sha256").update(refreshToken).digest("hex");
};

const getBaseCookieOptions = () => ({
  httpOnly: true,
  secure: isProduction(),
  sameSite: "lax" as const,
  path: "/",
});

/**
 * Sets the HTTP-only refresh token cookie on a NextResponse.
 * Note: Next.js cookies.set expects `maxAge` in seconds (not milliseconds).
 */
export const setRefreshTokenCookie = (
  res: NextResponse,
  refreshToken: string,
): void => {
  res.cookies.set(REFRESH_COOKIE_NAME, refreshToken, {
    ...getBaseCookieOptions(),
    maxAge: REFRESH_TOKEN_TTL_SECONDS,
  });
};

export const clearRefreshTokenCookie = (res: NextResponse): void => {
  res.cookies.set(REFRESH_COOKIE_NAME, "", {
    ...getBaseCookieOptions(),
    maxAge: 0,
  });
};

export const getUserById = async (userId: string) => {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
      email: true,
      phoneNumber: true,
    },
  });
};
