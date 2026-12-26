import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  API_PREFIX: z.string().default('/api/v1'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),
  CORS_ORIGINS: z.string().default('http://localhost:5173'),
  SESSION_SECRET: z.string().min(16, 'SESSION_SECRET must be at least 16 characters'),
  SESSION_TTL_HOURS: z.coerce.number().positive().default(24),
  MEDIA_STORAGE_PROVIDER: z.enum(['local', 'cloudinary']).default('local'),
  LOCAL_MEDIA_DIR: z.string().default('uploads'),
  PUBLIC_BACKEND_URL: z.string().url().default('http://localhost:5000'),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),
  MAX_IMAGE_SIZE_MB: z.coerce.number().positive().max(25).default(10),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export const ALLOWED_CORS_ORIGINS = env.CORS_ORIGINS.split(',')
  .map((o) => o.trim())
  .filter(Boolean);
