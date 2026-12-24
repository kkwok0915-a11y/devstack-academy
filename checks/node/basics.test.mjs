import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { promisify } from 'node:util';
import { gunzipSync } from 'node:zlib';
import pg from 'pg';
import { SignJWT } from 'jose';
import { code, exercise, solution, swap } from '../lessons.mjs';

const run = promisify(execFile);
const DATABASE_URL = process.env.DATABASE_URL;
delete process.env.NODE_TEST_CONTEXT; // so that a test can start "node --test" itself
const here = new URL('./work/', import.meta.url);

function project(name, files) {
  const dir = new URL(`${name}/`, here);
  rmSync(dir, { recursive: true, force: true });
  for (const [path, text] of Object.entries(files)) {
    const file = new URL(path, dir);
    mkdirSync(new URL('.', file), { recursive: true });
    writeFileSync(file, text);
  }
  return dir.pathname;
}

async function start(dir, file, { port = 3000, env = {}, args = [] } = {}) {
  const child = spawn('node', [...args, file], { cwd: dir, env: { ...process.env, ...env } });
  let out = '';
  child.stdout.on('data', (x) => (out += x));
  child.stderr.on('data', (x) => (out += x));
  for (let i = 0; ; i += 1) {
    if (child.exitCode !== null || i > 100) throw new Error(`${file} did not start: ${out}`);
    try {
      await fetch(`http://localhost:${port}/__ready`);
      break;
    } catch {
      await sleep(50);
    }
  }
  return {
    child,
    url: `http://localhost:${port}`,
    out: () => out,
    async stop(signal = 'SIGKILL') {
      const gone = once(child, 'exit');
      child.kill(signal);
      return gone;
    },
  };
}

const json = (method, body, headers = {}) => ({
  method,
  headers: { 'Content-Type': 'application/json', ...headers },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});
async function ask(url, options) {
  const response = await fetch(url, options);
  const text = await response.text();
  let body = text;
  try { body = JSON.parse(text); } catch {}
  return { status: response.status, body, headers: response.headers };
}

test('nd-b1 first server', async () => {
  const dir = project('nd-b1', { 'server.mjs': code('nd-b1') });
  const server = await start(dir, 'server.mjs');
  assert.deepEqual((await ask(server.url + '/hello')).body, { message: 'Hello from Node.js' });
  const missing = await ask(server.url + '/nothing');
  assert.equal(missing.status, 404);
  assert.deepEqual(missing.body, { title: 'Not found' });
  assert.match(server.out(), /Open http:\/\/localhost:3000\/hello/);
  assert.match(server.out(), /GET \/hello/);
  // the second server on the same port
  await assert.rejects(run('node', ['server.mjs'], { cwd: dir }), /EADDRINUSE/);
  await server.stop();
});

test('nd-1 modules and files, started from another folder', async () => {
  const dir = project('nd-1', { 'package.json': '{"type":"module"}', 'main.js': code('nd-1'), 'config.json': '{"name":"Shop"}' });
  const { stdout } = await run('node', [`${dir}main.js`], { cwd: '/' });
  assert.match(stdout, /Loaded Shop/);
  assert.ok(JSON.parse(readFileSync(`${dir}config.json`, 'utf8')).startedAt);
  const ex = project('nd-1x', { 'package.json': '{"type":"module"}', 'main.js': exercise('nd-1'), 'starts.json': '{"count":4}' });
  await run('node', [`${ex}main.js`], { cwd: '/' });
  assert.equal(readFileSync(`${ex}starts.json`, 'utf8'), '{"count":5}');
});

test('nd-b2 package.json is valid, and npm accepts it', async () => {
  const dir = project('nd-b2', { 'package.json': code('nd-b2') });
  const data = JSON.parse(readFileSync(`${dir}package.json`, 'utf8'));
  assert.equal(data.type, 'module');
  const { stdout } = await run('npm', ['pkg', 'get', 'scripts.test'], { cwd: dir });
  assert.match(stdout, /node --test/);
  const other = project('nd-b2x', { 'keep.txt': '' });
  console.log((await run('npm', ['init', '-y'], { cwd: other })).stdout.slice(0, 200));
  await run('npm', ['pkg', 'set', 'type=module'], { cwd: other });
  assert.equal(JSON.parse(readFileSync(`${other}package.json`, 'utf8')).type, 'module');
  const install = await run('npm', ['install', 'express'], { cwd: other });
  console.log(install.stdout);
  console.log((await run('npm', ['audit'], { cwd: other })).stdout);
  console.log((await run('npm', ['ci'], { cwd: other })).stdout);
  console.log('express', JSON.parse(readFileSync(`${other}package.json`, 'utf8')).dependencies);
});

test('nd-2 two requests at once', async () => {
  let open = 0;
  let most = 0;
  const api = createServer(async (req, res) => {
    open += 1;
    most = Math.max(most, open);
    await sleep(100);
    open -= 1;
    res.statusCode = req.url === '/users/9' ? 500 : 200;
    res.end(JSON.stringify({ path: req.url }));
  }).listen(4010);
  const dir = project('nd-2', { 'package.json': '{"type":"module"}', 'main.js': swap(code('nd-2'), ['https://api.example.com', 'http://localhost:4010']) });
  const { loadDashboard } = await import(`${dir}main.js`);
  assert.deepEqual(await loadDashboard(7), { profile: { path: '/users/7' }, lists: { path: '/users/7/lists' } });
  assert.equal(most, 2);
  await assert.rejects(loadDashboard(9), /\/users\/9 answered 500/);
  api.close();
});

test('nd-b3 routes with Express', async () => {
  const dir = project('nd-b3', {
    'package.json': '{"type":"module"}',
    'server.js': swap(code('nd-b3'), ['app.listen(3000);', `${exercise('nd-b3')}\napp.listen(3000);`]),
  });
  const { url, stop } = await start(dir, 'server.js');
  assert.deepEqual((await ask(`${url}/items`)).body, { items: [{ id: 1, name: 'Milk', done: false }] });
  assert.equal((await ask(`${url}/items/1`)).body.name, 'Milk');
  assert.equal((await ask(`${url}/items/9`)).status, 404);
  const added = await ask(`${url}/items`, json('POST', { name: 'Bread' }));
  assert.deepEqual([added.status, added.body], [201, { id: 2, name: 'Bread', done: false }]);
  assert.deepEqual((await ask(`${url}/items/2`, json('PATCH', { done: true }))).body, { id: 2, name: 'Bread', done: true });
  await stop();
});

test('nd-i1 and nd-a2: input, errors and the test of the whole API', async () => {
  const dir = project('nd-i1', { 'package.json': '{"type":"module"}', 'app.js': code('nd-i1'), 'app.test.js': code('nd-a2') });
  const { stdout } = await run('node', ['--test'], { cwd: dir });
  assert.match(stdout, /pass 2/);

  const { createApp } = await import(`${dir}app.js`);
  const items = { add: async (item) => { if (item.name === 'crash') throw new Error('secret detail'); return { id: 1, ...item }; } };
  const server = createApp({ items }).listen(0);
  await once(server, 'listening');
  const url = `http://localhost:${server.address().port}/items`;
  assert.deepEqual((await ask(url, json('POST', { name: ' Milk ', isAdmin: true }))).body, { id: 1, name: 'Milk', quantity: 1 });
  const bad = await ask(url, json('POST', { name: '', quantity: 1.5 }));
  console.log('nd-i1 wrong input:', JSON.stringify(bad.body));
  assert.deepEqual([bad.status, Object.keys(bad.body.errors)], [400, ['name', 'quantity']]);
  const nothing = await ask(url, { method: 'POST' });
  console.log('nd-i1 no body at all:', nothing.status, JSON.stringify(nothing.body));
  assert.equal(nothing.status, 400);
  assert.deepEqual(await ask(url, json('POST', '{ "name": ')).then((r) => [r.status, r.body]), [400, { title: 'Bad request' }]);
  assert.equal((await ask(url, json('POST', { name: 'x'.repeat(200_000) }))).status, 413);
  const error = console.error;
  console.error = () => {};
  const crash = await ask(url, json('POST', { name: 'crash' }));
  console.error = error;
  assert.deepEqual([crash.status, crash.body], [500, { title: 'Something went wrong' }]);
  server.close();
});

test('nd-i2 PostgreSQL', async () => {
  const admin = new pg.Pool({ connectionString: DATABASE_URL });
  await admin.query(`DROP TABLE IF EXISTS moves, items CASCADE;
    CREATE TABLE items (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, list_id bigint NOT NULL, name text NOT NULL, done boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
    CREATE TABLE moves (item_id bigint NOT NULL REFERENCES items, user_id text NOT NULL)`);
  const dir = project('nd-i2', { 'package.json': '{"type":"module"}', 'db.js': `${code('nd-i2')}\n${exercise('nd-i2')}` });
  const db = await import(`${dir}db.js`);
  const milk = await db.addItem(7, 'Milk');
  await db.addItem(7, "x'); DROP TABLE items; --");
  console.log('nd-i2 item', milk);
  assert.deepEqual((await db.listItems(7)).map((i) => i.name), ['Milk', "x'); DROP TABLE items; --"]);
  await db.moveItem(milk.id, 8, 'mia');
  assert.equal((await db.listItems(8)).length, 1);
  await assert.rejects(db.moveItem(milk.id, 9, null)); // fails in the second step
  assert.equal((await db.listItems(9)).length, 0, 'rolled back');
  assert.deepEqual([db.pool.totalCount, db.pool.idleCount], [1, 1], 'all connections given back');
  const count = await db.pool.query('SELECT count(*) FROM items');
  assert.equal(count.rows[0].count, '2'); // text, as the lesson says
  assert.equal(count.rows[0].count + 1, '21');
  await db.pool.end();
  await admin.end();
});

test('nd-4 order of the event loop', async () => {
  const dir = project('nd-4', { 'main.mjs': code('nd-4') });
  const { stdout } = await run('node', ['main.mjs'], { cwd: dir });
  assert.equal(stdout.replace(/[^\d]/g, ''), '1234');
});

test('nd-3 streams', async () => {
  const text = 'a line of the log\n'.repeat(500_000);
  const dir = project('nd-3', { 'main.mjs': code('nd-3'), 'huge-log.txt': text });
  await run('node', ['main.mjs'], { cwd: dir });
  assert.equal(gunzipSync(readFileSync(`${dir}huge-log.txt.gz`)).length, text.length);

  const up = project('nd-3x', {
    'package.json': '{"type":"module"}',
    'uploads/keep.txt': '',
    'server.js': `import express from 'express';\nconst app = express();\n${exercise('nd-3')}\napp.listen(3000);`,
  });
  const server = await start(up, 'server.js');
  const photo = Buffer.alloc(3_000_000, 7);
  const saved = await ask(`${server.url}/photos`, { method: 'POST', body: photo });
  assert.equal(saved.status, 201);
  assert.equal(statSync(`${up}uploads/${saved.body.id}.jpg`).size, photo.length);
  await server.stop();
});

test('nd-a1 passwords and tokens', async () => {
  const secretText = 'a-long-secret-for-the-tests-only-123456';
  process.env.TOKEN_SECRET = secretText;
  const dir = project('nd-a1', { 'package.json': '{"type":"module"}', 'auth.js': code('nd-a1') });
  const { hashPassword, isRightPassword, requireUser } = await import(`${dir}auth.js`);
  const started = performance.now();
  const saved = await hashPassword('correct horse');
  console.log('argon2id took', Math.round(performance.now() - started), 'ms, saved:', saved);
  assert.ok(await isRightPassword('correct horse', saved));
  assert.ok(!(await isRightPassword('wrong horse', saved)));
  assert.notEqual(saved, await hashPassword('correct horse'));

  const secret = new TextEncoder().encode(secretText);
  const token = (issuer, expires) => new SignJWT({}).setProtectedHeader({ alg: 'HS256' }).setSubject('mia').setIssuer(issuer).setExpirationTime(expires).sign(secret);
  const check = async (header) => {
    const req = { get: () => header };
    let result;
    const res = { status: (s) => ({ json: (body) => (result = { status: s, body }) }) };
    await requireUser(req, res, () => (result = { userId: req.userId }));
    return result;
  };
  assert.deepEqual(await check(`Bearer ${await token('shopping-api', '5m')}`), { userId: 'mia' });
  for (const bad of [undefined, 'Bearer x', `Bearer ${await token('other', '5m')}`, `Bearer ${await token('shopping-api', new Date(Date.now() - 60_000))}`]) {
    assert.equal((await check(bad)).status, 401);
  }
});

test('nd-5 workers', async () => {
  const dir = project('nd-5', { 'package.json': '{"type":"module"}', 'jobs.js': code('nd-5', 'jobs.js'), 'worker.js': code('nd-5', 'worker.js') });
  const { runInWorker } = await import(`${dir}jobs.js`);
  let ticks = 0;
  const timer = setInterval(() => (ticks += 1), 10);
  assert.equal(await runInWorker({ upTo: 1000 }), 168);
  const started = performance.now();
  assert.equal(await runInWorker({ upTo: 5_000_000 }), 348_513);
  console.log('5 million took', Math.round(performance.now() - started), 'ms, timer still ran', ticks, 'times');
  assert.ok(ticks > 5, 'the main thread was free');
  clearInterval(timer);
  await assert.rejects(runInWorker(undefined));

  const [worker, main] = exercise('nd-5').split('// main.js\n');
  const ex = project('nd-5x', { 'package.json': '{"type":"module"}', 'worker.js': worker, 'main.js': main });
  const { stdout } = await run('node', [`${ex}main.js`], { cwd: '/' });
  assert.match(stdout, /^6666/);
});

test('nd-6 test runner and TypeScript', async () => {
  const dir = project('nd-6', {
    'package.json': '{"type":"module"}',
    'total.js': `export ${solution('nd-6')}`,
    'total.test.js': code('nd-6'),
    'hello.ts': "const name: string = 'Mia';\ninterface A { x: number }\nconsole.log('Hello ' + name);\nconst wrong: number = 'text';\n",
  });
  assert.match((await run('node', ['--test'], { cwd: dir })).stdout, /pass 3/);
  assert.match((await run('node', ['--test', '--test-name-pattern=empty'], { cwd: dir })).stdout, /pass 1/);
  assert.equal((await run('node', ['hello.ts'], { cwd: dir })).stdout, 'Hello Mia\n');
});

test('nd-a2 exercise', async () => {
  const items = new Map([[7, { id: 7, list: 'mia' }]]);
  const api = createServer((req, res) => { res.statusCode = req.headers.authorization === 'Bearer toms' ? 404 : 204; res.end(); }).listen(4011);
  const work = [];
  const define = (name, fn) => work.push(fn());
  new Function('test', 'assert', 'url', 'tomsToken', 'items', exercise('nd-a2'))(define, assert, 'http://localhost:4011', 'toms', { find: async (id) => items.get(id) });
  await Promise.all(work);
  assert.equal(work.length, 1);
  api.close();
});

test('nd-a3 an organised API', async () => {
  const admin = new pg.Pool({ connectionString: DATABASE_URL });
  await admin.query(`DROP TABLE IF EXISTS items, members CASCADE;
    CREATE TABLE items (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, list_id bigint, name text, added_by text);
    CREATE TABLE members (list_id bigint, user_id text); INSERT INTO members VALUES (7, 'mia')`);
  const dir = project('nd-a3', {
    'package.json': '{"type":"module"}',
    'server.js': code('nd-a3', 'server.js'),
    'items/items.routes.js': code('nd-a3', 'items.routes.js'),
    'items/items.service.js': code('nd-a3', 'items.service.js'),
    // the files that the lesson only mentions
    'items/items.schema.js': "import { z } from 'zod';\nexport const NewItem = z.object({ name: z.string().min(1) });",
    'items/items.repository.js': `export const itemRepository = (pool) => ({
        count: async (list) => Number((await pool.query('SELECT count(*) FROM items WHERE list_id = $1', [list])).rows[0].count),
        insert: async (list, item) => (await pool.query('INSERT INTO items (list_id, name, added_by) VALUES ($1, $2, $3) RETURNING *', [list, item.name, item.addedBy])).rows[0],
      });
      export const memberRepository = (pool) => ({
        isMember: async (user, list) => (await pool.query('SELECT 1 FROM members WHERE user_id = $1 AND list_id = $2', [user, list])).rowCount > 0,
      });`,
    'auth.js': "export const requireUser = (req, res, next) => { req.userId = req.get('X-User'); next(); };",
    'errors.js': `export class NotFound extends Error { status = 404; } export class ListIsFull extends Error { status = 409; }
      export const handleErrors = (error, req, res, next) => res.status(error.status ?? 500).json({ title: error.message });`,
  });
  const server = await start(dir, 'server.js', { env: { PORT: '3005' }, port: 3005 });
  const post = (user) => ask(`${server.url}/lists/7/items`, json('POST', { name: 'Milk' }, { 'X-User': user }));
  const added = await post('mia');
  assert.equal(added.status, 201);
  assert.equal(added.body.added_by, 'mia');
  assert.equal((await post('tom')).status, 404);
  await server.stop();
  // a missing setting stops the server at once
  await assert.rejects(run('node', ['server.js'], { cwd: dir, env: { PATH: process.env.PATH } }), (error) => {
    console.log('nd-a3 without DATABASE_URL:', error.stderr.split('\n').slice(0, 14).join('\n'));
    return /DATABASE_URL/.test(error.stderr);
  });
  await admin.end();
});

test('nd-p1 a queue in PostgreSQL', async () => {
  const pool = new pg.Pool({ connectionString: DATABASE_URL });
  await pool.query(`DROP TABLE IF EXISTS jobs;
    CREATE TABLE jobs (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, type text NOT NULL, data jsonb NOT NULL,
      status text NOT NULL DEFAULT 'waiting', attempts int NOT NULL DEFAULT 0, run_at timestamptz NOT NULL DEFAULT now())`);
  const dir = project('nd-p1', { 'package.json': '{"type":"module"}', 'jobs.js': code('nd-p1') });
  const { runNextJob } = await import(`${dir}jobs.js`);
  assert.equal(await runNextJob(pool, {}), false);

  for (let i = 0; i < 20; i += 1) await pool.query("INSERT INTO jobs (type, data) VALUES ('sendPush', $1)", [{ n: i }]);
  await pool.query("INSERT INTO jobs (type, data, run_at) VALUES ('sendPush', '{\"n\":99}', now() + interval '1 day')");
  const seen = [];
  const handlers = { sendPush: async ({ n }) => { seen.push(n); await sleep(5); } };
  const worker = async () => { while (await runNextJob(pool, handlers)); };
  await Promise.all([worker(), worker(), worker(), worker()]);
  assert.deepEqual(seen.toSorted((a, b) => a - b), [...Array(20).keys()], 'each job ran exactly once');

  await pool.query('DELETE FROM jobs');
  await pool.query("INSERT INTO jobs (type, data) VALUES ('sendPush', '{}')");
  const error = console.error;
  console.error = () => {};
  const pauses = [];
  for (let i = 0; i < 5; i += 1) {
    await runNextJob(pool, { sendPush: async () => { throw new Error('down'); } });
    const { rows } = await pool.query('SELECT status, attempts, round(extract(epoch FROM run_at - now()))::int AS pause FROM jobs');
    pauses.push([rows[0].status, rows[0].attempts, rows[0].pause]);
    await pool.query('UPDATE jobs SET run_at = now()');
  }
  console.error = error;
  console.log('nd-p1', JSON.stringify(pauses));
  assert.deepEqual(pauses.map((p) => p[2]).slice(0, 4), [60, 120, 240, 480]);
  assert.deepEqual(pauses.map((p) => p[0]), ['waiting', 'waiting', 'waiting', 'waiting', 'failed']);
  assert.equal(await runNextJob(pool, handlers), false);
  await pool.end();
});

test('nd-p2 protect a public API', async () => {
  const dir = project('nd-p2', {
    'package.json': '{"type":"module"}',
    'server.js': `${code('nd-p2')}\napp.post('/auth/sign-in', (req, res) => res.json({ ip: req.ip }));\napp.get('/items', (req, res) => res.json([]));\napp.post('/items', (req, res) => res.json(req.body.length));\napp.listen(3000);`,
  });
  const server = await start(dir, 'server.js');
  const signIn = (ip) => ask(`${server.url}/auth/sign-in`, json('POST', {}, { 'X-Forwarded-For': ip }));
  const statuses = [];
  for (let i = 0; i < 11; i += 1) statuses.push((await signIn('203.0.113.7')).status);
  assert.deepEqual(statuses, [...Array(10).fill(200), 429]);
  const other = await signIn('203.0.113.8');
  assert.deepEqual([other.status, other.body.ip], [200, '203.0.113.8']);
  const refused = await signIn('203.0.113.7');
  console.log('nd-p2 429 headers', refused.headers.get('retry-after'), refused.headers.get('ratelimit-limit'), refused.headers.get('x-ratelimit-limit'), refused.body);
  assert.ok(other.headers.get('content-security-policy') && !other.headers.get('x-powered-by'), 'helmet');
  let last;
  for (let i = 0; i < 101; i += 1) last = (await ask(`${server.url}/items`, { headers: { 'X-Forwarded-For': '203.0.113.9' } })).status;
  assert.equal(last, 429);
  for (let i = 0; i < 150; i += 1) last = (await ask(`${server.url}/health`)).status;
  assert.equal(last, 200);
  assert.equal((await ask(`${server.url}/items`, json('POST', { x: 'x'.repeat(120_000) }))).status, 413);
  console.log('nd-p2 output', server.out());
  await server.stop();
});

test('nd-7 time limits and shutdown', async () => {
  const slow = createServer((req, res) => (req.url === '/prices' ? res.end('{}') : null)).listen(4012);
  const shutdown = swap(code('nd-7'), ['https://api.example.com/prices', 'http://localhost:4012/prices']);
  const dir = project('nd-7', {
    'package.json': '{"type":"module"}',
    'server.js': `import express from 'express';
      import pg from 'pg';
      const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
      const app = express();
      app.get('/slow', async (req, res) => { await new Promise((r) => setTimeout(r, 1000)); await pool.query('SELECT 1'); res.json({ ok: true }); });
      const server = app.listen(3000);
      ${shutdown}`,
    'timeout.js': `const url = 'http://localhost:4012/never';\n${exercise('nd-7').split('\n\nconst response')[1].replace(/^/, 'const response').replace('timeout(5000)', 'timeout(300)')}`,
  });
  const server = await start(dir, 'server.js');
  const answer = ask(`${server.url}/slow`);
  await sleep(200);
  const started = performance.now();
  const [exitCode] = await Promise.all([server.stop('SIGTERM').then((x) => x[0]), sleep(100).then(() => assert.rejects(fetch(server.url)))]);
  assert.deepEqual((await answer).body, { ok: true });
  assert.equal(exitCode, 0);
  assert.match(server.out(), /All requests are answered/);
  console.log('nd-7 stopped after', Math.round(performance.now() - started), 'ms');
  await assert.rejects(run('node', ['timeout.js'], { cwd: dir }), /TimeoutError/);
  slow.closeAllConnections();
  slow.close();
});

test('nd-8 a cache with a limit', async () => {
  const dir = project('nd-8', { 'package.json': '{"type":"module"}', 'cache.js': `${code('nd-8')}\nexport { cache };` });
  const { remember, cache } = await import(`${dir}cache.js`);
  for (let i = 0; i < 700; i += 1) remember(i, i);
  assert.equal(cache.size, 500);
  assert.ok(!cache.has(199) && cache.has(200));
  assert.ok(existsSync(dir));
});
