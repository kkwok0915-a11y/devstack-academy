import { q, fill, js, decide } from './helpers.js';

// Senior skills, level 3: keep software fast, safe and running.
export const PRODUCTION_LESSONS = [
  {
    id: 'sr-14', trackId: 'senior', tier: 'Advanced', minutes: 11, lang: 'js', runnable: true,
    title: 'Performance you can measure',
    summary: 'Find out what is slow for real people before you change anything.',
    read: [
      'Everybody has an opinion about what is slow, and these opinions are often wrong. Measure, change one thing, and measure again. Without numbers, you cannot tell an improvement from a guess.',
      { h: 'Averages hide the pain', p: 'If nine people wait 0.1 seconds and one waits 10, the average is about 1 second, and it describes nobody. Look at percentiles instead. A p95 of 2 seconds means that 95% of the requests took 2 seconds or less, and the rest took longer. Your best customers often have the most data, so they are often in the slow group.' },
      { h: 'What people feel', p: 'On the web, the Core Web Vitals measure how soon the main content appears (LCP), how quickly the page reacts (INP) and how much it jumps around (CLS). Good values are at most 2.5 seconds, 200 milliseconds and 0.1, for at least 75% of visits. For iPhone apps, look at launch time, hangs and scrolling in Instruments and in the Xcode Organizer.' },
      { h: 'Look in the right order', p: 'The cause is usually the network or the database: too many downloads, files that are too large, or slow queries. A clumsy loop is rarely the problem. Open the network tab first. Send less, send it sooner, and do not do the same work twice.' },
      { h: 'Keep it fast', p: 'Speed gets lost a little at a time. Set a budget, such as "the home page loads at most 200 KB of JavaScript", and let CI fail when a change goes over it. Test on a cheap phone with a slow connection, because that is what many people have.' },
    ],
    code: `// Response times of ten requests, in milliseconds
const times = [90, 95, 100, 100, 105, 110, 110, 120, 130, 4000];

const average = times.reduce((sum, t) => sum + t, 0) / times.length;

// The value that p percent of the requests stay at or below
function percentile(values, p) {
  const sorted = values.toSorted((a, b) => a - b);
  const position = Math.ceil((p / 100) * sorted.length);
  return sorted[Math.max(0, position - 1)];
}

console.log('Average:', average);
console.log('p50:', percentile(times, 50));
console.log('p95:', percentile(times, 95));`,
    notes: [
      ['const average', 'The result is 496, but not one request took about 496 milliseconds.'],
      ['toSorted((a, b) => a - b)', 'Sorts by size. Without this function, JavaScript sorts numbers like words.'],
      ['percentile(times, 50)', 'The typical request: 105 milliseconds.'],
      ['percentile(times, 95)', 'The slow end, where people give up.'],
    ],
    keyPoints: ['Measure real visits, not only your own computer.', 'Look at p75 and p95 instead of the average.', 'Check the network and the database before you tune a loop.'],
    mistake: 'Testing only on your own fast computer, with a test account that holds three items. Your users have older phones, weaker connections and years of data.',
    challenge: 'Open your live site in Chrome, run Lighthouse, and write down the numbers. Fix only the largest problem, deploy, and measure again. Then do the same on a phone with mobile data.',
    exercise: js(
      'Find the pages that are slow for too many people: return each page whose p75 is above the limit. `percentile` is ready to use.',
      `// The value that p percent of the values stay at or below
function percentile(values, p) {
  const sorted = values.toSorted((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil((p / 100) * sorted.length) - 1)];
}

// visits: [{ page: '/', ms: 1200 }, { page: '/shop', ms: 3100 }]
// limit:  2500
// result: ['/shop']
function slowPages(visits, limit) {

}`,
      [
        ["slowPages([{ page: '/', ms: 900 }, { page: '/shop', ms: 3100 }], 2500)", ['/shop'], 'One visit to each page'],
        ["slowPages([{ page: '/', ms: 900 }, { page: '/', ms: 1000 }, { page: '/', ms: 1100 }, { page: '/', ms: 9000 }], 2500)", [], 'One slow visit in four does not make a page slow'],
        ["slowPages([{ page: '/a', ms: 2000 }, { page: '/a', ms: 3000 }, { page: '/a', ms: 3100 }, { page: '/a', ms: 3200 }], 2500)", ['/a'], 'Three slow visits in four do'],
        ["slowPages([{ page: '/', ms: 2500 }], 2500)", [], 'Exactly at the limit is still good'],
        ['slowPages([], 2500)', [], 'No visits, no slow pages'],
      ],
      `function percentile(values, p) {
  const sorted = values.toSorted((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil((p / 100) * sorted.length) - 1)];
}

function slowPages(visits, limit) {
  const timesByPage = new Map();
  for (const { page, ms } of visits) {
    if (!timesByPage.has(page)) timesByPage.set(page, []);
    timesByPage.get(page).push(ms);
  }

  return [...timesByPage]
    .filter(([, times]) => percentile(times, 75) > limit)
    .map(([page]) => page);
}`,
      'First collect the times of each page in a Map. Then keep the pages whose p75 is above the limit.'
    ),
    questions: [
      q('The p95 of a page is 3 seconds. What does that mean?', ['About 5% of the visits take longer', 'About 95% of the visits take longer', 'An average visit takes that long'], '95% of the visits take 3 seconds or less. The slowest 5% wait longer.'),
      q('Which Core Web Vital tells you how quickly a page reacts to a tap?', ['INP', 'LCP', 'CLS'], 'INP stands for Interaction to Next Paint. LCP is about loading, and CLS is about content that jumps.'),
      q('A page is slow. What do you do first?', ['Measure where the time goes', 'Improve the longest loop', 'Put a cache in front of it'], 'Otherwise you may spend a week on a part that takes 1% of the time.'),
    ],
  },
  {
    id: 'sr-15', trackId: 'senior', tier: 'Advanced', minutes: 11, lang: 'js',
    title: 'When other systems fail',
    summary: 'Use time limits, careful retries and a plan B, so that one broken part does not take everything down.',
    read: [
      'Everything that you depend on will fail at some point: the network, the payment company, your own database. You cannot prevent that. You can decide in advance what your program does then.',
      { h: 'Always set a time limit', p: 'A slow service can be worse than a dead one. Without a time limit, your requests wait, pile up and use all your connections, until the whole site stops because of one small feature. Decide for each call how long an answer is still useful.' },
      { h: 'Try again, but gently', p: 'A short problem is often gone on the second try. Wait longer before each attempt, for example 1, 2 and then 4 seconds. This is called exponential backoff. Add a little randomness, known as jitter, so that thousands of phones do not all return in the same second. Repeat only what is safe to repeat, and give up after a few attempts.' },
      { h: 'Stop asking for a while', p: 'If a service has failed many times in a row, stop calling it for a minute, and answer at once. This is a circuit breaker. It keeps your own program from waiting, and gives the other side time to recover.' },
      { h: 'Have a plan B', p: 'If the recommendations are down, show the best sellers. If the live price is missing, show the last known one with its time. A page with one gap is far better than an error page. Decide together with the business which parts must always work.' },
    ],
    code: `// Ask for recommendations, but never wait longer than 2 seconds
async function recommendations(userId) {
  try {
    const response = await fetch(\`/api/recommendations/\${userId}\`, {
      signal: AbortSignal.timeout(2000),
    });
    if (!response.ok) throw new Error(\`Status \${response.status}\`);
    return await response.json();
  } catch (error) {
    report(error);        // we want to know about it
    return bestSellers(); // and the customer still sees something useful
  }
}

// 1, 2 and 4 seconds, plus up to half a second of chance
const delay = (attempt) => 1000 * 2 ** attempt + Math.random() * 500;`,
    notes: [
      ['AbortSignal.timeout(2000)', 'Cancels the request after 2 seconds.'],
      ['!response.ok', 'An answer with status 500 is not an error for `fetch`, so check it yourself.'],
      ['return bestSellers()', 'A simpler answer instead of an error page.'],
      ['Math.random() * 500', 'Jitter. It spreads out clients that failed at the same moment.'],
    ],
    keyPoints: ['Every call to another system needs a time limit.', 'Retry a few times, with longer pauses, and only when it is safe.', 'Know in advance what people see when a part is missing.'],
    mistake: 'Retrying on every level. If three layers each try three times, one click becomes 27 calls to a service that is already struggling. Retry in one place only.',
    challenge: 'List every outside service that your project calls. For each one, write down the time limit, what happens when it fails, and what people see then. Switch one off, and check whether you were right.',
    exercise: js(
      'Finish `retry`. Run the task again when it fails, up to the given number of attempts. Before the second attempt call `wait(1000)`, before the third `wait(2000)`, and so on, always twice as long. If the last attempt fails too, throw its error.',
      `// task and wait are async functions.
async function retry(task, attempts, wait) {
  return await task();
}`,
      [
        ["await retry(async () => 'done', 3, async () => {})", 'done', 'Returns the result of a task that works'],
        ["await (async () => { let calls = 0; return retry(async () => { calls += 1; if (calls < 3) throw new Error('busy'); return calls; }, 3, async () => {}); })()", 3, 'Succeeds on the third attempt'],
        ["await (async () => { const waits = []; let calls = 0; await retry(async () => { calls += 1; if (calls < 4) throw new Error('busy'); }, 4, async (ms) => { waits.push(ms); }); return waits; })()", [1000, 2000, 4000], 'Waits 1, 2 and 4 seconds'],
        ["await (async () => { let calls = 0; try { await retry(async () => { calls += 1; throw new Error('down'); }, 3, async () => {}); } catch (error) { return error.message + ' after ' + calls; } })()", 'down after 3', 'Gives up after three attempts, and throws the error'],
        ["await (async () => { let waits = 0; try { await retry(async () => { throw new Error('down'); }, 2, async () => { waits += 1; }); } catch { return waits; } })()", 1, 'Does not wait after the last attempt'],
      ],
      `async function retry(task, attempts, wait) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await task();
    } catch (error) {
      const isLast = attempt === attempts - 1;
      if (isLast) throw error;
      await wait(1000 * 2 ** attempt);
    }
  }
}`,
      'Put `try` and `catch` into a loop. `return await task()` leaves the function as soon as it works. In the `catch` block, throw the error if this was the last attempt.'
    ),
    questions: [
      q('Why should each retry wait longer than the one before?', ['It gives a struggling service time to recover', 'It makes the next answer more accurate', 'It needs less memory than a short pause'], 'Many clients that return at once would push the service down again.'),
      q('Which request should you never simply repeat?', ['A payment without a unique key', 'A request for a list of products', 'A request for one old invoice'], 'Reading twice does no harm. Paying twice does.'),
      q('A supplier suddenly needs 30 seconds instead of 1. What protects your site?', ['A time limit on each call', 'More retries for each call', 'A larger server for your site'], 'More retries would make it worse, because even more requests would wait for the slow service.'),
    ],
  },
  {
    id: 'sr-16', trackId: 'senior', tier: 'Advanced', minutes: 12, lang: 'sql',
    title: 'Releasing without fear',
    summary: 'Release small changes often, switch features on slowly, and change a database while the site keeps running.',
    read: [
      'Releases are frightening when they are large and rare. Make them small and frequent, and they become boring. The DORA research group, which has studied software teams for more than ten years, looks at two sides of this: how quickly changes reach users, and how often they cause trouble. A strong team does well at both.',
      { h: 'Deploying is not releasing', p: 'Put new code behind a feature flag, which is a switch that you can flip without deploying. The code is live, but nobody sees it. Turn it on for yourself, then for 1% of the users, then for 10%. If errors rise, switch it off within seconds. Remove the flag when you are done, because old flags confuse everybody.' },
      { h: 'Know the way back', p: 'Before each release, know how you would undo it. On the web, you can go back to the last version in a minute. An app is different, because people keep the version that they installed. Use a phased release in App Store Connect: 1% of the people with automatic updates get it on the first day, and all of them by the seventh. Put risky features behind a flag that your server controls.' },
      { h: 'Change the database in steps', p: 'During a release, old and new code run at the same time, and both must work with the same database. To rename a column, add the new one, write to both, copy the old data, read from the new one, and delete the old one in a later release. This is called expand and contract.' },
    ],
    code: `-- Goal: rename "name" to "full_name" while the site keeps running

-- Release 1, expand. Old code does not notice the new column
ALTER TABLE users ADD COLUMN full_name text;
-- The new code writes to both columns, and still reads "name"

-- Then copy the old data, in small portions
UPDATE users SET full_name = name
WHERE full_name IS NULL AND id BETWEEN 1 AND 10000;

-- Release 2. The code reads "full_name", and still writes to both,
-- so you can go back if something is wrong

-- Release 3. The code stops using "name", which may now stay empty
ALTER TABLE users ALTER COLUMN name DROP NOT NULL;

-- Days later, contract
ALTER TABLE users DROP COLUMN name;`,
    notes: [
      ['ADD COLUMN full_name text', 'Safe while the old version is still running, because it ignores the new column.'],
      ['BETWEEN 1 AND 10000', 'Small portions keep the table usable. One huge update would lock all its rows until the end.'],
      ['DROP NOT NULL', 'Without this, new users could not be saved once the code no longer fills in "name".'],
      ['DROP COLUMN name', 'The only step that you cannot undo, so it comes last and alone.'],
    ],
    keyPoints: ['Small releases are safer than large ones.', 'Separate deploying code from switching a feature on.', 'Old and new code must be able to share the database.'],
    mistake: 'Saving up changes for one large release on Friday evening. If something breaks, twenty changes are suspects, and nobody is there to help.',
    challenge: 'Put one feature of your project behind a flag that you can change without deploying. On a quiet day, practise going back to the previous version, and write down how long it took.',
    exercise: js(
      'Finish `isEnabled` for a slow rollout. The same person must always get the same answer. Raising the percentage must not take the feature away from anyone, and two flags should not always pick the same people.',
      `// Turns a text into a number from 0 to 99.
// The same text always gives the same number.
function bucket(text) {
  let hash = 0;
  for (const character of text) {
    hash = (hash * 31 + character.charCodeAt(0)) % 100003;
  }
  return hash % 100;
}

// flag: { name: 'new-checkout', percent: 20 }
function isEnabled(flag, userId) {
  return Math.random() * 100 < flag.percent;
}`,
      [
        ["Array.from({ length: 500 }, (_, i) => isEnabled({ name: 'search', percent: 0 }, 'user' + i)).filter(Boolean).length", 0, 'At 0%, nobody gets it'],
        ["Array.from({ length: 500 }, (_, i) => isEnabled({ name: 'search', percent: 100 }, 'user' + i)).filter(Boolean).length", 500, 'At 100%, everybody gets it'],
        ["Array.from({ length: 500 }, (_, i) => isEnabled({ name: 'search', percent: 50 }, 'user' + i) === isEnabled({ name: 'search', percent: 50 }, 'user' + i)).every(Boolean)", true, 'The same person always gets the same answer'],
        ["Array.from({ length: 500 }, (_, i) => !isEnabled({ name: 'search', percent: 20 }, 'user' + i) || isEnabled({ name: 'search', percent: 40 }, 'user' + i)).every(Boolean)", true, 'Going from 20% to 40% takes it away from nobody'],
        ["Array.from({ length: 500 }, (_, i) => isEnabled({ name: 'search', percent: 50 }, 'user' + i) !== isEnabled({ name: 'checkout', percent: 50 }, 'user' + i)).some(Boolean)", true, 'Two flags pick different people'],
      ],
      `function bucket(text) {
  let hash = 0;
  for (const character of text) {
    hash = (hash * 31 + character.charCodeAt(0)) % 100003;
  }
  return hash % 100;
}

function isEnabled(flag, userId) {
  return bucket(flag.name + ':' + userId) < flag.percent;
}`,
      'Give `bucket` the name of the flag together with the id of the user, and compare the result with the percentage.'
    ),
    questions: [
      q('What is the difference between deploying and releasing?', ['Deployed code can be live before anyone sees the feature', 'Websites are deployed, while mobile apps are released', 'People deploy by hand, while a release is automatic'], 'A feature flag separates the two, so you can release without a new deployment.'),
      q('You want to rename a database column. Which step comes first?', ['Add the new column next to the old one', 'Rename the column, and deploy quickly', 'Delete the old column during the night'], 'For a while, old and new code run side by side, and both need their column.'),
      q('Errors rise right after a release. What do you do first?', ['Go back to the last version, or switch the flag off', 'Search the code for the bug while the errors go on', 'Write a quick fix, and release it without testing'], 'Stop the damage first. After that, you can look for the cause in peace.'),
    ],
  },
  {
    id: 'sr-17', trackId: 'senior', tier: 'Advanced', minutes: 10, lang: 'js',
    title: 'Know before your users do',
    summary: 'Write logs that you can search, set a target for reliability, and get alerts only when people are affected.',
    read: [
      'If a customer has to tell you that the site is down, you found out too late. Monitoring answers two questions: does it work for people right now, and if not, where do I look?',
      { h: 'Logs that you can search', p: 'Write logs as data and not as sentences: the name of the event, the id of the order, how long it took. Give each request an id, and pass it on to every service, so that you can follow one request through the whole system. Never log passwords or card numbers, and log no more personal data than you need.' },
      { h: 'Measure what people feel', p: 'A busy processor is not a problem by itself. Failed checkouts are. Watch four things for each service: how much traffic it gets, how many requests fail, how long they take, and how close it is to its limits.' },
      { h: 'Set a target', p: 'Nothing works 100% of the time, and each step closer to it costs much more than the last. Agree on a service level objective (SLO), such as "99.9% of checkouts succeed, over 30 days". The other 0.1% is your error budget, which equals about 43 minutes of complete failure. While there is budget left, release quickly. When it is used up, work on stability first.' },
      { h: 'Alerts that deserve attention', p: 'Wake somebody only if people are affected and there is something to do about it. Everything else can wait for the morning. If nobody reacts to an alert, fix it or delete it, because false alarms teach people to ignore real ones.' },
    ],
    code: `// One event, written as data. You can search it, count it and chart it
log.info({
  event: 'checkout_failed',
  requestId: request.id,
  orderId: order.id,
  reason: 'card_declined',
  durationMs: 412,
});

// How much of this month's error budget is used?
const target = 0.999;
const checkouts = 2_000_000;
const failures = 1_300;

const budget = Math.round(checkouts * (1 - target)); // 2000
console.log(\`\${failures} of \${budget} allowed failures are used\`);`,
    notes: [
      ["event: 'checkout_failed'", 'A fixed name. You can count it, and set an alert on it.'],
      ['requestId: request.id', 'The same id in every service, so that you can follow one request.'],
      ["reason: 'card_declined'", 'A declined card is not your failure. With a reason, you can tell the two apart.'],
      ['checkouts * (1 - target)', 'The error budget: 2,000 failures in two million checkouts.'],
    ],
    keyPoints: ['Log events as data, with an id that connects them.', 'Measure what people notice, not only what the server does.', 'Agree on a target, and use the error budget to decide what comes next.'],
    mistake: 'Logging everything just in case. The one important line drowns, the bill grows, and personal data ends up in places where it should not be.',
    challenge: 'Add error reporting to your live project, for example with Sentry, and cause an error on purpose. How long does it take until you know about it? Does the message tell you where to look?',
    exercise: fill('Record failed payments, and wake somebody only when the budget is used up.', `// Write the event as data, not as a sentence
log.error({
  ⟦event¦name¦type⟧: 'payment_failed',
  requestId: ⟦request.id⟧, // the same id in every service
  durationMs: Date.now() - startedAt,
});

// The target: 99.5% of payments succeed
const target = ⟦0.995¦.995⟧;
const payments = 40_000;
const budget = Math.round(payments * (1 - ⟦target⟧)); // 200

// Nobody has to get up while there is budget left
if (failures ⟦>¦>=⟧ budget) {
  wakeUp(onCallDeveloper);
}`, 'Write the target as a number between 0 and 1. The first field of the log says what happened.'),
    questions: [
      q('Your target is 99.9% over 30 days. How much complete failure does that allow?', ['About 43 minutes', 'About 4 minutes', 'About 7 hours'], '30 days have 43,200 minutes, and 0.1% of that is about 43. With 99%, it would be about 7 hours.'),
      q('Which alert deserves to wake somebody at night?', ['One in ten checkouts fails', 'A server uses 85% of its memory', 'The nightly report took longer'], 'People are affected right now, and somebody can do something about it.'),
      q('Why should every request have an id?', ['So that you can follow it through every service', 'So that the database can sort the requests', 'So that no request is ever processed twice'], 'One search for the id shows everything that happened to this request.'),
    ],
  },
  {
    id: 'sr-18', trackId: 'senior', tier: 'Advanced', minutes: 10, lang: 'text',
    title: 'Handling an outage',
    summary: 'Stay calm, stop the damage first, keep people informed, and learn from it without blame.',
    read: [
      'Sooner or later, something important breaks while people are using it. How you behave in that hour is remembered longer than any feature. The good news is that you can practise it.',
      { h: 'Stop the damage first', p: 'Your first job is to help your users. Understanding the bug can wait. Go back to the last version, switch the feature off, or send the traffic elsewhere. Ask "what changed?", because many outages begin with a change: a release, a setting, or a certificate that ran out.' },
      { h: 'One person leads', p: 'In a larger outage, one person coordinates and repairs nothing. The others investigate, and say what they are about to try. Write everything into one shared channel, with the time. This stops people from undoing each other\'s work, and it becomes your report later.' },
      { h: 'Tell people early', p: 'Say what is affected, what you are doing and when the next update comes, even if you do not know the cause yet: "One in three payments fails. We are going back to the last version. Next update at 14:45." Silence makes people fear the worst, and then they call you.' },
      { h: 'Learn without blame', p: 'Afterwards, write a short report, often called a postmortem: what happened, who was affected, why, and what you will change. Do not stop at "Tom deployed the wrong file". Ask why that was possible, and why nobody noticed for 17 minutes. If people are punished for mistakes, they hide them, and nobody learns.' },
    ],
    code: `# Payments failed for 38 minutes, 4 March

## Impact
From 14:02 to 14:40, one in three payments failed. About 410 customers were affected. Nobody was charged twice.

## Timeline
14:02 Release 218 goes live
14:19 Support reports failed payments
14:31 The team goes back to release 217
14:40 Payments work again

## Why it happened
The release needed a new setting. It existed in the test system, but not in production.

## Why it took so long
No alert watches how many payments succeed, so customers noticed first.

## What we will change
- Stop a release if a setting is missing (Ana, 11 March)
- Alert when more than 2% of payments fail (Ben, 8 March)`,
    notes: [
      ['one in three payments failed', 'A number instead of "some problems". People want to know how bad it was.'],
      ['14:19 Support reports', 'Seventeen minutes passed before anyone on the team knew. That is half of the story.'],
      ['It existed in the test system', 'Describes the system. It does not name the person who forgot the setting.'],
      ['(Ana, 11 March)', 'Each action has a name and a date. Without them, it will not happen.'],
    ],
    keyPoints: ['First stop the damage, then look for the cause.', 'Send short updates before people have to ask.', 'Change the system, so that the same mistake cannot happen again.'],
    mistake: 'Trying several fixes at once. If it gets better, you do not know why. If it gets worse, you do not know that either. Say what you will do, do one thing, and look at the result.',
    challenge: 'On a quiet day, break your own project on purpose, for example by removing a setting from a preview deployment. Time how long it takes to notice and to go back. Then explain what happened in five sentences.',
    exercise: decide('It is 14:19, and you are on call. Support writes: "Customers say that they cannot pay."', [
      ['What do you do first?',
        ['Check how many payments fail, and when it began', 'One in three fails, and it began at 14:02. Now you know that it is serious, and where to look.'],
        ['Ask support to wait until you have found the bug', 'Support has nothing to tell the customers, and you still do not know how bad it is.'],
        ['Restart every server, because that often helps', 'For a minute, nobody can pay at all. Nothing gets better, and useful traces are gone.'],
      ],
      ['A release went live at 14:02, the same minute in which the errors began. What now?',
        ['Go back to the previous release right away', 'Nine minutes later, payments work again. Now you can study the release in peace.'],
        ['Read the changes in the release, line by line', 'You find the mistake after 25 minutes. Until then, hundreds of payments have failed.'],
        ['Write a fix, and put it live straight away', 'Under pressure, you miss a second problem. Now you have two.'],
      ],
      ['While the old version is going out, your manager asks what is happening.',
        ['Say what is affected, what you are doing, and when you will write again', 'Your manager can inform everybody else, and nobody disturbs you for the next ten minutes.'],
        ['Say that you are busy right now, and that you will explain it all later', 'Your manager worries and calls three other people. Those three now write to you.'],
        ['Explain exactly how the release works, and which setting it depends on', 'It is all correct. But the question was whether customers can pay, and that is still open.'],
      ],
      ['Payments work again. The next day, you write the report. The cause: a teammate forgot to add a setting in production. What do you write under "Why it happened"?',
        ['The release could go live although a setting was missing', 'Now the team can change the release process, so that this cannot happen to anyone again.'],
        ['A member of the team forgot to add the required setting', 'Everybody knows who is meant. Next time, people will hide their mistakes from you.'],
        ['Human error, and everybody should be more careful now', 'People will always make mistakes. This report changes nothing, so it will happen again.'],
      ],
    ]),
    questions: [
      q('An outage begins right after a release. What comes first?', ['Undo the release, then look for the cause', 'Find the cause, then decide what to do', 'Write the report, then undo the release'], 'While you search, more people are affected. Going back stops that at once.'),
      q('What belongs in an update during an outage?', ['What is affected, what you are doing, and when you will write again', 'Who worked on the last release, and which files they have changed', 'A promise that everything will be working again in ten minutes'], 'People can plan with it, even if you do not know the cause yet.'),
      q('What is the goal of the report afterwards?', ['To change the system so that it does not happen again', 'To find out which person made the mistake, and why', 'To show the customers that it was not your fault'], 'A report without a change to the system is only a story.'),
    ],
  },
  {
    id: 'sr-19', trackId: 'senior', tier: 'Advanced', minutes: 11, lang: 'html', runnable: true,
    title: 'Software for everyone',
    summary: 'Build for people who see, hear, move and read differently, and be careful with their data.',
    read: [
      'According to the World Health Organization, about one in six people lives with a significant disability. Many more have a broken arm, sit on a noisy train or read in bright sunlight. Accessible software is better for all of them, and many countries require it by law for important services.',
      { h: 'Start with the right elements', p: 'Real buttons, links, labels and headings work with a keyboard and a screen reader without extra code. A `div` that only looks like a button does not. The standard controls in SwiftUI bring the same support. You add a label where there is only an icon.' },
      { h: 'Check the basics yourself', p: 'Put the mouse away, and use only the Tab, Enter and Escape keys. Zoom to 200%. Turn on VoiceOver, and listen to one page. The WCAG standard asks for a contrast of at least 4.5 to 1 for normal text. Never use colour alone to say something. Tools such as axe and Lighthouse help, but they find only some of the problems.' },
      { h: 'Other languages, other habits', p: 'Not every name has two parts, and text grows when it is translated. Let the system format dates, numbers and prices, with `Intl` in JavaScript or `formatted()` in Swift. Store times in UTC, and show them in the time zone of the reader.' },
      { h: 'Collect less', p: 'All personal data that you store can leak. Ask only for what you need, say why, and delete it when you no longer need it. Give people a way to see and remove their data. Privacy laws such as the GDPR in Europe demand this, and your users expect it.' },
    ],
    code: `<style>
  label { display: block; margin-bottom: 4px; font-weight: bold; }
  input { padding: 10px; border: 2px solid #555; border-radius: 6px; }
  button { padding: 12px 18px; }
  .error { color: #a3160c; }
</style>

<h1>Newsletter</h1>

<form>
  <label for="email">Email address</label>
  <input id="email" type="email" autocomplete="email"
         aria-invalid="true" aria-describedby="email-error">
  <p id="email-error" class="error">
    Error: the address needs an @ sign, as in mia@example.com
  </p>
  <button>Subscribe</button>
</form>`,
    notes: [
      ['<label for="email">', 'Connects the text with the field. A screen reader says it, and a tap on the text selects the field.'],
      ['autocomplete="email"', 'The browser can fill it in, which saves typing. That helps everybody.'],
      ['aria-describedby="email-error"', 'The screen reader reads the error together with the field.'],
      ['Error: the address needs', 'Says what is wrong and how to fix it. The word "Error" helps people who do not see the red.'],
    ],
    keyPoints: ['Use the element that was made for the job.', 'Try your app without a mouse, and with your eyes closed.', 'Data that you never collected cannot leak.'],
    mistake: 'Leaving accessibility for the end. Changing a finished design costs far more than choosing the right elements at the start.',
    challenge: 'Use your own site for ten minutes without a mouse, and then with VoiceOver and your eyes closed. Write down everything that stops you, and fix the first three things.',
    exercise: fill('Make a phone field, a map and a close button usable for everyone.', `<⟦label⟧ for="phone">Phone number</label>
<input id="⟦phone⟧" type="tel" autocomplete="tel">

<!-- This picture carries information -->
<img src="map.png" ⟦alt⟧="The shop is opposite the station">

<!-- A button that shows only an icon still needs a name -->
<⟦button⟧ type="button" ⟦aria-label⟧="Close">×</button>`, 'A label points to the id of its field. An icon alone tells a screen reader nothing.'),
    questions: [
      q('How can you quickly find out whether a page works without a mouse?', ['Use it with nothing but the keyboard', 'Look at it on a much larger screen', 'Read the HTML of the page in full'], 'If you cannot reach or see where you are, neither can many of your users.'),
      q('A form shows an error only with a red border. What is wrong with that?', ['People who do not see the colour miss the error', 'Red is not allowed as the colour of a border', 'The border makes the field harder to click on'], 'Add text that says what is wrong and how to fix it.'),
      q('Your sign-up form asks for a date of birth that you never use. What should you do?', ['Stop asking for it, and delete the dates you have', 'Keep it, because it might become useful one day', 'Make the field optional, and keep all the old dates'], 'You are responsible for all data that you hold, also for the part that you never use.'),
    ],
  },
];
