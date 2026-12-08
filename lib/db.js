import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../db/schema/index.js";
import { getServerEnv } from "./env.js";

const globalForDatabase = globalThis;
const pool =
  globalForDatabase.momentiaPostgresPool ??
  new Pool({
    connectionString: getServerEnv("DATABASE_URL"),
    max: 1,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDatabase.momentiaPostgresPool = pool;
}

export const db = drizzle(pool, { schema });
