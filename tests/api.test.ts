import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../server/index';
import { createInMemoryDb, applyMigrations, createD1Shim, type SqliteDb } from './helpers/sqlite-d1';
import { join } from 'node:path';

const MIGRATIONS_DIR = join(__dirname, '..', 'db', 'migrations');

let db: SqliteDb;
let env: { DB: D1Database };

beforeAll(() => {
  db = createInMemoryDb();
  applyMigrations(db, MIGRATIONS_DIR);
  env = { DB: createD1Shim(db) };
});

describe('GET /api/health', () => {
  it('responds ok', async () => {
    const res = await createApp().request('/api/health', {}, env);
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, service: 'Unbl0krM@n14!Plus' });
  });
});

describe('GET /api/proxies', () => {
  it('returns the seeded Classic proxies with metadata', async () => {
    const res = await createApp().request('/api/proxies', {}, env);
    expect(res.status).toBe(200);
    const { proxies } = (await res.json()) as {
      proxies: {
        slug: string;
        name: string;
        acknowledgedTeam: string | null;
        classicServerCount: number | null;
        isNew: boolean;
        serverCount: number;
      }[];
    };

    expect(proxies).toHaveLength(11);
    const bySlug = Object.fromEntries(proxies.map((p) => [p.slug, p]));

    expect(bySlug['utopia']).toMatchObject({
      name: 'Ut0pi@',
      acknowledgedTeam: 'Ut0pi@ team',
      classicServerCount: 1,
      serverCount: 0
    });
    expect(bySlug['satellite']).toMatchObject({ name: 'S@t3ll1t3', isNew: true });
    expect(bySlug['solaros']).toMatchObject({ classicServerCount: 62 });
    expect(bySlug['unblocked-gamez']).toMatchObject({ acknowledgedTeam: 'Tanner Voltage' });
  });
});

describe('GET /api/proxies/:slug', () => {
  it('returns proxy detail with servers', async () => {
    db.prepare("INSERT INTO proxy_servers (proxy_id, url) VALUES (1, 'https://one.example/')").run();

    const res = await createApp().request('/api/proxies/utopia', {}, env);
    expect(res.status).toBe(200);
    const { proxy } = await res.json();
    expect(proxy.name).toBe('Ut0pi@');
    expect(proxy.servers).toEqual([{ id: expect.any(Number), url: 'https://one.example/' }]);
  });

  it('404s for an unknown proxy', async () => {
    const res = await createApp().request('/api/proxies/does-not-exist', {}, env);
    expect(res.status).toBe(404);
  });

  it('400s for an invalid slug', async () => {
    const res = await createApp().request('/api/proxies/%20%3B%20DROP', {}, env);
    expect(res.status).toBe(400);
  });
});

describe('GET /api/games', () => {
  it('returns the Classic games without invented URLs', async () => {
    const res = await createApp().request('/api/games', {}, env);
    expect(res.status).toBe(200);
    const { games } = await res.json();
    expect(games.map((g: { name: string }) => g.name)).toEqual([
      'Untitled Tank Game',
      'Samsung Clicker',
      'Fido The Dog',
      'Webretro',
      'Game of Time'
    ]);
    expect(games.every((g: { url: string | null }) => g.url === null)).toBe(true);
  });
});

describe('POST /api/requests', () => {
  it('persists a valid request and returns 201', async () => {
    const res = await createApp().request(
      '/api/requests',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'game', message: 'Please add a cool racing game', contact: 'Kat' })
      },
      env
    );
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.ok).toBe(true);

    const row = db.prepare('SELECT kind, message, contact FROM requests').get() as {
      kind: string;
      message: string;
      contact: string;
    };
    expect(row).toMatchObject({ kind: 'game', contact: 'Kat' });
    expect(row.message).toBe('Please add a cool racing game');
  });

  it('rejects an invalid kind', async () => {
    const res = await createApp().request(
      '/api/requests',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'hax', message: 'something long enough' })
      },
      env
    );
    expect(res.status).toBe(400);
  });

  it('rejects a too-short message', async () => {
    const res = await createApp().request(
      '/api/requests',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'other', message: 'hi' })
      },
      env
    );
    expect(res.status).toBe(400);
  });

  it('silently accepts honeypot submissions without storing them', async () => {
    const before = (db.prepare('SELECT COUNT(*) AS n FROM requests').get() as { n: number }).n;
    const res = await createApp().request(
      '/api/requests',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'game',
          message: 'spam message that is long enough',
          website: 'http://spam.example'
        })
      },
      env
    );
    expect(res.status).toBe(200);
    const after = (db.prepare('SELECT COUNT(*) AS n FROM requests').get() as { n: number }).n;
    expect(after).toBe(before);
  });

  it('rate-limits identical messages within a day', async () => {
    const payload = {
      kind: 'other',
      message: 'exactly the same text as before and long enough'
    };
    const first = await createApp().request(
      '/api/requests',
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) },
      env
    );
    expect(first.status).toBe(201);

    const second = await createApp().request(
      '/api/requests',
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) },
      env
    );
    expect(second.status).toBe(429);
  });
});
