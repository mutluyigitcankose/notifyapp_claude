import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

let dbInstance: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function getDb() {
  if (dbInstance) return dbInstance;
  if (!process.env.DATABASE_URL) return null;

  try {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });
    dbInstance = drizzle(pool, { schema });
    return dbInstance;
  } catch {
    console.warn("PostgreSQL baglantisi kurulamadi.");
    return null;
  }
}

// Backward compat export
export const db = new Proxy({} as ReturnType<typeof drizzle<typeof schema>>, {
  get(_, prop) {
    const instance = getDb();
    if (!instance) throw new Error("DATABASE_URL ayarlanmamis");
    return (instance as any)[prop];
  },
});
