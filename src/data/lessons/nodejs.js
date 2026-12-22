import { q, fill, js, terminal } from './helpers.js';

// The Node.js track, from the first server to production.
export const NODEJS_LESSONS = [
  {
    id: 'nd-b1', trackId: 'nodejs', tier: 'Beginner', minutes: 9,
    title: 'Your first server',
    summary: 'Start a program that waits for requests and answers them.',
    read: [
      'An app or a browser asks, and a server answers. A server is a normal program that keeps running, waits for requests and sends a response to each one. With Node.js you write it in JavaScript, the same language that runs in the browser.',
      { h: 'A request and a response', p: 'A request has a method, such as `GET` for reading or `POST` for sending something new, and a path, such as `/hello`. It can also carry headers with extra details, and a body with data. The response has a status code, headers and a body of its own. `200` means that it worked, `404` that there is nothing at this path, and `500` that the server has a problem.' },
      { h: 'Ports', p: 'One computer can run many servers. Each one listens on a port, which is simply a number. Your own computer is called `localhost`, so `http://localhost:3000` means "this computer, port 3000". If you see the error `EADDRINUSE`, another program already uses that port. Often it is an old version of your server in another terminal window.' },
      { h: 'Run it', p: 'Install Node.js from nodejs.org, and choose the version marked LTS, which gets fixes for years. Save the code as `server.mjs`, and start it with `node server.mjs`. The program does not end, because it is waiting for requests. Press Ctrl and C to stop it.' },
    ],
    code: `import { createServer } from 'node:http';

const server = createServer((req, res) => {
  console.log(req.method, req.url);

  if (req.method === 'GET' && req.url === '/hello') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Hello from Node.js' }));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ title: 'Not found' }));
});

server.listen(3000, () => {
  console.log('Open http://localhost:3000/hello');
});`,
    notes: [
      ['createServer((req, res) =>', 'This function runs once for every request. `req` is the question, and `res` is your answer.'],
      ["req.url === '/hello'", 'The path that somebody asked for.'],
      ["'Content-Type': 'application/json'", 'Tells the other side that the body is JSON.'],
      ['server.listen(3000', 'Starts to wait for requests on port 3000.'],
    ],
    keyPoints: ['A server is a program that waits for requests and answers them.', 'Every request needs exactly one response.', 'The status code tells the other side how it went.'],
    mistake: 'Changing the code and wondering why nothing happens. The running program still has the old code. Stop it and start it again, or use `node --watch server.mjs`, which restarts it whenever you save.',
    exercise: js('Write the brain of a small server. `handle(request)` gets an object such as `{ method: "GET", path: "/hello" }`, and returns `{ status, body }`. Answer `GET /hello` with 200 and `{ message: "Hello" }`. Answer any other method on `/hello` with 405 and `{ title: "Use GET" }`, and every other path with 404 and `{ title: "Not found" }`.', `function handle({ method, path }) {
  // your code here
}`, [
      ["handle({ method: 'GET', path: '/hello' })", { status: 200, body: { message: 'Hello' } }],
      ["handle({ method: 'POST', path: '/hello' })", { status: 405, body: { title: 'Use GET' } }],
      ["handle({ method: 'GET', path: '/nothing' })", { status: 404, body: { title: 'Not found' } }],
    ], `function handle({ method, path }) {
  if (path !== '/hello') return { status: 404, body: { title: 'Not found' } };
  if (method !== 'GET') return { status: 405, body: { title: 'Use GET' } };
  return { status: 200, body: { message: 'Hello' } };
}`, 'Check the path first, and then the method. Return early, and you need no else.'),
    questions: [
      q('What does a server do most of the time?', ['It waits for the next request', 'It draws the pages that people see', 'It looks for new visitors'], 'It works only when somebody asks for something. That is why one small server can look after many people.'),
      q('Somebody asks for a path that does not exist. Which status code should the server send?', ['404', '200', '500'], 'The server itself is fine, so 500 would be wrong. 404 says that there is nothing at this address.'),
      q('What does `localhost` mean?', ['The computer that the program runs on', 'The nearest server of your internet provider', 'A test server that comes with Node.js'], 'If an app on a phone asks for `localhost`, it asks the phone itself, and not your computer.'),
    ],
  },
  {
    id: 'nd-1', trackId: 'nodejs', tier: 'Beginner', minutes: 8,
    title: 'Modules and built-in tools',
    summary: 'Split code into files, and read, write and download without installing anything.',
    read: [
      'A program that is longer than a page gets split into files. In JavaScript, such a file is called a module. With `export` it offers something to other files, and with `import` they bring it in. Node.js uses the same words as the browser.',
      { h: 'Switch it on', p: 'Node.js is older than this standard, so you will still find code with `require(...)`. In a new project, write `"type": "module"` into `package.json`. Then all your `.js` files can use `import` and `export`, and also `await` outside of a function.' },
      { h: 'Look here before you install', p: 'Many things that needed a package a few years ago are now part of Node.js: `fetch` for requests, `node:fs/promises` for files, `node:crypto` for random values and `node:test` for tests. A name that starts with `node:` is always the built-in one, and never a package from somebody else.' },
      { h: 'Files without blocking', p: 'Use the functions from `node:fs/promises` together with `await`. While the disk works, Node.js can answer other people. The older functions that end in `Sync` stop everything until they are done. They are fine in a small script, and wrong in a server.' },
    ],
    code: `import { readFile, writeFile } from 'node:fs/promises';

// The file next to this program, wherever you start it from
const file = new URL('./config.json', import.meta.url);

const config = JSON.parse(await readFile(file, 'utf8'));
console.log('Loaded', config.name);

config.startedAt = new Date().toISOString();
await writeFile(file, JSON.stringify(config, null, 2));`,
    notes: [
      ["from 'node:fs/promises'", 'Built in, so there is nothing to install.'],
      ["new URL('./config.json', import.meta.url)", '`import.meta.url` is the address of this file, and the path starts from there.'],
      ["await readFile(file, 'utf8')", 'Reads the file as text. Modules can use `await` outside of a function.'],
      ['JSON.stringify(config, null, 2)', 'Turns the object into text, with two spaces for each level.'],
    ],
    keyPoints: ['Write `"type": "module"` into package.json.', 'Names with `node:` are built in.', 'In a server, never use functions that end in `Sync`.'],
    mistake: 'Writing `readFile("./config.json")`, and then starting the program from another folder. Such a path begins where you run the command, and not where the file is. Use `new URL("./config.json", import.meta.url)` instead.',
    exercise: fill('Count how often a program was started.', `import { ⟦readFile⟧, writeFile } from '⟦node:⟧fs/promises';

const file = new ⟦URL⟧('./starts.json', ⟦import.meta.url⟧);
const starts = JSON.⟦parse⟧(⟦await⟧ readFile(file, 'utf8'));

starts.count += 1;
await writeFile(file, JSON.⟦stringify⟧(starts));`, 'You read text and need an object. Later you have an object and need text.'),
    questions: [
      q('How do you tell Node.js that your .js files use import and export?', ['With "type": "module" in package.json', 'With "use module" at the top of each file', 'By putting them into a folder called esm'], 'For a single file without a package.json, you can also use the ending `.mjs`.'),
      q('What does `node:` in front of a name mean?', ['The module is part of Node.js', 'The module is still an experiment', 'The module runs in the browser too'], 'It can never be confused with a package from npm that has a similar name.'),
      q('Why is `readFileSync` a bad choice in a server?', ['Nobody else gets an answer while it reads', 'It cannot read files with JSON', 'It loads the file from the internet'], 'It blocks the only thread that runs your JavaScript. The version with `await` does not.'),
    ],
  },
  {
    id: 'nd-b2', trackId: 'nodejs', tier: 'Beginner', minutes: 9, lang: 'json',
    title: 'Packages, scripts and settings',
    summary: 'Use code from other people safely, and keep passwords out of your own.',
    read: [
      'Nobody writes everything from scratch. npm comes with Node.js and gives you access to millions of packages. The file `package.json` describes your project: its name, the packages it needs and the commands that you run again and again.',
      { h: 'What ^5.3.0 means', p: 'A version has three numbers. The last one goes up for fixes, the middle one for new features, and the first one when something may stop working. The `^` accepts every newer version with the same first number. The file `package-lock.json` records exactly which versions you got. Commit both files, so that your team and your server use the same ones.' },
      { h: 'npm install or npm ci', p: '`npm install` adds packages and updates the lock file. `npm ci` installs exactly what the lock file says, and stops if the two files do not match. Use it on servers and in GitHub Actions.' },
      { h: 'Settings live outside the code', p: 'The address of the database is different on your computer and on the server, and the password must not be in Git. So read such values from the environment, for example with `process.env.DATABASE_URL`. On your own computer, keep them in a file called `.env`, and start Node.js with `--env-file=.env`. Add `.env` to `.gitignore` before your first commit. In production, you enter the values at your hosting company.' },
      { h: 'Every package is a risk', p: 'A package runs with the same rights as your own code. Before you add one, look at when it was last updated, how many people use it and what else it brings along. `npm audit` shows known security problems. And check first whether Node.js already has what you need.' },
    ],
    code: `{
  "name": "shopping-api",
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "dev": "node --watch --env-file=.env server.js",
    "start": "node server.js",
    "test": "node --test"
  },
  "dependencies": {
    "express": "^5.3.0"
  }
}`,
    notes: [
      ['"type": "module"', 'Your `.js` files can use `import` and `export`.'],
      ['"engines"', 'Tells people and hosting companies which version of Node.js you need.'],
      ['--watch --env-file=.env', 'Restarts when you save a file, and reads the settings from `.env`.'],
      ['"express": "^5.3.0"', 'Version 5.3.0 or newer, but not version 6.'],
    ],
    keyPoints: ['Commit package.json and package-lock.json.', 'Use `npm ci` wherever nobody is watching.', 'Settings and passwords come from the environment.'],
    mistake: 'Committing the `.env` file. Deleting it later does not help, because it stays in the history of the repository. If it happens, change every password in it at once.',
    exercise: terminal('Set up a new project, from an empty folder to a running server.', [
      ['Create a package.json with the default answers', '^npm init (-y|--yes)$', 'Wrote to /home/you/shopping-api/package.json', 'npm init -y'],
      ['Set "type" to "module", so that you can use import', '^npm pkg set type=["\']?module["\']?$', '', 'npm pkg set type=module'],
      ['Install Express', '^npm (install|i|add) express(@latest|@5)?$', 'added 65 packages, and audited 66 packages in 2s\n\nfound 0 vulnerabilities', 'npm install express'],
      ['Start the script called "dev"', '^npm run dev$', '> node --watch --env-file=.env server.js\n\nListening on port 3000', 'npm run dev'],
      ['Look for known security problems', '^npm audit$', 'found 0 vulnerabilities', 'npm audit'],
      ['On the server: install exactly what the lock file says', '^npm ci$', 'added 65 packages, and audited 66 packages in 1s', 'npm ci'],
    ]),
    questions: [
      q('Your package.json says `"express": "^5.3.0"`. Which version may npm install?', ['5.4.1', '6.0.0', '5.2.9'], 'The first number has to stay the same, and the rest may only be newer.'),
      q('Where does the password of the database belong?', ['In an environment variable on each computer', 'In package.json, next to the packages', 'In a file that you commit to a private repository'], 'Everyone with access to the repository could read it, today and in the history.'),
      q('Why do you commit package-lock.json?', ['So that everyone installs the same versions', 'So that npm can find the packages', 'So that the packages take up less space'], 'Without it, two people can get different versions, and a bug appears for only one of them.'),
    ],
  },
  {
    id: 'nd-2', trackId: 'nodejs', tier: 'Beginner', minutes: 8,
    title: 'Async, await and error handling',
    summary: 'Wait for several things at once, and decide what happens when one of them fails.',
    read: [
      'Waiting is what a server does most: for the database, for a file or for another server. With `await`, such code is easy to read, because each line waits for the one before. But it also makes it easy to wait for too long.',
      { h: 'One after the other, or together', p: 'Two requests of 300 ms take 600 ms if you wait for one after the other. If the second does not need the result of the first, start both and wait for them with `Promise.all`. Then it takes only as long as the slowest one: 300 ms.' },
      { h: 'When one of them fails', p: '`Promise.all` fails as soon as one part fails. That is right when you need all of them. `Promise.allSettled` waits for all, and tells you for each one whether it has worked. That is right when you can use a part of the results.' },
      { h: 'Catch errors where you can help', p: 'When something goes wrong, `await` throws. Use `try` and `catch` only where you can do something useful, such as trying again or using an older value. Let all other errors travel up. In a server, the error handler catches them at the end.' },
    ],
    code: `const API = 'https://api.example.com';

async function get(path) {
  const response = await fetch(API + path);
  if (!response.ok) throw new Error(\`\${path} answered \${response.status}\`);
  return response.json();
}

export async function loadDashboard(userId) {
  const [profile, lists] = await Promise.all([
    get(\`/users/\${userId}\`),
    get(\`/users/\${userId}/lists\`),
  ]);
  return { profile, lists };
}`,
    notes: [
      ['if (!response.ok) throw', '`fetch` does not throw after a 404 or a 500, so check it yourself.'],
      ['await Promise.all([', 'Both requests start at once.'],
      ['const [profile, lists]', 'The results come back in the same order.'],
    ],
    keyPoints: ['Start what does not depend on each other at the same time.', '`Promise.all` needs all of them, and `Promise.allSettled` takes what it gets.', 'Check `response.ok` after every `fetch`.'],
    mistake: 'Using `await` in a loop over 50 items that do not depend on each other. All the waiting times add up. Collect the promises in an array, and wait for them together.',
    exercise: js('Write `loadAll(loaders)`. It runs all the functions in parallel and returns only the results that succeeded.', `const loadAll = async (loaders) => {
  // your code here
};`, [
      ['await loadAll([async () => 1, async () => 2])', [1, 2]],
      ["await loadAll([async () => 1, async () => { throw new Error('x'); }, async () => 3])", [1, 3]],
    ], `const loadAll = async (loaders) => {
  const results = await Promise.allSettled(loaders.map((load) => load()));
  return results
    .filter((r) => r.status === 'fulfilled')
    .map((r) => r.value);
};`, 'Promise.allSettled waits for all of them and never rejects.'),
    questions: [
      q('Three requests take 100, 200 and 300 ms, and do not depend on each other. How long does `Promise.all` take?', ['About 300 ms', 'About 600 ms', 'About 100 ms'], 'All three start at once, so you wait only for the slowest.'),
      q('You want all results, even if some requests fail. Which method do you use?', ['Promise.allSettled()', 'Promise.all()', 'Promise.race()'], 'It reports the status of each promise instead of stopping at the first failure.'),
      q('What happens to a rejected promise that nobody handles in Node.js?', ['The process ends with an error', 'It is ignored without a message', 'It is tried again after a moment'], 'So always use `await`, or add a `catch`.'),
    ],
  },
  {
    id: 'nd-b3', trackId: 'nodejs', tier: 'Beginner', minutes: 10,
    title: 'Routes with Express',
    summary: 'Give each address its own function, and read what people send.',
    read: [
      'With `node:http` alone, you soon have a long chain of `if` statements. Express, a small and very popular framework, sorts the requests for you. You say which method and which path belong to which function.',
      { h: 'Four places for data', p: 'Data can arrive in four places. `req.params` has the parts of the path, so `/items/:id` gives you `req.params.id`. `req.query` has what follows the question mark, as in `/items?done=true`. `req.body` has the JSON that was sent, and `req.get("Authorization")` reads a header. Everything from the path and the query is text, so `req.params.id` is `"7"` and not `7`.' },
      { h: 'Middleware', p: 'Between the request and your route, you can put functions that run for every request. They are called middleware. `express.json()` is one of them: it reads the body and turns the JSON into an object. Each function either answers the request or calls `next()` to pass it on. They run from top to bottom, so the order matters.' },
      { h: 'Methods say what you want', p: 'Use the same path with different methods. `GET /items` reads the list, `POST /items` adds something, `PATCH /items/7` changes a part of it, and `DELETE /items/7` removes it. Answer with the code that fits: 200 for success, 201 when something new was created, and 204 when there is nothing to send back.' },
    ],
    code: `import express from 'express';

const app = express();
app.use(express.json());

const items = [{ id: 1, name: 'Milk', done: false }];

app.get('/items', (req, res) => {
  res.json({ items });
});

app.get('/items/:id', (req, res) => {
  const item = items.find((i) => i.id === Number(req.params.id));
  if (!item) return res.status(404).json({ title: 'No such item' });
  res.json(item);
});

app.post('/items', (req, res) => {
  const item = { id: items.length + 1, name: req.body.name, done: false };
  items.push(item);
  res.status(201).json(item);
});

app.listen(3000);`,
    notes: [
      ['app.use(express.json())', 'Reads JSON from the body of every request. It must come before the routes.'],
      ["app.get('/items/:id'", 'The colon marks a part of the path that can be anything.'],
      ['Number(req.params.id)', 'Turns the text from the address into a number, so that `===` can compare it.'],
      ['res.status(201).json(item)', 'Sets the status code and sends the object as JSON.'],
    ],
    keyPoints: ['A route is a method, a path and a function.', 'Middleware runs before the routes, from top to bottom.', 'Values from the address are always text.'],
    mistake: 'Sending two answers. After `res.status(404).json(...)` the function goes on, and the next `res.json` fails with "Cannot set headers after they are sent to the client". Write `return` in front of the early answer.',
    exercise: fill('Add a route that changes an item.', `app.⟦patch⟧('/items/⟦:id⟧', (req, res) => {
  const item = items.find((i) => i.id === ⟦Number⟧(req.params.id));
  if (!item) ⟦return⟧ res.status(⟦404⟧).json({ title: 'No such item' });

  item.done = req.⟦body⟧.done;
  res.json(item);
});`, 'The method for changing a part of something is PATCH.'),
    questions: [
      q('Somebody opens `/items/7`. What is `req.params.id`?', ['The text "7"', 'The number 7', 'The item with the id 7'], 'Everything in an address is text. Use `Number(...)` before you compare it with a number.'),
      q('`req.body` is undefined, although the app sends JSON. What is probably missing?', ['app.use(express.json()) above the routes', 'A GET route for the same path', 'A second call of app.listen()'], 'Without this middleware, nobody reads the body. The request also needs the header `Content-Type: application/json`.'),
      q('Which status code fits best after you have created an item?', ['201', '200', '302'], '200 would not be wrong, but 201 says exactly what happened: something new exists now.'),
    ],
  },
  {
    id: 'nd-i1', trackId: 'nodejs', tier: 'Intermediate', minutes: 10,
    title: 'Check the input, handle the errors',
    summary: 'Refuse bad data at the door, and answer every problem in the same way.',
    read: [
      'Your app checks the form, so why check it again on the server? Because anyone can send a request without your app. A server cannot trust anything that arrives from outside. Check it once, at the door, and the rest of your code can rely on it.',
      { h: 'Describe what you expect', p: 'With a library such as Zod, you describe the shape of good data. `NewItem.parse(input)` returns a clean copy with only the fields that you listed, or it throws an error that says what is wrong with which field. Unknown fields are dropped. That protects you from people who add `"isAdmin": true` and hope that you save it.' },
      { h: 'One place for errors', p: 'In Express, a function with four parameters handles errors. Put it after all routes. When a route throws, or when its promise fails, Express 5 sends the error there by itself. The routes stay short, and every error leaves your server in the same format.' },
      { h: 'Whose fault is it?', p: 'If the request was wrong, answer with a code from 400 to 499 and say what to change. If your server failed, answer with 500, use a short general sentence, and write the details into your log. Never send a stack trace to the outside. It helps attackers, and nobody else.' },
      { h: 'A standard format', p: 'The standard RFC 9457 describes a format for errors in HTTP APIs, called problem details. It has a `title`, a `status`, a `detail` and room for fields of your own. Spring Boot uses it too, so an app can treat errors from both servers in the same way.' },
    ],
    code: `import express from 'express';
import { z } from 'zod';

const NewItem = z.object({
  name: z.string().trim().min(1).max(100),
  quantity: z.int().min(1).max(99).default(1),
});

export function createApp({ items }) {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.post('/items', async (req, res) => {
    const input = NewItem.parse(req.body);
    res.status(201).json(await items.add(input));
  });

  app.use((error, req, res, next) => {
    if (error instanceof z.ZodError) {
      const { fieldErrors } = z.flattenError(error);
      const title = 'Check your input';
      return res.status(400).json({ title, errors: fieldErrors });
    }

    // Broken JSON already has the status 400
    const status = error.status ?? 500;
    if (status >= 500) console.error(error);
    const title = status < 500 ? 'Bad request' : 'Something went wrong';
    res.status(status).json({ title });
  });

  return app;
}`,
    notes: [
      ['z.string().trim().min(1).max(100)', 'Removes spaces at both ends, and then checks the length.'],
      ['.default(1)', 'Used when the field was not sent.'],
      ['NewItem.parse(req.body)', 'Returns clean data, or throws. Everything after this line can trust `input`.'],
      ['(error, req, res, next)', 'Four parameters tell Express that this function handles errors.'],
    ],
    keyPoints: ['Check everything that comes from outside, once, at the door.', 'Codes from 400 blame the request, and codes from 500 blame the server.', 'Details go into the log, and not to the client.'],
    mistake: 'Saving `req.body` as it is. Then the client decides which columns are written, including the ones that you never meant to open.',
    exercise: js('Write the check yourself, without a library. `checkItem(input)` returns `{ ok: true, item }` with a clean item, or `{ ok: false, errors }` with the names of the wrong fields. The name must have 1 to 100 characters after trimming. The quantity must be a whole number from 1 to 99, and it is 1 when it is missing.', `function checkItem(input) {
  const errors = [];
  // your code here
}`, [
      ["checkItem({ name: '  Milk ' })", { ok: true, item: { name: 'Milk', quantity: 1 } }],
      ["checkItem({ name: 'Milk', quantity: 2, isAdmin: true })", { ok: true, item: { name: 'Milk', quantity: 2 } }],
      ["checkItem({ name: '   ' })", { ok: false, errors: ['name'] }],
      ['checkItem({ name: 5, quantity: 1.5 })', { ok: false, errors: ['name', 'quantity'] }],
    ], `function checkItem(input) {
  const errors = [];
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const quantity = input.quantity ?? 1;

  if (name.length < 1 || name.length > 100) errors.push('name');
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) errors.push('quantity');

  return errors.length > 0 ? { ok: false, errors } : { ok: true, item: { name, quantity } };
}`, 'Build a new object from the two fields that you know. Then isAdmin cannot slip through.'),
    questions: [
      q('Your app already checks the form. Why must the server check the input again?', ['Anyone can send a request without your app', 'Apps cannot check text correctly', 'The server would refuse to start without it'], 'A request can be written by hand in a minute. Only the server can protect your data.'),
      q('An async route in Express 5 throws an error. What happens?', ['Express passes it to the error handler', 'The server stops at once', 'The client waits until it gives up'], 'In Express 4 you had to catch it yourself and call `next(error)`. You will still see that in older code.'),
      q('The database is down. What should the client see?', ['A 500 with a short, general message', 'A 400 with a list of wrong fields', 'The full error with its stack trace'], 'The client did nothing wrong and cannot fix it. You find the details in your log.'),
    ],
  },
  {
    id: 'nd-i2', trackId: 'nodejs', tier: 'Intermediate', minutes: 11,
    title: 'Save data in PostgreSQL',
    summary: 'Ask a real database from Node.js, with a pool, parameters and transactions.',
    read: [
      'A list in a variable is gone as soon as the server restarts. A database keeps it. This lesson connects Node.js to PostgreSQL with the package `pg`. If SQL is new for you, read the lessons "Databases: tables, keys and joins" and "Databases: speed and safety" in the Senior skills track first.',
      { h: 'A pool of connections', p: 'Opening a connection takes time, and a database allows only a limited number of them. A pool opens a few and lends them out. Create one pool when the server starts, and use it everywhere. `pool.query(...)` borrows a connection, runs one statement and gives the connection back.' },
      { h: 'Values never go into the text', p: 'Write `$1` and `$2` where values belong, and pass the values separately. The database then knows what is a command and what is only data. If you glue the text together yourself, somebody can type a piece of SQL into your form, and your database runs it. This attack is called SQL injection.' },
      { h: 'Several steps, all or nothing', p: 'All steps of a transaction must use the same connection. So take a client from the pool, send `BEGIN`, do the work and send `COMMIT`. If something fails, send `ROLLBACK`. Always give the client back in `finally`. If you forget it, the pool runs empty after a while, and your server stops answering.' },
      { h: 'Tables change too', p: 'Keep every change to your tables in a numbered file, such as `003_add_quantity.sql`, and commit it together with the code that needs it. A migration tool runs the new files in order and remembers which ones are done. Every copy of your database then has the same tables.' },
    ],
    code: `import pg from 'pg';

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
});

// A waiting connection can break. Without this, that would end your server.
pool.on('error', (error) => console.error('Lost a connection', error));

export async function listItems(listId) {
  const { rows } = await pool.query(
    'SELECT id, name, done FROM items WHERE list_id = $1 ORDER BY created_at',
    [listId]
  );
  return rows;
}

export async function moveItem(itemId, listId, userId) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(
      'UPDATE items SET list_id = $2 WHERE id = $1',
      [itemId, listId]
    );
    await client.query(
      'INSERT INTO moves (item_id, user_id) VALUES ($1, $2)',
      [itemId, userId]
    );
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}`,
    notes: [
      ['max: 10', 'At most ten connections at the same time. Further requests wait until one is free.'],
      ['WHERE list_id = $1', 'The first value from the array goes here, safely.'],
      ['await pool.connect()', 'Borrows one connection for all steps of the transaction.'],
      ['client.release()', 'Gives it back, whether the steps worked or not.'],
    ],
    keyPoints: ['Create one pool, and share it.', 'Pass values as parameters, always.', 'Give a borrowed client back in `finally`.'],
    mistake: 'Adding 1 to a `COUNT(*)`, and getting "51" instead of 6. PostgreSQL counts with numbers that can be larger than JavaScript can hold, so `pg` hands them over as text. Convert them with `Number(rows[0].count)`.',
    exercise: fill('Write a function that adds an item and returns the new row.', `export async function addItem(listId, name) {
  const { ⟦rows⟧ } = await ⟦pool⟧.query(
    'INSERT INTO items (list_id, name) VALUES (⟦$1⟧, ⟦$2⟧) ⟦RETURNING⟧ id, name, done',
    [⟦listId, name⟧]
  );
  return rows[⟦0⟧];
}`, 'RETURNING makes an INSERT answer with the new row, like a SELECT.'),
    questions: [
      q('Why do you use a pool instead of a new connection for each request?', ['Opening a connection is slow, and their number is limited', 'A pool saves the results of your queries', 'PostgreSQL accepts queries only from a pool'], 'The pool keeps a few connections open and lends them out again and again.'),
      q('Which query is safe?', ["query('... WHERE name = $1', [name])", "query('... WHERE name = ' + name)", "query(`... WHERE name = '${name}'`)"], 'Only in the first one do the command and the value travel separately. The other two let a visitor write SQL.'),
      q('Your server answers for an hour. Then every request that needs the database hangs. What is a likely reason?', ['Borrowed clients are never given back', 'The pool has too many connections', 'The table has no primary key'], 'Each forgotten `release()` makes the pool one connection smaller, until none is left.'),
    ],
  },
  {
    id: 'nd-4', trackId: 'nodejs', tier: 'Intermediate', minutes: 9, runnable: true, lang: 'js',
    title: 'The event loop and microtasks',
    summary: 'Know what runs when, and never keep everybody waiting.',
    read: [
      'Node.js runs your JavaScript in a single thread. It can still look after thousands of people, because it does not stand still while it waits. It starts a query, goes on with other work, and comes back when the result is there. The part that decides what comes next is called the event loop.',
      { h: 'The order', p: 'First, the current piece of code runs to its end. Nothing can interrupt it. Then come all finished promises, the so-called microtasks. Only after that does the loop move on to timers, to the network and to files.' },
      { h: 'Never block the loop', p: 'A calculation of three seconds stops everybody for three seconds. Typical reasons are a huge `JSON.parse`, sorting a million rows and slow regular expressions. Split such work into small parts, or give it to another thread, as in the lesson on worker threads.' },
      { h: 'Safe between two awaits', p: 'Your code can be interrupted only at an `await`. Up to there, no other request can change your variables. After it, everything may have changed. So do not check something before an `await` and rely on it afterwards. Let the database check and change in one step.' },
    ],
    code: `console.log('1: normal code');
setTimeout(() => console.log('4: timer'), 0);
Promise.resolve().then(() => console.log('3: promise'));
console.log('2: normal code');
// The numbers show the real order: 1, 2, 3, 4`,
    notes: [
      ['setTimeout(', 'Waits for its turn, even with 0 milliseconds.'],
      ['Promise.resolve().then(', 'Goes to the microtasks, which are all done before the next timer.'],
    ],
    keyPoints: ['Normal code first, then promises, then timers.', 'One slow calculation stops everybody.', 'After an `await`, the world may have changed.'],
    mistake: 'Believing that `setTimeout(fn, 0)` runs immediately. It waits for all running code and for all finished promises.',
    exercise: js('Return the order in which these run, as an array of the letters. Replace the empty array with your prediction for: `console.log("A"); setTimeout(() => console.log("B"), 0); Promise.resolve().then(() => console.log("C")); console.log("D");`', 'const order = () => [];', [
      ['order()', ['A', 'D', 'C', 'B']],
    ], "const order = () => ['A', 'D', 'C', 'B'];", 'Normal code first, then promise callbacks, then timers.'),
    questions: [
      q('Which of these runs first after the current code has finished?', ['The callback of a finished promise', 'setTimeout(..., 0)', 'setImmediate()'], 'All microtasks are done before the event loop moves on to timers.'),
      q('A loop runs for 3 seconds without a break. What happens to other requests?', ['They wait until it is finished', 'They run on another thread', 'They are rejected at once'], 'One thread runs all your JavaScript, so nothing else can happen meanwhile.'),
      q('How can one thread look after thousands of connections?', ['It works on others while one is waiting', 'It gives each connection its own copy', 'It answers them strictly one after the other'], 'Most of the time, a request waits for a database or for the network. In that time, the thread is free.'),
    ],
  },
  {
    id: 'nd-3', trackId: 'nodejs', tier: 'Intermediate', minutes: 10,
    title: 'Streams and backpressure',
    summary: 'Handle files of any size with a small amount of memory.',
    read: [
      'Somebody uploads a video of 2 GB. If your server first reads it into memory, a few such people are enough to bring it down. A stream handles the data in small pieces. One piece arrives, is processed and is gone before the next one comes.',
      { h: 'Read, change, write', p: 'A stream reads, like a file or a request, or it writes, like another file or a response. Some do both and change the data on the way, for example `createGzip()`. You connect them like pipes: what comes out of one goes into the next.' },
      { h: 'When the writer is slower', p: 'A disk can read faster than a phone can receive. Without a rule, the data would pile up in memory. Streams have such a rule, called backpressure. The writer says "wait", and the reader stops until there is room again.' },
      { h: 'Connect them with pipeline', p: '`pipeline` connects the streams, passes on every error and closes all of them at the end. The older `.pipe()` does not pass errors on. After a broken connection, files then stay open, until the server cannot open any more.' },
    ],
    code: `import { createReadStream, createWriteStream } from 'node:fs';
import { createGzip } from 'node:zlib';
import { pipeline } from 'node:stream/promises';

await pipeline(
  createReadStream('huge-log.txt'),
  createGzip(),
  createWriteStream('huge-log.txt.gz')
);`,
    notes: [
      ["createReadStream('huge-log.txt')", 'Reads the file in small pieces.'],
      ['createGzip()', 'Compresses each piece as it passes through.'],
      ['await pipeline(', 'Connects them, waits for the end, and stops everything cleanly after an error.'],
    ],
    insight: 'A request and a response in a server are streams too. So you can send an upload straight to a file, or a file straight to the visitor.',
    keyPoints: ['The use of memory stays the same for 1 MB and for 100 GB.', 'Always connect streams with `pipeline`.', 'Backpressure lets the slowest part set the speed.'],
    mistake: 'Reading a whole upload into memory. It works in your test with a small file, and fails with the first large one.',
    exercise: fill('Save an uploaded photo without loading it into memory.', `import { ⟦createWriteStream⟧ } from 'node:fs';
import { pipeline } from 'node:stream/⟦promises⟧';

app.post('/photos', async (req, res) => {
  const id = crypto.randomUUID(); // never use a name from outside

  await ⟦pipeline⟧(⟦req⟧, createWriteStream(\`uploads/\${id}.jpg\`));
  res.⟦status⟧(201).json({ id });
});`, 'The request itself is the stream that you read from.'),
    questions: [
      q('Why is `pipeline()` better than `.pipe()`?', ['It passes errors on and closes all streams', 'It reads the whole file into memory first', 'It also works without Node.js'], 'With `.pipe()`, an error in one stream does not close the others, which can leave files open.'),
      q('Why do you stream a file of 5 GB instead of reading it at once?', ['Only a small part is in memory at any time', 'The file becomes smaller', 'It needs no error handling'], 'Reading it whole could use up all the memory of the server.'),
      q('What is backpressure?', ['The slow receiver tells the sender to wait', 'The system refuses to open more files', 'The network drops some of the packets'], 'Without it, data piles up in memory.'),
    ],
  },
  {
    id: 'nd-a1', trackId: 'nodejs', tier: 'Advanced', minutes: 12,
    title: 'Passwords and tokens',
    summary: 'Store passwords that nobody can read, and recognise people on every request.',
    read: [
      'Signing in answers one question: who is asking? It has two parts. First, people prove who they are, for example with a password. After that, each request carries a proof, so that nobody has to type the password again.',
      { h: 'Never store a password', p: 'Store a hash instead: the result of a calculation that cannot be turned back. Normal hashes such as SHA-256 are wrong for this, because they are fast, and an attacker can try billions of passwords per second. Argon2id is made to be slow and to use a lot of memory. Add a random salt for each person, so that two people with the same password get different hashes.' },
      { h: 'Sessions or tokens', p: 'With a session, the server stores "session 8f2 belongs to Mia", and the browser keeps only the number, in a cookie. You can end it at any time. With a signed token, called a JWT, the user id is in the token itself, and the signature proves that your server wrote it. Any of your servers can check it without a database, but you cannot easily take it back. Websites usually use sessions. Apps often use tokens that are valid for a few minutes.' },
      { h: 'A token can be read', p: 'A JWT is signed, but not encrypted. Everyone who has it can read what is inside, so never put secrets in it. And whoever has it is treated as that user. That is why tokens travel only over HTTPS, and why they expire soon.' },
      { h: 'Do you have to build this?', p: 'Often not. Forgotten passwords, email confirmation, sign-in in two steps and passkeys are a lot of work. Libraries and sign-in services do all of this for you. You still need the ideas in this lesson, because your server has to check the result on every request.' },
    ],
    insight: 'The numbers in the example, 19 MB of memory and two passes, are the smallest that the password guide of OWASP recommends for Argon2id. `argon2` is part of Node.js from version 24.7. In older versions, use `scrypt`.',
    code: `import { argon2, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { jwtVerify } from 'jose';

const argon = promisify(argon2);
const settings = { memory: 19_456, passes: 2, parallelism: 1, tagLength: 32 };

function hash(password, salt) {
  return argon('argon2id', { ...settings, message: password, nonce: salt });
}

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await hash(password, salt);
  return \`\${salt.toString('hex')}:\${key.toString('hex')}\`;
}

export async function isRightPassword(password, saved) {
  const [salt, key] = saved.split(':').map((x) => Buffer.from(x, 'hex'));
  const typed = await hash(password, salt);
  return timingSafeEqual(typed, key);
}

const secret = new TextEncoder().encode(process.env.TOKEN_SECRET);

export async function requireUser(req, res, next) {
  const token = req.get('Authorization')?.replace('Bearer ', '') ?? '';
  try {
    const { payload } = await jwtVerify(token, secret, {
      issuer: 'shopping-api',
    });
    req.userId = payload.sub;
  } catch {
    return res.status(401).json({ title: 'Please sign in' });
  }
  next();
}`,
    notes: [
      ['randomBytes(16)', 'A new salt for each password. It is not secret, so it is stored next to the hash.'],
      ['timingSafeEqual(typed, key)', 'Always takes the same time, so an attacker learns nothing from how long the answer takes.'],
      ['await jwtVerify(', 'Checks the signature, the expiry date and the issuer. It throws if anything is wrong.'],
      ['req.userId = payload.sub', '`sub` is short for subject: the person this token is about.'],
    ],
    keyPoints: ['Store a slow, salted hash, and never the password.', 'A token is readable, so put nothing secret in it.', 'Check the signature, the issuer and the expiry of every token.'],
    mistake: 'Answering "This email does not exist" when somebody signs in. It tells an attacker which people have an account. Say "Email or password is wrong" in both cases.',
    exercise: js('A library has already checked the signature and gives you the content of a token. Write `userFrom(token, now)`. It returns the user id in `sub`, or `null` if the signature is not valid, if the issuer is not `"shopping-api"`, if the token has expired, or if there is no token. `exp` is the second from which the token is no longer valid.', `function userFrom(token, now) {
  // your code here
}`, [
      ["userFrom({ valid: true, iss: 'shopping-api', sub: 'mia', exp: 1000 }, 999)", 'mia'],
      ["userFrom({ valid: true, iss: 'shopping-api', sub: 'mia', exp: 1000 }, 1000)", null],
      ["userFrom({ valid: true, iss: 'other-api', sub: 'mia', exp: 1000 }, 10)", null],
      ["userFrom({ valid: false, iss: 'shopping-api', sub: 'mia', exp: 1000 }, 10)", null],
      ['userFrom(undefined, 10)', null],
    ], `function userFrom(token, now) {
  if (!token?.valid) return null;
  if (token.iss !== 'shopping-api') return null;
  if (now >= token.exp) return null;
  return token.sub;
}`, 'Return null for each problem, one line at a time. What is left at the end is a good token.'),
    questions: [
      q('Why is SHA-256 a bad choice for passwords?', ['It is fast, so an attacker can try billions of passwords', 'Its result can be turned back into the password', 'It gives a different result every time'], 'A hash for passwords should be slow and use a lot of memory. That hardly matters for one sign-in, and very much for billions of guesses.'),
      q('What can somebody do who gets hold of a valid JWT?', ['Read it, and act as that user until it expires', 'Read it, but use it only on the same device', 'Nothing, because it is encrypted'], 'That is why it should expire after a few minutes, and travel only over HTTPS.'),
      q('What is the advantage of a session over a signed token?', ['You can end it at once', 'It works without a database', 'It needs no cookie'], 'You delete the session on the server, and it is over. A signed token stays valid until it expires.'),
    ],
  },
  {
    id: 'nd-5', trackId: 'nodejs', tier: 'Advanced', minutes: 10,
    title: 'Worker threads for heavy calculation',
    summary: 'Move long calculations out of the way, so that everybody else still gets an answer.',
    read: [
      'Waiting does not block Node.js, but calculating does. If your server scales photos, creates PDF files or reads a table with a million rows, nobody else gets an answer during that time. A worker is a second thread with its own memory. It does such work next to the main thread.',
      { h: 'Messages, not shared variables', p: 'The main thread and the worker cannot see each other\'s variables. They send messages. The data is copied, so a very large object takes time to send. Send the name of a file instead, and let the worker read it.' },
      { h: 'Keep a few, and use them again', p: 'Starting a worker takes time and memory. In a server, start about as many as the computer has processors, and give them one task after the other. A library such as Piscina looks after such a pool for you.' },
      { h: 'When you do not need them', p: 'Queries, files and requests to other servers do not need a worker. Node.js only waits for them, and that costs nothing. And if a task may take a minute, a job in a queue is the better choice, because it survives a restart.' },
    ],
    files: [
      {
        name: 'jobs.js', lang: 'js',
        code: `import { Worker } from 'node:worker_threads';

export function runInWorker(input) {
  return new Promise((resolve, reject) => {
    const file = new URL('./worker.js', import.meta.url);
    const worker = new Worker(file, { workerData: input });
    worker.on('message', resolve);
    worker.on('error', reject);
  });
}

// In a route: const result = await runInWorker({ upTo: 5_000_000 });`,
        notes: [
          ["new URL('./worker.js', import.meta.url)", 'Finds the file next to this one, wherever you start the program from.'],
          ['workerData: input', 'The worker gets a copy of the input.'],
          ["worker.on('error', reject)", 'If the worker crashes, the promise fails in the normal way.'],
        ],
      },
      {
        name: 'worker.js', lang: 'js',
        code: `import { parentPort, workerData } from 'node:worker_threads';

// Counts prime numbers. In the main thread, this would block everybody.
let count = 0;
for (let n = 2; n <= workerData.upTo; n += 1) {
  let isPrime = true;
  for (let d = 2; d * d <= n; d += 1) {
    if (n % d === 0) {
      isPrime = false;
      break;
    }
  }
  if (isPrime) count += 1;
}

parentPort.postMessage(count);`,
        notes: [
          ['workerData.upTo', 'The input from the main thread.'],
          ['parentPort.postMessage(count)', 'Sends the result back. After that, the worker has nothing to do and ends.'],
        ],
      },
    ],
    keyPoints: ['Workers are for calculating, and not for waiting.', 'They exchange messages, and the data is copied.', 'Use a small pool, and not a new worker for each request.'],
    mistake: 'Starting a new worker for every request. Under load, hundreds of them fight for a few processors, and everything becomes slower than before.',
    exercise: fill('Connect the two files.', `// worker.js
import { ⟦parentPort⟧, workerData } from 'node:worker_threads';

let sum = 0;
for (let i = 0; i < ⟦workerData⟧.count; i += 1) sum += Math.sqrt(i);
parentPort.⟦postMessage⟧(sum);

// main.js
import { ⟦Worker⟧ } from 'node:worker_threads';

const file = new URL('./worker.js', import.meta.url);
const worker = ⟦new⟧ Worker(file, { workerData: { count: 1_000_000 } });
worker.on('⟦message⟧', (sum) => console.log(sum));
worker.on('⟦error⟧', (error) => console.error(error));`, 'The worker posts a message, and the main thread listens for it.'),
    questions: [
      q('When do you need a worker thread?', ['For a long calculation', 'For a slow query to the database', 'For a request to another server'], 'A calculation would stop everything else on the main thread. Waiting for a database does not.'),
      q('Do worker threads help an app that mainly waits for a database?', ['No, waiting does not block the event loop', 'Yes, it becomes twice as fast', 'Yes, but only with SQL'], 'They help with heavy calculation, such as resizing images.'),
      q('How do a worker and the main thread usually exchange data?', ['With messages', 'With global variables', 'Through the console'], 'Data is copied, or transferred without copying for buffers.'),
    ],
  },
  {
    id: 'nd-6', trackId: 'nodejs', tier: 'Advanced', minutes: 9,
    title: 'The built-in test runner and TypeScript',
    summary: 'Write tests and run TypeScript without installing anything.',
    read: [
      'Node.js brings its own test runner. You need nothing but a file whose name ends in `.test.js`, and the command `node --test`. It finds all such files, and runs them at the same time.',
      { h: 'What a test looks like', p: 'A test has a name and a function. If the function throws, the test has failed. The module `node:assert/strict` throws when two things are different. Write the name as a sentence that says what should be true. Then a failed test explains itself.' },
      { h: 'While you work', p: '`node --test --watch` runs the tests again whenever you save. With `--test-name-pattern="price"`, you run only the tests whose name fits. That is quick enough to use after every small change.' },
      { h: 'TypeScript without a build', p: 'Node.js can run `.ts` files directly. It removes the types and runs the rest. But it does not check them. So also run `tsc --noEmit` in your automatic checks, which looks for mistakes in the types and creates no files.' },
    ],
    code: `import assert from 'node:assert/strict';
import test from 'node:test';
import { total } from './total.js';

test('adds up the prices', () => {
  assert.equal(total([{ cents: 180 }, { cents: 320 }]), 500);
});

test('an empty list costs nothing', () => {
  assert.equal(total([]), 0);
});

test('refuses a price that is not a number', () => {
  assert.throws(() => total([{ cents: 'two' }]), /not a number/);
});

// Run it with: node --test`,
    notes: [
      ["import test from 'node:test'", 'The test runner is part of Node.js.'],
      ["'node:assert/strict'", 'Compares with `===`, so 1 and "1" are different.'],
      ['assert.equal(', 'The real value comes first, and the expected one second.'],
      ['assert.throws(', 'Succeeds only if the function throws an error whose text fits.'],
    ],
    keyPoints: ['`node --test` finds and runs all test files.', 'Test the empty case and the wrong case, and not only the normal one.', 'Node.js removes types, and `tsc` checks them.'],
    mistake: 'Testing only the case that works. Most errors hide in the empty list, the missing value and the very large number.',
    exercise: js('Now write the function for these tests. `total(items)` adds up the `cents` of all items. If one of them is not a number, it throws an error such as "two is not a number".', `function total(items) {
  // your code here
}`, [
      ['total([{ cents: 180 }, { cents: 320 }])', 500],
      ['total([])', 0],
      ["(() => { try { return total([{ cents: 5 }, { cents: 'two' }]); } catch (error) { return error.message; } })()", 'two is not a number', 'Refuses the price "two"'],
    ], `function total(items) {
  let sum = 0;
  for (const { cents } of items) {
    if (typeof cents !== 'number') throw new Error(\`\${cents} is not a number\`);
    sum += cents;
  }
  return sum;
}`, 'Check the type before you add. In JavaScript, 5 + "two" is the text "5two", and not an error.'),
    questions: [
      q('Which command runs all your tests?', ['node --test', 'node test-all', 'npm audit'], 'It finds the files by their names and runs them.'),
      q('Node.js removes the types from a .ts file. Does it also check them?', ['No, run tsc for that', 'Yes, always', 'Only in tests'], 'It just removes the type syntax. Checking stays a separate step.'),
      q('Which name helps most when a test fails?', ['"an empty list costs nothing"', '"test 7"', '"total"'], 'You read one sentence, and know what is broken without opening the file.'),
    ],
  },
  {
    id: 'nd-a2', trackId: 'nodejs', tier: 'Advanced', minutes: 10,
    title: 'Test a whole API',
    summary: 'Start the real server in a test, send it requests and look at the answers.',
    read: [
      'Small tests check one function. An API test sends a real HTTP request and checks what comes back, just as an app would. One such test covers the route, the check of the input, the error handler and the JSON at once.',
      { h: 'Creating and starting are two things', p: 'Write one file that creates the app, and another one that starts it with `listen(3000)`. A test can then use the app without starting the real server. Listen on port 0 in tests. The system picks a free port, so nothing collides when several test files run at the same time.' },
      { h: 'Fake the edges, not the middle', p: 'Replace what is slow, costs money or reaches other people, such as payments, emails and push messages. Keep the rest real. The example passes in a small fake for the storage. To test your SQL, use a real PostgreSQL in a container, because a fake cannot tell you that a query is wrong.' },
      { h: 'What to test first', p: 'Start with four questions for each important route. Does it work with good input? Does it refuse bad input with 400? Does it refuse people who are not signed in with 401? And does it refuse to show Mia\'s list to Tom? The last one is forgotten most often, and it is the most dangerous.' },
      { h: 'Leave nothing behind', p: 'Each test should work alone and in any order. Create the data that a test needs inside that test. Close the server in `after`. A server that still waits for requests keeps the test run from ending.' },
    ],
    code: `import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import { createApp } from './app.js';

let server;
let url;

before(async () => {
  const items = { add: async (item) => ({ id: 1, ...item }) }; // a small fake
  server = createApp({ items }).listen(0);
  await once(server, 'listening');
  url = \`http://localhost:\${server.address().port}\`;
});

after(() => server.close());

const post = (path, body) =>
  fetch(url + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

test('adds an item', async () => {
  const response = await post('/items', { name: ' Milk ' });

  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), {
    id: 1,
    name: 'Milk',
    quantity: 1,
  });
});

test('refuses an item without a name', async () => {
  const response = await post('/items', { name: '' });

  assert.equal(response.status, 400);
});`,
    notes: [
      ['createApp({ items }).listen(0)', 'The real app from the lesson on input and errors, with a fake for the storage.'],
      ["await once(server, 'listening')", 'Waits until the server is ready.'],
      ['server.address().port', 'The free port that the system has picked.'],
      ['after(() => server.close())', 'Stops the server, so that the test run can end.'],
    ],
    keyPoints: ['Send real requests, and check the status and the JSON.', 'Fake only what is slow, expensive or outside.', 'Test that people cannot reach the data of others.'],
    mistake: 'Tests that depend on each other. The second one works only because the first one has added an item. When somebody changes the first one, both fail, and it takes an hour to see why.',
    exercise: fill('Test that Tom cannot delete an item from Mia\'s list.', `test('does not delete an item of somebody else', ⟦async⟧ () => {
  const response = ⟦await⟧ fetch(\`\${url}/items/7\`, {
    method: '⟦DELETE⟧',
    headers: { ⟦Authorization⟧: \`Bearer \${tomsToken}\` },
  });

  assert.⟦equal¦strictEqual⟧(response.⟦status⟧, 404);
  assert.ok(await items.find(7), 'the item is still there');
});`, 'The token travels in a header. Check the status code, and that the item still exists.'),
    questions: [
      q('Why does the test listen on port 0?', ['The system then picks a free port', 'Port 0 is faster than port 3000', 'Tests may not open other ports'], 'Several test files can run at the same time, and none of them gets in the way of another.'),
      q('Which part should you replace with a fake in most tests?', ['The service that sends push messages', 'The code that checks the input', 'The error handler'], 'It is outside your system and reaches real people. The other two are what you want to test.'),
      q('Which test is forgotten most often?', ['That one user cannot reach the data of another', 'That the server answers with JSON', 'That good input is accepted'], 'The code works when you try it yourself, because you only look at your own data.'),
    ],
  },
  {
    id: 'nd-a3', trackId: 'nodejs', tier: 'Advanced', minutes: 11,
    title: 'Organise a growing API',
    summary: 'Split HTTP, rules and SQL, so that each can change without breaking the others.',
    read: [
      'A first version fits into one file. A year later, that file has 2,000 lines, and every change is a risk. Split it before that happens, along lines that make sense.',
      { h: 'Three jobs', p: 'The route speaks HTTP: it reads the request, checks the input and picks a status code. The service knows the rules: who may add something, and how many items fit on a list. The repository speaks SQL. The service knows nothing about `req` and `res`, so you can use the same rule from a route, from a job at night and from a test.' },
      { h: 'Pass in what you need', p: 'A service that imports the database itself is hard to test. Give it what it needs as parameters. In `server.js` you pass in the real parts, and in a test you pass in simple fakes. Spring Boot does this for you and calls it dependency injection. In Node.js, a function with parameters is enough.' },
      { h: 'Sort by topic', p: 'Put everything about items into `src/items/`, and everything about people into `src/users/`. Do not make one folder for all routes and another one for all services. Things that change together should be close together.' },
      { h: 'Fail at the start', p: 'Check all settings when the server starts. If `DATABASE_URL` is missing, stop at once with a clear message. That is much better than a strange error hours later, when the first person needs that setting.' },
    ],
    files: [
      {
        name: 'items.service.js', lang: 'js',
        code: `import { ListIsFull, NotFound } from '../errors.js';

// The rules. No HTTP and no SQL in this file.
export function createItemService({ items, members, maxItems = 500 }) {
  return {
    async add(userId, listId, input) {
      const allowed = await members.isMember(userId, listId);
      if (!allowed) throw new NotFound('list');
      if ((await items.count(listId)) >= maxItems) throw new ListIsFull();
      return items.insert(listId, { ...input, addedBy: userId });
    },
  };
}`,
        notes: [
          ['{ items, members, maxItems = 500 }', 'Everything that the service needs comes in here.'],
          ["throw new NotFound('list')", 'An error in the language of your topic. The error handler turns it into a 404.'],
          ['addedBy: userId', 'Comes from the token of the person, and not from the request body.'],
        ],
      },
      {
        name: 'items.routes.js', lang: 'js',
        code: `import { Router } from 'express';
import { NewItem } from './items.schema.js';

// Speaks HTTP: read the request, call the service, choose the status code.
export function itemRoutes({ service }) {
  const router = Router();

  router.post('/lists/:listId/items', async (req, res) => {
    const input = NewItem.parse(req.body);
    const item = await service.add(req.userId, req.params.listId, input);
    res.status(201).json(item);
  });

  return router;
}`,
        notes: [
          ['Router()', 'A small group of routes that you can plug into the app.'],
          ['await service.add(', 'The route decides nothing. It only passes the question on.'],
        ],
      },
      {
        name: 'server.js', lang: 'js',
        code: `import express from 'express';
import pg from 'pg';
import { z } from 'zod';
import { requireUser } from './auth.js';
import { handleErrors } from './errors.js';
import {
  itemRepository,
  memberRepository,
} from './items/items.repository.js';
import { itemRoutes } from './items/items.routes.js';
import { createItemService } from './items/items.service.js';

// Stops with a clear message when a setting is missing or wrong
const config = z
  .object({ PORT: z.coerce.number().default(3000), DATABASE_URL: z.url() })
  .parse(process.env);

const pool = new pg.Pool({ connectionString: config.DATABASE_URL });
const service = createItemService({
  items: itemRepository(pool),
  members: memberRepository(pool),
});

const app = express();
app.use(express.json());
app.use(requireUser);
app.use(itemRoutes({ service }));
app.use(handleErrors);
app.listen(config.PORT);`,
        notes: [
          ['z.coerce.number()', 'Environment variables are always text. This turns "3000" into a number.'],
          ['items: itemRepository(pool)', 'The only place where the real parts are put together.'],
          ['app.use(handleErrors)', 'Comes last, after all routes.'],
        ],
      },
    ],
    keyPoints: ['Routes speak HTTP, services know the rules, repositories speak SQL.', 'Pass in what a part needs, instead of importing it.', 'Check the settings when the server starts.'],
    mistake: 'Putting rules into the route. The same rule is then missing in the import from a file, in the nightly job and in the second version of the API.',
    exercise: js('Write the method `add` of the service. Return `"no such list"` if the person is not a member, and `"list is full"` if the list already has `maxItems` items. Otherwise insert the item together with `addedBy`, and return it. The fakes at the top are for the tests.', `// Fakes for the tests. Leave them as they are.
const members = { isMember: async (user, list) => user === 'mia' && list === 7 };
const itemsWith = (count) => ({
  count: async () => count,
  insert: async (list, item) => ({ id: 1, ...item }),
});

function createItemService({ items, members, maxItems }) {
  return {
    async add(userId, listId, name) {
      // your code here
    },
  };
}`, [
      ["await createItemService({ items: itemsWith(0), members, maxItems: 2 }).add('mia', 7, 'Milk')", { id: 1, name: 'Milk', addedBy: 'mia' }, 'Mia adds milk to her list'],
      ["await createItemService({ items: itemsWith(0), members, maxItems: 2 }).add('tom', 7, 'Milk')", 'no such list', 'Tom is not a member of this list'],
      ["await createItemService({ items: itemsWith(2), members, maxItems: 2 }).add('mia', 7, 'Milk')", 'list is full', 'The list already has two items'],
    ], `// Fakes for the tests. Leave them as they are.
const members = { isMember: async (user, list) => user === 'mia' && list === 7 };
const itemsWith = (count) => ({
  count: async () => count,
  insert: async (list, item) => ({ id: 1, ...item }),
});

function createItemService({ items, members, maxItems }) {
  return {
    async add(userId, listId, name) {
      if (!(await members.isMember(userId, listId))) return 'no such list';
      if ((await items.count(listId)) >= maxItems) return 'list is full';
      return items.insert(listId, { name, addedBy: userId });
    },
  };
}`, 'isMember and count return promises. An if without await would always be true.'),
    questions: [
      q('Where does the rule "a list has at most 500 items" belong?', ['In the service', 'In the route', 'In the file that starts the server'], 'It must hold for every way in: the app, an import from a file and a job at night.'),
      q('Why does the service get the repository as a parameter?', ['A test can pass in a simple fake', 'The code runs faster that way', 'JavaScript does not allow imports in a service'], 'The rules can then be tested in milliseconds, without a database.'),
      q('`DATABASE_URL` is missing on the new server. What is the best behaviour?', ['The server stops at once and says what is missing', 'The server starts and fails at the first query', 'The server uses the database of the test system'], 'You notice it during the release, and not when the first person opens the app.'),
    ],
  },
  {
    id: 'nd-p1', trackId: 'nodejs', tier: 'Pro', minutes: 12,
    title: 'Work that can wait',
    summary: 'Answer at once, and do slow work with a queue that survives a crash.',
    read: [
      'Somebody adds a photo. Your server has to save it, create three smaller versions and tell five people. The person with the phone needs to wait only for the first step. The rest is a job for later.',
      { h: 'Leaving out await is not enough', p: 'You could call `sendMessages()` without `await` and answer immediately. It works until the server restarts in the middle. Then the work is lost without a trace. A queue writes the job down first. If the worker crashes, the job is still there.' },
      { h: 'A table is enough to start', p: 'Many projects use Redis with a library such as BullMQ, and that is a good choice. If you already have PostgreSQL, a table called `jobs` takes you a long way. You can even save the item and its job in the same transaction, so that there is never one without the other. This pattern is called an outbox.' },
      { h: 'Several workers', p: 'With `FOR UPDATE SKIP LOCKED`, many workers can take jobs from the same table. Each one locks the row that it takes. The others skip locked rows and take the next one.' },
      { h: 'A job can run twice', p: 'A worker can crash after it has sent the message, and before it has marked the job as done. Then the job runs again. So write jobs that do no harm when they are repeated, for example by checking whether this message was already sent. When a job fails, wait a little longer before each new attempt. Give up after a few, so that a person can have a look.' },
    ],
    insight: 'If a worker crashes, its job stays on "running" forever. Add a small task that looks for jobs that have been running for far too long, and sets them back to "waiting".',
    code: `const TAKE_JOB = \`
  UPDATE jobs SET status = 'running', attempts = attempts + 1
  WHERE id = (
    SELECT id FROM jobs
    WHERE status = 'waiting' AND run_at <= now()
    ORDER BY run_at
    LIMIT 1
    FOR UPDATE SKIP LOCKED
  )
  RETURNING id, type, data, attempts\`;

export async function runNextJob(pool, handlers) {
  const { rows } = await pool.query(TAKE_JOB);
  if (rows.length === 0) return false; // nothing to do
  const [job] = rows;

  try {
    await handlers[job.type](job.data);
    const done = "UPDATE jobs SET status = 'done' WHERE id = $1";
    await pool.query(done, [job.id]);
  } catch (error) {
    console.error('Job failed', job.id, error);
    const status = job.attempts >= 5 ? 'failed' : 'waiting';
    const pause = 30 * 2 ** job.attempts; // 60, 120, 240 and 480 seconds
    await pool.query(
      \`UPDATE jobs SET status = $2, run_at = now() + $3 * interval '1 second'
       WHERE id = $1\`,
      [job.id, status, pause]
    );
  }
  return true;
}`,
    notes: [
      ['run_at <= now()', 'Jobs can also be planned for later, such as a reminder for tomorrow.'],
      ['FOR UPDATE SKIP LOCKED', 'Locks this row, and skips rows that another worker has locked.'],
      ['handlers[job.type](job.data)', 'An object with one function for each kind of job, such as `sendPush`.'],
      ['30 * 2 ** job.attempts', 'Each pause is twice as long as the one before.'],
    ],
    keyPoints: ['Write the job down before you answer.', 'Every job can run twice, so make that harmless.', 'Wait longer after each failure, and stop after a few.'],
    mistake: 'Trying again without a pause and without an end. When the push service is down, your workers call it thousands of times per minute, and all other jobs wait.',
    exercise: js('Write `runJob(work, maxAttempts)`. It calls `work()` until it succeeds, but at most `maxAttempts` times. It returns `{ status: "done", attempts }` or `{ status: "failed", attempts }`. The helper `failing(n)` gives you work that fails n times and then succeeds.', `// Fails n times, and then succeeds. Leave it as it is.
const failing = (n) => async () => {
  if (n > 0) {
    n -= 1;
    throw new Error('Try again');
  }
};

async function runJob(work, maxAttempts) {
  // your code here
}`, [
      ['await runJob(failing(0), 5)', { status: 'done', attempts: 1 }],
      ['await runJob(failing(2), 5)', { status: 'done', attempts: 3 }],
      ['await runJob(failing(9), 5)', { status: 'failed', attempts: 5 }],
    ], `// Fails n times, and then succeeds. Leave it as it is.
const failing = (n) => async () => {
  if (n > 0) {
    n -= 1;
    throw new Error('Try again');
  }
};

async function runJob(work, maxAttempts) {
  for (let attempts = 1; attempts <= maxAttempts; attempts += 1) {
    try {
      await work();
      return { status: 'done', attempts };
    } catch {
      // the loop tries again
    }
  }
  return { status: 'failed', attempts: maxAttempts };
}`, 'Use a loop that counts the attempts, with try and catch inside. In a real queue, you would also wait in between.'),
    questions: [
      q('Why is `sendMessages()` without `await` not a queue?', ['The work is lost when the server restarts', 'JavaScript does not run it at all', 'It makes the answer slower'], 'It exists only in the memory of one process. A queue keeps the job in a safe place until it is done.'),
      q('A worker sent a push message and crashed before it could mark the job as done. What happens?', ['The job runs again, and the message may arrive twice', 'The job disappears, because it was running', 'The database marks the job as done by itself'], 'A queue can promise "at least once", and hardly ever "exactly once". So make a second run harmless.'),
      q('What is the advantage of saving the item and its job in one transaction?', ['There is never an item without its job, or a job without its item', 'The job runs before the item is saved', 'The workers need no connection to the database'], 'Either both are saved or neither. That is the idea of an outbox.'),
    ],
  },
  {
    id: 'nd-p2', trackId: 'nodejs', tier: 'Pro', minutes: 11,
    title: 'Protect a public API',
    summary: 'Limit what one visitor can do, and close the doors that you do not need.',
    read: [
      'Soon after your server goes online, programs will find it. They try common passwords, look for forgotten files and send far too many requests. Most of the protection is not difficult. You just have to switch it on.',
      { h: 'Limit the number of requests', p: 'A rate limit says how often one visitor may ask, for example 100 times a minute, and far less for signing in. If somebody goes over the limit, answer with 429. Count signed-in people by their user id, because a whole office can share one IP address. If you have several servers, keep the counts in one shared place, such as Redis.' },
      { h: 'Limit sizes and time', p: 'Set a maximum size for request bodies and uploads. Never return a list without a limit. Give every call to another service a time limit. Each of these keeps a single request from using up your whole server.' },
      { h: 'Headers and other websites', p: 'Helmet sets response headers that switch on protection in the browser. CORS decides which other websites may read your answers from inside a browser. It is not a lock. Apps and scripts ignore it completely, so it can never replace the question "who is asking?"' },
      { h: 'Code from strangers', p: 'Most of the code on your server was written by people you do not know. Commit the lock file, let a tool such as Dependabot suggest updates, and run `npm audit` in your checks. Node.js can also limit itself. If you start it with `--permission`, your program can use only the files, the network and the other programs that you allow.' },
    ],
    code: `import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';

const app = express();

// One proxy stands in front of this server.
// It passes on the address of the visitor.
app.set('trust proxy', 1);

app.use(helmet());
app.use(express.json({ limit: '100kb' }));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Strict where people could guess passwords: 10 attempts in 15 minutes
app.use('/auth', rateLimit({ windowMs: 15 * 60_000, limit: 10 }));

// Generous everywhere else: 100 requests per minute
app.use(rateLimit({ windowMs: 60_000, limit: 100 }));`,
    notes: [
      ["app.set('trust proxy', 1)", 'Without it, every visitor seems to have the address of your proxy, and they all share one limit.'],
      ["express.json({ limit: '100kb' })", 'A larger body is refused with 413.'],
      ["app.use('/auth', rateLimit(", 'Counts only the requests that start with `/auth`.'],
      ["app.get('/health'", 'Stands above the limits, so that the platform can ask as often as it likes.'],
    ],
    keyPoints: ['Limit the number, the size and the time of requests.', 'CORS protects people in a browser, and not your API.', 'A package that you install runs with all the rights of your own code.'],
    mistake: 'Counting requests in the memory of each server. With four servers, a visitor gets four times the limit, and every restart sets it back to zero.',
    exercise: js('Write a rate limiter. `createLimiter({ limit, windowMs })` returns a function `allow(visitor, now)`. It returns `true` for the first `limit` requests of a visitor in each window, and `false` after that. The window of a visitor starts with the first request, and a new one starts when `windowMs` milliseconds have passed.', `function createLimiter({ limit, windowMs }) {
  const visitors = new Map(); // visitor -> { start, count }

  return function allow(visitor, now) {
    // your code here
  };
}`, [
      ["(() => { const allow = createLimiter({ limit: 2, windowMs: 1000 }); return [allow('mia', 0), allow('mia', 10), allow('mia', 20)]; })()", [true, true, false], 'The third request within a second is refused'],
      ["(() => { const allow = createLimiter({ limit: 1, windowMs: 1000 }); return [allow('mia', 0), allow('tom', 5), allow('mia', 6)]; })()", [true, true, false], 'Every visitor has a limit of their own'],
      ["(() => { const allow = createLimiter({ limit: 1, windowMs: 1000 }); return [allow('mia', 0), allow('mia', 999), allow('mia', 1000)]; })()", [true, false, true], 'After one second, a new window starts'],
    ], `function createLimiter({ limit, windowMs }) {
  const visitors = new Map(); // visitor -> { start, count }

  return function allow(visitor, now) {
    const entry = visitors.get(visitor);
    if (!entry || now - entry.start >= windowMs) {
      visitors.set(visitor, { start: now, count: 1 });
      return true;
    }
    entry.count += 1;
    return entry.count <= limit;
  };
}`, 'Look the visitor up. If there is no entry, or if it is too old, start a new one. Otherwise count.'),
    questions: [
      q('Which status code means "too many requests"?', ['429', '403', '503'], 'Add the header `Retry-After`, so that a well-written app knows how long to wait.'),
      q('Your API allows only your own website with CORS. Can a script on somebody\'s computer still call it?', ['Yes, only browsers follow the rules of CORS', 'No, CORS blocks everybody else', 'Only if the script is written in JavaScript'], 'CORS protects visitors of other websites. To protect your data, check who is asking on every request.'),
      q('Why is the limit for signing in much lower than for everything else?', ['Nobody needs hundreds of attempts, except an attacker', 'Signing in uses less memory than other requests', 'The password would be sent in plain text otherwise'], 'Ten attempts are plenty for a person with a typing mistake, and useless for a program that guesses.'),
    ],
  },
  {
    id: 'nd-7', trackId: 'nodejs', tier: 'Pro', minutes: 11,
    title: 'Time limits and graceful shutdown',
    summary: 'Give up on others in time, and stop without cutting anybody off.',
    read: [
      'With every release, the platform starts the new version of your server and stops the old one. If the old one simply disappears, people who were just saving something get an error. A good server finishes its work first.',
      { h: 'The signal', p: 'The platform sends the signal `SIGTERM`, which means "please finish". If your program is still running some time later, often after 10 to 30 seconds, it is ended by force.' },
      { h: 'The right order', p: 'First, stop taking new requests with `server.close()`. Then wait for the ones that are still running. After that, close the connections to the database, and end the program. If something hangs, stop anyway after a limit of your own.' },
      { h: 'Time limits for others', p: 'The same thinking helps with other servers. Without a limit, `fetch` can wait for minutes. With `AbortSignal.timeout(5000)`, you give up after five seconds, instead of collecting more and more requests behind a server that does not answer.' },
    ],
    code: `// Give up after 5 seconds if the other server does not answer
const response = await fetch('https://api.example.com/prices', {
  signal: AbortSignal.timeout(5000),
});

process.on('SIGTERM', () => {
  // If something hangs, stop anyway after 10 seconds
  setTimeout(() => process.exit(1), 10_000).unref();

  server.close(async () => {
    await pool.end();
    console.log('All requests are answered');
    process.exit(0);
  });
});`,
    notes: [
      ['AbortSignal.timeout(5000)', 'After 5 seconds, `fetch` throws a `TimeoutError`.'],
      ["process.on('SIGTERM'", 'The platform asks the app to stop.'],
      ['.unref()', 'This timer alone does not keep the program alive.'],
      ['server.close(', 'Takes no new requests, waits for the running ones, and then calls the function. That can take a few seconds, because apps and browsers keep connections open for the next request.'],
      ['await pool.end()', 'The database comes last, because running requests still need it.'],
    ],
    keyPoints: ['Set a time limit for every call to another server.', 'Stop taking requests, finish the running ones, close the database.', 'Have a limit of your own for the case that something hangs.'],
    mistake: 'Calling `process.exit()` at once when the signal arrives. All running requests are cut off, and that is exactly what you wanted to avoid.',
    challenge: 'Add a route that waits for five seconds. Call it, and stop the server with `kill` in another window while it is running. Does the answer still arrive?',
    exercise: fill('Write the shutdown yourself.', `process.on('⟦SIGTERM⟧', () => {
  // Stop anyway after 10 seconds
  setTimeout(() => process.⟦exit⟧(1), 10_000).⟦unref⟧();

  server.⟦close⟧(async () => {
    await pool.⟦end⟧();
    process.exit(⟦0⟧);
  });
});

const response = await fetch(url, {
  ⟦signal⟧: AbortSignal.⟦timeout⟧(5000),
});`, 'The exit code 0 means that everything went well.'),
    questions: [
      q('What does `AbortSignal.timeout(5000)` do with a `fetch`?', ['It ends the request if it takes longer than 5 seconds', 'It waits for 5 seconds before it sends the request', 'It sends the request again every 5 seconds'], '`fetch` then throws a TimeoutError, which you can handle like any other error.'),
      q('Which signal do platforms usually send before they stop a container?', ['SIGTERM', 'SIGKILL', 'SIGUSR1'], 'You can handle SIGTERM and finish cleanly. SIGKILL cannot be handled.'),
      q('What is the right order for a graceful shutdown?', ['Stop taking requests, finish running ones, close connections', 'Close the database, then stop taking requests', 'Call process.exit() at once'], 'Requests that are still running need the database until they are done.'),
    ],
  },
  {
    id: 'nd-8', trackId: 'nodejs', tier: 'Pro', minutes: 12,
    title: 'Memory leaks and heap snapshots',
    summary: 'Notice when your server keeps too much, and find out what it is.',
    read: [
      'A server runs for weeks. If it keeps a little memory after every request, it grows until the platform stops it, often at the busiest time of the day. This is called a memory leak.',
      { h: 'How a leak happens', p: 'JavaScript removes everything that nobody can reach any more. A leak is data that you no longer need, but that something still points to. The usual reasons are a `Map` that only grows, event listeners that nobody removes, and timers that never stop.' },
      { h: 'What it looks like', p: 'Healthy memory goes up and down like the teeth of a saw: it grows for a while, and then the garbage collector cleans up. With a leak, every low point is a little higher than the one before. Watch `process.memoryUsage().heapUsed` over a few hours.' },
      { h: 'How to find it', p: 'Start the server with `node --inspect`, and open `chrome://inspect` in Chrome. Take a heap snapshot, send a few thousand requests, and take a second one. The comparison shows which objects have become more, and what is holding on to them.' },
    ],
    code: `// A cache with a limit
const MAX_ENTRIES = 500;
const cache = new Map();

export function remember(key, value) {
  if (cache.size >= MAX_ENTRIES && !cache.has(key)) {
    const oldest = cache.keys().next().value;
    cache.delete(oldest);
  }
  cache.set(key, value);
}`,
    notes: [
      ['const MAX_ENTRIES = 500', 'Every cache needs a limit.'],
      ['cache.keys().next().value', 'A Map keeps the order in which things were added, so the first key is the oldest.'],
      ['cache.delete(oldest)', 'Makes room before the new entry is added.'],
    ],
    keyPoints: ['A cache without a limit is a leak.', 'Remove listeners and timers when you no longer need them.', 'Compare two snapshots to see what grows.'],
    mistake: 'Restarting the server every night, so that nobody notices the leak. It works until you have twice as many visitors. Then you need to restart it at noon.',
    challenge: 'Remove the limit from the cache, send 100,000 different keys, and look at the memory. Then find the Map in a heap snapshot.',
    exercise: js('The cache above removes the entry that was added first, even if everybody asks for it. Write a better one. `createCache(max)` returns `get(key)` and `set(key, value)`. When it is full, it removes the entry that has not been used for the longest time. Reading an entry counts as using it.', `function createCache(max) {
  const entries = new Map();

  return {
    get(key) {
      // your code here
    },
    set(key, value) {
      // your code here
    },
  };
}`, [
      ["(() => { const c = createCache(2); c.set('a', 1); c.set('b', 2); return [c.get('a'), c.get('b')]; })()", [1, 2], 'Remembers two values'],
      ["(() => { const c = createCache(2); c.set('a', 1); c.set('b', 2); c.set('c', 3); return [c.get('a') === undefined, c.get('b'), c.get('c')]; })()", [true, 2, 3], 'The third value pushes out the oldest'],
      ["(() => { const c = createCache(2); c.set('a', 1); c.set('b', 2); c.get('a'); c.set('c', 3); return [c.get('a'), c.get('b') === undefined]; })()", [1, true], 'A value that was just read stays'],
    ], `function createCache(max) {
  const entries = new Map();

  return {
    get(key) {
      if (!entries.has(key)) return undefined;
      const value = entries.get(key);
      entries.delete(key); // put it at the end again
      entries.set(key, value);
      return value;
    },
    set(key, value) {
      entries.delete(key);
      if (entries.size >= max) entries.delete(entries.keys().next().value);
      entries.set(key, value);
    },
  };
}`, 'A Map keeps the order of adding. If you delete an entry and add it again, it moves to the end.'),
    questions: [
      q('What does a memory leak look like in a graph?', ['Each low point is higher than the one before', 'The line goes up and down at the same level', 'The line falls to zero at the start'], 'The garbage collector should bring the memory down again. If it cannot, something is holding on to data.'),
      q('Which of these is a typical leak?', ['A Map used as a cache that never removes entries', 'A constant that is declared inside a function', 'A long text built from many small parts'], 'Set a maximum size or an expiry time.'),
      q('How do you find what is leaking?', ['Compare two heap snapshots taken some time apart', 'Read the access log', 'Restart the server more often'], 'The objects that keep growing between the two are the suspects.'),
    ],
  },
  {
    id: 'nd-p3', trackId: 'nodejs', tier: 'Pro', minutes: 11, lang: 'dockerfile',
    title: 'Ship it in a container',
    summary: 'Pack your server so that it runs the same everywhere, and tell the platform when it is ready.',
    read: [
      '"It works on my computer" is not enough. A container packs your code together with the right version of Node.js and all packages. The same package then runs on your computer, in your tests and on the server.',
      { h: 'Read a Dockerfile', p: 'A Dockerfile is a list of steps. Docker keeps the result of each one, and starts again at the first step that has changed. So copy `package.json` and install the packages first, and copy your own code after that. A small change in your code then does not install everything again.' },
      { h: 'Small and harmless', p: 'Start from a small image, such as `node:26-slim`. Leave out the development packages. Run as the user `node` instead of root, so that a break-in can do less damage. List `node_modules`, `.env` and `.git` in a file called `.dockerignore`, so that they never end up in the image.' },
      { h: 'Alive or ready?', p: 'The platform asks your server again and again how it is doing. `/health` should answer at once, without the database. It means "I am alive". A second address, such as `/ready`, can check the database. It means "send me requests". If you mix the two, a short problem with the database makes the platform restart all of your healthy servers.' },
      { h: 'Logs and settings', p: 'Write logs to the console, one line of JSON for each event. The platform collects them. Do not keep files in the container, because they are gone after the next release. Settings come from the environment, so that the same image runs in testing and in production.' },
    ],
    insight: 'The first process in a container gets special treatment from Linux: it ignores `SIGTERM` unless the program handles it. That is one more reason to handle it yourself, as in the lesson "Time limits and graceful shutdown".',
    code: `FROM node:26-slim
ENV NODE_ENV=production
WORKDIR /app

# The packages first, because they rarely change
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Your own code last, because it changes all the time
COPY src ./src

USER node
EXPOSE 3000
CMD ["node", "src/server.js"]`,
    notes: [
      ['FROM node:26-slim', 'Linux with Node.js 26, and not much more.'],
      ['RUN npm ci --omit=dev', 'Installs exactly the versions from the lock file, without the tools for development.'],
      ['USER node', 'From here on, nothing runs as root.'],
      ['CMD ["node", "src/server.js"]', 'Starts Node.js directly, so that it receives the signal to stop.'],
    ],
    keyPoints: ['Install packages first, and copy your code last.', 'Do not run as root, and keep secrets out of the image.', '"Alive" and "ready" are two different questions.'],
    mistake: 'Starting the server with `CMD npm start`. The signal to stop may then never reach Node.js, and the platform ends it by force in the middle of a request. Start `node` directly.',
    exercise: fill('Write a Dockerfile for a server whose code is in the folder `src`.', `⟦FROM⟧ node:26-slim
WORKDIR /app

COPY package.json ⟦package-lock.json⟧ ./
⟦RUN⟧ npm ⟦ci⟧ --omit=dev

⟦COPY⟧ src ./src

⟦USER⟧ node
CMD ["⟦node⟧", "src/server.js"]`, 'Install with the command that follows the lock file exactly.'),
    questions: [
      q('Why does the Dockerfile copy package.json before the rest of the code?', ['Docker can then reuse the installed packages', 'npm works only in an empty folder', 'The image would not start otherwise'], 'As long as the two package files stay the same, Docker skips the slow installation.'),
      q('Your database is down for a minute. What should `/health` answer?', ['200, because the server itself is alive', '500, so that the platform restarts the server', 'Nothing, until the database is back'], 'A restart would not repair the database. `/ready` is the place that says "no requests for now, please".'),
      q('Where does a server in a container write its logs?', ['To the console', 'To a file next to the code', 'To the Docker image'], 'The platform collects what a container prints. A file inside is gone after the next release.'),
    ],
  },
];
