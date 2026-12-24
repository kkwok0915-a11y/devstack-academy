// Checks that a server keeps to openapi.yaml. It needs a running server and no packages:
//
//   node --test contract/                                     Node.js, on port 3000
//   BASE_URL=http://localhost:8080 node --test contract/      Spring Boot
import assert from 'node:assert/strict';
import test from 'node:test';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';

async function ask(path, { token, method = 'GET', body } = {}) {
  const response = await fetch(BASE_URL + path, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, headers: response.headers, body: text ? JSON.parse(text) : null };
}

const post = (path, token, body) => ask(path, { method: 'POST', token, body });

async function signIn(userId) {
  const { status, body } = await post('/auth/sign-in', undefined, { userId });
  assert.equal(status, 200, 'Is DEMO_SIGN_IN=true?');
  return body;
}

function assertProblem(answer, status, code) {
  assert.equal(answer.status, status);
  assert.match(answer.headers.get('Content-Type'), /^application\/problem\+json/);
  assert.equal(answer.body.status, status);
  assert.equal(answer.body.code, code);
  assert.equal(typeof answer.body.title, 'string');
}

const { access: mia } = await signIn('mia');
const { access: tom } = await signIn('tom');
const { access: ana } = await signIn('ana');

// Every test uses a list of its own, so the tests can run as often as you like.
async function newList(token = mia, name = 'Test') {
  const { status, body } = await post('/lists', token, { name });
  assert.equal(status, 201);
  return body;
}
async function newItem(listId, name = 'Milk', token = mia) {
  const { status, body } = await post(`/lists/${listId}/items`, token, { id: crypto.randomUUID(), name });
  assert.equal(status, 201);
  return body;
}

test('the server is healthy', async () => {
  assert.equal((await ask('/health')).status, 200);
});

test('without a good token, you are signed out', async () => {
  assertProblem(await ask('/lists'), 401, 'signed_out');
  assertProblem(await ask('/lists', { token: 'wrong' }), 401, 'signed_out');
  const [head, , signature] = mia.split('.');
  const forged = Buffer.from(JSON.stringify({ sub: 'tom', iss: 'shopping', aud: 'shopping-api', exp: 9e9 }));
  const token = [head, forged.toString('base64url'), signature].join('.');
  assertProblem(await ask('/lists', { token }), 401, 'signed_out');
});

test('you see the lists that you are a member of', async () => {
  const mine = await newList(mia, 'Only for Mia');
  const names = async (token) => (await ask('/lists', { token })).body.lists;
  assert.deepEqual((await names(mia)).find((list) => list.id === mine.id), { id: mine.id, name: 'Only for Mia' });
  assert.equal((await names(tom)).find((list) => list.id === mine.id), undefined);
});

test('an item has exactly the fields of the contract', async () => {
  const { id } = await newList();
  const item = await newItem(id, '  Oat milk ');
  assert.deepEqual(Object.keys(item).toSorted(), ['createdAt', 'done', 'id', 'listId', 'name']);
  assert.match(item.id, /^[0-9a-f-]{36}$/);
  assert.equal(item.listId, id);
  assert.equal(item.name, 'Oat milk');
  assert.equal(item.done, false);
  assert.match(item.createdAt, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
  assert.deepEqual((await ask(`/lists/${id}/items`, { token: mia })).body, { items: [item] });
});

test('a repeated request does not add a second item', async () => {
  const { id } = await newList();
  const milk = { id: crypto.randomUUID(), name: 'Milk' };
  const answers = [await post(`/lists/${id}/items`, mia, milk), await post(`/lists/${id}/items`, mia, milk)];
  assert.deepEqual(answers.map((answer) => answer.status), [201, 200]);
  assert.deepEqual(answers[0].body, answers[1].body);
  assert.equal((await ask(`/lists/${id}/items`, { token: mia })).body.items.length, 1);

  const other = await newList();
  assertProblem(await post(`/lists/${other.id}/items`, mia, milk), 409, 'id_taken');
});

test('wrong input is refused', async () => {
  const { id } = await newList();
  const add = (body) => post(`/lists/${id}/items`, mia, body);
  const empty = await add({ id: crypto.randomUUID(), name: '   ' });
  assertProblem(empty, 400, 'invalid_input');
  assert.deepEqual(empty.body.fields, ['name']);
  assertProblem(await add({ id: crypto.randomUUID(), name: 'x'.repeat(101) }), 400, 'invalid_input');
  assertProblem(await add({ id: 'not-an-id', name: 'Milk' }), 400, 'invalid_input');
  assertProblem(await add({ name: 'Milk' }), 400, 'invalid_input');
  assertProblem(await add('{ this is not JSON'), 400, 'invalid_input');
  assertProblem(await ask('/lists/seven/items', { token: mia }), 400, 'invalid_input');
  assertProblem(await ask('/items/seven', { token: mia, method: 'DELETE' }), 400, 'invalid_input');
  assertProblem(await ask('/changes?since=yesterday', { token: mia }), 400, 'invalid_input');
  const item = await newItem(id);
  assertProblem(await ask(`/items/${item.id}`, { token: mia, method: 'PATCH', body: {} }), 400, 'invalid_input');
});

test('strangers can neither read nor change anything', async () => {
  const { id } = await newList();
  const item = await newItem(id);
  assertProblem(await ask(`/lists/${id}/items`, { token: tom }), 404, 'no_such_list');
  assertProblem(await ask(`/lists/${id}/events`, { token: tom }), 404, 'no_such_list');
  assertProblem(await post(`/lists/${id}/items`, tom, { id: crypto.randomUUID(), name: 'Beer' }), 404, 'no_such_list');
  assertProblem(await post(`/lists/${id}/members`, tom, { userId: 'tom' }), 404, 'no_such_list');
  assertProblem(await ask(`/items/${item.id}`, { token: tom, method: 'PATCH', body: { done: true } }), 404, 'no_such_item');
  await ask(`/items/${item.id}`, { token: tom, method: 'DELETE' });
  assert.deepEqual((await ask(`/lists/${id}/items`, { token: mia })).body.items, [item]);
});

test('items can be ticked off, opened again and deleted', async () => {
  const { id } = await newList();
  const item = await newItem(id);
  const change = (done) => ask(`/items/${item.id}`, { token: mia, method: 'PATCH', body: { done } });
  assert.deepEqual((await change(true)).body, { ...item, done: true });
  assert.deepEqual((await change(false)).body, item);

  const remove = () => ask(`/items/${item.id}`, { token: mia, method: 'DELETE' });
  assert.equal((await remove()).status, 204);
  assert.equal((await remove()).status, 204);
  assert.deepEqual((await ask(`/lists/${id}/items`, { token: mia })).body.items, []);
  assertProblem(await change(true), 404, 'no_such_item');
});

test('the changes contain what is new, and what is gone', async () => {
  const { id } = await newList();
  const [milk, bread] = [await newItem(id, 'Milk'), await newItem(id, 'Bread')];
  const all = (await ask('/changes', { token: mia })).body;
  assert.deepEqual(all.changed.filter((item) => item.listId === id).map((item) => item.name).toSorted(), ['Bread', 'Milk']);

  await ask(`/items/${milk.id}`, { token: mia, method: 'DELETE' });
  await ask(`/items/${bread.id}`, { token: mia, method: 'PATCH', body: { done: true } });
  const news = (await ask(`/changes?since=${encodeURIComponent(all.marker)}`, { token: mia })).body;
  assert.ok(news.deleted.includes(milk.id));
  assert.deepEqual(news.changed.find((item) => item.id === bread.id), { ...bread, done: true });
  assert.ok(!news.changed.some((item) => item.id === milk.id));

  const later = new Date(Date.now() + 3_600_000).toISOString();
  const nothing = (await ask(`/changes?since=${later}`, { token: mia })).body;
  assert.deepEqual([nothing.changed, nothing.deleted], [[], []]);
});

test('a new member gets the old items too', async () => {
  const { id } = await newList();
  const item = await newItem(id);
  const now = new Date().toISOString();
  assert.equal((await post(`/lists/${id}/members`, mia, { userId: 'ana' })).status, 204);
  assert.equal((await post(`/lists/${id}/members`, mia, { userId: 'ana' })).status, 204);
  const { changed } = (await ask(`/changes?since=${now}`, { token: ana })).body;
  assert.deepEqual(changed.find((other) => other.id === item.id), item);
  assertProblem(await post(`/lists/${id}/members`, mia, { userId: 'nobody' }), 404, 'no_such_person');
});

test('an open list hears about changes of others', async () => {
  const { id } = await newList();
  await post(`/lists/${id}/members`, mia, { userId: 'tom' });
  const stop = new AbortController();
  const response = await fetch(`${BASE_URL}/lists/${id}/events`, {
    headers: { Authorization: `Bearer ${mia}` },
    signal: AbortSignal.any([stop.signal, AbortSignal.timeout(10_000)]),
  });
  assert.equal(response.status, 200);
  assert.match(response.headers.get('Content-Type'), /^text\/event-stream/);

  let text = '';
  let added = false;
  for await (const part of response.body.pipeThrough(new TextDecoderStream())) {
    text += part;
    if (!added) {
      added = true; // the connection stands, so now Tom adds something
      await newItem(id, 'Beer', tom);
    }
    const event = /^data: ?(.*)$/m.exec(text);
    if (event) {
      assert.deepEqual(JSON.parse(event[1]), { listId: id });
      break;
    }
  }
  assert.match(text, /^data:/m, 'no event arrived');
  stop.abort();
});

test('a refresh token works once, and a second use ends the session', async () => {
  const refresh = (refreshToken) => post('/auth/refresh', undefined, { refreshToken });
  const first = await signIn('mia');
  const second = await refresh(first.refresh);
  assert.equal(second.status, 200);
  assert.deepEqual(Object.keys(second.body).toSorted(), ['access', 'refresh', 'userId']);
  assert.equal((await ask('/lists', { token: second.body.access })).status, 200);

  assertProblem(await refresh(first.refresh), 401, 'signed_out');
  assertProblem(await refresh(second.body.refresh), 401, 'signed_out');
  assertProblem(await refresh('never seen'), 401, 'signed_out');
});

test('after signing out, the refresh token is worth nothing', async () => {
  const { refresh } = await signIn('mia');
  assert.equal((await post('/auth/sign-out', undefined, { refreshToken: refresh })).status, 204);
  assertProblem(await post('/auth/refresh', undefined, { refreshToken: refresh }), 401, 'signed_out');
});

test('unknown people and unknown addresses', async () => {
  assertProblem(await post('/auth/sign-in', undefined, { userId: 'nobody' }), 404, 'no_such_person');
  assertProblem(await ask('/nothing-here', { token: mia }), 404, 'not_found');
});
