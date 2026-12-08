import { Hono } from 'hono';
import { RequestRepository, type RequestKind } from '../services/request-repository';

export const requestsRouter = new Hono<{ Bindings: { DB: D1Database } }>();

const MAX_MESSAGE = 2000;
const MAX_CONTACT = 200;

function asTrimmedString(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, max);
}

requestsRouter.post('/requests', async (c) => {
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

  if (typeof data.website === 'string' && data.website.trim() !== '') {
    return c.json({ ok: true });
  }

  const kind = data.kind;
  if (typeof kind !== 'string' || !['game', 'proxy', 'other'].includes(kind)) {
    return c.json({ error: 'kind must be one of: game, proxy, other' }, 400);
  }

  const message = asTrimmedString(data.message, MAX_MESSAGE);
  if (message.length < 5) {
    return c.json({ error: 'Message must be at least 5 characters' }, 400);
  }

  const contactRaw = asTrimmedString(data.contact, MAX_CONTACT);
  const contact = contactRaw === '' ? null : contactRaw;

  const repo = new RequestRepository(c.env.DB);
  const recent = await repo.countRecentByMessage(message);
  if (recent > 0) {
    return c.json({ error: 'This request was already submitted recently.' }, 429);
  }

  const { id } = await repo.create({ kind: kind as RequestKind, message, contact });
  return c.json({ ok: true, id }, 201);
});
