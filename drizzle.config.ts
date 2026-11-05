import 'dotenv/config'
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './Src/Infrastructure/Database/schemas/*.ts',
  out: './Src/Infrastructure/Database/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: 'postgresql://postgres:sk8613013@localhost:5432/orbitdrive',
  },
})
