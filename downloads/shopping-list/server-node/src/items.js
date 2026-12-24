import { Router } from 'express';
import { z } from 'zod';
import { query } from './db.js';
import { Name, memberOf } from './lists.js';
import { Problem } from './problems.js';

const NewItem = z.object({ id: z.uuid(), name: Name });
const ItemId = z.object({ itemId: z.uuid() });
const Change = z.object({ done: z.boolean() });

export const items = Router();

// Turns a row into the JSON of the contract
export function toItem(row) {
  return {
    id: row.id,
    listId: Number(row.list_id),
    name: row.name,
    done: row.done,
    createdAt: row.created_at.toISOString().replace(/\.\d+/, ''),
  };
}

items.get('/lists/:listId/items', async (req, res) => {
  const listId = await memberOf(req);
  const rows = await query(
    'SELECT * FROM items WHERE list_id = $1 AND deleted_at IS NULL ORDER BY created_at, id',
    [listId]
  );
  res.json({ items: rows.map(toItem) });
});

items.post('/lists/:listId/items', async (req, res) => {
  const listId = await memberOf(req);
  const { id, name } = NewItem.parse(req.body);

  const [added] = await query(
    'INSERT INTO items (id, list_id, name) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING RETURNING *',
    [id, listId, name]
  );
  if (added) return res.status(201).json(toItem(added));

  // The id is already there, so this request has come before, and only the answer got lost.
  const [saved] = await query('SELECT * FROM items WHERE id = $1 AND list_id = $2', [id, listId]);
  if (!saved) throw new Problem(409, 'id_taken', 'This id is taken');
  return res.json(toItem(saved));
});

items.patch('/items/:itemId', async (req, res) => {
  const { itemId } = ItemId.parse(req.params);
  const { done } = Change.parse(req.body);
  // The check of the membership is part of the UPDATE, so nobody can forget it.
  const [item] = await query(
    `UPDATE items i SET done = $1 FROM members m
     WHERE i.id = $2 AND i.deleted_at IS NULL AND m.list_id = i.list_id AND m.user_id = $3
     RETURNING i.*`,
    [done, itemId, req.userId]
  );
  if (!item) throw new Problem(404, 'no_such_item', 'No such item');
  res.json(toItem(item));
});

items.delete('/items/:itemId', async (req, res) => {
  const { itemId } = ItemId.parse(req.params);
  await query(
    `UPDATE items i SET deleted_at = now() FROM members m
     WHERE i.id = $1 AND i.deleted_at IS NULL AND m.list_id = i.list_id AND m.user_id = $2`,
    [itemId, req.userId]
  );
  // Also if nothing was there: the app wanted it gone, and it is gone.
  res.status(204).end();
});
