import { code, line, pick, prints, typed } from './kinds.js';

export const NODEJS_EXAM = {
  'nd-b1': [
    pick('Somebody opens /shop. What happens?', code`
const server = createServer((req, res) => {
  if (req.url === '/') {
    res.end('Home');
  }
  if (req.url === '/about') {
    res.end('About us');
  }
});
server.listen(3000);`,
      ['The browser waits and waits', 'The server answers with 404', 'The page Home appears', 'The server stops'],
      'Node.js sends nothing by itself. Every request needs an answer, so add a 404 for the rest.'),
  ],
  'nd-1': [
    prints(code`
import { basename, join } from 'node:path';

console.log(join('/app', '../data', 'a.txt'));
console.log(basename('/data/a.txt', '.txt'));`,
      '/data/a.txt\na',
      '`..` goes up one folder, so /app disappears. `basename` takes the last part, and here without its ending.'),
  ],
  'nd-b2': [
    pick('Which version of Express can `npm update` install?', code`
{
  "name": "shop",
  "type": "module",
  "dependencies": {
    "express": "^5.1.0"
  }
}`,
      ['5.9.2', '6.0.0', '5.0.9', '4.21.0'],
      '`^` allows everything from 5.1.0 up to the next main version. Version 6 may break your code, so it does not count.', 'json'),
    prints(code`
process.env.PORT = 8080;

const port = process.env.PORT ?? 3000;
console.log(port + 1);`,
      '80801',
      'Settings from the environment are always text, also when you put a number in. Write `Number(process.env.PORT)`.'),
  ],
  'nd-2': [
    line('An error in `loadUser` still reaches the caller. Which line is the reason?', code`
async function getUser(id) {
  try {
    return loadUser(id); «
  } catch (error) {
    console.error(error);
    return null;
  }
}`,
      'Without `await`, the function leaves the `try` before anything fails. `return await loadUser(id)` stays until the end.'),
    prints(code`
const done = [];
[1, 2, 3].forEach(async (number) => {
  await null;
  done.push(number);
});
console.log(done.length);`,
      '0',
      '`forEach` does not wait for async functions. Use `for … of` with `await`, or `await Promise.all(list.map(…))`.'),
  ],
  'nd-b3': [
    typed('What does GET /users/new answer?', code`
app.get('/users/:id', (req, res) => {
  res.send('User ' + req.params.id);
});
app.get('/users/new', (req, res) => {
  res.send('Form');
});`,
      'User new',
      'Express takes the first route that fits, and `:id` fits every word. Put the special address first.'),
    line('`req.body` is undefined in the route. Which line comes too late?', code`
const app = express();
app.use(helmet());
app.post('/notes', (req, res) => {
  res.status(201).json({ title: req.body.title });
});
app.use(express.json()); «
app.listen(3000);`,
      'Middleware runs from top to bottom. The body has to be read before the route needs it.'),
  ],
  'nd-i1': [
    pick('What happens?', code`
const Item = z.object({
  name: z.string().min(1),
  amount: z.number().int(),
});
const item = Item.parse({ name: 'Tea', amount: '2', note: 'green' });`,
      ["It throws because of '2'", 'It throws because of the note', 'It works, amount is 2', "It works, amount is '2'"],
      "`'2'` is a text and not a number. The extra note alone would do no harm, because Zod only leaves it out."),
    line('Attackers learn a lot from this error handler. Which line tells them too much?', code`
app.use((error, req, res, next) => {
  const status = error.status ?? 500;
  console.error(req.id, error.stack);
  res.set('X-Request-ID', req.id);
  res.status(status).json({ error: error.stack }); «
});`,
      'The stack shows files, packages and sometimes even data. It belongs into the log. The client gets a short message and the id.'),
  ],
  'nd-i2': [
    pick('Sometimes money disappears. Why?', code`
await pool.query('BEGIN');
await pool.query('UPDATE accounts SET money = money - 10 WHERE id = 1');
await pool.query('UPDATE accounts SET money = money + 10 WHERE id = 2');
await pool.query('COMMIT');`,
      ['Each query can use another connection', 'The updates run at the same time', 'COMMIT comes before the updates', 'PostgreSQL rounds the numbers'],
      'A transaction belongs to one connection. Take one with `pool.connect()`, and use it for all four queries.'),
    line('After some failed queries, every request waits for ever. Which line does not run after an error?', code`
async function save(note) {
  const client = await pool.connect();
  await client.query('BEGIN');
  await client.query('INSERT INTO notes (title) VALUES ($1)', [note.title]);
  await client.query('COMMIT');
  client.release(); «
}`,
      'An error leaves the function, and the connection never goes back to the pool. Put `release` into a `finally`.'),
  ],
  'nd-4': [
    prints(code`
setTimeout(() => console.log('A'), 0);
Promise.resolve().then(() => console.log('B'));
queueMicrotask(() => console.log('C'));
console.log('D');`,
      'D\nB\nC\nA',
      'First the normal code, then the microtasks in their order, and then the timers, even with 0 milliseconds.'),
    prints(code`
async function run() {
  console.log(1);
  await null;
  console.log(2);
}
run();
console.log(3);`,
      '1\n3\n2',
      'An async function runs like any other until its first `await`. The rest waits until the normal code is finished.'),
    prints(code`
let stock = 1;
const pay = () => new Promise((done) => setTimeout(done, 10));

async function buy() {
  if (stock === 0) return;
  await pay();
  stock -= 1;
}
await Promise.all([buy(), buy()]);
console.log(stock);`,
      '-1',
      'Both check the stock before either has changed it. After an `await`, the world may be different, so check and change without one in between.'),
  ],
  'nd-3': [
    pick('The film has 2 GB. Ten people start it at the same time. How much memory does the server need?', code`
app.get('/film', async (req, res) => {
  const film = await readFile('film.mp4');
  res.end(film);
});`,
      ['About 20 GB', 'About 2 GB', 'About 200 MB', 'Almost nothing'],
      'Each request reads the whole file into memory. With `createReadStream`, it is always only a small piece.'),
    line('The disk is slow, and the memory fills up. Which line ignores that?', code`
const input = createReadStream('big.csv');
const output = createWriteStream('copy.csv');
for await (const chunk of input) {
  output.write(chunk); «
}
output.end();`,
      '`write` returns false when the other side cannot follow, and nobody looks at it. `pipeline(input, output)` waits by itself.'),
  ],
  'nd-a1': [
    pick('How can somebody become an admin?', code`
app.use((req, res, next) => {
  const token = req.get('Authorization').split(' ')[1];
  const body = JSON.parse(Buffer.from(token.split('.')[1], 'base64url'));
  req.isAdmin = body.admin;
  next();
});`,
      ['By writing a token of their own', 'By sending an old token twice', 'By leaving out the token', 'Only with the secret key'],
      'This only reads the token and never checks the signature. Use a function that checks it, such as `jwtVerify`.'),
    pick('Why is this not good enough for passwords?', code`
function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = createHash('sha256').update(salt + password).digest('hex');
  return salt + ':' + hash;
}`,
      ['SHA-256 is too fast', 'The salt is not secret', 'The hash can be turned back', 'SHA-256 is not random'],
      'A graphics card tries billions of SHA-256 hashes in a second. `scrypt` and `argon2` are slow on purpose. A salt does not have to be secret.'),
  ],
  'nd-5': [
    prints(code`
const job = { numbers: [1, 2] };
const inWorker = structuredClone(job); // what a worker receives
inWorker.numbers.push(3);
console.log(job.numbers.length);`,
      '2',
      'Messages between threads are copies. What the worker changes, you see only when it sends something back.'),
    typed('How many seconds does this take?', code`
// Calculates for one second, without waiting for anything
async function resize(image) {
  return calculate(image);
}

await Promise.all(tenImages.map(resize));`,
      ['10', '10 seconds'],
      '`async` does not make a second thread. The calculations run one after the other, and nobody else gets an answer. Use worker threads.'),
  ],
  'nd-6': [
    prints(code`
function double(value: number) {
  return value + value;
}
console.log(double('4' as any));`,
      '44',
      'Node.js only removes the types, and checks nothing. The two texts are joined. `tsc` would not help either, because `as any` switches it off.', 'ts'),
    line('The sum is wrong, but this test is green. Which line does not wait?', code`
test('adds two numbers later', () => {
  const expected = 4;
  const result = addLater(1, 2); // a promise for 3
  result.then((sum) => assert.equal(sum, expected)).catch(() => {}); «
});`,
      'The test ends before the check runs, and `catch` hides the failure. Write `assert.equal(await result, expected)`.'),
  ],
  'nd-a2': [
    pick('There is a mistake in the code, and the server answers with 500. What does the test say?', code`
test('Tom cannot read the list of Mia', async () => {
  const answer = await fetch(url + '/lists/1', { headers: as('tom') });
  assert.notEqual(answer.status, 200);
});`,
      ['It is green', 'It is red', 'It waits for ever', 'It is skipped'],
      '500 is not 200, so the test is happy. Check the answer that you expect: `assert.equal(answer.status, 404)`.'),
    line('Alone, each test file passes. Together, one fails with EADDRINUSE. Which line is the reason?', code`
before(async () => {
  await resetDatabase();
  server = createApp().listen(3000); «
  await once(server, 'listening');
});
after(() => server.close());`,
      'Test files run at the same time, and only one can have port 3000. With `listen(0)`, each server gets a free port.'),
  ],
  'nd-a3': [
    prints(code`
// LIMIT is not set
const settings = { limit: Number(process.env.LIMIT) };
console.log(settings.limit > 10, settings.limit < 10);`,
      'false false',
      '`Number(undefined)` is NaN, and every comparison with NaN is false. Check the settings when the server starts, and stop if one is missing.'),
  ],
  'nd-p1': [
    pick('The server stops between the two lines, and starts again. What happens?', code`
async function work(job) {
  await sendMoney(job.to, job.amount);
  await query('UPDATE jobs SET done = true WHERE id = $1', [job.id]);
}`,
      ['The money is sent twice', 'The money is never sent', 'The job is marked as done', 'The database undoes the payment'],
      'For the queue, the job is not done, so it runs again. Send the id of the job along, so that the bank recognises the second request.'),
    prints(code`
let wait = 100;
for (let attempt = 1; attempt <= 4; attempt += 1) {
  wait = Math.min(wait * 2, 500);
}
console.log(wait);`,
      '500',
      '200, 400, and then the limit: 500, 500. Without a limit, the pauses would soon last hours.'),
  ],
  'nd-p2': [
    pick('Somebody calls GET /prices from a terminal with curl. What happens?', code`
app.use(cors({ origin: 'https://shop.example' }));

app.get('/prices', (req, res) => {
  res.json(prices);
});`,
      ['The prices arrive', 'The answer is 403', 'The answer is empty', 'curl gets a redirect'],
      'CORS is a rule for browsers, and curl does not care. If the data is not for everybody, check who is asking.'),
    line('One person can fill up the memory of the server. Which line makes that easy?', code`
app.use(helmet());
app.use(rateLimit({ windowMs: 60_000, limit: 100 }));
app.use(express.json({ limit: '500mb' })); «
app.use('/api', routes);`,
      'A hundred requests with 500 MB each are 50 GB. The default is 100 KB, and that is enough for most APIs.'),
  ],
  'nd-7': [
    line('With every release, some requests fail. Which line comes too early?', code`
process.on('SIGTERM', async () => {
  console.log('Stopping');
  await pool.end(); «
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
});`,
      'Requests that are still running need the database. First stop taking new ones and finish the rest, and then close the pool.'),
    typed('The other server never answers. After how many seconds does `load` give up?', code`
async function load(url) {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      return await fetch(url, { signal: AbortSignal.timeout(2000) });
    } catch {
      // try again
    }
  }
  return null;
}`,
      ['6', '6 seconds'],
      'Three attempts with two seconds each. Somebody waits all this time, so think about the sum and not only about one attempt.'),
  ],
  'nd-8': [
    line('The memory grows with every request. Which line keeps things that nobody needs again?', code`
const cache = new Map();

app.get('/items/:id', async (req, res) => {
  const key = req.params.id + ':' + Date.now();
  const item = await loadItem(req.params.id);
  cache.set(key, item); «
  res.json(item);
});`,
      'Every key is new because of the time, so nothing is ever found again and nothing is removed. A cache needs a good key and a limit.'),
    prints(code`
import { EventEmitter } from 'node:events';

const bus = new EventEmitter();
let count = 0;
function openPage() {
  bus.on('news', () => { count += 1; });
}
openPage();
openPage();
openPage();
bus.emit('news');
console.log(count);`,
      '3',
      'Every call adds another listener, and none is removed. The same happens in a server that calls `on` for each request.'),
  ],
  'nd-p3': [
    line('A small change in the code installs all packages again. Which line comes too early?', code`
FROM node:26-slim
WORKDIR /app
COPY . . «
RUN npm ci --omit=dev
USER node
CMD ["node", "server.js"]`,
      'Docker starts again from the first layer that has changed. Copy only the two package files first, then install, and copy the code last.', { lang: 'dockerfile' }),
    pick('Is the password safe?', code`
FROM node:26-slim
WORKDIR /app
COPY . .
RUN npm ci --omit=dev && npm run build
RUN rm .env
CMD ["node", "server.js"]`,
      ['No, .env is still in a layer', 'No, rm does not work here', 'Yes, .env has been deleted', 'Yes, images are encrypted'],
      'Every line adds a layer, and `COPY` has put the file into one of them for ever. Name it in .dockerignore, so that it never gets in.', 'dockerfile'),
  ],
};
