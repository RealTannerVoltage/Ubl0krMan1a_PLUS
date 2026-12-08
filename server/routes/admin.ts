import { Hono } from 'hono';
import { verifyAccessJwt, type AccessEnv } from '../services/access';
import { GameRepository } from '../services/game-repository';
import { ProxyRepository } from '../services/proxy-repository';
import { RequestRepository } from '../services/request-repository';

export type AdminBindings = { DB: D1Database } & AccessEnv;

export const adminRouter = new Hono<{ Bindings: AdminBindings }>();

adminRouter.use('*', async (c, next) => {
  const result = await verifyAccessJwt(c.req.raw, c.env);
  if (!result.ok) {
    return c.json({ error: result.error }, result.status);
  }
  c.header('X-Admin-Identity', result.identity);
  await next();
});

adminRouter.get('/overview', async (c) => {
  const games = new GameRepository(c.env.DB);
  const proxies = new ProxyRepository(c.env.DB);
  const requests = new RequestRepository(c.env.DB);

  const [pendingGames, pendingProxies, allRequests] = await Promise.all([
    games.listPending(),
    proxies.listPending(),
    requests.list()
  ]);

  return c.json({
    pendingGames,
    pendingProxies,
    requests: allRequests
  });
});

adminRouter.post('/games/:id/approve', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: 'Invalid game id' }, 400);
  }
  const approved = await new GameRepository(c.env.DB).approve(id);
  if (!approved) return c.json({ error: 'Game not found or already handled' }, 404);
  return c.json({ ok: true });
});

adminRouter.post('/proxies/:id/approve', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: 'Invalid proxy id' }, 400);
  }
  const approved = await new ProxyRepository(c.env.DB).approve(id);
  if (!approved) return c.json({ error: 'Proxy not found or already handled' }, 404);
  return c.json({ ok: true });
});

adminRouter.delete('/games/:id', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: 'Invalid game id' }, 400);
  }
  const removed = await new GameRepository(c.env.DB).remove(id);
  if (!removed) return c.json({ error: 'Game not found' }, 404);
  return c.json({ ok: true });
});

adminRouter.delete('/proxies/:id', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: 'Invalid proxy id' }, 400);
  }
  const removed = await new ProxyRepository(c.env.DB).remove(id);
  if (!removed) return c.json({ error: 'Proxy not found' }, 404);
  return c.json({ ok: true });
});

adminRouter.delete('/requests/:id', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: 'Invalid request id' }, 400);
  }
  const removed = await new RequestRepository(c.env.DB).remove(id);
  if (!removed) return c.json({ error: 'Request not found' }, 404);
  return c.json({ ok: true });
});
