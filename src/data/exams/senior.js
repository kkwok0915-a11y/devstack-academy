import { code, line, pick, prints, typed } from './kinds.js';

export const SENIOR_EXAM = {
  'sr-2': [
    pick('You want to shorten this function. Which version does exactly the same?', code`
function shipping(total) {
  if (total > 100) {
    return 0;
  }
  return 5;
}`,
      ['return total > 100 ? 0 : 5', 'return total < 100 ? 5 : 0', 'return total >= 100 ? 0 : 5', 'return total > 100 ? 5 : 0'],
      'Look at the edge: for exactly 100, the old function returns 5. Two of the others make shipping free there.', 'js'),
  ],
  'sr-3': [
    line('TypeScript refuses this code. Which line is wrong?', code`
type State =
  | { status: 'loading' }
  | { status: 'done'; items: string[] }
  | { status: 'failed'; message: string };

function show(state: State) {
  if (state.status === 'loading') return 'Loading';
  return state.items.length + ' items'; «
}`,
      'Only "loading" is out. The state can still be "failed", and then there are no items. Handle this case first.', { lang: 'ts' }),
    pick('The server sends { "name": null }. Who notices it first?', code`
type User = { name: string };

const user = (await response.json()) as User;
show(user);

function show(user: User) {
  title.textContent = user.name.toUpperCase();
}`,
      ['The browser, in the last function', 'TypeScript, during the build', 'TypeScript, in the line with "as"', 'The browser, in the line with "as"'],
      '`as` is a promise from you, and nobody checks it. Check data from outside when it arrives, for example with Zod.', 'ts'),
  ],
  'sr-4': [
    pick('Somebody changes `>=` to `>` by mistake. What do the tests say?', code`
const isFree = (total) => total >= 100;

test('free', () => assert.equal(isFree(101), true));
test('not free', () => assert.equal(isFree(99), false));`,
      ['Both are green', 'Both are red', 'Only "free" is red', 'Only "not free" is red'],
      'The two versions differ only for exactly 100, and no test asks for that. Always test the edge itself.', 'js'),
  ],
  'sr-5': [
    line('The console says "Cannot read properties of undefined (reading \'price\')". Which line is the cause?', code`
export function total(items) {
  let sum = 0;
  for (let i = 0; i <= items.length; i += 1) { «
    const item = items[i];
    sum += item.price;
  }
  return sum;
}`,
      'It crashes two lines later, but the cause is `<=`. The last round asks for an element behind the end.', { lang: 'js' }),
  ],
  'sr-6': [
    prints(code`
function price(count, isVip) {
  let p = count * 10;
  if (isVip) p = p * 0.9;
  if (count > 5) p = p - 5;
  if (p > 50 && !isVip) p = 50;
  return p;
}
console.log(price(6, true), price(6, false));`,
      '49 50',
      'With VIP: 60, then 54, then 49. Without: 60, then 55, and then the limit of 50. Write such results down as tests before you change old code.', 'js'),
  ],
  'sr-7': [
    pick('Both lists have 10,000 names, and none of them is in both. How many comparisons does this need?', code`
const both = a.filter((name) => b.includes(name));`,
      ['100 million', '1 million', '20,000', '10,000'],
      '`includes` walks through all of b, for every name in a. With `new Set(b)` and `has`, there are only about 20,000 steps.', 'js'),
    prints(code`
const ids = new Set([1, '1', 1, 2]);
ids.add(2);
console.log(ids.size, ids.has('2'));`,
      '3 false',
      'A set keeps each value once, but 1 and the text "1" are two values. That is a common reason why "it is not found".', 'js'),
  ],
  'sr-8': [
    pick('Tom has no order. Is he in the result?', code`
SELECT u.name, o.total
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE o.total < 100;`,
      ['No, WHERE removes him', 'Yes, with NULL as total', 'Yes, with 0 as total', 'No, LEFT JOIN removes him'],
      'The `LEFT JOIN` keeps him, with NULL. But NULL < 100 is not true, so `WHERE` throws him out. Put the condition into the `ON`.', 'sql'),
    typed('The column score contains 5, NULL and 10. Which three numbers does the query return?', code`
SELECT count(*), count(score), sum(score)
FROM results;`,
      ['3, 2, 15'],
      '`count(*)` counts rows, and `count(score)` counts values. NULL is not a value, and `sum` leaves it out.', 'sql'),
  ],
  'sr-9': [
    pick('Which condition gets almost no help from this index?', code`
CREATE INDEX ON orders (user_id, created_at);`,
      ["WHERE created_at > '2026-12-01'", 'WHERE user_id = 7', "WHERE user_id = 7 AND created_at > '2026-12-01'", 'WHERE user_id = 7 ORDER BY created_at'],
      'It is like a phone book, sorted by family name and then by first name. Without the family name, the order does not help you.', 'sql'),
    typed('The stock was 10, and A and B have each sold one. What does the database say now?', code`
A: SELECT stock FROM items WHERE id = 1;       -- 10
B: SELECT stock FROM items WHERE id = 1;       -- 10
A: UPDATE items SET stock = 9 WHERE id = 1;
B: UPDATE items SET stock = 9 WHERE id = 1;`,
      '9',
      'One sale is lost, because B did not know about A. Let the database calculate: `SET stock = stock - 1`.', 'sql'),
  ],
  'sr-10': [
    pick('A search engine follows every link on the page. What happens?', code`
<ul>
  <li>Mia <a href="/users/7/delete">Delete</a></li>
  <li>Tom <a href="/users/8/delete">Delete</a></li>
</ul>`,
      ['It deletes the users', 'It gets a 405', 'It asks for confirmation', 'It ignores these links'],
      'A link sends a GET, and GET must never change anything. Use a button that sends DELETE or POST, and check who is asking.', 'html'),
  ],
  'sr-11': [
    line('A visitor calls himself "<img src=x onerror=…>", and his code runs for everybody. Which line lets it in?', code`
async function showGuests(list) {
  const guests = await loadGuests();
  for (const guest of guests) {
    const item = document.createElement('li');
    item.innerHTML = guest.name; «
    list.append(item);
  }
}`,
      '`innerHTML` turns a text into HTML, with everything in it. `textContent` shows the text as it is.', { lang: 'js' }),
    pick('Mia is signed in. What can she do here?', code`
app.get('/invoices/:id', requireUser, async (req, res) => {
  const invoice = await db.invoice.find(req.params.id);
  if (!invoice) return res.status(404).end();
  res.json(invoice);
});`,
      ['Read the invoices of others', 'Read only her own invoices', 'Change the invoices of others', 'Nothing, an admin has to help'],
      'She only has to try other numbers in the address. "Signed in" does not mean "allowed", so compare the owner too.', 'js'),
  ],
  'sr-13': [
    pick('Somebody changes a price in the database. When do people see it?', code`
const cache = new Map();

async function getPrice(id) {
  if (!cache.has(id)) {
    cache.set(id, await loadPrice(id));
  }
  return cache.get(id);
}`,
      ['After the next restart', 'At once', 'With the next request', 'After one minute'],
      'Nothing ever leaves this cache. Every cache needs an answer to one question: when is the value too old?', 'js'),
  ],
  'sr-14': [
    prints(code`
const times = [100, 100, 100, 100, 100, 100, 100, 100, 100, 5000];

const average = times.reduce((a, b) => a + b) / times.length;
const median = times.toSorted((a, b) => a - b)[5];
console.log(average, median);`,
      '590 100',
      'Nobody waits for 590 ms. Nine people wait 100, and one waits 5000. So look at p50 and p95, and not at the average.', 'js'),
  ],
  'sr-15': [
    typed('The database is down. How many queries does one tap in the app cause?', code`
App       tries each request 3 times
Gateway   tries each request 3 times
Service   tries each query   3 times`,
      '27',
      '3 times 3 times 3. Repeat in one place only. Otherwise you attack your own system when it is weak.', 'text'),
    prints(code`
let failures = 0;

function call(works) {
  if (failures >= 2) return 'skipped';
  if (!works) { failures += 1; return 'failed'; }
  failures = 0;
  return 'ok';
}
const answers = [false, true, false, false, true].map((works) => call(works));
console.log(answers.join(' '));`,
      'failed ok failed failed skipped',
      'After two failures in a row, it no longer asks. This one also stays closed for ever, so a real one tries again after a pause.', 'js'),
  ],
  'sr-16': [
    line('During the release, the old version of the app runs for ten more minutes. Which line breaks it?', code`
ALTER TABLE users ADD COLUMN full_name text;
UPDATE users SET full_name = name;
CREATE INDEX CONCURRENTLY ON users (full_name);
ALTER TABLE users DROP COLUMN name; «`,
      'The old version still reads `name`. Add new things first, change the app, and remove the old column weeks later.', { lang: 'sql' }),
  ],
  'sr-17': [
    typed('How many more requests may fail this month?', code`
Target for this month     99.9% of all requests work
Requests this month       1,000,000
Failed so far             700`,
      ['300'],
      '0.1 percent of a million are 1,000. That is your budget for mistakes, and 700 of it are used. Now is a good time for smaller steps.', 'text'),
  ],
  'sr-18': [
    pick('It is 14:09. What do you do first?', code`
14:02  Release 812 goes live
14:05  12% of all payments fail, before it was 0.1%
14:06  CPU, memory and database look normal
14:08  Somebody finds a strange line in the new payment code`,
      ['Go back to release 811', 'Repair the strange line', 'Restart the database', 'Wait for more numbers'],
      'First stop the damage, and then look for the cause. The time fits, and going back takes a minute. A quick repair is one more untested release.', 'text'),
  ],
  'sr-19': [
    pick('Who cannot buy anything here?', code`
<div class="button" onclick="buy()">
  <img src="cart.svg" alt="">
  Buy
</div>`,
      ['People who use the keyboard', 'People who see badly', 'People on a phone', 'People with an old browser'],
      'You cannot reach a `div` with the Tab key, and a screen reader does not call it a button. A real `<button>` can do all of that.', 'html'),
  ],
  'sr-20': [
    typed('Two people work side by side. After how many days can this be finished?', code`
A  Design    2 days
B  Server    5 days, needs A
C  Screens   4 days, needs A
D  Test      2 days, needs B and C`,
      ['9', '9 days'],
      '2, then 5, then 2. The screens fit next to the server. Whoever wants to be faster has to look at A, B or D, because C does not help.', 'text'),
  ],
  'sr-21': [
    pick('A new colleague reads this in two years. What does she miss the most?', code`
# 12. We use PostgreSQL

Status: accepted, 24 December 2026

We store all data in PostgreSQL 18. It runs on two servers,
and we make a backup every night.`,
      ['Why, and what else was possible', 'Who installs the new versions', 'How the tables look today', 'The commands for a backup'],
      'She can see the "what" in the system. Only the document can tell her the reasons, and whether they still hold.', 'text'),
  ],
  'sr-23': [
    pick('The rule says: from 18 years on. Which comment helps the most?', code`
function canOrderWine(user) {
  if (user.age > 18) {
    return true;
  }
  return false;
}`,
      ['What happens at exactly 18? A test would show it.', 'This is wrong. Please be more careful next time.', 'I would write this in one line, that looks nicer.', 'Looks good to me! Nice work, and thanks a lot.'],
      'It names the problem and shows a way to check it, without judging the person. The style can wait, because the mistake cannot.', 'js'),
  ],
  'sr-24': [
    prints(code`
// "Remove duplicates and keep the order"
function unique(list) {
  const seen = {};
  return list.filter((value) => {
    if (seen[value]) return false;
    seen[value] = true;
    return true;
  });
}
console.log(unique([1, '1', 2, 2]).length);`,
      '2',
      'It looks right, but the keys of an object are always texts. So 1 and "1" are the same here, and one is lost. `[...new Set(list)]` keeps both.', 'js'),
    line('An AI tool has written this. Which line needs a closer look before you run it?', code`
import express from 'express';
import { readFile } from 'node:fs/promises';
import { formatPrice } from 'express-price-format-utils'; «

const app = express();
app.get('/', async (req, res) => {
  res.send(formatPrice(await readFile('price.txt', 'utf8')));
});`,
      'AI tools sometimes invent packages, and attackers publish them under these names. Look it up on npm first: who makes it, since when, and who uses it?', { lang: 'js' }),
  ],
};
