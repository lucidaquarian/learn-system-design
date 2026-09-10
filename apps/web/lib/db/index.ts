import 'server-only';
import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

export type Database = PostgresJsDatabase<typeof schema>;

let client: ReturnType<typeof postgres> | null = null;
let db: Database | null = null;

/**
 * Returns null when DATABASE_URL is unset. Every caller handles that case, so
 * the app builds, renders and passes its smoke test with no Postgres running —
 * progress simply is not persisted. `docker compose up` turns it on.
 */
export function getDb(): Database | null {
  if (!process.env.DATABASE_URL) return null;
  if (!db) {
    client = postgres(process.env.DATABASE_URL, { max: 4, onnotice: () => undefined });
    db = drizzle(client, { schema });
  }
  return db;
}

export const isDatabaseConfigured = (): boolean => Boolean(process.env.DATABASE_URL);

export { schema };
