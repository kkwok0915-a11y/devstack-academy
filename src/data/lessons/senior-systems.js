import { q, fill, js, decide } from './helpers.js';

// Senior skills, level 2: understand everything behind the screen.
export const SYSTEMS_LESSONS = [
  {
    id: 'sr-8', trackId: 'senior', tier: 'Intermediate', minutes: 12, lang: 'sql',
    title: 'Databases: tables, keys and joins',
    summary: 'Store every fact once, and ask for exactly what you need with SQL.',
    read: [
      'Frameworks come and go, but the data stays. Most business software keeps it in a relational database such as PostgreSQL, and the language for it is SQL. Even if a library writes the SQL for you, you need to understand it when something is slow or wrong.',
      { h: 'One fact, one place', p: 'A table holds one kind of thing, such as customers or orders. Each row has a primary key, an id that never changes. An order does not copy the name of the customer. It stores the id of the customer instead. When a name changes, you change it in one place. This idea is called normalisation.' },
      { h: 'Let the database protect the data', p: 'A foreign key makes sure that no order points to a customer who does not exist. `NOT NULL`, `UNIQUE` and `CHECK` refuse bad data, whichever program sends it. Your code will have bugs one day, and these rules stop them from reaching the data.' },
      { h: 'Join tables', p: 'A join brings related rows together. `JOIN` keeps only rows with a partner on both sides. `LEFT JOIN` keeps every row of the first table, with or without a partner. You need it for questions such as "which customers have never ordered?"' },
      { h: 'Count and add up', p: '`GROUP BY` collects the rows that share a value, and `COUNT` or `SUM` gives one result for each group. `WHERE` filters rows before they are grouped. `HAVING` filters the groups afterwards.' },
    ],
    insight: 'Document databases and key-value stores have their place, for example for caches. Start with a relational database unless you can name the reason not to.',
    code: `CREATE TABLE customers (
  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name  text NOT NULL,
  email text NOT NULL UNIQUE
);

CREATE TABLE orders (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id bigint NOT NULL REFERENCES customers (id),
  total_cents integer NOT NULL CHECK (total_cents >= 0),
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- The ten customers who spent the most this year
SELECT c.name, COUNT(*) AS orders, SUM(o.total_cents) / 100.0 AS spent
FROM customers c
JOIN orders o ON o.customer_id = c.id
WHERE o.created_at >= date_trunc('year', now())
GROUP BY c.id, c.name
ORDER BY spent DESC
LIMIT 10;`,
    notes: [
      ['REFERENCES customers (id)', 'A foreign key. The database refuses an order for a customer who does not exist.'],
      ['total_cents integer', 'Store money in whole cents. Floating-point numbers cannot hold a value such as 0.1 exactly.'],
      ['ON o.customer_id = c.id', 'Says which rows belong together.'],
      ['GROUP BY c.id, c.name', 'Gives one row of results for each customer.'],
    ],
    keyPoints: ['Store each fact once, and point to it with a key.', 'Let the database refuse bad data.', 'Use `LEFT JOIN` when you also want the rows without a partner.'],
    mistake: 'Building SQL by gluing text together, such as `"WHERE name = \'" + name + "\'"`. It breaks with a name like O\'Brien, and it lets an attacker run commands of their own. Always pass values as parameters.',
    challenge: 'Draw the tables for something you know well, such as a library or a gym. Mark the primary and foreign keys. Then write the query for "who has not been here for 30 days?"',
    exercise: fill('List all customers with their number of orders, including customers who never ordered.', `CREATE TABLE orders (
  id          bigint GENERATED ALWAYS AS IDENTITY ⟦PRIMARY KEY⟧,
  customer_id bigint NOT NULL ⟦REFERENCES⟧ customers (id)
);

SELECT c.name, ⟦COUNT⟧(o.id) AS orders
FROM customers c
⟦LEFT JOIN¦LEFT OUTER JOIN⟧ orders o ⟦ON⟧ o.customer_id = c.id
⟦GROUP BY⟧ c.id, c.name
ORDER BY orders DESC;`, 'Which kind of join keeps the customers without orders?'),
    questions: [
      q('Which customers does `customers LEFT JOIN orders` return?', ['All of them, with or without orders', 'Only those with at least one order', 'Only those who have never ordered'], 'For customers without orders, the order columns are empty (NULL).'),
      q('Why does an order store the id of the customer instead of the name?', ['A name that changes is then corrected in one place', 'Numbers are the only values that you can search for', 'Names are too long to be stored in two tables'], 'A copied name would be out of date as soon as the customer changes it.'),
      q('Your app checks that an email is unique before it saves. Why add `UNIQUE` in the database as well?', ['Two requests at the same moment can both pass the check', 'The check in the app becomes slower with every customer', 'The database cannot find an email without this rule'], 'Only the database sees both requests, so only the database can decide between them.'),
    ],
  },
  {
    id: 'sr-9', trackId: 'senior', tier: 'Intermediate', minutes: 12, lang: 'sql',
    title: 'Databases: speed and safety',
    summary: 'Make slow queries fast with the right index, and keep data correct when many people use it at once.',
    read: [
      'Two questions come up again and again with databases: "Why is this query slow?" and "How did these numbers get out of step?" The first answer is usually an index. The second is usually a transaction.',
      { h: 'An index works like the one in a book', p: 'Without an index, the database reads the whole table to find your rows. With one, it goes almost straight to them. Index the columns that you filter, join and sort by. If an index has two columns, the order matters: `(customer_id, created_at)` finds the newest orders of one customer quickly, but it helps little when you want all orders of one day.' },
      { h: 'Ask the database what it does', p: 'Put `EXPLAIN ANALYZE` in front of a query to see the plan and the real times. "Seq Scan" on a large table means that the database went through it row by row. Test with a realistic amount of data, because every query is fast on ten rows.' },
      { h: 'All or nothing', p: 'A transaction groups several changes, so that either all of them happen or none. Moving money is the classic example. If the program crashes after taking it from one account and before adding it to the other, the database undoes the first step.' },
      { h: 'Two people at once', p: 'Two requests read a stock of 1, and both sell the last item. This is called a race condition, and you will rarely catch it by testing alone. Let the database check and change in one step: `UPDATE ... SET stock = stock - 1 WHERE id = 7 AND stock > 0`. Then look at how many rows changed. Zero means that you were too late.' },
    ],
    code: `-- Slow with a million orders, because it reads the whole table
EXPLAIN ANALYZE
SELECT * FROM orders
WHERE customer_id = 42
ORDER BY created_at DESC
LIMIT 20;

-- The index starts with the filter, and then follows the order
CREATE INDEX CONCURRENTLY orders_by_customer
  ON orders (customer_id, created_at DESC);

-- All or nothing: sell the last item without selling it twice
BEGIN;

UPDATE products SET stock = stock - 1
WHERE id = 7 AND stock > 0;   -- no row changed? then ROLLBACK

INSERT INTO sales (customer_id, product_id) VALUES (42, 7);

COMMIT;`,
    notes: [
      ['EXPLAIN ANALYZE', 'Really runs the query, and shows the plan with real times. Be careful with UPDATE and DELETE.'],
      ['CREATE INDEX CONCURRENTLY', 'In PostgreSQL, people can keep saving data while this index is built.'],
      ['AND stock > 0', 'The check and the change happen in one step, so nobody can slip in between.'],
      ['COMMIT', 'From this moment, others see the changes.'],
    ],
    keyPoints: ['Index what you filter, join and sort by.', 'Look at the plan before you change a slow query.', 'Changes that belong together go into one transaction.'],
    mistake: 'Calling another service in the middle of a transaction. While you wait for the answer, the database keeps your rows locked, and everyone else waits too. Make the slow call before or after.',
    challenge: 'Take your slowest page, and find the queries behind it. Run each one with `EXPLAIN ANALYZE`, and note the time. Add one index, measure again, and keep it only if it helped.',
    exercise: fill('Speed up a message list, and move money safely.', `-- People read their own messages, newest first
CREATE ⟦INDEX⟧ messages_by_user
  ON messages (⟦user_id⟧, created_at DESC);

-- See what the database really does
⟦EXPLAIN ANALYZE¦EXPLAIN (ANALYZE)¦EXPLAIN⟧ SELECT * FROM messages
WHERE user_id = 42 ORDER BY created_at DESC LIMIT 20;

-- Move 50 from one account to another, all or nothing
⟦BEGIN¦BEGIN TRANSACTION¦START TRANSACTION⟧;

UPDATE accounts SET balance = balance - 50
WHERE id = 1 AND balance ⟦>=⟧ 50;   -- no row changed? then ROLLBACK

UPDATE accounts SET balance = balance + 50 WHERE id = 2;

⟦COMMIT⟧;`, 'The index begins with the column that the query filters by.'),
    questions: [
      q('Which index helps most to show the newest 20 orders of one customer?', ['(customer_id, created_at)', '(created_at, total_cents)', '(total_cents, customer_id)'], 'It leads straight to the customer, whose orders are already sorted by date.'),
      q('Why not put an index on every column?', ['Each index makes writing slower and takes up space', 'A table in a database can only have a single index', 'Reading becomes slower with each index that you add'], 'Every new row also has to be added to every index.'),
      q('Two people try to buy the last ticket at the same moment. What keeps you from selling it twice?', ['One UPDATE that checks and lowers the stock in one step', 'A check in the browser right before the form is sent', 'Reading the stock from the database twice before you sell'], 'Between reading and writing, another request can slip in. A single statement leaves no gap.'),
    ],
  },
  {
    id: 'sr-10', trackId: 'senior', tier: 'Intermediate', minutes: 11, lang: 'http',
    title: 'APIs that people can rely on',
    summary: 'Design clear addresses, honest status codes, and changes that never break an existing app.',
    read: [
      'An API is a promise to people you may never meet. You can change a website in a minute. A mobile app that somebody installed last year keeps calling your old address, so think about the design before you publish it.',
      { h: 'Addresses, methods and codes', p: 'Give things an address, such as `/orders/17`, and let the HTTP method say what to do. Then answer with an honest code: 200 for success, 201 for something new, 400 for a request that makes no sense, 401 if you do not know who is asking, 403 if they may not do this, 404 if it does not exist, and 429 for too many requests. Codes from 500 mean that the fault is on your side.' },
      { h: 'Safe to repeat', p: 'Networks fail. If an app sends an order and never hears back, it will try again. `GET`, `PUT` and `DELETE` are idempotent: doing them twice has the same effect as doing them once. `POST` is not. For orders and payments, let the app send a unique key. If the same key arrives again, return the first result instead of charging twice.' },
      { h: 'Send lists in pages', p: 'Never return everything. Send a limited number of items, together with a cursor that says where to continue. If new items arrive all the time, a cursor is better than page numbers, because nothing is skipped or shown twice.' },
      { h: 'Add, and do not break', p: 'A new optional field is safe. If you remove or rename a field, or change what it means, somebody\'s app breaks. Add the new field next to the old one, tell people about it, and wait until nobody uses the old one. Only then remove it.' },
    ],
    insight: 'Many payment companies call this key `Idempotency-Key`. The name is a common habit rather than an official standard, so check the documentation of each API.',
    code: `# Create an order. The key makes it safe to try again
POST /v1/orders
Idempotency-Key: 7f3c9a52-1f0e-4c55-9a43-0f5e6b1d2c77
Content-Type: application/json

{ "productId": "p_81", "quantity": 2 }

# The answer: created, and here is its address
HTTP/1.1 201 Created
Location: /v1/orders/o_17

# A problem that a program and a person can both understand
HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json

{ "title": "Not enough stock", "status": 422, "available": 1 }

# A list, one page at a time
GET /v1/orders?limit=20&after=o_17`,
    notes: [
      ['Idempotency-Key', 'Chosen by the app, and the same for every retry of this order.'],
      ['201 Created', 'Says more than 200: something new exists. `Location` tells you where.'],
      ['application/problem+json', 'A standard format for errors, defined in RFC 9457.'],
      ['after=o_17', 'A cursor. It means "continue after this order".'],
    ],
    keyPoints: ['Use the status code that tells the truth.', 'Make orders and payments safe to repeat.', 'Adding is safe. Renaming and removing break apps.'],
    mistake: 'Answering 200 with `{ "error": "..." }` inside. Monitoring, caches and other programs look at the status code, and they will think that all is well.',
    challenge: 'Read the public API documentation of a service that you like. Find out how it handles errors, long lists and repeated requests, and note one idea that you would copy.',
    exercise: js(
      'When the network is bad, phones repeat a request, and customers get two orders. Make `createOrder` safe to repeat: the same key must return the first order again.',
      `const orders = [];

function createOrder(key, product) {
  const order = { id: orders.length + 1, product };
  orders.push(order);
  return order;
}`,
      [
        ["createOrder('key-1', 'Tea')", { id: 1, product: 'Tea' }, 'A new key creates an order'],
        ["createOrder('key-2', 'Tea').id === createOrder('key-2', 'Tea').id", true, 'The same key returns the same order'],
        ["(() => { const before = orders.length; createOrder('key-3', 'Cake'); createOrder('key-3', 'Cake'); return orders.length - before; })()", 1, 'A repeated request saves only one order'],
        ["createOrder('key-4', 'Tea').id === createOrder('key-5', 'Tea').id", false, 'Two keys create two orders, even for the same product'],
      ],
      `const orders = [];
const finished = new Map(); // key -> the order that it created

function createOrder(key, product) {
  if (finished.has(key)) return finished.get(key);

  const order = { id: orders.length + 1, product };
  orders.push(order);
  finished.set(key, order);
  return order;
}`,
      'Remember which order belongs to which key. A Map is a good place for that.'
    ),
    questions: [
      q('Which change can break an app that already uses your API?', ['Renaming a field in the answer', 'Adding a new optional field', 'Adding a completely new address'], 'The app still looks for the old name, and finds nothing.'),
      q('A signed-in user asks for something that they are not allowed to do. Which status code fits?', ['403', '401', '500'], '401 means "I do not know who you are". 403 means "I know who you are, and the answer is no".'),
      q('Why does an app send a unique key with an order?', ['So that a repeated request does not create a second order', 'So that other customers cannot read the details of the order', 'So that the server can answer the request a little faster'], 'The server recognises the key and returns the first result again.'),
    ],
  },
  {
    id: 'sr-11', trackId: 'senior', tier: 'Intermediate', minutes: 12, lang: 'js',
    title: 'Security: think like an attacker',
    summary: 'Know the attacks that really happen, and build the few habits that stop most of them.',
    read: [
      'You cannot add security at the end. It is a habit of asking "what if somebody does this on purpose?" OWASP, a non-profit group, publishes a list of the ten most serious risks for web applications. In its 2025 edition, broken access control is number one.',
      { h: 'Check permission every time', p: 'Knowing who somebody is does not tell you what they may do. If `/invoices/17` shows your invoice, what does `/invoices/18` show? Many real leaks are that simple. For each request, the server must check that this person may see this thing. Hiding a button protects nothing.' },
      { h: 'Do not trust input', p: 'Everything from outside can be hostile: forms, addresses, headers, files, and even data from another service. Pass values to SQL as parameters. Let React escape text, and stay away from `dangerouslySetInnerHTML`. Check size, type and allowed values on the server.' },
      { h: 'Guard your secrets and your packages', p: 'Keep keys out of the code and out of the browser, and replace them when they leak. Most of your program was written by strangers, and every package that you install runs with the same rights as your own code. Install few of them, keep the lockfile in Git, update often, and turn on alerts for known problems.' },
      { h: 'Do not invent your own', p: 'Use a proven library or service for signing in and for encryption. If you must store passwords, use a slow hash that was made for them, such as Argon2id, and never plain text. Give each person and each program only the access that they need. When a check fails or crashes, the answer is no.' },
    ],
    code: `// Unsafe: three holes in one small page
app.get('/invoices/:id', async (req, res) => {
  const { rows } = await db.query(\`SELECT * FROM invoices WHERE id = \${req.params.id}\`);
  res.send(\`<h1>Invoice for \${rows[0].customer_name}</h1>\`);
});

// Safer
app.get('/invoices/:id', requireLogin, async (req, res) => {
  const { rows } = await db.query(
    'SELECT * FROM invoices WHERE id = $1 AND owner_id = $2',
    [req.params.id, req.user.id]
  );
  if (rows.length === 0) return res.status(404).send('Not found');
  res.render('invoice', { invoice: rows[0] }); // the template escapes text
});`,
    notes: [
      ['${req.params.id}', 'The visitor controls this text, and the database runs it as part of the SQL.'],
      ['<h1>Invoice for', 'A customer name can contain a script, and the browser would run it.'],
      ['owner_id = $2', 'The permission check. Without it, anyone can read any invoice by changing the number.'],
      ['res.status(404)', 'The same answer for "missing" and "not yours", so nobody learns which invoices exist.'],
    ],
    keyPoints: ['Check on the server, for every request, whether this person may do this.', 'Input is data. Never let it become code.', 'When in doubt, refuse.'],
    mistake: 'Checking permissions only in the interface. Anyone can call your API without your app, so the server has to check every time.',
    challenge: 'Sign in to your own app with two accounts. With the second one, try to open, change and delete things that belong to the first. Then try the same by calling the API directly.',
    exercise: js(
      'Write the permission check for an invoice. Return `{ status: 401 }` if nobody is signed in, and `{ status: 404 }` if the invoice does not exist or belongs to somebody else. Owners and admins get the invoice.',
      `const invoices = [
  { id: 17, ownerId: 'ana', total: 120 },
  { id: 18, ownerId: 'ben', total: 90 },
];

// user is null, or an object such as { id: 'ana', isAdmin: false }
function getInvoice(user, id) {
  const invoice = invoices.find((i) => i.id === id);
  return { status: 200, invoice };
}`,
      [
        ["getInvoice({ id: 'ana', isAdmin: false }, 17)", { status: 200, invoice: { id: 17, ownerId: 'ana', total: 120 } }, 'Ana sees her own invoice'],
        ["getInvoice({ id: 'ana', isAdmin: false }, 18)", { status: 404 }, 'Ana cannot see the invoice of Ben'],
        ['getInvoice(null, 17)', { status: 401 }, 'A visitor who is not signed in is stopped'],
        ["getInvoice({ id: 'zoe', isAdmin: true }, 18)", { status: 200, invoice: { id: 18, ownerId: 'ben', total: 90 } }, 'An admin sees every invoice'],
        ["getInvoice({ id: 'zoe', isAdmin: true }, 99)", { status: 404 }, 'An invoice that does not exist'],
      ],
      `const invoices = [
  { id: 17, ownerId: 'ana', total: 120 },
  { id: 18, ownerId: 'ben', total: 90 },
];

function getInvoice(user, id) {
  if (!user) return { status: 401 };

  const invoice = invoices.find((i) => i.id === id);
  const allowed = invoice && (user.isAdmin || invoice.ownerId === user.id);
  if (!allowed) return { status: 404 };

  return { status: 200, invoice };
}`,
      'Begin with the reasons to refuse, and return the invoice only on the last line.'
    ),
    questions: [
      q('You change a number in the address, and see the order of a stranger. What is missing?', ['A permission check on the server', 'A longer and more random address', 'A second step when people sign in'], 'Random addresses are harder to guess, but only a check makes them safe.'),
      q('How do you prevent SQL injection?', ['Pass values as parameters, never as part of the SQL', 'Remove all quotes from everything that people type', 'Allow only signed-in people to use the search box'], 'With parameters, the database never reads the value as a command.'),
      q('A secret key was in a public repository for one minute. What do you do?', ['Replace the key now, because bots may have copied it', 'Delete the commit, because one minute is very short', 'Make the repository private, and go on using the key'], 'Bots search public code all the time. A key that was public once is no longer secret.'),
    ],
  },
  {
    id: 'sr-12', trackId: 'senior', tier: 'Intermediate', minutes: 11, lang: 'js',
    title: 'Architecture: parts that can change',
    summary: 'Split a program into clear parts, and keep the rules of the business free of frameworks and tools.',
    read: [
      'Architecture is the set of decisions that are expensive to change later. Good architecture does not need many layers. It lets the next likely change touch one part, while the others do not notice.',
      { h: 'Split by what the business does', p: 'A folder called `controllers` says nothing about your program. Folders called `orders`, `payments` and `accounts` do. Each part looks after its own data, and offers a few functions to the others. If two parts always change together, they are really one.' },
      { h: 'Rules inside, tools outside', p: 'Your price rules should not know which database, payment company or framework you use. Let the rules ask for what they need, such as "something that can take a payment", and pass the real thing in from outside. In Swift, you describe it with a protocol, and in TypeScript with a type. Now you can test the rules in milliseconds, and replace a supplier without touching them.' },
      { h: 'Start with one program', p: 'Microservices let many teams release on their own. They also turn a simple function call into a network call that can be slow, fail or arrive twice. Most small teams do better with one program that has clear parts inside. You can move a part out later, when you have a real reason.' },
      { h: 'Every choice has a price', p: 'There is no best architecture. There are only trade-offs. Say what you gain, what you give up, and what would change your mind. Proven technology that your team knows well is often the best choice, even if it is not exciting.' },
    ],
    code: `// The rule. It knows nothing about payment companies or databases
export function createCheckout({ payments, orders, clock }) {
  return async function checkout(cart) {
    if (cart.items.length === 0) throw new Error('The cart is empty');

    const total = cart.items.reduce((sum, item) => sum + item.price, 0);
    const payment = await payments.charge(total);
    return orders.save({ total, paymentId: payment.id, paidAt: clock.now() });
  };
}

// The real app connects the real tools, in one place
const checkout = createCheckout({
  payments: cardPayments,
  orders: orderDatabase,
  clock: Date,
});

// A test connects simple stand-ins
const testCheckout = createCheckout({
  payments: { charge: async () => ({ id: 'test' }) },
  orders: { save: async (order) => order },
  clock: { now: () => 0 },
});`,
    notes: [
      ['{ payments, orders, clock }', 'The rule asks for what it needs. It does not go and fetch it.'],
      ['payments.charge(total)', 'Every payment company fits, as long as something offers `charge`.'],
      ['clock.now()', 'Even the time comes from outside, so a test can choose it.'],
      ["charge: async () => ({ id: 'test' })", 'A stand-in that answers at once and costs nothing.'],
    ],
    keyPoints: ['Name the parts after the business, not after the technology.', 'Pass tools in from outside.', 'Choose the simplest structure that fits your team.'],
    mistake: 'Copying the architecture of a very large company. It solves the problems of thousands of developers. You would pay the costs without having the problems.',
    challenge: 'List the outside tools in one of your projects, such as a database, an email service or a payment company. Pick one, and find every file that mentions it. Then move it behind one small module.',
    exercise: js(
      'This reminder is hard to test, because it sends real mail and reads the real clock. Write the same rules inside `createReminder`, and use the tools that are passed in. Return whether a mail was sent.',
      `// Before: the tools are fixed inside.
//
// function sendReminder(booking) {
//   const hoursLeft = (booking.startsAt - Date.now()) / 3600000;
//   if (hoursLeft > 0 && hoursLeft <= 24) {
//     realMail.send(booking.email, 'See you soon');
//     return true;
//   }
//   return false;
// }

function createReminder({ mail, clock }) {
  return function sendReminder(booking) {

  };
}`,
      [
        ["createReminder({ mail: { send() {} }, clock: { now: () => 0 } })({ email: 'ana@example.com', startsAt: 5 * 3600000 })", true, 'Five hours before the start, a mail is sent'],
        ["createReminder({ mail: { send() {} }, clock: { now: () => 0 } })({ email: 'ana@example.com', startsAt: 48 * 3600000 })", false, 'Two days before, it is too early'],
        ["createReminder({ mail: { send() {} }, clock: { now: () => 0 } })({ email: 'ana@example.com', startsAt: -3600000 })", false, 'After the start, it is too late'],
        ["(() => { const sent = []; const remind = createReminder({ mail: { send: (to, text) => sent.push(to + ': ' + text) }, clock: { now: () => 0 } }); remind({ email: 'ana@example.com', startsAt: 3600000 }); return sent; })()", ['ana@example.com: See you soon'], 'It uses the mail tool that was passed in'],
      ],
      `const HOUR = 60 * 60 * 1000;

function createReminder({ mail, clock }) {
  return function sendReminder(booking) {
    const hoursLeft = (booking.startsAt - clock.now()) / HOUR;
    const isSoon = hoursLeft > 0 && hoursLeft <= 24;
    if (isSoon) mail.send(booking.email, 'See you soon');
    return isSoon;
  };
}`,
      'Keep the rules as they are. Use `clock.now()` instead of `Date.now()`, and `mail.send()` instead of `realMail.send()`.'
    ),
    questions: [
      q('Why pass a payment service into a function instead of importing it inside?', ['You can test it with a stand-in, and replace it later', 'The function runs faster when it imports fewer files', 'A service may only be imported by a single file'], 'The function depends on what the service can do, and not on one particular company.'),
      q('Four people start a new product. Which structure is usually wise?', ['One program with clear parts inside', 'One small service for each feature', 'One small service for each person'], 'You get clear borders without the trouble of a network between the parts.'),
      q('What tells you that two modules should really be one?', ['They nearly always change together', 'They are written in the same language', 'They are shown on the same page'], 'A border that you cross with every change does not protect anything.'),
    ],
  },
  {
    id: 'sr-13', trackId: 'senior', tier: 'Intermediate', minutes: 12, lang: 'js', runnable: true,
    title: 'System design: growing step by step',
    summary: 'Estimate the load, find the bottleneck, and add caches, queues and copies only when you need them.',
    read: [
      'System design is about growth. It can look mysterious, but it uses a small set of building blocks. The skill is to know which problem each block solves, and which new problem it brings.',
      { h: 'Estimate first', p: 'A rough number beats a feeling. One million page views a day sounds like a lot, but it is only about 12 per second on average. Plan for a peak of five to ten times that. One ordinary server with a good database can often handle it. Work out the requests per second, the new data per day, and how quickly an answer has to arrive.' },
      { h: 'More servers', p: 'When one server is too busy, run several, and let a load balancer share out the requests. This only works if no server keeps something that the others need, such as a login in its own memory. Put shared data in a database, or in a store such as Redis.' },
      { h: 'Caches', p: 'A cache keeps an answer that was expensive to make. A CDN is a cache for pages and files, spread around the world and close to your users. The price is old data, so decide how old an answer may be, and how you refresh it. Cache what is read often and changes rarely.' },
      { h: 'Queues', p: 'Nobody should have to wait while you send emails or resize photos. Put the job into a queue, answer at once, and let a separate worker do it. A job can arrive twice, so make sure that doing it twice does no harm.' },
      { h: 'The database comes last', p: 'A database is the hardest part to multiply. Start with indexes and caching. Next, add read replicas, which are copies for reading that lag a little behind. Splitting the data over several databases is the last resort.' },
    ],
    code: `// A photo app: what does it need?
const users = 200_000; // people who are active each day
const viewsPerUser = 40;
const uploadsPerUser = 0.5;
const megabytesPerPhoto = 3;

const secondsPerDay = 24 * 60 * 60;
const averageViews = (users * viewsPerUser) / secondsPerDay;
const peakViews = averageViews * 8;
const gigabytesPerDay = (users * uploadsPerUser * megabytesPerPhoto) / 1000;

console.log('Views per second, average:', Math.round(averageViews));
console.log('Views per second, peak:', Math.round(peakViews));
console.log('New photos per day:', gigabytesPerDay, 'GB');
console.log('After one year:', Math.round((gigabytesPerDay * 365) / 1000), 'TB');`,
    notes: [
      ['secondsPerDay', 'A day has 86,400 seconds. For a quick estimate, 100,000 is close enough.'],
      ['averageViews * 8', 'Traffic is never even. Plan for the busiest minute, not for the average.'],
      ['gigabytesPerDay', 'The surprise is often here. The views are easy, but the photos keep piling up.'],
    ],
    keyPoints: ['Do the sums before you draw the boxes.', 'Find the bottleneck. Everything else can stay as it is.', 'Every block that you add also has to be run, paid for and repaired.'],
    mistake: 'Designing for a million users before you have a hundred. Keep the design simple, know where it will break first, and know what you would do then.',
    challenge: 'Choose an app that you use every day, and sketch how it might work: app, servers, database, cache and queue. Estimate its requests per second. What would break first if it grew ten times?',
    exercise: decide('Your recipe website is growing. Decide what to change at each stage.', [
      ['The site runs on one server with a PostgreSQL database. After a newspaper article, the recipe list takes 4 seconds. The server is nearly idle, but the database is at 100%. What do you do first?',
        ['Look at the slow query, and add the index that it needs', 'The query read all 80,000 recipes for each visitor. With an index, it takes 5 milliseconds. One line solved it.'],
        ['Add three more web servers, and share the visitors', 'The web server was idle. Now four servers are waiting for the same busy database.'],
        ['Move the recipes to a NoSQL database, which scales better', 'This takes weeks, and you still do not know what the problem was. In the meantime, the site stays slow.'],
      ],
      ['You now have ten times more visitors. Most of them open the same 50 recipes, which change about once a week.',
        ['Keep those pages in a CDN, and refresh them on a change', 'Most visits no longer reach your server. The pages open faster everywhere, and your bill gets smaller.'],
        ['Rent a much larger server for the database every month', 'It helps for a while and costs a lot, but it still prepares the same 50 answers millions of times.'],
        ['Add a read replica, so that two databases can answer', 'It can help, but now you run a copy that lags behind. A cache solves this case with less effort.'],
      ],
      ['People can now upload photos. Making the small versions takes 8 seconds, and the upload page seems to hang.',
        ['Accept the photo, put the job into a queue, and answer', 'The page answers in half a second. The small version appears a moment later.'],
        ['Show a nicer animation, so that the wait feels shorter', 'It feels a little better. On the train, people still lose their connection during those 8 seconds.'],
        ['Let the browser make the small versions, and trust it', 'You save work, but anybody can send you something else. Soon, a 90-megabyte file arrives.'],
      ],
      ['You add a second web server. Soon, people complain that they are signed out at random.',
        ['Move the logins from the memory of each server to a shared store', 'Both servers now know everybody. You could add a third one tomorrow.'],
        ['Always send the same person to the same server from now on', 'It works until that server restarts. Then everybody on it is signed out at once.'],
        ['Let each login last for a whole year instead of a single day', 'The other server still does not know these people. They are signed out just as often.'],
      ],
    ]),
    questions: [
      q('Roughly how many requests per second is one million a day, on average?', ['About 12', 'About 120', 'About 1,200'], 'A day has 86,400 seconds. The busiest minute can be several times higher.'),
      q('Which problem does a queue solve?', ['Slow jobs that people should not have to wait for', 'Pages that are read often and change very rarely', 'Queries that read a whole table to find one row'], 'For pages that are read often, use a cache. For the slow query, use an index.'),
      q('What is the price of a cache?', ['People may see data that is out of date', 'Each request takes a little longer than before', 'You can only use it with one single server'], 'Decide how old an answer may be, and how you will refresh it.'),
    ],
  },
];
