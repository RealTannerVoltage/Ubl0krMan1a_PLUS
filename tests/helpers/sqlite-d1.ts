import Database from 'better-sqlite3';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export type SqliteDb = Database.Database;

export function createInMemoryDb(): SqliteDb {
  return new Database(':memory:');
}

export function applyMigrations(db: SqliteDb, migrationsDir: string): void {
  const files = readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();
  for (const file of files) {
    db.exec(readFileSync(join(migrationsDir, file), 'utf8'));
  }
}

type D1Response = {
  meta: { last_row_id: number };
  results?: unknown[];
};

/**
 * Wraps a better-sqlite3 database in the subset of the D1Database API that
 * the Worker uses (prepare -> optional bind -> run/all/first). This exercises
 * the real SQL, including UNIQUE constraints, without needing Cloudflare.
 */
export function createD1Shim(db: SqliteDb): D1Database {
  function makeStatement(sql: string, values: unknown[]) {
    return {
      async run(): Promise<D1Response> {
        const info = db.prepare(sql).run(...(values as never[]));
        return { meta: { last_row_id: Number(info.lastInsertRowid) } };
      },
      async all(): Promise<D1Response> {
        const rows = db.prepare(sql).all(...(values as never[]));
        return { results: rows as unknown[] };
      },
      async first(): Promise<Record<string, unknown> | null> {
        const row = db.prepare(sql).get(...(values as never[]));
        return (row ?? null) as Record<string, unknown> | null;
      }
    };
  }

  return {
    prepare(sql: string) {
      return {
        ...makeStatement(sql, []),
        bind(...values: unknown[]) {
          return makeStatement(sql, values);
        }
      };
    }
  } as unknown as D1Database;
}
