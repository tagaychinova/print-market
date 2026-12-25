import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const globalForDb = globalThis as typeof globalThis & {
  postgresClient?: ReturnType<typeof postgres>;
};

function getClient() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set");
  }

  if (!globalForDb.postgresClient) {
    globalForDb.postgresClient = postgres(databaseUrl, { max: 1 });
  }

  return globalForDb.postgresClient;
}

export const db = drizzle(getClient(), { schema });
