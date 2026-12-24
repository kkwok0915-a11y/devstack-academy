import { Router } from 'express';
import { z } from 'zod';
import { query } from './db.js';
import { Problem } from './problems.js';

export const Name = z.string().trim().min(1).max(100);
const ListId = z.object({ listId: z.coerce.number().int() });

export const lists = Router();

// Who is not a member gets the same answer as for a list that does not exist. So nobody
// can find out which lists there are.
export async function memberOf(req) {
  const { listId } = ListId.parse(req.params);
  const rows = await query('SELECT 1 FROM members WHERE list_id = $1 AND user_id = $2', [listId, req.userId]);
  if (rows.length === 0) throw new Problem(404, 'no_such_list', 'No such list');
  return listId;
}

// PostgreSQL sends a bigint as text, and the contract wants a number.
const toList = (row) => ({ id: Number(row.id), name: row.name });

lists.get('/lists', async (req, res) => {
  const rows = await query(
    `SELECT l.id, l.name FROM lists l JOIN members m ON m.list_id = l.id
     WHERE m.user_id = $1 ORDER BY l.name, l.id`,
    [req.userId]
  );
  res.json({ lists: rows.map(toList) });
});

lists.post('/lists', async (req, res) => {
  const { name } = z.object({ name: Name }).parse(req.body);
  // One statement: there is never a list without a member
  const [list] = await query(
    `WITH list AS (INSERT INTO lists (name) VALUES ($1) RETURNING id, name),
          member AS (INSERT INTO members (list_id, user_id) SELECT id, $2 FROM list)
     SELECT id, name FROM list`,
    [name, req.userId]
  );
  res.status(201).json(toList(list));
});

lists.post('/lists/:listId/members', async (req, res) => {
  const listId = await memberOf(req);
  const { userId } = z.object({ userId: z.string() }).parse(req.body);
  const [user] = await query('SELECT id FROM users WHERE id = $1', [userId]);
  if (!user) throw new Problem(404, 'no_such_person', 'There is nobody with this name');
  await query('INSERT INTO members (list_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [listId, userId]);
  res.status(204).end();
});
