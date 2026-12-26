import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  FRONTEND_URL: z.string().optional().default(""),

  JWT_ACCESS_TOKEN_SECRET: z
    .string()
    .min(32, "JWT_ACCESS_TOKEN_SECRET should be at least 32 characters"),
  JWT_ACCESS_TOKEN_EXPIRY: z
    .string()
    .min(1, "JWT_ACCESS_TOKEN_EXPIRY is required"),
  JWT_REFRESH_TOKEN_SECRET: z
    .string()
    .min(32, "JWT_REFRESH_TOKEN_SECRET should be at least 32 characters"),
  JWT_REFRESH_TOKEN_EXPIRY: z
    .string()
    .min(1, "JWT_REFRESH_TOKEN_EXPIRY is required"),

  AI_PROVIDER: z.enum(["gemini", "groq"]).default("gemini"),
  GEMINI_API_KEY: z.string().optional().default(""),
  GROQ_API_KEY: z.string().optional().default(""),

  APP_TIMEZONE_OFFSET_MINUTES: z.coerce.number().int().default(330),
});

export type ServerEnv = z.infer<typeof envSchema>;

let cachedEnv: ServerEnv | null = null;

/**
 * Lazily validates and caches server environment variables at runtime
 * so `next build` can collect route metadata without crashing on missing secrets.
 */
export const getEnv = (): ServerEnv => {
  if (cachedEnv) return cachedEnv;

  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");

    throw new Error(`Invalid environment configuration:\n${formatted}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
};

export const isProduction = (): boolean =>
  process.env.NODE_ENV === "production";

export const getTimezoneOffsetMinutes = (): number => {
  const raw = process.env.APP_TIMEZONE_OFFSET_MINUTES;
  if (!raw) return 330;
  const parsed = Number.parseInt(raw, 10);
  return Number.isNaN(parsed) ? 330 : parsed;
};
