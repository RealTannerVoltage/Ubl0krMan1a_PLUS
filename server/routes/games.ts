import { Hono } from 'hono';
import { GameRepository } from '../services/game-repository';

export const gamesRouter = new Hono<{ Bindings: { DB: D1Database } }>();

gamesRouter.get('/games', async (c) => {
  const repo = new GameRepository(c.env.DB);
  const games = await repo.list();
  return c.json({ games });
});
