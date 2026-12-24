import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FLASHCARDS } from '../src/data/index.js';
import { createActions, EMPTY, readBackup } from '../src/lib/progress.js';
import { addDays, cleanReview, dueIds, learned, missed, nextDay, reviewed, today } from '../src/lib/review.js';

const DAY = '2026-12-24';

test('days pass months, years and the change to summer time', () => {
  assert.equal(addDays('2026-12-24', 14), '2027-01-07');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2026-10-03', 1), '2026-10-04');
});

test('a missed question comes back tomorrow, and then later and later', () => {
  let review = missed({}, ['rx-1:0'], DAY);
  assert.deepEqual(dueIds(review, DAY), []);
  assert.deepEqual(dueIds(review, '2026-12-25'), ['rx-1:0']);

  const pauses = [];
  let day = addDays(DAY, 1);
  for (let i = 0; i < 6; i += 1) {
    review = reviewed(review, 'rx-1:0', true, day);
    const next = nextDay(review, day);
    pauses.push(Math.round((new Date(next) - new Date(day)) / 86_400_000));
    day = next;
  }
  assert.deepEqual(pauses, [3, 7, 14, 30, 60, 60]);
  assert.equal(reviewed(review, 'rx-1:0', false, day)['rx-1:0'].due, addDays(day, 1));
});

test('what waits longest comes first, and a known card keeps its place', () => {
  const review = { a: { step: 0, due: '2026-12-23' }, b: { step: 2, due: '2026-12-01' }, c: { step: 1, due: '2027-01-01' } };
  assert.deepEqual(dueIds(review, DAY), ['b', 'a']);
  assert.equal(learned(review, 'b', DAY), review);
});

test('quizzes, exams and flashcards fill the review', () => {
  let progress = EMPTY;
  const actions = createActions((update) => {
    progress = typeof update === 'function' ? update(progress) : update;
  });
  const [card] = FLASHCARDS;
  actions.finishQuiz('rx-1', 2, ['rx-1:1']);
  actions.finishExam('react-final', 50, ['rx-2:0']);
  actions.learnCard(card.id);
  assert.deepEqual(Object.keys(progress.review).toSorted(), [card.id, 'rx-1:1', 'rx-2:0'].toSorted());
  assert.deepEqual(progress.lessons, ['rx-1']);

  actions.forgetCards([card.id]);
  assert.ok(!progress.review[card.id]);
});

test('old progress gets a review for its cards, a few a day', () => {
  const cards = FLASHCARDS.slice(0, 12).map((card) => card.id);
  const { review } = readBackup(JSON.stringify({ version: 2, cards }));
  assert.equal(Object.keys(review).length, 12);
  assert.equal(dueIds(review, addDays(today(), 1)).length, 5);
  assert.equal(dueIds(review, addDays(today(), 3)).length, 12);
});

test('damaged entries are dropped, and a wrong clock hides nothing for years', () => {
  const known = (id) => ['a', 'b', 'c', 'd'].includes(id);
  const saved = { a: { step: 9, due: DAY }, b: { step: 1, due: 'soon' }, c: null, d: { step: 2, due: '2099-01-01' }, x: { step: 1, due: DAY } };
  assert.deepEqual(cleanReview(saved, known, [], DAY), { d: { step: 2, due: addDays(DAY, 60) } });
  assert.deepEqual(cleanReview('nonsense', known, [], DAY), {});
});
