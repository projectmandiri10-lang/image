import { z } from "zod";

const CoreEnvSchema = z
  .object({
    DATABASE_URL: z.string().min(1),

    ADMIN_PASSWORD: z.string().min(1),
    ADMIN_JWT_SECRET: z.string().min(16),

    PUBLIC_BASE_URL: z.string().url(),

    HILLTOPADS_HEAD_SNIPPET: z.string().optional().default(""),
    HILLTOPADS_BODY_SNIPPET: z.string().optional().default(""),
  })
  .strip();

const StorageEnvSchema = z
  .object({
    S3_ENDPOINT: z.string().min(1),
    S3_REGION: z.string().min(1),
    S3_BUCKET: z.string().min(1),
    S3_ACCESS_KEY: z.string().min(1),
    S3_SECRET_KEY: z.string().min(1),
    S3_PUBLIC_BASE_URL: z.string().min(1),
    S3_USE_SSL: z
      .string()
      .optional()
      .default("true")
      .transform((v) => v === "true"),
  })
  .strip();

const GeneratorEnvSchema = z
  .object({
    ENABLE_LOCAL_GENERATOR: z
      .string()
      .optional()
      .default("false")
      .transform((v) => v === "true"),

    OPENAI_API_KEY: z.string().optional(),
    OPENAI_TEXT_MODEL: z.string().optional().default("gpt-5.2"),
    OPENAI_IMAGE_MODEL: z.string().optional().default("gpt-image-1"),
  })
  .strip();

export type CoreEnv = z.infer<typeof CoreEnvSchema>;
export type StorageEnv = z.infer<typeof StorageEnvSchema>;
export type GeneratorEnv = z.infer<typeof GeneratorEnvSchema>;

let cachedCoreEnv: CoreEnv | null = null;
let cachedStorageEnv: StorageEnv | null = null;
let cachedGeneratorEnv: GeneratorEnv | null = null;

export function getCoreEnv(): CoreEnv {
  if (cachedCoreEnv) return cachedCoreEnv;
  const parsed = CoreEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(`Invalid core environment variables:\n${parsed.error}`);
  }
  cachedCoreEnv = parsed.data;
  return parsed.data;
}

export function getStorageEnv(): StorageEnv {
  if (cachedStorageEnv) return cachedStorageEnv;
  const parsed = StorageEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(`Invalid storage environment variables:\n${parsed.error}`);
  }
  cachedStorageEnv = parsed.data;
  return parsed.data;
}

export function getGeneratorEnv(): GeneratorEnv {
  if (cachedGeneratorEnv) return cachedGeneratorEnv;
  const parsed = GeneratorEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(`Invalid generator environment variables:\n${parsed.error}`);
  }
  if (parsed.data.ENABLE_LOCAL_GENERATOR && !parsed.data.OPENAI_API_KEY) {
    throw new Error(
      "ENABLE_LOCAL_GENERATOR=true requires OPENAI_API_KEY to be set.",
    );
  }
  cachedGeneratorEnv = parsed.data;
  return parsed.data;
}
