import { Hono } from 'hono';
import { ProxyRepository } from '../services/proxy-repository';

export const proxiesRouter = new Hono<{ Bindings: { DB: D1Database } }>();

const SLUG_RE = /^[a-z0-9-]{1,64}$/;

proxiesRouter.get('/proxies', async (c) => {
  const repo = new ProxyRepository(c.env.DB);
  const proxies = await repo.listApproved();
  return c.json({ proxies });
});

proxiesRouter.get('/proxies/:slug', async (c) => {
  const slug = c.req.param('slug');
  if (!SLUG_RE.test(slug)) {
    return c.json({ error: 'Invalid proxy id' }, 400);
  }
  const repo = new ProxyRepository(c.env.DB);
  const proxy = await repo.findBySlug(slug);
  if (!proxy) {
    return c.json({ error: 'Proxy not found' }, 404);
  }
  return c.json({ proxy });
});
