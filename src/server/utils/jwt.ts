import jwt, { SignOptions } from "jsonwebtoken";
import { getEnv } from "@/server/config/env";
import { IJwtPayload } from "@/server/types";

export const generateAccessToken = (payload: IJwtPayload): string => {
  const env = getEnv();
  return jwt.sign(payload, env.JWT_ACCESS_TOKEN_SECRET, {
    expiresIn: env.JWT_ACCESS_TOKEN_EXPIRY as SignOptions["expiresIn"],
  });
};

export const generateRefreshToken = (payload: IJwtPayload): string => {
  const env = getEnv();
  return jwt.sign(payload, env.JWT_REFRESH_TOKEN_SECRET, {
    expiresIn: env.JWT_REFRESH_TOKEN_EXPIRY as SignOptions["expiresIn"],
  });
};

export const verifyAccessToken = (token: string): IJwtPayload => {
  const env = getEnv();
  return jwt.verify(token, env.JWT_ACCESS_TOKEN_SECRET) as IJwtPayload;
};

export const verifyRefreshToken = (token: string): IJwtPayload => {
  const env = getEnv();
  return jwt.verify(token, env.JWT_REFRESH_TOKEN_SECRET) as IJwtPayload;
};
