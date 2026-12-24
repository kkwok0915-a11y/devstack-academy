import { Router } from 'express';
import { z } from 'zod';
import { query } from './db.js';
import { Problem } from './problems.js';
import { createTokens, endSession, readAccessToken, useRefreshToken } from './tokens.js';

const Person = z.object({ userId: z.string() });
const RefreshToken = z.object({ refreshToken: z.string() });

export const auth = Router();

// Only for development: whoever knows the name is in. A real app uses a sign-in service,
// as in the lesson "Sign in from an app".
auth.post('/sign-in', async (req, res) => {
  if (process.env.DEMO_SIGN_IN !== 'true') {
    throw new Problem(404, 'not_found', 'There is nothing at this address');
  }
  const { userId } = Person.parse(req.body);
  const [user] = await query('SELECT id FROM users WHERE id = $1', [userId]);
  if (!user) throw new Problem(404, 'no_such_person', 'There is nobody with this name');
  res.json(await createTokens(user.id));
});

auth.post('/refresh', async (req, res) => {
  const { refreshToken } = RefreshToken.parse(req.body);
  res.json(await useRefreshToken(refreshToken));
});

auth.post('/sign-out', async (req, res) => {
  const { refreshToken } = RefreshToken.parse(req.body);
  await endSession(refreshToken);
  res.status(204).end();
});

export async function requireUser(req, res, next) {
  const [, token = ''] = (req.get('Authorization') ?? '').split('Bearer ');
  req.userId = await readAccessToken(token);
  next();
}
