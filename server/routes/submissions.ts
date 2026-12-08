import { Hono } from 'hono';
import { GameRepository } from '../services/game-repository';
import { ProxyRepository } from '../services/proxy-repository';

export const submissionsRouter = new Hono<{ Bindings: { DB: D1Database } }>();

const MAX_NAME = 80;
const MAX_DESCRIPTION = 500;
const MAX_URL = 500;
const MAX_PROXY_URLS = 20;
const MAX_SUBMISSIONS_PER_HOUR = 10;

function asTrimmedString(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, max);
}

function asValidHttpUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().slice(0, MAX_URL);
  if (trimmed === '') return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

async function checkRateLimit(db: D1Database, ip: string): Promise<boolean> {
  const hour = new Date().toISOString().slice(0, 13);
  const row = await db
    .prepare(`SELECT count FROM submission_rate WHERE ip = ? AND hour = ?`)
    .bind(ip, hour)
    .first<{ count: number }>();

  const current = row?.count ?? 0;
  if (current >= MAX_SUBMISSIONS_PER_HOUR) return false;

  await db
    .prepare(
      `INSERT INTO submission_rate (ip, hour, count) VALUES (?, ?, 1)
       ON CONFLICT (ip, hour) DO UPDATE SET count = count + 1`
    )
    .bind(ip, hour)
    .run();
  return true;
}

function clientIp(headers: Headers): string {
  return headers.get('CF-Connecting-IP') ?? 'unknown';
}

submissionsRouter.post('/games', async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'Request body must be valid JSON' }, 400);
  }
  if (typeof body !== 'object' || body === null) {
    return c.json({ error: 'Invalid request body' }, 400);
  }
  const data = body as Record<string, unknown>;

  const name = asTrimmedString(data.name, MAX_NAME);
  if (name.length < 2) {
    return c.json({ error: 'Game name must be at least 2 characters' }, 400);
  }

  const description = asTrimmedString(data.description, MAX_DESCRIPTION);

  let url: string | null = null;
  if (data.url !== undefined && data.url !== null && data.url !== '') {
    url = asValidHttpUrl(data.url);
    if (url === null) {
      return c.json({ error: 'Game URL must be a valid http(s) link' }, 400);
    }
  }

  if (!(await checkRateLimit(c.env.DB, clientIp(c.req.raw.headers)))) {
    return c.json({ error: 'Too many submissions from this network. Try again later.' }, 429);
  }

  const repo = new GameRepository(c.env.DB);
  const game = await repo.create({ name, description, url });
  return c.json(
    { ok: true, game, message: 'Submitted! It will appear once an admin approves it.' },
    201
  );
});

submissionsRouter.post('/proxies', async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'Request body must be valid JSON' }, 400);
  }
  if (typeof body !== 'object' || body === null) {
    return c.json({ error: 'Invalid request body' }, 400);
  }
  const data = body as Record<string, unknown>;

  const name = asTrimmedString(data.name, MAX_NAME);
  if (name.length < 2) {
    return c.json({ error: 'Proxy name must be at least 2 characters' }, 400);
  }

  const rawUrls = Array.isArray(data.urls) ? data.urls.slice(0, MAX_PROXY_URLS) : [];
  const urls: string[] = [];
  for (const raw of rawUrls) {
    const url = asValidHttpUrl(raw);
    if (url === null) {
      return c.json({ error: 'Each server URL must be a valid http(s) link' }, 400);
    }
    if (!urls.includes(url)) urls.push(url);
  }

  if (!(await checkRateLimit(c.env.DB, clientIp(c.req.raw.headers)))) {
    return c.json({ error: 'Too many submissions from this network. Try again later.' }, 429);
  }

  const repo = new ProxyRepository(c.env.DB);
  const proxy = await repo.create({ name, urls });
  return c.json(
    { ok: true, proxy, message: 'Submitted! It will appear once an admin approves it.' },
    201
  );
});
