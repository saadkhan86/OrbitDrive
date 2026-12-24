import 'dotenv/config'
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './Src/Infrastructure/Database/schemas/*.ts',
  out: './Src/Infrastructure/Database/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URI!,
  },
})
