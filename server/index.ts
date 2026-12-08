import { Hono } from 'hono';
import { proxiesRouter } from './routes/proxies';
import { gamesRouter } from './routes/games';
import { requestsRouter } from './routes/requests';
import { healthRouter } from './routes/health';

export type Env = {
  DB: D1Database;
  ASSETS: Fetcher;
};

export function createApp() {
  const app = new Hono<{ Bindings: Env }>();

  app.onError((err, c) => {
    console.error('Unhandled error:', err instanceof Error ? err.message : String(err));
    return c.json({ error: 'Something went wrong on our end. Try again later.' }, 500);
  });

  app.notFound((c) => c.json({ error: 'Not found' }, 404));

  app.route('/api', healthRouter);
  app.route('/api', proxiesRouter);
  app.route('/api', gamesRouter);
  app.route('/api', requestsRouter);

  return app;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      const app = createApp();
      return app.fetch(request, env, ctx);
    }
    return env.ASSETS.fetch(request);
  }
};
