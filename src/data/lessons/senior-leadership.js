import { q, fill, js, decide } from './helpers.js';

// Senior skills, level 4: plan, decide and help others grow.
export const LEADERSHIP_LESSONS = [
  {
    id: 'sr-20', trackId: 'senior', tier: 'Pro', minutes: 10, lang: 'text',
    title: 'Planning and estimating work',
    summary: 'Turn a vague idea into small steps, start with the risky part, and give estimates that people can use.',
    read: [
      'Large projects seldom fail because the code was too hard. More often, nobody agreed on the goal, the hard part came last, or the plan assumed that nothing would go wrong. You can prevent all three before you write any code.',
      { h: 'Cut thin slices', p: 'Do not build the whole database first, then the whole API, and then all the screens. Build one narrow path from the screen to the database that a real person can use. For a shop, that could be one product, one way to pay and no accounts. Each slice teaches you something, and you can stop after any of them with something useful.' },
      { h: 'Do the scary part first', p: 'List what you do not know. Can the old system deliver the data? Does the payment company work in your country? Find out with a small experiment before you plan the rest, and give the experiment a time limit, such as two days.' },
      { h: 'Estimate in ranges', p: 'An estimate is a forecast and not a promise. Say "three to five weeks", and name what it depends on. Look at how long something similar really took, including reviews, tests, meetings and holidays. Correct the estimate as soon as you learn something new.' },
      { h: 'When the date is fixed', p: 'Then something else has to give. Adding people late usually slows a project down, because somebody has to teach them first. Leaving something out is often the best answer. Offer a choice: "By 1 May, we can finish cards and refunds, or cards and invoices, but not all three."' },
    ],
    code: `# Goal
Customers can move a booking without calling us. Today, we get about 60 calls a week.

# Not part of this
Changing the number of guests. Refunds.

# What we do not know yet
Can the calendar system move a booking? Ana finds out by Tuesday.

# Slices
1. Move a booking to another time on the same day
2. Move it to another day
3. Send an email that confirms the change
4. Do the same in the mobile app

# Estimate
3 to 5 weeks. The lower number only works if the calendar system can move bookings.

# Done when
Fewer than 15 calls a week are about moving a booking.`,
    notes: [
      ['about 60 calls a week', 'A number from today gives you something to compare with later.'],
      ['# Not part of this', 'These two lines prevent more misunderstandings than any others.'],
      ['Ana finds out by Tuesday', 'If the answer is no, you want to know in the first week and not in the fourth.'],
      ['Fewer than 15 calls', 'Success is measured by the problem, not by finished tickets.'],
    ],
    keyPoints: ['Build one thin path through the whole system first.', 'Answer the scariest question before you plan the rest.', 'Give a range, say what it depends on, and correct it early.'],
    mistake: 'Planning every hour of the next six months. The first two weeks can be detailed. After that, a plan is only a direction, and you will know more by then.',
    challenge: 'Before your next feature, write down your estimate and your three biggest unknowns. Compare them with what really happened. After ten features, you will know how far off you usually are.',
    exercise: decide('You lead a small project: customers of an online shop should be able to pay by invoice.', [
      ['Sales asks: "How long will it take?" You heard about the project one minute ago.',
        ['Say what you need to find out, and when you will have an estimate', 'You look at the accounting system first, and give a range on Thursday. Sales can work with that.'],
        ['Say "two weeks", because that sounds reasonable for a small project', 'By the evening, two weeks is in a presentation for customers. Now it is a promise.'],
        ['Say that nobody can estimate software, and that you will see', 'Sales still has to plan something, so they make up a number without you.'],
      ],
      ['Which part do you build first?',
        ['One invoice for one test customer, from the shop to accounting', 'On the second day, you learn that the accounting system rejects addresses without a state. Good that you know now.'],
        ['All the database tables that any kind of invoice might need', 'It looks like progress. Three weeks later, you meet the accounting system for the first time.'],
        ['The design of every screen on which an invoice will appear', 'The screens look great. Nobody knows yet whether an invoice can be sent.'],
      ],
      ['Halfway through, sales asks for a second currency. The date must stay the same.',
        ['Show what would have to move to a later release', 'They look at the list, and decide that the new PDF design can wait. It was their choice, so nobody is surprised.'],
        ['Agree, and plan to do it on the next two weekends', 'You manage it once. Now everybody expects it, and the quality drops without anyone knowing.'],
        ['Refuse, because the plan has already been approved', 'A customer leaves over something that would have taken three days.'],
      ],
      ['The deadline is in three weeks, and you notice that you will be a week late.',
        ['Say so today, together with two ways to go on', 'There is still time to move the date or to drop a part. People remember that you warned them.'],
        ['Wait for a week, to see whether you can catch up', 'You cannot. Now there are two weeks left, and fewer options.'],
        ['Report that all is well until you are quite sure', 'They find out on the last day, and they will doubt your next ten reports.'],
      ],
    ]),
    questions: [
      q('Which first step teaches you the most about a new project?', ['One thin path through the whole system', 'The complete design of the database', 'All the screens, but without any logic'], 'It shows early whether the parts really work together.'),
      q('How should you give an estimate?', ['As a range, with what it depends on', 'As one exact date, so that it is clear', 'As low as you can, to win the project'], 'A range shows how much you know. The conditions show what could change it.'),
      q('The date is fixed, and the work does not fit. What is usually the best way out?', ['Agree on what to leave out', 'Add more people near the end', 'Skip the tests to save time'], 'New people need help before they can help you, and missing tests cost more time later.'),
    ],
  },
  {
    id: 'sr-21', trackId: 'senior', tier: 'Pro', minutes: 10, lang: 'text',
    title: 'Writing decisions down',
    summary: 'Use short documents to think clearly, to get agreement, and to remember why you decided something.',
    read: [
      'Writing lets you work with people who are not in the room, including those who join the team next year. One clear page can replace a whole series of meetings. It also shows you the holes in your own idea before you build it.',
      { h: 'The design document', p: 'Write one before work that is large or hard to undo. One or two pages are enough: the problem, the goals, what you will not do, your proposal, the alternatives and the risks. Share it early, while it is still easy to change, and ask for comments by a certain day.' },
      { h: 'The decision record', p: 'An architecture decision record (ADR) is a short note that stays in the repository. It names the situation, the decision and the consequences, including the bad ones. If somebody asks in two years why you use this database, the answer is one click away. When you change your mind, add a new record, and leave the old one as it is.' },
      { h: 'Honest alternatives', p: 'List at least two real options, and say what is good about each of them. If your proposal has no disadvantages, people will not believe it. "Do nothing" belongs on the list more often than you might think.' },
      { h: 'Write for a busy reader', p: 'Put the most important sentence first. Use short sentences, plain words and headings that say something. Replace "soon" and "fast" with a date and a number. Read it aloud once, and delete each sentence that nobody would miss.' },
    ],
    code: `# 7. Keep all product data in PostgreSQL

Date: 12 May 2026
Status: accepted

## Situation
Orders are in PostgreSQL, and products are in MongoDB. Twice this year, they did not match. Only Ana knows MongoDB well.

## Decision
We move the products to PostgreSQL by the end of June.

## Options
- Keep both, and compare them every night. No move, but a difference can last for a day.
- Move the orders to MongoDB. We would lose the foreign keys that protect our orders.

## Consequences
+ One database to run, back up and learn
+ An order can no longer point to a product that does not exist
- Two weeks without new product features
- Flexible product fields become a JSON column`,
    notes: [
      ['Status: accepted', 'Later, it may say "replaced by number 19". The old record stays, because the history is the point.'],
      ['Twice this year', 'A real event instead of a matter of taste.'],
      ['Keep both, and compare', 'Shows that you considered it, and saves you the same discussion next year.'],
      ['- Two weeks without', 'If you name the price yourself, people believe the rest.'],
    ],
    keyPoints: ['Write before you build, when the work is large or hard to undo.', 'Record the reasons, because the code only shows the result.', 'Name the disadvantages of your own proposal.'],
    mistake: 'Writing a document only to win an argument. If the decision has been made, say so. If not, ask a real question, and be ready to change your mind.',
    challenge: 'Write a decision record for something that you have already decided in your project, such as the framework or the host. Save it in `docs/decisions/`, and link to it from the README.',
    exercise: fill('Complete the headings of this decision record.', `# 8. Keep photos outside the database

Date: 3 June 2026
⟦Status⟧: accepted

## ⟦Situation¦Context¦Problem⟧
Photos make up 92% of our database. A backup takes six hours, and last week one of them did not finish.

## ⟦Decision⟧
We move the photos to object storage, and keep only their addresses in the database.

## ⟦Options¦Alternatives¦Options considered⟧
- A larger database server. That would help for about a year.
- Smaller photos. But customers need the originals.

## ⟦Consequences⟧
+ A backup takes minutes again
- A photo and its address can get out of step, so a nightly job has to look for lost photos`, 'The example uses the same five words, in the same order.'),
    questions: [
      q('When is a design document worth the time?', ['Before work that is large or hard to undo', 'After the code is finished, for the archive', 'Before every change, however small it is'], 'Early comments are cheap to follow. After the work is done, they are expensive.'),
      q('You reverse a decision from last year. What happens to the old record?', ['It stays, and a new record replaces it', 'You rewrite it, so that it fits again', 'You delete it, so that nobody is confused'], 'Both records together explain what you learned.'),
      q('What makes a proposal believable?', ['It names its own disadvantages', 'It has more than ten full pages', 'It uses the right technical terms'], 'Every choice has a price. If yours seems to have none, people start to look for it.'),
    ],
  },
  {
    id: 'sr-22', trackId: 'senior', tier: 'Pro', minutes: 9, lang: 'text',
    title: 'Explaining trade-offs to anyone',
    summary: 'Talk with customers, designers and managers in their own terms, and disagree without doing damage.',
    read: [
      'A brilliant solution that nobody understands will not be built. In a senior role, you spend a lot of time translating: technical facts into consequences that others can weigh, and wishes into something that can be built.',
      { h: 'Talk about consequences', p: '"We have to refactor the payment module" means nothing to most people. "Adding a new way to pay takes three weeks today, and two days after this change" does. Translate into time, money, risk or customers. Keep the technical details for those who ask.' },
      { h: 'Offer choices instead of walls', p: '"That is impossible" ends a conversation. "We can have it in May without search, or in June with search" opens one. Give two or three options with their price, and say which one you would choose and why. That makes it easy for others to decide.' },
      { h: 'Say no to the request, not to the person', p: 'First show that you understood what they need. Then explain what it would cost, and what you suggest instead. A no is much easier to accept from somebody who listened.' },
      { h: 'Disagree, then commit', p: 'Say clearly what worries you before the decision is made, and ask what would change their mind. Once it is made, help it succeed, even if you wanted something else. Talk about the problem and not about people: "I see a risk here" works better than "you always do this".' },
    ],
    code: `# Before
The ORM generates N+1 queries, so we need to refactor the data layer before we can scale horizontally.

# After
The order page gets slower with each new customer. Today, it takes 4 seconds. In March, it will probably stop loading at all.

Option A: fix the cause. One developer needs two weeks, and the page then loads in under a second.

Option B: rent a larger server. It costs $900 a month from tomorrow, and it helps for about six months.

I suggest A, and B only if we cannot spare the two weeks. Can you decide by Thursday?`,
    notes: [
      ['In March, it will probably', 'A consequence with a date. Now it is clear why this matters.'],
      ['Option B: rent a larger server', 'A real option with a price, and not one that is only there to lose.'],
      ['I suggest A', 'People ask you because they want your judgement, so give it.'],
      ['Can you decide by Thursday?', 'Says what you need, and by when.'],
    ],
    keyPoints: ['Translate into time, money, risk or customers.', 'Offer options with a price, and recommend one.', 'Speak up before the decision, and support it afterwards.'],
    mistake: 'Using technical words to sound competent. People seldom admit that they did not understand. They simply decide without you.',
    challenge: 'Take the last technical message that you wrote, and rewrite it for somebody who has never programmed. Show it to such a person, and ask them to tell you what it says.',
    exercise: decide('Four conversations from one week. Choose what you would say.', [
      ['A designer wants an animation that would take two weeks. You do not think that it is worth it.',
        ['"What should people notice or feel at that moment?"', 'They should notice that the payment worked. Together, you find a check mark that takes one hour.'],
        ['"I am sorry, but that is technically not possible."', 'It is possible, and the designer knows it. Next time, they will ask somebody else.'],
        ['"Sure, no problem. I will start with it tomorrow."', 'Two weeks later, your manager asks why the payment bug is still there.'],
      ],
      ['In a meeting, a director asks: "Is the new system secure?"',
        ['"The serious problems are fixed. One risk is left, and this is what it costs to remove it."', 'Now the director can decide what to do about the risk. That is what the question was for.'],
        ['"Yes, absolutely. We checked everything, so you do not have to worry about it at all."', 'Nobody can promise that. After the first problem, your word is worth less.'],
        ['"We encrypt all the data with AES-256, and we rotate the keys every 90 days."', 'It is correct, but nobody in the room knows whether the answer was yes or no.'],
      ],
      ['The team wants to use a new framework, and decides today. You see a big risk.',
        ['Name the risk, and ask what the team would need to know first', 'It turns out that nobody has tried it without a network. The team tests that for two days before deciding.'],
        ['Keep quiet, and tell a colleague about it after the meeting', 'The team decides without an important fact. Later, people ask why you did not say anything.'],
        ['Say that it is a bad idea, and that you have seen this before', 'The people who proposed it defend themselves. Now the discussion is about them, and not about the risk.'],
      ],
      ['The team chooses the framework anyway. In week three, you meet the first problem.',
        ['Help to solve it, and add it to the decision record', 'The work goes on, and the facts are there if the team wants to look at the decision again.'],
        ['Remind everybody that you warned them about this', 'You were right, and nobody wants to work with you.'],
        ['Build your own part without the new framework', 'Now there are two ways to do everything, and nobody agreed to that.'],
      ],
    ]),
    questions: [
      q('Which sentence is most likely to convince a manager to pay for a clean-up?', ['"A new way to pay will take days instead of weeks."', '"The payment code is old and very hard to read."', '"Other companies rewrote their payment code, too."'], 'It names a result that matters to somebody who never sees the code.'),
      q('Somebody asks for something that does not fit into the plan. What helps most?', ['Options with their price, and your suggestion', 'A clear no, so that nobody will ask you again', 'A yes, together with a plan for longer days'], 'They can then choose for themselves, and they understand the price.'),
      q('A decision went against you. What does "disagree and commit" mean?', ['You said what worried you, and now you help it succeed', 'You repeat your arguments until the others give in', 'You do what you are told, but no more than that'], 'You had your say. A half-hearted attempt would prove nothing about the idea.'),
    ],
  },
  {
    id: 'sr-23', trackId: 'senior', tier: 'Pro', minutes: 10, lang: 'text',
    title: 'Reviews that help people grow',
    summary: 'Improve the code and its author at the same time, and help others without doing their work for them.',
    read: [
      'There is a limit to how much code one person can write. If you help four others to get better, the effect is far larger than anything that you could type yourself. Code reviews are where this happens every day.',
      { h: 'Read from the top down', p: 'Start with the big questions. Does this solve the right problem, and does it belong here? Then look at correctness, security, tests and edge cases, and after that at names. Leave the formatting to a tool. If the design is wrong, say that first, and do not list thirty details in code that will be deleted anyway.' },
      { h: 'Answer quickly', p: 'A waiting pull request holds up a person. Google asks its reviewers to respond within one business day at most. Small pull requests make this possible, so ask for them. Approve a change when it makes the code better, even if you would have written it differently.' },
      { h: 'Ask, and explain', p: '"What happens if the list is empty?" teaches more than "Add a check here". Give the reason, or a link to it. If something is only a matter of taste, start the comment with "Nit:", so that the author can ignore it. Say what you like as well, and mean it.' },
      { h: 'Help people grow', p: 'Before you answer a question, ask what they have tried. Give them work that is slightly too hard, and stay close. Let them make decisions that can be undone, even if you would choose differently. Praise people in front of others, and criticise in private. Talk about the work and its effect, not about their character.' },
    ],
    code: `# Comments that do not help
"This is wrong."
"Why didn't you use a Map?"
"Please clean this up."

# Comments that help
"What happens if two people save at the same time? I think the second one overwrites the first. We could check the version in the UPDATE. Happy to look at it together."

"This loop walks through all orders for each customer, and our largest customers have 40,000. A Map built before the loop would solve it. This one is important."

"Nit: daysLeft would tell me more than d. Up to you."

"I like how you separated the price rules from the screen. I will do the same in the refund code."`,
    notes: [
      ['What happens if two people', 'A question with a concrete case that the author can check.'],
      ['This one is important', 'Says how much it matters, so that nobody has to guess.'],
      ['Nit:', 'Short for "nitpick": a small suggestion that the author may ignore.'],
      ['I like how you separated', 'Praise for something specific shows people what to do again.'],
    ],
    keyPoints: ['Look at the problem and the design before the details.', 'A quick answer keeps the other person moving.', 'Ask questions that let people find the answer.'],
    mistake: 'Being the one who knows everything and fixes everything. It feels useful, but the team learns to wait for you, and it cannot manage while you are on holiday.',
    challenge: 'In your next three reviews, turn each order into a question, mark what is only a matter of taste, and praise one specific thing. If you work alone, review a pull request in an open source project.',
    exercise: decide('You review pull requests, and you look after Sam, who joined the team two months ago.', [
      ['Sam opens a pull request with 2,400 changed lines.',
        ['Ask Sam to split it, and show how you would cut it', 'It becomes five small pull requests. In the second one, you find a real bug.'],
        ['Approve it, because Sam has surely tested everything', 'Nobody has read it. The bug shows up on Saturday.'],
        ['Read all of it, and write a comment on every problem', 'It takes you a day. Sam sees 80 comments, and wonders whether this is the right job.'],
      ],
      ['In one of the parts, the code works, but Sam solved it differently from how you would.',
        ['Approve it, and mention your own idea as an option', 'The solution belongs to Sam, who tries your idea the next time and likes it.'],
        ['Ask Sam to rewrite it, so that it follows your idea', 'Now it is your code. Sam learns to wait for your opinion.'],
        ['Rewrite it yourself, and push it to the same branch', 'It is quick, but Sam learns nothing and feels replaced.'],
      ],
      ['Sam asks how to solve a caching problem. You know the answer.',
        ['"What have you tried, and what do you think is going on?"', 'While explaining it, Sam finds half of the answer. You add the other half.'],
        ['"Here is the solution. You can copy it into your branch."', 'Solved in a minute. Tomorrow, you get the next question.'],
        ['"Look it up. When I started, I had to do that as well."', 'Sam stops asking, and loses two days on the next problem.'],
      ],
      ['A change by Sam broke the search for an hour. Sam feels terrible.',
        ['Repair it together, and ask what would have caught it', 'Sam adds the missing test, and later tells the story to the next new colleague.'],
        ['Take over the releases yourself for the next months', 'Sam does not learn how to release safely. The others become careful too, and stop taking risks.'],
        ['Say that it does not matter, because it is only an hour', 'It mattered to the customers, and Sam knows that. The chance to learn something is gone.'],
      ],
    ]),
    questions: [
      q('What should you look at first in a review?', ['Whether it solves the right problem in the right place', 'Whether all the names and the formatting are consistent', 'Whether you would have written it in the same way'], 'If the answer is no, the details do not matter yet.'),
      q('A change is fine, but you would have written it differently. What do you do?', ['Approve it, and mention your idea as optional', 'Ask for a rewrite, so that the style is the same', 'Wait for a few days, in case the author changes it'], 'The question is whether the code gets better, not whether it looks like yours.'),
      q('Which task helps a less experienced developer most?', ['One that is slightly too hard, with you close by', 'One that they have already done several times', 'The hardest one that you have, and no help'], 'People learn at the edge of what they can do, as long as somebody catches them.'),
    ],
  },
  {
    id: 'sr-24', trackId: 'senior', tier: 'Pro', minutes: 11, lang: 'js', runnable: true,
    title: 'Working with AI coding tools',
    summary: 'Get useful help from AI, check it like the work of a stranger, and stay responsible for the result.',
    read: [
      'AI tools can write a lot of code quickly. Your work moves to the parts before and after that: deciding what to build, and checking whether the result is right. Both need the skills from this track, so good judgement matters more than ever.',
      { h: 'Say what you want', p: 'Give the tool what a new colleague would need: the goal, the limits, the files that matter, an example, and how you will check the result. Ask for a plan before you ask for code. Work in small steps, and commit after each one that works.' },
      { h: 'Check it like the work of a stranger', p: 'The dangerous answers are the ones that look right. Read each line, run the code and test the edges. Make sure that the packages and functions in it really exist. Be strict with money, permissions and personal data. If you cannot explain a line, do not merge it.' },
      { h: 'Protect your data and your project', p: 'Do not paste secrets or customer data into a tool that your company has not approved. A web page or an issue that the tool reads can contain hidden instructions. Give an AI agent only the access that it needs for the task, and let a person approve everything that cannot be undone.' },
      { h: 'Keep learning', p: 'If a tool solves every problem for you, you do not build the judgement that you need to check it. Try it yourself first, and compare afterwards. Let the tool explain things, question your design and look for gaps in your tests. And remember who is responsible: the name on the commit is yours.' },
    ],
    code: `// The request: "Write a function that splits a bill evenly."
// The answer looks right, and the first example works.
function splitBill(totalCents, people) {
  return Array(people).fill(Math.round(totalCents / people));
}

const sum = (list) => list.reduce((a, b) => a + b, 0);

// All shares together must be equal to the bill. Is that true?
for (const bill of [3000, 1000, 200]) {
  const shares = splitBill(bill, 3);
  console.log(\`\${bill}: \${shares.join(' + ')} = \${sum(shares)}\`);
}`,
    notes: [
      ['Math.round(totalCents / people)', 'Each share is rounded on its own, so a cent gets lost or added.'],
      ['[3000, 1000, 200]', 'The first bill is the example that everybody tries. It proves very little.'],
      ['sum(shares)', 'A check that must hold for every bill. Such rules find mistakes that single examples miss.'],
    ],
    keyPoints: ['Describe the goal, the limits and how you will check the result.', 'Code that looks right still has to prove it.', 'You are responsible for everything that you merge.'],
    mistake: 'Accepting a large change because it looks tidy. Neat formatting says nothing about whether the code is correct. Ask for smaller pieces until you can check each one.',
    challenge: 'Give an AI tool a task that you have already solved. Compare the two solutions line by line. What did the tool miss, and what did it do better than you?',
    exercise: js(
      'An AI tool wrote this function, and the obvious example works. Correct it: the shares must add up to the bill, and if there are cents left over, the first people pay one cent more.',
      `function splitBill(totalCents, people) {
  return Array(people).fill(Math.round(totalCents / people));
}`,
      [
        ['splitBill(3000, 3)', [1000, 1000, 1000]],
        ['splitBill(1000, 3)', [334, 333, 333]],
        ['splitBill(200, 3)', [67, 67, 66]],
        ['splitBill(2, 4)', [1, 1, 0, 0]],
        ['splitBill(500, 0)', []],
      ],
      `function splitBill(totalCents, people) {
  const share = Math.floor(totalCents / people);
  const centsLeft = totalCents % people;
  return Array.from({ length: people }, (_, i) => (i < centsLeft ? share + 1 : share));
}`,
      'Round down first. The remainder, `totalCents % people`, tells you how many people pay one cent more.'
    ),
    questions: [
      q('An AI tool gives you code, and it works in your first test. What comes next?', ['Read it, and test the edge cases', 'Merge it, because the test passed', 'Ask the tool whether it is correct'], 'The tool may well say yes. Your own checks are what count.'),
      q('What should you not paste into a tool that your company has not approved?', ['Customer data and secret keys', 'Error messages from a compiler', 'Questions about a public library'], 'You do not know where the text is stored, or who can read it.'),
      q('Who is responsible for AI-written code that you merge?', ['You are', 'The maker of the tool', 'Nobody in particular'], 'It is your commit. If it breaks, you have to be able to explain and repair it.'),
    ],
  },
  {
    id: 'sr-25', trackId: 'senior', tier: 'Pro', minutes: 9, lang: 'text',
    title: 'Your own way to senior',
    summary: 'Choose the right experience, keep a record of your results, and prepare for the interview or the promotion.',
    read: [
      'Nobody becomes senior by finishing a course, including this one. You become senior by doing the work of that role until other people notice. That usually takes years. You can choose your experience on purpose, though, and that makes a big difference.',
      { h: 'Close one gap at a time', p: 'Compare your last three months with the next level, and not with a perfect developer. Some companies publish what they expect at each level. Dropbox is one of them. Pick one gap, and find a project that forces you to close it. One gap every three months is plenty.' },
      { h: 'Write down your results', p: 'Once a week, note what you did and what changed because of it. "Failed payments fell from 3% to 0.5%" is worth far more than "worked on payments". In a year, you will have forgotten most of it. This list becomes your review, your CV and your stories for an interview.' },
      { h: 'Own something for a long time', p: 'Stay with one thing long enough to see your decisions grow old. Run it, answer the questions about it, and clean up your own mistakes. If you cannot do that at work, keep a small public project with real users alive for a year. It teaches more than ten finished tutorials.' },
      { h: 'Interviews', p: 'Expect a coding task, a conversation about system design, and many questions about situations: a conflict, a failure, a decision that you regret. Prepare five true stories. For each one, know the situation, what you did and what came of it. Ask questions as well, because you are choosing too.' },
    ],
    code: `# July to September: learn to run what I build

## Why this
My code works on the day of the release. I never know whether it still works a month later.

## The project that makes me learn it
I take over the booking reminders, including the alerts at night.

## Results
- July: added alerts. We now notice a failure within 2 minutes. Before, customers told us the next day.
- August: led my first outage, and wrote the report.
- September: showed Sam how to read the traces. Sam solved the last two problems without me.

## Feedback from Lena
"Your updates during the outage were very clear. Ask for help sooner."

## Next
System design: write the proposal for the new search.`,
    notes: [
      ['The project that makes me', 'Reading about it is not enough. Choose work that needs the skill.'],
      ['We now notice a failure', 'A result with a before and an after.'],
      ['Sam solved the last two', 'What others can do now is often your strongest evidence.'],
      ['Ask for help sooner', 'Honest feedback. Ask one person for one thing that you could improve.'],
    ],
    keyPoints: ['Choose work that closes one gap.', 'Write down results with numbers, every week.', 'Stay long enough to learn from your own decisions.'],
    mistake: 'Waiting for the title before you do the work. You need no permission to write a design document, to help a colleague, or to ask what the customer really needs.',
    challenge: 'Write a page like the one in this lesson: one gap, one project, and one person who will tell you the truth. Put a date in your calendar three months from now, and look at it again.',
    exercise: decide('You want to become a senior developer. Four moments on the way.', [
      ['You want to get better at system design. How do you begin?',
        ['Write a design for a real feature, and ask an experienced developer to question it', 'You get eleven questions, and you could not answer six of them. Now you know what to learn.'],
        ['Watch forty videos about how the systems of very large companies are built', 'You can draw all the boxes. In your first real project, you do not know which of them you need.'],
        ['Rebuild your blog with seven microservices, a queue and three databases', 'You learn a lot about configuration. Your blog has 30 readers, and the servers cost more than your rent.'],
      ],
      ['Your manager says: "You are not ready for a senior role yet."',
        ['Ask for two examples, and what "ready" would look like', 'You hear that others often have to ask you about the state of your work. That is something you can change.'],
        ['Say that you understand, and ask again in three months', 'Nothing has changed by then, and neither has the answer.'],
        ['Send your CV to other companies on the same evening', 'Perhaps it is time to go. But you still do not know what was missing, and it may come with you.'],
      ],
      ['You removed a problem that cost your company many hours each week. Nobody noticed.',
        ['Share a short note with the numbers, and how others can do it', 'Two other teams copy your solution. In the review, everybody remembers it.'],
        ['Say nothing, because good work always speaks for itself', 'It does not. When the review comes, not even you remember the numbers.'],
        ['Mention in every meeting that you saved all of this time', 'People remember the bragging, and forget what you did.'],
      ],
      ['Your project has just gone live, and you are offered an exciting new one.',
        ['Stay for the first months with real users, then hand it over', 'You see what your decisions cost. It is the most useful part of the whole project.'],
        ['Move on right away, because building is the best part', 'You have now started nine projects, and never seen one of them grow old.'],
        ['Stay for good, because nobody else knows it as well', 'You become the expert for one thing, and a risk for the team.'],
      ],
    ]),
    questions: [
      q('Which line is the strongest evidence of your work?', ['Failed payments fell from 3% to 0.5%', 'I worked on payments for six months', 'I wrote 14,000 lines of payment code'], 'It shows a result. The other two only show that you were busy.'),
      q('Why should you stay with a project after its release?', ['You find out which of your decisions caused trouble', 'You can go on adding features without a new plan', 'You keep other people from changing your code'], 'You only see the price of a decision when you have to live with it.'),
      q('What is the best way to close a gap in your skills?', ['Choose real work that needs the skill', 'Read about it until you feel prepared', 'Wait for the company to offer a course'], 'Reading prepares you. Real work, with somebody who questions it, builds the skill.'),
    ],
  },
];
