import { q, fill, js, decide } from './helpers.js';

// Senior skills, level 1: write code that other people can change.
export const CRAFT_LESSONS = [
  {
    id: 'sr-1', trackId: 'senior', tier: 'Beginner', minutes: 9, lang: 'text',
    title: 'What makes a developer senior',
    summary: 'See what changes between writing code and owning a result, and find out where to start.',
    read: [
      'Senior does not mean a number of years, or knowing every feature of a language. It means that people can hand you a problem that nobody has fully described, and trust you to solve it well without checking every step.',
      { h: 'From tasks to results', p: 'Early on, you finish the task you are given. Later, you own a feature from the first idea to the support questions. A senior developer owns a result. If the new checkout works but customers still give up halfway, the job is not done, even though every ticket is closed.' },
      { h: 'Four areas to grow in', p: 'This track has four levels. Craft is code that other people can change. Systems is everything behind the screen: data, APIs, security and architecture. Production is keeping software fast and running. Leadership is planning, writing, reviewing and helping others. Most people are strong in one and weak in another, so spend the most time where you are weakest.' },
      { h: 'What a website cannot teach you', p: 'Lessons give you the ideas and the words. Judgement comes from living with your own decisions for months: the shortcut that hurt, the bug at midnight, the design that turned out simpler than you feared. Use every lesson on something real, even a small project of your own, and note down what you decided and how it turned out.' },
    ],
    code: `# The request
"Can you add a CSV export to the orders page?"

# A first answer
Add a button that exports the orders on the screen.

# A good answer
Export all orders, handle errors and write tests.

# A senior answer
- Ask who needs it. It turns out that the finance team types 900 orders into their own system every Monday.
- Suggest sending the orders there automatically.
- Check the size (400,000 orders), the private data and who is allowed to export.
- Release a small version this week, and then check whether Monday still takes three hours.`,
    notes: [
      ['Ask who needs it', 'A request is one possible solution. The problem behind it may have a better one.'],
      ['who is allowed to export', 'An export is an easy way to leak personal data.'],
      ['Release a small version', 'A week of real use teaches you more than a long plan.'],
    ],
    keyPoints: ['Own the result, not only the ticket.', 'Find out which problem a request should solve before you build it.', 'Make the people around you faster, and not only yourself.'],
    mistake: 'Trying to look senior by choosing complicated technology. Experienced developers are usually the ones who find the simplest thing that works, and who can explain why it is enough.',
    challenge: 'Pick something you built. Write five lines about it: who uses it, which problem it solves, what could go wrong, how you would notice, and what you would do differently now.',
    exercise: decide('Four ordinary moments from a working week. Decide what to do in each one.', [
      ['A manager writes: "We need a chat feature by Friday." What do you do first?',
        ['Ask what customers cannot do today, and why it has to be Friday', 'An important customer visits on Friday and has asked for a faster way to reach support. A visible phone number and a contact form would solve that.'],
        ['Start building at once, because Friday is only four days away', 'You work late all week. On Friday, you learn that the customer only wanted a faster way to reach support.'],
        ['Explain that a good chat feature takes at least six weeks', 'That may be true, but the conversation ends there, and nobody finds out what the real problem was.'],
      ],
      ['A teammate has been stuck on a bug since yesterday. You can see the cause at a glance.',
        ['Ask what they have tried, and lead them to the cause', 'It takes ten minutes longer today. Next time, they will find it alone.'],
        ['Fix it yourself, and send them a link to the commit', 'The bug is gone, but they learned nothing. Tomorrow they come back with the next one.'],
        ['Say nothing, because people learn best by struggling', 'An hour of struggling teaches a lot. Two days mostly teach people not to ask.'],
      ],
      ['Your feature has been live for a week, and nobody has complained. What now?',
        ['Check whether people use it, and whether there are errors', 'Only 3% of the visitors finish the form. They did not complain, they just left. Now you can improve it.'],
        ['Move on to the next ticket, because silence is a good sign', 'Most people who meet a problem leave without telling you. You will not find out for months.'],
        ['Rewrite it, now that you understand the problem better', 'You might need to one day. But you do not know yet whether anyone uses it at all.'],
      ],
      ['The team chose a database that you argued against. What do you do?',
        ['Support it, and write down what would make you look at it again', 'The team moves forward together. If your worry comes true, everyone can see it early, and without blame.'],
        ['Build your own part with the database that you still prefer', 'Now there are two databases to look after, and the team trusts you less.'],
        ['Remind the others of your opinion whenever something breaks', 'Even when you are right, people stop listening, and nobody likes to decide anything with you.'],
      ],
    ]),
    questions: [
      q('Which sentence describes a senior developer best?', ['They take an unclear problem and own it until it is solved', 'They know every feature of their language and framework', 'They have worked as a developer for more than ten years'], 'Knowledge and experience help. The real difference is how large and how unclear a problem can be before you need help with it.'),
      q('Somebody asks you for a specific feature. What should you find out first?', ['Which problem it should solve', 'Which framework would suit it', 'How long it would take to build'], 'A request is often a solution in disguise. Once you know the problem, you may find something simpler.'),
      q('You finished a feature. When is it a success?', ['When it solves the problem for the people who use it', 'When the code has been reviewed, merged and released', 'When nobody has complained about it for a whole week'], 'Released code is only a step. Silence proves little, because most people leave without complaining.'),
    ],
  },
  {
    id: 'sr-2', trackId: 'senior', tier: 'Beginner', minutes: 10, lang: 'js', runnable: true,
    title: 'Code that is easy to change',
    summary: 'Choose good names, keep related things together, and improve code in small, safe steps.',
    read: [
      'Code is read far more often than it is written, usually by somebody in a hurry who did not write it. In a few months, that person is you. The best test of good code is how easily the next change fits in.',
      { h: 'Names carry the meaning', p: 'A good name answers the question "what is this for?" Compare `d` with `daysUntilRenewal`, or `process()` with `sendReminder()`. If you cannot find a good name, the thing probably does two jobs. Use comments to explain why, because the code already shows what.' },
      { h: 'Keep together what changes together', p: 'When one small change makes you edit seven files, the code is split in the wrong places. Keep everything about one idea in one place, and hide the details behind a small and simple function. The rest of the program should not need to know how it works inside.' },
      { h: 'Refactor in small steps', p: 'Refactoring means changing the structure of code without changing what it does. Start with tests that pass. Rename something and run the tests. Move something and run the tests. Commit these steps separately from new features, so that a reviewer knows which commits should change nothing.' },
      { h: 'Do not combine things too early', p: 'Two pieces of code that look the same today may change for different reasons tomorrow. Wait until you have seen the same pattern about three times. A wrong abstraction costs more than a little repetition.' },
    ],
    code: `// Before: what does this do, and what is 0.15?
function calc(a, t) {
  if (t === 2) { return a - a * 0.15; } else { return a; }
}

// After: the names explain it, and the rule has one home.
const MEMBER_DISCOUNT = 0.15;

function priceFor(customer, price) {
  return customer.isMember ? price * (1 - MEMBER_DISCOUNT) : price;
}

console.log(calc(200, 2));
console.log(priceFor({ isMember: true }, 200));
console.log(priceFor({ isMember: false }, 200));`,
    notes: [
      ['MEMBER_DISCOUNT', 'A number with a name can be found, explained and changed in one place.'],
      ['priceFor(customer, price)', 'You can read it aloud and understand it: the price for a customer.'],
      ['customer.isMember', 'Says what it means. In the old code, you had to know that type 2 is a member.'],
    ],
    keyPoints: ['Names should say what something is for.', 'One decision belongs in one place.', 'Change the structure or the behaviour, but never both in one commit.'],
    mistake: 'Cleaning up and adding a feature in the same commit. If something breaks, nobody can tell which part caused it. Do the clean-up first. Often, the feature is easy after that.',
    challenge: 'Open something you wrote three months ago. Improve it in three commits: one that renames, one that moves things together and one that deletes. What the program does must stay the same.',
    exercise: js(
      'The function `f` works, but nobody dares to touch it. Write `shippingCost` so that it follows the same rules and is easy to read.',
      `// The old version. It works, but who can read it?
function f(o) {
  let r = 0;
  if (o.c === 'AU') { if (o.t >= 100) { r = 0; } else { r = 10; } }
  else { if (o.t >= 100) { r = 15; } else { r = 25; } }
  if (o.x === true) { r = r + 12; }
  return r;
}

// Your version. An order looks like this:
// { country: 'AU', total: 80, isExpress: true }
function shippingCost(order) {

}`,
      [
        ["shippingCost({ country: 'AU', total: 80, isExpress: false })", 10, 'A small order in Australia costs 10'],
        ["shippingCost({ country: 'AU', total: 100, isExpress: false })", 0, 'From 100, Australian orders are free'],
        ["shippingCost({ country: 'NZ', total: 99, isExpress: false })", 25, 'A small order abroad costs 25'],
        ["shippingCost({ country: 'NZ', total: 250, isExpress: true })", 27, 'A large express order abroad costs 15 + 12'],
        ["shippingCost({ country: 'AU', total: 80, isExpress: true })", 22, 'A small express order in Australia costs 10 + 12'],
      ],
      `const LARGE_ORDER = 100;
const EXPRESS_FEE = 12;

function standardRate({ country, total }) {
  const isLarge = total >= LARGE_ORDER;
  if (country === 'AU') return isLarge ? 0 : 10;
  return isLarge ? 15 : 25;
}

function shippingCost(order) {
  const extra = order.isExpress ? EXPRESS_FEE : 0;
  return standardRate(order) + extra;
}`,
      'Give the numbers names. Work out the standard rate first, and add the express fee at the end.'
    ),
    questions: [
      q('To change one rule, you have to edit seven files. What does that tell you?', ['The rule is spread out instead of having one home', 'The project has too many files and needs fewer', 'The rule is important, because many files use it'], 'Keep one decision in one place. Then one change means one edit.'),
      q('What is refactoring?', ['Changing the structure of code, but not what it does', 'Rewriting an old program with a newer technology', 'Fixing bugs and adding small features on the way'], 'If the behaviour changes, it is something else, and it needs a commit of its own.'),
      q('Two functions look almost the same, but belong to different features. What is usually wise?', ['Leave them until you see the pattern a third time', 'Merge them now, because repetition is always bad', 'Merge them, and add a flag for each difference'], 'They may soon change for different reasons. A growing list of flags is a sign of the wrong abstraction.'),
    ],
  },
  {
    id: 'sr-3', trackId: 'senior', tier: 'Beginner', minutes: 11, lang: 'ts',
    title: 'TypeScript: types that catch mistakes',
    summary: 'Describe your data, rule out states that make no sense, and check what comes from outside.',
    read: [
      'TypeScript is JavaScript with types. It checks your code while you write it, and the types disappear before the code runs. You will meet it in many professional web projects, and Next.js sets it up for you. If you know Swift, much of this will feel familiar.',
      { h: 'Describe the data once', p: 'Give the shape of your data a name with `type` or `interface`, and let TypeScript work out the rest. Write types for the parameters of functions, and for data that crosses a border, such as props and answers from an API. Inside a function, TypeScript usually knows the types already.' },
      { h: 'Rule out what makes no sense', p: 'Suppose a request has `isLoading`, `error` and `data`. Nothing stops all three from being set at once. A union such as `{ status: "loading" } | { status: "done", data: Order[] }` allows only the combinations that make sense. TypeScript then makes you look at `status` before you use `data`.' },
      { h: 'Types are gone when the code runs', p: 'A type is a promise, not a check. If an API sends something else, TypeScript cannot notice. Treat data from outside as `unknown`, and check it at the border with a few lines of code or a library such as Zod. After that, the rest of the program can rely on it.' },
      { h: 'Keep strict mode on', p: 'Strict mode warns you about values that may be missing. It has been the default since TypeScript 6, but older projects may have it switched off. Avoid `any`, because it turns the checks off without telling anyone.' },
    ],
    code: `type Order = { id: string; total: number };

// Only the combinations that make sense
type OrdersState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'done'; orders: Order[] };

function describe(state: OrdersState): string {
  switch (state.status) {
    case 'loading':
      return 'One moment...';
    case 'error':
      return \`Something went wrong: \${state.message}\`;
    case 'done':
      return \`\${state.orders.length} orders\`;
  }
}

// Data from outside is unknown until you check it
function isOrder(value: unknown): value is Order {
  return (
    typeof value === 'object' && value !== null &&
    'id' in value && typeof value.id === 'string' &&
    'total' in value && typeof value.total === 'number'
  );
}`,
    notes: [
      ["| { status: 'loading' }", 'Each line is one allowed state. The word in `status` tells them apart.'],
      ['switch (state.status)', 'Inside each case, TypeScript knows exactly which fields exist.'],
      ['value: unknown', 'Unlike `any`, this forces you to check the value before you use it.'],
      ['value is Order', 'When this function returns true, TypeScript treats the value as an Order.'],
    ],
    keyPoints: ['Use a union when only some combinations make sense.', 'Check outside data at the border, because types do not exist at runtime.', 'An error from the compiler is cheaper than an error from a customer.'],
    mistake: 'Silencing an error with `as` or `any`. The compiler stops complaining, and the bug waits for a user to find it. Nearly always, the error points at a case that you have not handled.',
    challenge: 'Add a TypeScript file to one of your projects. Describe the answer of one API call as a type, and check the data before you use it. Count how often the compiler makes you think about a missing value.',
    exercise: fill('Describe the three states of a to-do list, and use them safely.', `type Task = { id: string; title: string; done: ⟦boolean⟧ };

// Loading, failed or ready, but never two at once
⟦type⟧ TasksState =
  | { status: 'loading' }
  | { status: 'error'; message: ⟦string⟧ }
  | { status: 'done'; tasks: ⟦Task[]¦Array<Task>⟧ };

function headline(state: ⟦TasksState⟧): string {
  if (state.⟦status⟧ === 'done') return \`\${state.tasks.length} tasks\`;
  if (state.status === 'error') return state.⟦message⟧;
  return 'One moment...';
}`, 'One field has the same name in all three states, and its value tells them apart.'),
    questions: [
      q('Your type says `price: number`, but the API sends the price as text. What happens?', ['TypeScript does not notice, because types are gone at runtime', 'TypeScript converts the text into a number when it arrives', 'TypeScript stops the program as soon as the answer arrives'], 'Types are only checked while you write and build. Check outside data yourself at the border.'),
      q('What is the difference between `unknown` and `any`?', ['With unknown, you must check the value before you use it', 'They mean the same, and any is just the newer word for it', 'With any, you must check the value before you use it'], '`any` switches checking off, so mistakes pass without a sound.'),
      q('Why is a union of states better than three separate flags?', ['Combinations that make no sense cannot be written', 'A program runs faster when it has fewer variables', 'TypeScript cannot check values that are true or false'], 'With flags, "loading" and "failed" can both be true. With a union, the compiler refuses.'),
    ],
  },
  {
    id: 'sr-4', trackId: 'senior', tier: 'Beginner', minutes: 11, lang: 'js', runnable: true,
    title: 'Tests worth keeping',
    summary: 'Decide what to test, look at the edges, and write tests that fail when something is wrong.',
    read: [
      'Tests let a team change code without fear. That only works if people trust them: red must mean a real problem, and green must mean that it is safe to release. A few good tests are worth more than hundreds that nobody believes.',
      { h: 'Test where mistakes are expensive', p: 'Start with money, permissions, dates and anything that has broken before. Most tests should be small and fast, and check plain functions. Add fewer tests that connect real parts, such as your code and a test database. Keep only a handful that click through the whole app, because they are slow and break easily.' },
      { h: 'Test the promise, not the inside', p: 'Ask what the code promises, and check that. "Members pay 15% less" is a promise. "The function calls `applyDiscount` once" is a detail. If tests break after a clean-up although nothing changed for users, they were looking at the wrong thing.' },
      { h: 'Look at the edges', p: 'Bugs live at the edges: zero, one, empty, missing, the last day of the month, exactly 100 when the rule says "100 or more". For each limit, test the limit itself and one value on each side.' },
      { h: 'A test must be able to fail', p: 'See each new test fail once. A test that passes whatever the code does is worse than no test, because it feels like safety. Be just as strict with flaky tests, which fail now and then for no clear reason. Fix or remove them, or people will learn to ignore red.' },
    ],
    code: `// The rule: orders of 100 or more ship for free. Others pay 10.
const shipping = (total) => (total >= 100 ? 0 : 10);

function check(name, actual, expected) {
  console.log(actual === expected ? 'PASS' : 'FAIL', name);
}

// The limit itself, and one value on each side
check('99.99 pays for shipping', shipping(99.99), 10);
check('exactly 100 is free', shipping(100), 0);
check('100.01 is free', shipping(100.01), 0);

// Now change >= to > at the top, and run it again.
// Which of the three tests notices the mistake?`,
    notes: [
      ['shipping(99.99)', 'Just below the limit. A test with 20 would not notice a limit of 90.'],
      ['shipping(100)', 'The limit itself. This is the test that can tell `>=` from `>`.'],
      ["'exactly 100 is free'", 'The name states the rule, so a failure explains itself.'],
    ],
    keyPoints: ['Test the limit and both sides of it.', 'Check what users would notice, not how the code works inside.', 'If you never saw a test fail, you do not know whether it works.'],
    mistake: 'Chasing 100% coverage. Coverage shows which lines ran, not whether anyone checked the result. Use it to find forgotten areas, but do not make it a goal.',
    challenge: 'Find one rule in your project that would cost money or trust if it broke. Test both sides of its limit. Then break the rule on purpose, and check that a test turns red.',
    exercise: js(
      'The rule: children under 12 pay 5, people from the age of 65 pay 7, and everyone else pays 10. Write `checkPrice` so that it returns true for a correct price function, and false for each of four broken ones.',
      `// price is a function. Call it with different ages.
// Return true only if every answer is right.
function checkPrice(price) {
  return price(30) === 10;
}`,
      [
        ['checkPrice((age) => (age < 12 ? 5 : age >= 65 ? 7 : 10))', true, 'Accepts the correct version'],
        ['checkPrice((age) => (age <= 12 ? 5 : age >= 65 ? 7 : 10))', false, 'Notices that 12-year-olds pay too little'],
        ['checkPrice((age) => (age < 12 ? 5 : age > 65 ? 7 : 10))', false, 'Notices that 65-year-olds pay too much'],
        ['checkPrice((age) => (age < 12 ? 5 : 10))', false, 'Notices that the lower price from 65 is missing'],
        ['checkPrice((age) => (age && age < 12 ? 5 : age >= 65 ? 7 : 10))', false, 'Notices that babies pay the full price'],
      ],
      `function checkPrice(price) {
  return (
    price(0) === 5 &&
    price(11) === 5 &&
    price(12) === 10 &&
    price(64) === 10 &&
    price(65) === 7
  );
}`,
      'Test both sides of each limit: 11 and 12, then 64 and 65. And how old is a baby?'
    ),
    questions: [
      q('The rule says "100 or more". Which values test it best?', ['99, 100 and 101', '10, 50 and 90', '100, 500 and 900'], 'Mistakes happen at the limit, so test the limit and both sides of it.'),
      q('You tidy up a function. Users notice nothing, but twelve tests fail. What does that suggest?', ['The tests check details instead of behaviour', 'The clean-up was wrong and must be undone', 'The function needs more tests than it has now'], 'Good tests survive a change that users cannot see.'),
      q('A test fails about once in twenty runs. What should the team do?', ['Fix it soon, or take it out until it is fixed', 'Run it again until it passes, and carry on', 'Leave it alone, because it passes most of the time'], 'A test that cries wolf teaches people to ignore real failures.'),
    ],
  },
  {
    id: 'sr-5', trackId: 'senior', tier: 'Beginner', minutes: 10, lang: 'js', runnable: true,
    title: 'Finding the real cause of a bug',
    summary: 'Stop guessing: make the bug repeat, narrow it down, and fix the cause instead of the symptom.',
    read: [
      'Beginners often change things until the problem goes away. Experienced developers find out why it happens. That feels slower, but it saves time, because the problem is solved once and you know that it is gone.',
      { h: 'Make it happen on demand', p: 'Find the exact steps, data and version that show the bug. If only some people have it, ask what they have in common. A bug that you can repeat is half solved. The best form is a small test that fails.' },
      { h: 'Cut the problem in half', p: 'Pick a point in the middle, and check whether the data is still right there. If it is, the bug comes later. If not, it comes earlier. A few checks like this take you through a very large program. `git bisect` does the same with your history.' },
      { h: 'One guess at a time', p: 'Read the whole error message first, because it often names the line. Then say your guess aloud: "I think the list is empty when this runs." Find the quickest way to prove it wrong, such as a breakpoint or a log line. Change one thing at a time, and undo it if it did not help.' },
      { h: 'Ask why until it makes sense', p: 'The first name is wrong. Why? The list is in a different order. Why? Another function sorted it. Why does that matter? Because both use the same list. Now you know the cause, and you can look for the same mistake in other places. Add a test, so that it cannot come back.' },
    ],
    code: `// The report: "After I open the winners page, the first to finish is wrong."
const runners = [
  { name: 'Ana', points: 30 },
  { name: 'Ben', points: 50 },
  { name: 'Cho', points: 40 },
];

const firstToFinish = (list) => list[0].name;
const winner = (list) => list.sort((a, b) => b.points - a.points)[0].name;

console.log('First to finish:', firstToFinish(runners));
console.log('Winner:', winner(runners));

// Guess: something changed the list in between. Check it:
console.log('Order now:', runners.map((r) => r.name).join(', '));
console.log('First to finish:', firstToFinish(runners));`,
    notes: [
      ['list.sort(', 'The cause: `sort` changes the list itself. `toSorted` returns a new one instead.'],
      ["console.log('Order now:'", 'A check in the middle. It proves the guess before you change any code.'],
      ['firstToFinish(runners)', 'The wrong answer shows up here, but this function is innocent.'],
    ],
    keyPoints: ['First make the bug repeat, then look for the cause.', 'Halve the search with every check.', 'Before you change code, be able to say why the bug happens.'],
    mistake: 'Fixing the place where the problem shows up instead of the place where it begins. The screen with the wrong number is often innocent.',
    challenge: 'The next time you meet a bug, write down each guess and how you tested it before you change any code. Afterwards, look at the wrong guesses. What would have led you to the cause faster?',
    exercise: js(
      'The first invoice is right, but every invoice after it is wrong. Find the cause and fix it.',
      `const BASE_ITEMS = ['Service fee'];

// Returns the lines of an invoice. Each one starts with the service fee.
function invoiceLines(extras) {
  const lines = BASE_ITEMS;
  for (const extra of extras) {
    lines.push(extra);
  }
  return lines;
}`,
      [
        ["invoiceLines(['Hosting'])", ['Service fee', 'Hosting'], 'The first invoice'],
        ["invoiceLines(['Design'])", ['Service fee', 'Design'], 'The second invoice'],
        ['invoiceLines([])', ['Service fee'], 'An invoice without extras'],
        ["(invoiceLines(['Support']), BASE_ITEMS)", ['Service fee'], 'The base items stay as they were'],
      ],
      `const BASE_ITEMS = ['Service fee'];

// Returns the lines of an invoice. Each one starts with the service fee.
function invoiceLines(extras) {
  return [...BASE_ITEMS, ...extras];
}`,
      'Print BASE_ITEMS after each call. Is `lines` a copy, or the same list under another name?'
    ),
    questions: [
      q('You cannot make a reported bug happen. What is the best next step?', ['Ask for the exact steps, data and version', 'Add error handling around the whole feature', 'Close the report until somebody else sees it'], 'The difference between their situation and yours is the best clue you have.'),
      q('You changed four things, and the bug is gone. What is the problem?', ['You do not know which change fixed it, or why', 'Four changes are too many for one pull request', 'There is no problem, because the bug is gone'], 'It may come back, and three of the changes may be useless or harmful.'),
      q('A price shows as "NaN". You add a line that shows 0 instead. What did you do?', ['You hid the symptom, and the cause is still there', 'You fixed the bug for every customer at once', 'You made the program safer for all customers'], 'Somewhere, a value is missing. Now a customer may pay 0, and nobody will notice.'),
    ],
  },
  {
    id: 'sr-6', trackId: 'senior', tier: 'Beginner', minutes: 10, lang: 'js',
    title: 'Old code and technical debt',
    summary: 'Change code that you do not fully understand without breaking it, and decide which mess is worth cleaning.',
    read: [
      'Most professional work happens in code that somebody else wrote, often years ago and under pressure. Working in it calmly is one of the clearest signs of experience. Start with respect: that odd line may be there for a reason.',
      { h: 'Record what it does today', p: 'Before you change old code, write tests that record what it does now, even the strange parts. They are called characterisation tests. They do not say that the behaviour is right. They tell you when you have changed it by accident.' },
      { h: 'Replace it piece by piece', p: 'A complete rewrite looks tempting and often fails, because the old system keeps changing while you build the new one. Put a thin layer in front of the old code instead. Move one part at a time behind it, and compare the results. You can stop at any point and still have something that works.' },
      { h: 'Debt is a choice', p: 'Technical debt is the extra work that a shortcut causes later. Some of it is sensible, like a loan that gets you started. Judge it by the interest: how often does this mess slow you down? Ugly code that nobody touches costs nothing. A messy file that the team edits every week costs you every week.' },
      { h: 'Ask for time in the right words', p: '"The code is ugly" convinces nobody. "A new payment method takes three weeks today, and three days after this clean-up" does. Leave each file a little better than you found it, and plan the larger jobs like any other work.' },
    ],
    code: `// 1. Record what the old code does today, odd parts included
test('old price rules', () => {
  expect(oldPrice(100, 'VIP')).toBe(85);
  expect(oldPrice(0, 'VIP')).toBe(-5); // strange, but real
});

// 2. A thin layer. The rest of the app only calls this function
export function price(amount, group) {
  const result = oldPrice(amount, group);

  // 3. Run the new version next to it, and report differences
  const candidate = newPrice(amount, group);
  if (candidate !== result) {
    report('price differs', { amount, group, result, candidate });
  }

  return result; // switch to candidate when the reports stop
}`,
    notes: [
      ['// strange, but real', 'Ask before you "fix" this. Somebody may depend on it.'],
      ["report('price differs'", 'Real traffic tests the new version without any risk for customers.'],
      ['return result', 'Customers get the old answer until you trust the new one.'],
    ],
    keyPoints: ['Record the behaviour first, and change the code second.', 'Replace old systems in slices that you can stop after.', 'Pay back the debt that costs you every week.'],
    mistake: 'Deleting a strange line because it "cannot do anything". Look at `git blame` and the pull request behind it first. The explanation is often there.',
    challenge: 'Find the file you like least in one of your projects. Run `git log --oneline -- path/to/file` to see how often it changes. Is it really worth cleaning, or does it only look bad?',
    exercise: fill('Replace an old tax calculation without any risk for customers.', `// Record today's behaviour before you touch anything
⟦test¦it⟧('old tax rules', () => {
  expect(oldTax(50)).⟦toBe¦toEqual¦toStrictEqual⟧(5);
  expect(oldTax(-10)).toBe(0); // strange, but keep it
});

// Everything calls this layer, and nothing calls the old code directly
export function tax(amount) {
  const result = ⟦oldTax⟧(amount);
  const candidate = newTax(amount);

  if (candidate ⟦!==¦!=⟧ result) {
    report('tax differs', { amount, result, candidate });
  }

  return ⟦result⟧; // the proven answer
}`, 'Customers should get the old answer until the reports stop.'),
    questions: [
      q('You have to change a function with 900 lines and no tests. What comes first?', ['Tests that record what it does today', 'A rewrite based on how it should work', 'A comment that warns other developers'], 'Without them, you cannot tell whether your change broke something.'),
      q('Which technical debt should you pay back first?', ['A messy file that the team edits every week', 'An ugly file that nobody has opened for years', 'The oldest file that is still in the project'], 'Count the interest. Looks and age do not matter.'),
      q('Why do complete rewrites fail so often?', ['The old system keeps changing while you rebuild it', 'New languages are much harder to learn than old ones', 'Old programs are nearly always faster than new ones'], 'You chase a moving target, and nothing is usable until the very end.'),
    ],
  },
  {
    id: 'sr-7', trackId: 'senior', tier: 'Beginner', minutes: 11, lang: 'js', runnable: true,
    title: 'Data structures and Big O',
    summary: 'Pick the right container for the job, and recognise code that slows down as the data grows.',
    read: [
      'Code that is quick with 20 items can freeze the page with 20,000. You do not need to memorise algorithms for this. You do need to see, while reading a loop, what happens when the data grows.',
      { h: 'How the work grows', p: 'Big O describes how the work grows with the number of items, called n. Finding a key in a Map is O(1): the size hardly matters. Walking through a list is O(n): twice the items, twice the work. A loop inside a loop is often O(n²): twice the items, four times the work. With 10,000 items, that is up to 100 million steps.' },
      { h: 'Choose the container for the question', p: 'A list keeps things in order. A Set answers "is this in here?" A Map, or a dictionary in Swift, answers "what belongs to this key?" Many slow programs become fast by building one Map before the loop. Watch out for hidden loops: `includes`, `find` and `indexOf` each walk through the list.' },
      { h: 'Small numbers do not matter', p: 'With ten items, every version is instant, and the simplest one wins. Think about the real size of your data, now and in two years. A list of countries stays small. A list of orders does not.' },
      { h: 'Memory is the price', p: 'A Map takes up space, and something that you keep in memory can go out of date. Trading memory for speed is usually a good deal, as long as you know that you are making one.' },
    ],
    code: `const customers = Array.from({ length: 3000 }, (_, i) => ({ id: i }));
const orders = Array.from({ length: 3000 }, (_, i) => ({ customerId: i }));
let steps = 0;

// Slow: for every order, find() walks through the customers again
for (const order of orders) {
  customers.find((customer) => {
    steps += 1;
    return customer.id === order.customerId;
  });
}
console.log('With find:', steps.toLocaleString('en'), 'steps');

// Fast: build a Map once, and then look each customer up
steps = 0;
const byId = new Map();
for (const customer of customers) {
  steps += 1;
  byId.set(customer.id, customer);
}
for (const order of orders) {
  steps += 1;
  byId.get(order.customerId);
}
console.log('With a Map:', steps.toLocaleString('en'), 'steps');`,
    notes: [
      ['customers.find(', 'A hidden loop inside a loop. The work grows with the square of the data.'],
      ['byId.set(customer.id, customer)', 'One walk through the list, done only once.'],
      ['byId.get(order.customerId)', 'Goes straight to the right entry, however many there are.'],
    ],
    keyPoints: ['A loop inside a loop is the first place to look.', 'Use a Set for "is it in here?" and a Map for "what belongs to this?"', 'Think about the size your data will have in two years.'],
    mistake: 'Making everything fast just in case. Clever code costs reading time for ever. Write the clear version, and improve it where the data is large or a measurement shows a problem.',
    challenge: 'Search your project for `find(` and `includes(` inside a loop. For each one, write down how long the list can become. Improve the ones that grow with your number of users.',
    exercise: js(
      'Return the names that appear in both lists, in the order of the first list and without repeats. The last test uses long lists, and counts how often you read them.',
      `// It works, but includes() is a hidden loop, and repeats stay in.
function inBoth(first, second) {
  return first.filter((name) => second.includes(name));
}`,
      [
        ["inBoth(['Ana', 'Ben', 'Cho'], ['Cho', 'Ana'])", ['Ana', 'Cho']],
        ["inBoth(['Ana', 'Ana', 'Ben'], ['Ana'])", ['Ana']],
        ["inBoth(['Ana'], [])", []],
        [
          `(() => {
  let reads = 0;
  const watch = (list) => new Proxy(list, {
    get(target, key, self) {
      if (typeof key === 'string' && key >= '0' && key <= '9999') reads += 1;
      return Reflect.get(target, key, self);
    },
  });
  const first = watch(Array.from({ length: 400 }, (_, i) => 'name' + i));
  const second = watch(Array.from({ length: 400 }, (_, i) => 'name' + (i + 200)));
  return inBoth(first, second).length === 200 && reads < 5000;
})()`,
          true,
          'Two lists of 400 names need fewer than 5,000 reads',
        ],
      ],
      `function inBoth(first, second) {
  const inSecond = new Set(second);
  const withoutRepeats = [...new Set(first)];
  return withoutRepeats.filter((name) => inSecond.has(name));
}`,
      'Put the second list into a Set, and ask it with `has()`. A Set also drops repeats.'
    ),
    questions: [
      q('For each of 5,000 orders, a loop calls `find` on 5,000 customers. What is the usual fix?', ['Build a Map of the customers before the loop', 'Split the orders into two or three loops', 'Sort the customers by name before the loop'], 'Then each order needs one direct look-up instead of a walk through the whole list.'),
      q('A function is O(n). What happens when the list becomes ten times longer?', ['It takes about ten times as long', 'It takes about a hundred times as long', 'It takes about the same time as before'], 'O(n) grows in step with the data. A hundred times as long would be O(n²).'),
      q('You often check whether a user id is on a block list. Which container fits best?', ['A Set', 'An array', 'A string'], 'A Set is made for the question "is this in here?"'),
    ],
  },
];
