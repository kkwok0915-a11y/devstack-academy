import express from 'express';
import { auth, requireUser } from './auth.js';
import { changes } from './changes.js';
import { pool } from './db.js';
import { events } from './events.js';
import { items } from './items.js';
import { lists } from './lists.js';
import { followRequest } from './log.js';
import { Problem, handleErrors } from './problems.js';

export const app = express();
app.disable('x-powered-by');
app.use(followRequest);
app.use(express.json());

app.get('/health', async (req, res) => {
  const isUp = await pool.query('SELECT 1').then(() => true, () => false);
  res.status(isUp ? 200 : 503).json({ status: isUp ? 'up' : 'down' });
});
app.use('/auth', auth);

// Everything below this line needs a valid token.
app.use(requireUser);
app.use(lists, items, changes, events);
app.use(() => {
  throw new Problem(404, 'not_found', 'There is nothing at this address');
});
app.use(handleErrors);
