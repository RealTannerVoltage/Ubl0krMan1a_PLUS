export type RequestKind = 'game' | 'proxy' | 'other';

export type NewRequest = {
  kind: RequestKind;
  message: string;
  contact: string | null;
};

export type InsertResult = {
  id: number;
};

export type StoredRequest = {
  id: number;
  kind: string;
  message: string;
  contact: string | null;
  created_at: string;
};

const KINDS: RequestKind[] = ['game', 'proxy', 'other'];

export function isRequestKind(value: unknown): value is RequestKind {
  return typeof value === 'string' && (KINDS as string[]).includes(value);
}

export class RequestRepository {
  constructor(private db: D1Database) {}

  async create(request: NewRequest): Promise<InsertResult> {
    if (!isRequestKind(request.kind)) {
      throw new Error('Invalid request kind');
    }
    const result = await this.db
      .prepare(`INSERT INTO requests (kind, message, contact) VALUES (?, ?, ?)`)
      .bind(request.kind, request.message, request.contact)
      .run();
    return { id: result.meta.last_row_id };
  }

  async countRecentByMessage(message: string): Promise<number> {
    const row = await this.db
      .prepare(
        `SELECT COUNT(*) AS n FROM requests
         WHERE message = ? AND created_at >= datetime('now', '-1 day')`
      )
      .bind(message)
      .first<{ n: number }>();
    return row?.n ?? 0;
  }

  async list(): Promise<StoredRequest[]> {
    const { results } = await this.db
      .prepare(`SELECT id, kind, message, contact, created_at FROM requests ORDER BY id DESC LIMIT 200`)
      .all<StoredRequest>();
    return results ?? [];
  }

  async remove(id: number): Promise<boolean> {
    const result = await this.db.prepare(`DELETE FROM requests WHERE id = ?`).bind(id).run();
    return (result.meta.changes ?? 0) > 0;
  }
}
