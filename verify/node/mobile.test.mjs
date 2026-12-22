import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createServer as createHttp2Server } from 'node:http2';
import { after, before, test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { promisify } from 'node:util';
import pg from 'pg';
import { SignJWT, decodeJwt, decodeProtectedHeader, exportJWK, exportPKCS8, generateKeyPair, importPKCS8 } from 'jose';
import { code, exercise, swap } from '../lessons.mjs';
import { mobileServer } from './mobile-server.mjs';

const run = promisify(execFile);
const DATABASE_URL = process.env.DATABASE_URL;
delete process.env.NODE_TEST_CONTEXT; // so that a test can start "node --test" itself
const work = new URL('./work/mobile/', import.meta.url).pathname;
mkdirSync(work, { recursive: true });
writeFileSync(`${work}package.json`, '{"type":"module"}');

const pool = new pg.Pool({ connectionString: DATABASE_URL });
let keys;
let login;
let spring;
const springSeen = [];
let offersMode = 'fine';
const servers = [];

async function token(user, { audience = 'shopping-api', issuer = 'https://login.example.com', expires = '10m', scope } = {}) {
  return new SignJWT(scope ? { scope } : {}).setProtectedHeader({ alg: 'ES256', kid: 'k1' }).setSubject(user)
    .setIssuer(issuer).setAudience(audience).setIssuedAt().setExpirationTime(expires).sign(keys.privateKey);
}
async function startServer(port) {
  const child = spawn('node', ['server.js'], { cwd: work, env: { ...process.env, PORT: String(port) } });
  const server = { child, url: `http://localhost:${port}`, out: '' };
  child.stdout.on('data', (x) => (server.out += x));
  child.stderr.on('data', (x) => (server.out += x));
  for (let i = 0; !server.out.includes('ready'); i += 1) {
    if (i > 200 || child.exitCode !== null) throw new Error(`no start: ${server.out}`);
    await sleep(50);
  }
  servers.push(server);
  return server;
}
async function ask(url, { user, headers = {}, method = 'GET', body } = {}) {
  const response = await fetch(url, {
    method,
    headers: { ...(user ? { Authorization: `Bearer ${await token(user)}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
    body: body && JSON.stringify(body),
  });
  const text = await response.text();
  let data = text;
  try { data = JSON.parse(text); } catch {}
  return { status: response.status, body: data, headers: response.headers };
}

let one;
let two;
before(async () => {
  await pool.query(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
  keys = await generateKeyPair('ES256', { extractable: true });
  const jwk = { ...(await exportJWK(keys.publicKey)), kid: 'k1', alg: 'ES256', use: 'sig' };
  login = createServer((req, res) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify({ keys: [jwk] })); }).listen(4020);
  spring = createServer((req, res) => {
    springSeen.push({ url: req.url, auth: req.headers.authorization, id: req.headers['x-request-id'] });
    if (req.url === '/lists') return res.end(JSON.stringify({ lists: [{ id: 7, name: 'Groceries', openItems: 3, ownerId: 'mia', createdAt: 'x' }] }));
    if (offersMode === 'slow') return;
    if (offersMode === 'broken') { res.statusCode = 500; return res.end('{}'); }
    res.end(JSON.stringify({ offers: [1, 2, 3, 4, 5, 6, 7].map((id) => ({ id, title: `Offer ${id}` })) }));
  }).listen(4030);
  writeFileSync(`${work}server.js`, mobileServer({ jwks: 'http://localhost:4020/.well-known/jwks.json', spring: 'http://localhost:4030' }));
  one = await startServer(3001);
  two = await startServer(3002);
});
after(async () => {
  for (const { child } of servers) child.kill('SIGKILL');
  login.close();
  spring.closeAllConnections();
  spring.close();
  await pool.end();
});

test('mb-1, mb-2, mb-6: items of a list, only for members', async () => {
  const list = await ask(`${one.url}/lists/7/items`, { user: 'mia' });
  assert.equal(list.status, 200);
  assert.deepEqual(list.body, { items: [{ id: '0b6f4c1e-5d0a-4f0e-9a51-3f1f3f7f6a10', name: 'Milk', done: false }] });
  assert.equal((await ask(`${one.url}/lists/7/items`)).status, 401);
  assert.equal((await ask(`${one.url}/lists/7/items`, { user: 'tom' })).status, 404);
  for (const wrong of [{ audience: 'other-api' }, { issuer: 'https://evil.example.com' }, { expires: new Date(Date.now() - 60_000) }]) {
    const headers = { Authorization: `Bearer ${await token('mia', wrong)}` };
    assert.equal((await ask(`${one.url}/lists/7/items`, { headers })).status, 401, JSON.stringify(wrong));
  }
});

test('mb-3: the date format', async () => {
  writeFileSync(`${work}to-item.js`, code('mb-3', 'Node.js'));
  const { toItem } = await import(`${work}to-item.js`);
  const { rows } = await pool.query('SELECT * FROM items LIMIT 1');
  const item = toItem(rows[0]);
  console.log('mb-3', item);
  assert.match(item.updatedAt, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
  assert.equal(item.note, null);
});

test('mb-7: a refresh token works once, and a second use ends the session', async () => {
  const { createHash } = await import('node:crypto');
  const session = crypto.randomUUID();
  await pool.query("INSERT INTO refresh_tokens VALUES ($1, 'mia', $2, NULL, now() + interval '1 day')", [createHash('sha256').update('first').digest('hex'), session]);
  const refresh = (refreshToken) => ask(`${one.url}/auth/refresh`, { method: 'POST', body: { refreshToken } });
  const good = await refresh('first');
  assert.equal(good.status, 200);
  const again = await refresh('first');
  assert.equal(again.status, 401);
  assert.equal((await refresh(good.body.refresh)).status, 401, 'the newer token of the same session is gone too');
  assert.equal((await refresh('never seen')).status, 401);
});

test('mb-8: the same request twice', async () => {
  const id = crypto.randomUUID();
  const body = { id, name: 'Bread' };
  const [a, b] = await Promise.all([ask(`${one.url}/lists/7/items`, { user: 'mia', method: 'POST', body }), ask(`${two.url}/lists/7/items`, { user: 'mia', method: 'POST', body })]);
  assert.deepEqual([a.status, b.status].toSorted(), [200, 201]);
  assert.deepEqual(a.body, b.body);
  const taken = await ask(`${one.url}/lists/8/items`, { user: 'mia', method: 'POST', body });
  assert.equal(taken.status, 409);
  console.log('mb-8', a.body, taken.body);
});

test('mb-9: errors in one format', async () => {
  const wrong = await ask(`${one.url}/lists/7/items`, { user: 'mia', method: 'POST', body: { id: 'x', name: '' } });
  console.log('mb-9', wrong.headers.get('content-type'), wrong.body);
  assert.deepEqual([wrong.status, wrong.body.code, wrong.body.fields], [400, 'invalid_input', ['id', 'name']]);
  assert.match(wrong.headers.get('content-type'), /^application\/problem\+json/);
  assert.match(wrong.headers.get('x-request-id'), /^[0-9a-f-]{36}$/);
  const full = await ask(`${one.url}/full`);
  assert.deepEqual([full.status, full.body.code, full.body.title], [409, 'list_full', 'This list is full']);
  const crash = await ask(`${one.url}/crash`);
  assert.deepEqual([crash.status, crash.body.title], [500, 'Something went wrong']);
  assert.ok(!JSON.stringify(crash.body).includes('secret'));
});

test('mb-10: pages', async () => {
  const names = [];
  let cursor = null;
  let pages = 0;
  do {
    const { body } = await ask(`${one.url}/history${cursor ? `?after=${cursor}` : ''}`, { user: 'mia' });
    assert.ok(body.items.every((x) => typeof x.id === 'string'));
    names.push(...body.items.map((x) => x.name));
    cursor = body.nextCursor;
    pages += 1;
    if (pages === 1) await pool.query("INSERT INTO history (user_id, name) VALUES ('mia', 'new while scrolling')");
  } while (cursor);
  assert.equal(pages, 3);
  assert.equal(names.length, 65);
  assert.equal(new Set(names).size, 65);
  assert.equal((await ask(`${one.url}/history?limit=100`, { user: 'mia' })).body.items.length, 66);
  for (const wrong of ['limit=1000', 'limit=0', 'limit=x', 'after=x']) assert.equal((await ask(`${one.url}/history?${wrong}`, { user: 'mia' })).status, 400, wrong);
});

test('mb-11: only what is new', async () => {
  const first = await ask(`${one.url}/changes`, { user: 'mia' });
  assert.ok(first.body.changed.length >= 2);
  console.log('mb-11 marker', first.body.marker);
  await pool.query("UPDATE items SET updated_at = now() - interval '1 hour'");
  const quiet = await ask(`${one.url}/changes?since=${encodeURIComponent(first.body.marker)}`, { user: 'mia' });
  assert.deepEqual([quiet.body.changed, quiet.body.deleted], [[], []]);
  await pool.query("UPDATE items SET deleted_at = now(), updated_at = now() WHERE name = 'Bread'");
  const news = await ask(`${one.url}/changes?since=${encodeURIComponent(quiet.body.marker)}`, { user: 'mia' });
  assert.equal(news.body.deleted.length, 1);
  assert.deepEqual((await ask(`${one.url}/changes`, { user: 'tom' })).body.changed, []);
});

test('mb-12: a signed address for uploads', async () => {
  const text = `import express from 'express';\nconst app = express();\nconst checkMember = async () => {};\n${code('mb-12', 'Node.js')}\napp.listen(3010, () => console.log('ready'));`;
  writeFileSync(`${work}photo.js`, text);
  const child = spawn('node', ['photo.js'], { cwd: work, env: { ...process.env, AWS_REGION: 'eu-central-1', AWS_ACCESS_KEY_ID: 'AKIAEXAMPLE', AWS_SECRET_ACCESS_KEY: 'secret' } });
  await once(child.stdout, 'data');
  const ticket = await ask('http://localhost:3010/items/1/photo', { method: 'POST' });
  child.kill();
  const url = new URL(ticket.body.url);
  console.log('mb-12', url.href.slice(0, 160), '\n', Object.fromEntries(url.searchParams));
  assert.equal(ticket.status, 201);
  assert.match(ticket.body.key, /^photos\/[0-9a-f-]{36}\.jpg$/);
  assert.equal(url.searchParams.get('X-Amz-Expires'), '300');
  assert.match(url.searchParams.get('X-Amz-SignedHeaders'), /content-type/);
  assert.equal(url.searchParams.get('x-amz-checksum-crc32'), null, 'no checksum of an empty file');
});

test('mb-12: a real upload with the signed address', { skip: !process.env.S3 }, async () => {
  const { S3Client, CreateBucketCommand, HeadObjectCommand } = await import('@aws-sdk/client-s3');
  const settings = { endpoint: process.env.S3, region: 'us-east-1', forcePathStyle: true, credentials: { accessKeyId: 'minioadmin', secretAccessKey: 'minioadmin' } };
  const s3 = new S3Client(settings);
  await s3.send(new CreateBucketCommand({ Bucket: 'shopping-photos' })).catch((e) => console.log(e.name));
  const asSetting = JSON.stringify(settings).slice(1, -1);
  const lesson = code('mb-12', 'Node.js');
  const variants = { lesson: lesson.replace('new S3Client({', `new S3Client({ ${asSetting},`), 'without the setting': lesson.replace(/new S3Client\(\{.*?\}\)/, `new S3Client({ ${asSetting} })`) };
  for (const [name, text] of Object.entries(variants)) {
    writeFileSync(`${work}photo2.js`, `import express from 'express';\nconst app = express();\nconst checkMember = async () => {};\n${text}\napp.listen(3011, () => console.log('ready'));`);
    const child = spawn('node', ['photo2.js'], { cwd: work, env: process.env });
    child.stderr.on('data', (x) => console.log(String(x)));
    await once(child.stdout, 'data');
    const { body } = await ask('http://localhost:3011/items/1/photo', { method: 'POST' });
    const put = (type) => fetch(body.url, { method: 'PUT', headers: { 'Content-Type': type }, body: Buffer.alloc(100_000, 1) });
    const wrongType = await put('text/html');
    const good = await put('image/jpeg');
    console.log('mb-12 upload,', name, '| wrong type:', wrongType.status, '| jpeg:', good.status, (await good.text()).slice(0, 300));
    if (name === 'lesson') {
      assert.equal(wrongType.status, 403);
      assert.equal(good.status, 200);
      const head = await s3.send(new HeadObjectCommand({ Bucket: 'shopping-photos', Key: body.key }));
      assert.deepEqual([head.ContentLength, head.ContentType], [100_000, 'image/jpeg']);
    }
    child.kill();
  }
});

test('mb-13: a push message, sent to a stand-in for Apple', async () => {
  const seen = [];
  const apple = createHttp2Server();
  apple.on('stream', (stream, headers) => {
    let body = '';
    stream.on('data', (x) => (body += x));
    stream.on('end', () => {
      seen.push({ headers, body: JSON.parse(body) });
      stream.respond({ ':status': headers[':path'].endsWith('gone') ? 410 : 200 });
      stream.end(headers[':path'].endsWith('gone') ? '{"reason":"Unregistered"}' : '');
    });
  });
  apple.listen(4040);
  const pair = await generateKeyPair('ES256', { extractable: true });
  Object.assign(process.env, { APNS_KEY: await exportPKCS8(pair.privateKey), APNS_KEY_ID: 'KEY123', APPLE_TEAM_ID: 'TEAM42' });
  writeFileSync(`${work}push.js`, `${swap(code('mb-13', 'Node.js'), ['https://api.push.apple.com', 'http://localhost:4040'])}\nexport { apple };\nexport async function exercise(deviceToken, devices) {\n${exercise('mb-13')}\n}`);
  const push = await import(`${work}push.js`);
  assert.equal(await push.sendPush('abc', 'Milk is on the list', 7), 200);
  assert.equal(await push.sendPush('gone', 'Milk is on the list', 7), 410);
  const deleted = [];
  await push.exercise('gone', { delete: async (t) => deleted.push(t) });
  assert.deepEqual(deleted, ['gone']);
  const jwt = seen[0].headers.authorization.replace('bearer ', '');
  console.log('mb-13', seen[0].body, decodeProtectedHeader(jwt), decodeJwt(jwt));
  assert.deepEqual([decodeProtectedHeader(jwt).kid, decodeJwt(jwt).iss], ['KEY123', 'TEAM42']);
  assert.equal(jwt, seen[1].headers.authorization.replace('bearer ', ''), 'the token is used again');
  assert.equal(seen[0].headers['apns-topic'], 'com.example.shopping');
  assert.ok(await importPKCS8(process.env.APNS_KEY, 'ES256'));
  push.apple.close();
  apple.close();
});

test('mb-14: a change reaches the phones that are connected to another server', async () => {
  const listen = async (server, user, list) => {
    const response = await fetch(`${server.url}/lists/${list}/events`, { headers: { Authorization: `Bearer ${await token(user)}`, Accept: 'text/event-stream' } });
    const lines = [];
    (async () => { try { for await (const part of response.body.pipeThrough(new TextDecoderStream())) lines.push(part); } catch {} })();
    return { response, lines, cancel: () => response.body.cancel().catch(() => {}) };
  };
  const mia = await listen(one, 'mia', 7);
  const mia8 = await listen(two, 'mia', 8);
  const tom8 = await listen(one, 'tom', 8);
  assert.match(mia.response.headers.get('content-type'), /text\/event-stream/);
  const tom = await fetch(`${one.url}/lists/7/events`, { headers: { Authorization: `Bearer ${await token('tom')}` } });
  assert.equal(tom.status, 404);
  await sleep(200);
  await pool.query('SELECT pg_notify($1, $2)', ['item_changed', JSON.stringify({ listId: 8, item: { id: 1, name: 'Balloons', done: false } })]);
  await sleep(300);
  assert.match(mia8.lines.join(''), /data: \{"id":1,"name":"Balloons","done":false\}\n\n/);
  assert.match(tom8.lines.join(''), /Balloons/);
  assert.doesNotMatch(mia.lines.join(''), /Balloons/);
});

test('mb-16: one answer for the first screen', async () => {
  const headers = { 'X-Request-ID': crypto.randomUUID() };
  const home = await ask(`${one.url}/home`, { user: 'mia', headers });
  assert.deepEqual(home.body.lists, [{ id: 7, name: 'Groceries', openItems: 3 }]);
  assert.equal(home.body.offers.length, 5);
  assert.ok(springSeen.every((x) => x.auth?.startsWith('Bearer ') && x.id === headers['X-Request-ID']));
  offersMode = 'broken';
  assert.equal((await ask(`${one.url}/home`, { user: 'mia' })).body.offers, null);
  offersMode = 'slow';
  const started = performance.now();
  const slow = await ask(`${one.url}/home`, { user: 'mia' });
  assert.deepEqual([slow.status, slow.body.offers], [200, null]);
  console.log('mb-16 slow offers took', Math.round(performance.now() - started), 'ms');
  offersMode = 'fine';
});

test('mb-17: versions', async () => {
  assert.equal((await ask(`${one.url}/app-info`, { user: 'mia' })).body.minimumVersion, '2.3');
  const old = await ask(`${one.url}/lists/7`, { user: 'mia' });
  const current = await ask(`${one.url}/lists/7`, { user: 'mia', headers: { 'X-API-Version': '2' } });
  assert.equal(old.body.owner, 'mia');
  assert.equal(current.body.owner.name, 'mia');
});

test('mb-18: the id is in every line', async () => {
  const id = crypto.randomUUID();
  const { headers } = await ask(`${two.url}/lists/8/items`, { user: 'mia', headers: { 'X-Request-ID': id } });
  assert.equal(headers.get('x-request-id'), id);
  await sleep(100);
  const line = two.out.split('\n').find((x) => x.includes(id));
  console.log('mb-18', line);
  assert.deepEqual(Object.keys(JSON.parse(line)), ['time', 'requestId', 'message', 'method', 'path', 'status', 'ms']);
  const bad = await ask(`${two.url}/lists/8/items`, { user: 'mia', headers: { 'X-Request-ID': 'x"}' } });
  assert.match(bad.headers.get('x-request-id'), /^[0-9a-f-]{36}$/);
});

test('mb-19: the contract test against the Node.js server', async () => {
  writeFileSync(`${work}contract.test.js`, code('mb-19', 'Contract test'));
  const env = { ...process.env, BASE_URL: one.url, MIAS_TOKEN: await token('mia'), TOMS_TOKEN: await token('tom') };
  const { stdout } = await run('node', ['--test', 'contract.test.js'], { cwd: work, env });
  assert.match(stdout, /pass 3/);
});
