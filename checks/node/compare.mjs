// Runs the Node.js server and the Spring Boot server from the mobile lessons side by side:
// the contract test from the lesson against both, and then the same requests to both.
import { execFile, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';
import { promisify } from 'node:util';
import pg from 'pg';
import { SignJWT, exportJWK, generateKeyPair } from 'jose';
import { code } from '../lessons.mjs';
import { mobileServer } from './mobile-server.mjs';

const run = promisify(execFile);
const NODE = 'http://localhost:3000';
const SPRING = 'http://localhost:8080';
const DATABASE_URL = 'postgres://postgres:postgres@localhost:5432/postgres';
const wrong = [];
const work = new URL('./work/contract/', import.meta.url).pathname;
mkdirSync(work, { recursive: true });
writeFileSync(`${work}package.json`, '{"type":"module"}');

const pool = new pg.Pool({ connectionString: DATABASE_URL });
await pool.query(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
const keys = await generateKeyPair('ES256', { extractable: true });
const jwk = { ...(await exportJWK(keys.publicKey)), kid: 'k1', alg: 'ES256', use: 'sig' };
createServer((req, res) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify({ keys: [jwk] })); }).listen(4020);
const token = (user, scope = '', { audience = 'shopping-api', expires = '10m' } = {}) =>
  new SignJWT({ scope }).setProtectedHeader({ alg: 'ES256', kid: 'k1' }).setSubject(user).setIssuer('https://login.example.com').setAudience(audience).setIssuedAt().setExpirationTime(expires).sign(keys.privateKey);

const children = [];
function start(command, args, env = {}) {
  const child = spawn(command, args, { cwd: work, env: { ...process.env, DATABASE_URL, ...env } });
  child.log = '';
  child.stdout.on('data', (x) => (child.log += x));
  child.stderr.on('data', (x) => (child.log += x));
  children.push(child);
  return child;
}
async function up(url, child) {
  for (let i = 0; i < 300; i += 1) {
    try { await fetch(url); return; } catch { if (child.exitCode !== null) break; await sleep(200); }
  }
  console.log('NOT STARTED', child.log.slice(-6000));
  process.exit(1);
}
writeFileSync(`${work}server.js`, mobileServer({ jwks: 'http://localhost:4020/.well-known/jwks.json', spring: SPRING }));
const node = start('node', ['server.js'], { PORT: '3000' });
const spring = start('java', ['-jar', process.argv[2], '--spring.config.location=classpath:/mobile.yaml'], { S3: process.env.S3 ?? '' });
await up(`${NODE}/lists`, node);
await up(`${SPRING}/lists`, spring);
console.log('both servers are running');

writeFileSync(`${work}contract.test.js`, code('mb-19', 'Contract test'));
for (const [name, url] of [['Node.js', NODE], ['Spring Boot', SPRING]]) {
  const env = { ...process.env, BASE_URL: url, MIAS_TOKEN: await token('mia'), TOMS_TOKEN: await token('tom') };
  const result = await run('node', ['--test', 'contract.test.js'], { cwd: work, env }).catch((e) => e);
  console.log(`CONTRACT ${name}:`, /pass \d+/.exec(result.stdout)?.[0], /fail \d+/.exec(result.stdout)?.[0]);
  if (!/fail 0/.test(result.stdout)) { wrong.push(`contract ${name}`); console.log(result.stdout.slice(0, 3000)); }
}

const ask = async (base, path, { user, method = 'GET', body, headers = {} } = {}) => {
  const response = await fetch(base + path, {
    method, headers: { ...(user ? { Authorization: `Bearer ${user === 'wrong' ? 'wrong' : await token(user)}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
    body: body && JSON.stringify(body),
  });
  const text = await response.text();
  let data = text;
  try { data = JSON.parse(text); } catch {}
  return { status: response.status, type: response.headers.get('content-type')?.split(';')[0] ?? null, id: Boolean(response.headers.get('x-request-id')), body: data };
};
const stable = (x) => JSON.stringify(x, (k, v) => (k === 'requestId' ? 'ID' : k === 'marker' ? 'TIME' : v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));
let same = 0;
async function compare(label, path, options) {
  const [a, b] = [await ask(NODE, path, options), await ask(SPRING, path, options)];
  // Spring refuses a version that the API does not know, and the lesson says so.
  if (a.status !== b.status && label !== 'list, version 3') wrong.push(label);
  if (stable(a) === stable(b)) { same += 1; console.log('SAME ', label, a.status); }
  else console.log(`DIFF  ${label}\n   Node   ${stable(a).slice(0, 420)}\n   Spring ${stable(b).slice(0, 420)}`);
  return [a, b];
}
await compare('items', '/lists/7/items', { user: 'mia' });
await compare('items, not a member', '/lists/7/items', { user: 'tom' });
await compare('items, no token', '/lists/7/items');
await compare('items, wrong token', '/lists/7/items', { user: 'wrong' });
const idA = crypto.randomUUID();
const idB = crypto.randomUUID();
const add = (base, id, name) => ask(base, '/lists/7/items', { user: 'mia', method: 'POST', body: { id, name } });
const first = await add(NODE, idA, 'Bread');
const repeat = await add(SPRING, idA, 'Bread');
console.log('POST new on Node, repeated on Spring:', first.status, repeat.status, stable(first.body) === stable(repeat.body));
console.log('POST new on Spring, repeated on Node:', (await add(SPRING, idB, 'Tea')).status, (await add(NODE, idB, 'Tea')).status);
await compare('same id on another list', '/lists/8/items', { user: 'mia', method: 'POST', body: { id: idA, name: 'Bread' } });
await compare('wrong input', '/lists/7/items', { user: 'mia', method: 'POST', body: { id: idA, name: '' } });
await compare('id is not a UUID', '/lists/7/items', { user: 'mia', method: 'POST', body: { id: 'x', name: 'Milk' } });
await compare('history, first page', '/history', { user: 'mia' });
await compare('history, second page', '/history?after=36', { user: 'mia' });
await compare('history, last page', '/history?after=5&limit=10', { user: 'mia' });
await compare('history, limit 1000', '/history?limit=1000', { user: 'mia' });
await compare('changes', '/changes', { user: 'mia' });
await compare('changes since now', `/changes?since=${encodeURIComponent(new Date(Date.now() + 60_000).toISOString())}`, { user: 'mia' });
await compare('changes for nobody', '/changes', { user: 'zoe' });
await compare('list, no version', '/lists/7', { user: 'mia' });
await compare('list, version 1', '/lists/7', { user: 'mia', headers: { 'X-API-Version': '1' } });
await compare('list, version 2', '/lists/7', { user: 'mia', headers: { 'X-API-Version': '2' } });
await compare('list, version 3', '/lists/7', { user: 'mia', headers: { 'X-API-Version': '3' } });
await compare('list is full', '/full', { user: 'mia' });
await compare('crash', '/crash', { user: 'mia' });
await compare('history, no number', '/history?after=abc', { user: 'mia' });
await compare('history, limit 0', '/history?limit=0', { user: 'mia' });
await compare('unknown address', '/nothing-here', { user: 'mia' });
console.log('SAME in total', same);
console.log('GET /me on Spring', (await ask(SPRING, '/me', { user: 'mia' })).body);
console.log('GET /home on Node, which asks Spring', JSON.stringify((await ask(NODE, '/home', { user: 'mia' })).body));

// mb-14: Spring changes an item, and Node.js tells the phones
const events = await fetch(`${NODE}/lists/7/events`, { headers: { Authorization: `Bearer ${await token('mia')}` } });
let heard = '';
(async () => { try { for await (const part of events.body.pipeThrough(new TextDecoderStream())) heard += part; } catch {} })();
await sleep(300);
const changed = await ask(SPRING, `/items/${idA}`, { user: 'mia', method: 'PATCH', body: { done: true } });
await sleep(400);
console.log('EVENT after a change in Spring', changed.status, JSON.stringify(heard));

// mb-7: the same refresh table for both servers
await pool.query("INSERT INTO refresh_tokens VALUES ($1, 'mia', $2, NULL, now() + interval '1 day')", [createHash('sha256').update('t1').digest('hex'), crypto.randomUUID()]);
const refresh = (base) => ask(base, '/test/refresh', { user: 'mia', method: 'POST', body: { refreshToken: 't1' } });
console.log('REFRESH on Spring, first and second time:', stable((await refresh(SPRING)).body), stable((await refresh(SPRING)).body), 'rows left:', (await pool.query('SELECT count(*) FROM refresh_tokens')).rows[0].count);

// mb-12: an address signed by Spring
if (process.env.S3) {
  const ticket = await ask(SPRING, `/items/${idA}/photo`, { user: 'mia', method: 'POST' });
  console.log('PHOTO ticket', ticket.status, JSON.stringify(ticket.body).slice(0, 700));
  for (const type of ['text/html', 'image/jpeg']) {
    const put = await fetch(ticket.body.url, { method: 'PUT', headers: { 'Content-Type': type }, body: Buffer.alloc(50_000, 1) });
    console.log('PHOTO upload as', type, put.status, (await put.text()).slice(0, 200));
  }
  console.log('PHOTO ticket for somebody else', (await ask(SPRING, `/items/${idA}/photo`, { user: 'tom', method: 'POST' })).status);
}
const lines = spring.log.split('\n').filter((l) => l.startsWith('{'));
for (const l of lines.filter((l) => l.includes('requestId')).slice(0, 3)) console.log('LOG of Spring, a line with an id:', l.replace(/"stack_trace":"[^"]{200}[^"]*"/, '"stack_trace":"..."').slice(0, 700));
console.log('LOG lines with an error, but without an id:', lines.filter((l) => /ERROR/.test(l) && !l.includes('requestId')).length);
console.log('LOG lines that are not JSON:', spring.log.split('\n').filter((l) => l && !l.startsWith('{')).slice(0, 5));
for (const child of children) child.kill();
if (same < 11) wrong.push(`only ${same} answers are the same`);
if (!heard.includes('data:')) wrong.push('no event');
if (wrong.length > 0) console.log('WRONG:', wrong);
process.exit(wrong.length > 0 ? 1 : 0);
