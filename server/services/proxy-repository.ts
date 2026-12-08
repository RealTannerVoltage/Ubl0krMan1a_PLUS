import type { ProxySummary, ProxyDetail, ProxyServer } from './types';

type ProxyRow = {
  id: number;
  slug: string;
  name: string;
  acknowledged_team: string | null;
  classic_server_count: number | null;
  is_new: number;
  server_count: number;
};

type ServerRow = {
  id: number;
  url: string;
};

function toSummary(row: ProxyRow): ProxySummary {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    acknowledgedTeam: row.acknowledged_team,
    classicServerCount: row.classic_server_count,
    isNew: row.is_new === 1,
    serverCount: row.server_count
  };
}

export class ProxyRepository {
  constructor(private db: D1Database) {}

  async list(): Promise<ProxySummary[]> {
    const { results } = await this.db
      .prepare(
        `SELECT p.id, p.slug, p.name, p.acknowledged_team, p.classic_server_count, p.is_new,
                COUNT(s.id) AS server_count
         FROM proxies p
         LEFT JOIN proxy_servers s ON s.proxy_id = p.id
         GROUP BY p.id
         ORDER BY p.id`
      )
      .all<ProxyRow>();
    return (results ?? []).map(toSummary);
  }

  async findBySlug(slug: string): Promise<ProxyDetail | null> {
    const row = await this.db
      .prepare(
        `SELECT p.id, p.slug, p.name, p.acknowledged_team, p.classic_server_count, p.is_new,
                COUNT(s.id) AS server_count
         FROM proxies p
         LEFT JOIN proxy_servers s ON s.proxy_id = p.id
         WHERE p.slug = ?
         GROUP BY p.id`
      )
      .bind(slug)
      .first<ProxyRow>();
    if (!row) return null;

    const serversResult = await this.db
      .prepare(`SELECT id, url FROM proxy_servers WHERE proxy_id = ? ORDER BY id`)
      .bind(row.id)
      .all<ServerRow>();
    const servers: ProxyServer[] = (serversResult.results ?? []).map((s) => ({
      id: s.id,
      url: s.url
    }));

    return { ...toSummary(row), servers };
  }
}
