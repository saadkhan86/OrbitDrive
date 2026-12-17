import { configDotenv } from 'dotenv'
import { z } from 'zod'
configDotenv()
const envSchema = z.object({
  PHASE: z.enum(['DEVELOPMENT', 'PRODUCTION', 'TEST']).default('DEVELOPMENT'),
  PORT: z.coerce.number().default(3000),
  APP_URL: z.url().default('http://localhost:5173'),
  DATABASE_URI: z.string().min(1, 'DATABASE_URI is required'),
  JWT_SECRET_KEY: z
    .string()
    .min(16, 'JWT_SECRET_KEY is too short')
    .default('JWT_SECRET_KEY_ORBITDRIVE'),
  GOOGLE_CLIENT_ID: z.string().min(1, 'GOOGLE_CLIENT_ID is required'),
  TOKEN_EXPIRE_TIME: z.coerce.number().positive().default(15),
  ORGANIZATION_INVITATION_EXPIRE_DAYS: z.coerce.number().positive().default(7),
  EMAIL_USER: z.email('Invalid EMAIL_USER address'),
  EMAIL_PASSWORD: z.string().min(1, 'EMAIL_PASSWORD is required'),
  EMAIL_JOB_CONCURRENCY: z.coerce.number().int().positive(),
  INVITE_EXPIRE_CONCURRENCY: z.coerce.number().int().positive(),
  CLOUD_NAME: z
    .string()
    .min(1, { message: 'CLOUD_NAME is required' })
    .default('orbitdrive'),
  CLOUD_API_KEY: z
    .string()
    .min(1, { message: 'CLOUD_API_KEY is required' })
    .default('random_for_dev'),
  CLOUD_API_SECRET: z
    .string()
    .min(1, { message: 'CLOUD_API_SECRET is required' })
    .default('random_for_dev'),
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.coerce.number().int().positive().default(6379),
})
const parsed = envSchema.safeParse(process.env)
if (!parsed.success) {
  console.error(
    '❌ Invalid environment variables:\n',
    z.prettifyError(parsed.error),
  )
  process.exit(1)
}

export const loadEnv = parsed.data
