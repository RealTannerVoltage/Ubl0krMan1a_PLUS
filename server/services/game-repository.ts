import type { Game } from './types';

type GameRow = {
  id: number;
  slug: string;
  name: string;
  description: string;
  url: string | null;
  source: string;
  status: string;
};

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'game'
  );
}

export class GameRepository {
  constructor(private db: D1Database) {}

  async listApproved(): Promise<Game[]> {
    const { results } = await this.db
      .prepare(
        `SELECT id, slug, name, description, url, source, status
         FROM games WHERE status = 'approved' ORDER BY id`
      )
      .all<GameRow>();
    return (results ?? []).map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      description: row.description,
      url: row.url,
      source: row.source
    }));
  }

  async listPending(): Promise<Game[]> {
    const { results } = await this.db
      .prepare(
        `SELECT id, slug, name, description, url, source, status
         FROM games WHERE status = 'pending' ORDER BY id`
      )
      .all<GameRow>();
    return (results ?? []).map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      description: row.description,
      url: row.url,
      source: row.source
    }));
  }

  async create(input: { name: string; description: string; url: string | null }): Promise<Game> {
    const base = slugify(input.name);
    let slug = base;
    for (let attempt = 2; ; attempt++) {
      const existing = await this.db
        .prepare(`SELECT id FROM games WHERE slug = ?`)
        .bind(slug)
        .first<{ id: number }>();
      if (!existing) break;
      slug = `${base}-${attempt}`;
    }

    const result = await this.db
      .prepare(
        `INSERT INTO games (slug, name, description, url, source, status)
         VALUES (?, ?, ?, ?, 'plus', 'pending')`
      )
      .bind(slug, input.name, input.description, input.url)
      .run();

    return {
      id: result.meta.last_row_id,
      slug,
      name: input.name,
      description: input.description,
      url: input.url,
      source: 'plus'
    };
  }

  async approve(id: number): Promise<boolean> {
    const result = await this.db
      .prepare(`UPDATE games SET status = 'approved' WHERE id = ? AND status = 'pending'`)
      .bind(id)
      .run();
    return (result.meta.changes ?? 0) > 0;
  }

  async remove(id: number): Promise<boolean> {
    const result = await this.db.prepare(`DELETE FROM games WHERE id = ?`).bind(id).run();
    return (result.meta.changes ?? 0) > 0;
  }
}
