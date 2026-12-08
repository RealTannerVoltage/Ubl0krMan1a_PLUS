import type { ProxySummary, ProxyDetail, ProxyServer } from './types';

type ProxyRow = {
  id: number;
  slug: string;
  name: string;
  acknowledged_team: string | null;
  classic_server_count: number | null;
  is_new: number;
  status: string;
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

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'proxy'
  );
}

export class ProxyRepository {
  constructor(private db: D1Database) {}

  async listApproved(): Promise<ProxySummary[]> {
    return this.listByStatus('approved');
  }

  async listPending(): Promise<ProxySummary[]> {
    return this.listByStatus('pending');
  }

  private async listByStatus(status: string): Promise<ProxySummary[]> {
    const { results } = await this.db
      .prepare(
        `SELECT p.id, p.slug, p.name, p.acknowledged_team, p.classic_server_count, p.is_new, p.status,
                COUNT(s.id) AS server_count
         FROM proxies p
         LEFT JOIN proxy_servers s ON s.proxy_id = p.id
         WHERE p.status = ?
         GROUP BY p.id
         ORDER BY p.id`
      )
      .bind(status)
      .all<ProxyRow>();
    return (results ?? []).map(toSummary);
  }

  async findBySlug(slug: string): Promise<ProxyDetail | null> {
    const row = await this.db
      .prepare(
        `SELECT p.id, p.slug, p.name, p.acknowledged_team, p.classic_server_count, p.is_new, p.status,
                COUNT(s.id) AS server_count
         FROM proxies p
         LEFT JOIN proxy_servers s ON s.proxy_id = p.id
         WHERE p.slug = ? AND p.status = 'approved'
         GROUP BY p.id`
      )
      .bind(slug)
      .first<ProxyRow>();
    if (!row) return null;

    const servers = await this.listServers(row.id);
    return { ...toSummary(row), servers };
  }

  private async listServers(proxyId: number): Promise<ProxyServer[]> {
    const serversResult = await this.db
      .prepare(`SELECT id, url FROM proxy_servers WHERE proxy_id = ? ORDER BY id`)
      .bind(proxyId)
      .all<ServerRow>();
    return (serversResult.results ?? []).map((s) => ({ id: s.id, url: s.url }));
  }

  async create(input: { name: string; urls: string[] }): Promise<ProxySummary> {
    const base = slugify(input.name);
    let slug = base;
    for (let attempt = 2; ; attempt++) {
      const existing = await this.db
        .prepare(`SELECT id FROM proxies WHERE slug = ?`)
        .bind(slug)
        .first<{ id: number }>();
      if (!existing) break;
      slug = `${base}-${attempt}`;
    }

    const result = await this.db
      .prepare(
        `INSERT INTO proxies (slug, name, acknowledged_team, classic_server_count, is_new, status)
         VALUES (?, ?, NULL, NULL, 1, 'pending')`
      )
      .bind(slug, input.name)
      .run();
    const proxyId = result.meta.last_row_id;

    if (input.urls.length > 0) {
      const statement = this.db.prepare(`INSERT INTO proxy_servers (proxy_id, url) VALUES (?, ?)`);
      await this.db.batch(input.urls.map((url) => statement.bind(proxyId, url)));
    }

    return {
      id: proxyId,
      slug,
      name: input.name,
      acknowledgedTeam: null,
      classicServerCount: null,
      isNew: true,
      serverCount: input.urls.length
    };
  }

  async approve(id: number): Promise<boolean> {
    const result = await this.db
      .prepare(`UPDATE proxies SET status = 'approved' WHERE id = ? AND status = 'pending'`)
      .bind(id)
      .run();
    return (result.meta.changes ?? 0) > 0;
  }

  async remove(id: number): Promise<boolean> {
    const result = await this.db.prepare(`DELETE FROM proxies WHERE id = ?`).bind(id).run();
    return (result.meta.changes ?? 0) > 0;
  }
}
