import { Hono } from 'hono';

export const healthRouter = new Hono<{ Bindings: { DB: D1Database } }>();

healthRouter.get('/health', (c) => c.json({ ok: true, service: 'Unbl0krM@n14!Plus' }));
