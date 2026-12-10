import dotenv from "dotenv";
import path from "path";
import { z } from "zod";

// Load dotenv from current working directory or repository root
dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), ".env") });
dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
});

const parseEnv = () => {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.error("❌ Invalid environment variables:");
    for (const [key, issue] of Object.entries(result.error.format())) {
      if (key !== "_errors") {
        console.error(`  - ${key}: ${(issue as any)._errors?.join(", ")}`);
      }
    }
    process.exit(1);
  }
  return result.data;
};

export const env = parseEnv();

