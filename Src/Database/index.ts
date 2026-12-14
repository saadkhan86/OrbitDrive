import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { loadEnv } from "../Config/env.config";

const pool = new Pool({
  connectionString: loadEnv.DATABASE_URI,
});
export const db = drizzle({
  client: pool,
});
export async function checkDatabaseConnection() {
  try {
    await pool.query("SELECT 1");
    console.log("✅ PostgreSQL connected successfully");
  } catch (error) {
    console.error("❌ PostgreSQL connection failed:", error);
    process.exit(1);
  }
}
