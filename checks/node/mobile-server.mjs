// Puts the Node.js parts of the "Mobile + backend" lessons together into one server.
import { code, swap } from '../lessons.mjs';

const imports = new Set();
function part(text) {
  return text
    .replace(/^import (?:[^;]|\n)*?;\n/gm, (line) => (imports.add(line.trim()), ''))
    .replace(/^export /gm, '');
}

export function mobileServer({ jwks, spring }) {
  imports.clear();
  const [errors, trust, trace] = [
    part(code('mb-9', 'Node.js')),
    part(swap(code('mb-6', 'Node.js'), ['https://login.example.com/.well-known/jwks.json', jwks])),
    part(code('mb-18', 'Node.js')),
  ];
  const routes = {
    'mb-2': swap(part(code('mb-2', 'Node.js')), ['const app = express();', ''], ['app.listen(3000);', '']),
    'mb-7': part(code('mb-7', 'Node.js')),
    'mb-8': part(code('mb-8', 'Node.js')),
    'mb-10': part(code('mb-10', 'Node.js')),
    'mb-11': part(code('mb-11', 'Node.js')),
    'mb-14': part(code('mb-14', 'Node.js')),
    'mb-16': part(code('mb-16', 'Node.js')),
    'mb-17': part(code('mb-17', 'Node.js')),
  };
  imports.add("import express from 'express';");
  imports.add("import pg from 'pg';");
  imports.add("import { z } from 'zod';");
  imports.add("import { createHash } from 'node:crypto';");
  imports.delete("import { listItems } from './items.js';");

  return `${[...imports].join('\n')}

process.env.SPRING_URL = '${spring}';
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const sha256 = (text) => createHash('sha256').update(text ?? '').digest('hex');
const NewItem = z.object({ id: z.uuid(), name: z.string().trim().min(1).max(100) });
const listItems = async (listId) => (await pool.query('SELECT id, name, done FROM items WHERE list_id = $1 AND deleted_at IS NULL ORDER BY created_at', [listId])).rows;
const createTokens = async ({ user_id, session_id }) => {
  const refresh = crypto.randomUUID();
  await pool.query("INSERT INTO refresh_tokens VALUES ($1, $2, $3, NULL, now() + interval '30 days')", [sha256(refresh), user_id, session_id]);
  return { access: 'new-access-token-for-' + user_id, refresh };
};

${errors}
${trust}
${trace}

const checkMember = async (userId, listId) => {
  const { rowCount } = await pool.query('SELECT 1 FROM members WHERE user_id = $1 AND list_id = $2', [userId, listId]);
  if (rowCount === 0) throw new Problem(404, 'no_such_list', 'No such list');
};
const lists = {
  find: async (id) => {
    const { rows } = await pool.query('SELECT id, name, owner_id FROM lists WHERE id = $1', [id]);
    return { id: Number(rows[0].id), name: rows[0].name, owner: { name: rows[0].owner_id, picture: null } };
  },
};

const app = express();
app.use(followRequest);
app.use(express.json());
{ // mb-7 needs no access token
${routes['mb-7']}
}
app.get('/crash', () => { throw new Error('a secret detail'); });
app.get('/full', () => { throw new Problem(409, 'list_full', 'This list is full'); });
app.use(requireUser);
app.use('/lists/:listId', async (req, res, next) => { await checkMember(req.userId, req.params.listId); next(); });
${Object.entries(routes).filter(([id]) => id !== 'mb-7').map(([id, text]) => `{ // ${id}\n${text}\n}`).join('\n')}
app.use(handleErrors);
app.listen(process.env.PORT ?? 3000, () => console.log('ready'));
`;
}
