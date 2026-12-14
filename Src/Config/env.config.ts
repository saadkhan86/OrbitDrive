import { z } from 'zod';
const envSchema = z.object({
    PHASE: z.enum(['DEVELOPMENT', 'PRODUCTION', 'TEST']).default('DEVELOPMENT'),
    PORT: z.coerce.number().default(3000),
    APP_URL: z.url().default('http://localhost:3000'),
    DATABASE_URI: z.string().min(1, 'DATABASE_URI is required'),
    JWT_SECRET_KEY: z.string().min(16, 'JWT_SECRET_KEY is too short'),
    GOOGLE_CLIENT_ID: z.string().min(1, 'GOOGLE_CLIENT_ID is required'),
    TOKEN_EXPIRE_TIME: z.coerce.number().positive().default(15),
    EMAIL_USER: z.email('Invalid EMAIL_USER address'),
    EMAIL_PASSWORD: z.string().min(1, 'EMAIL_PASSWORD is required'),
    EMAIL_JOB_CONCURRENCY: z.coerce.number().int().positive().default(5),
    REDIS_HOST: z.string().default('localhost'),
    REDIS_PORT: z.coerce.number().int().positive().default(6379),
});
const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
    console.error('❌ Invalid environment variables:\n', z.prettifyError(parsed.error));
    process.exit(1);
}

export const loadEnv = parsed.data;