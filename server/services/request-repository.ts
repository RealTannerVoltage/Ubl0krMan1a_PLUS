export type RequestKind = 'game' | 'proxy' | 'other';

export type NewRequest = {
  kind: RequestKind;
  message: string;
  contact: string | null;
};

export type InsertResult = {
  id: number;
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
}
