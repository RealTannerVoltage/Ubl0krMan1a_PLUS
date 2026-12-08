import type { Game } from './types';

type GameRow = {
  id: number;
  slug: string;
  name: string;
  description: string;
  url: string | null;
  source: string;
};

export class GameRepository {
  constructor(private db: D1Database) {}

  async list(): Promise<Game[]> {
    const { results } = await this.db
      .prepare(`SELECT id, slug, name, description, url, source FROM games ORDER BY id`)
      .all<GameRow>();
    return results ?? [];
  }
}
