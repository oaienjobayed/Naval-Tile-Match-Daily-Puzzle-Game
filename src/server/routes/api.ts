import { Hono } from 'hono';
import { redis, reddit } from '@devvit/web/server';
import type { ErrorResponse, InitResponse, ScoreEntry, ScoreRequest, ScoreResponse } from '../../shared/api';

export const api = new Hono();

const todayKey = (): string => new Date().toISOString().slice(0, 10);
const boardKey = (day: string): string => `leaderboard:${day}`;

// Top 10 khelowar-er list (Redis sorted set theke)
const topTen = async (day: string): Promise<ScoreEntry[]> => {
  const rows = await redis.zRange(boardKey(day), 0, 9, { by: 'rank', reverse: true });
  return rows.map((r) => ({ username: r.member, score: r.score }));
};

api.get('/init', async (c) => {
  try {
    const today = todayKey();
    const [username, leaderboard] = await Promise.all([reddit.getCurrentUsername(), topTen(today)]);
    return c.json<InitResponse>({ type: 'init', username: username ?? 'anonymous', today, leaderboard });
  } catch (error) {
    console.error('API init error:', error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Could not load the game' }, 400);
  }
});

api.post('/score', async (c) => {
  try {
    const body = await c.req.json<ScoreRequest>();
    // Prothom version-e shudhu range check kori. DEVVIT-TODO: pore server-e puzzle replay kore asol score verify korbo.
    const valid = Number.isInteger(body.score) && body.score >= 0 && body.score <= 230;
    if (!valid) return c.json<ErrorResponse>({ status: 'error', message: 'Invalid score' }, 400);

    const today = todayKey();
    const username = (await reddit.getCurrentUsername()) ?? 'anonymous';
    const previous = await redis.zScore(boardKey(today), username);
    if (previous === undefined || body.score > previous) {
      await redis.zAdd(boardKey(today), { member: username, score: body.score }); // shudhu shera score thake
      await redis.expire(boardKey(today), 60 * 60 * 24 * 7);
    }
    return c.json<ScoreResponse>({ type: 'score', leaderboard: await topTen(today) });
  } catch (error) {
    console.error('API score error:', error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Could not save score' }, 400);
  }
});
