import { Router } from 'express';
import { z } from 'zod';
import { query } from './db.js';
import { toItem } from './items.js';

const Since = z.object({ since: z.iso.datetime({ offset: true }).default('1970-01-01T00:00:00Z') });

export const changes = Router();

changes.get('/changes', async (req, res) => {
  const { since } = Since.parse(req.query);

  // Take the marker first. The overlap of 10 seconds catches changes that are being saved
  // right now. Some items arrive twice because of it, and that does no harm.
  const [{ marker }] = await query("SELECT now() - interval '10 seconds' AS marker");

  // The second condition is for new members: for them, the old items are new as well.
  const rows = await query(
    `SELECT i.* FROM items i JOIN members m ON m.list_id = i.list_id
     WHERE m.user_id = $1 AND (i.updated_at > $2 OR m.joined_at > $2)`,
    [req.userId, since]
  );
  res.json({
    changed: rows.filter((row) => !row.deleted_at).map(toItem),
    deleted: rows.filter((row) => row.deleted_at).map((row) => row.id),
    marker,
  });
});
