import assert from 'node:assert/strict';
import test from 'node:test';
import { checkQuestions } from '../checks/questions.mjs';
import { CODE_QUESTIONS, EXAMS, questionById } from '../src/data/index.js';
import { EXAM_QUESTIONS } from '../src/data/exams/index.js';
import { gradeAttempt, startAttempt } from '../src/lib/exam.js';
import { hasAnswer, isRight } from '../src/lib/grading.js';
import { LANGUAGES } from '../src/lib/highlight.js';

const lineCount = (question) => question.code.split('\n').length;

test('every code question is complete', () => {
  assert.equal(CODE_QUESTIONS.length, Object.values(EXAM_QUESTIONS).flat().length, 'a lesson id is wrong');
  for (const question of CODE_QUESTIONS) {
    const { id, kind, code, options, accepted, answer, why, lang } = question;
    assert.ok(why && code && question.question, id);
    assert.ok(LANGUAGES[lang], `${id}: ${lang}`);
    assert.ok(!code.includes('«'), id);
    assert.equal(question.question.split('`').length % 2, 1, `${id}: a backtick is missing`);
    assert.equal(why.split('`').length % 2, 1, `${id}: a backtick is missing`);
    if (kind === 'pick') assert.equal(new Set(options).size, 4, id);
    if (kind === 'typed') assert.ok(accepted.every((text) => isRight(question, text)), id);
    if (kind === 'line') assert.ok(answer >= 0 && answer < lineCount(question), id);
  }
});

test('the right option is not simply the longest one', () => {
  const picks = CODE_QUESTIONS.filter(({ kind }) => kind === 'pick');
  const longest = picks.filter(({ options: [right, ...others] }) => others.every((x) => x.length < right.length));
  assert.ok(longest.length / picks.length < 0.35, `${longest.length} of ${picks.length}`);
});

test('most questions of every exam show code', () => {
  for (const exam of EXAMS) {
    const { questions } = startAttempt(exam);
    const withCode = questions.filter(({ id }) => questionById[id].code).length;
    assert.equal(withCode, exam.codeSize, exam.id);
    assert.ok(withCode >= exam.size / 2, exam.id);
  }
});

test('a typed answer counts in every sensible way of writing', () => {
  const question = { kind: 'typed', accepted: ['[6, 10] 3', 'six'] };
  for (const text of ['[6, 10] 3', '6 10 3', ' 6,10\n3 ', 'SIX', '"six"']) assert.ok(isRight(question, text), text);
  for (const text of ['', '6 103', '6 10', '3 6 10', null, undefined]) assert.ok(!isRight(question, text), String(text));
  assert.ok(isRight({ kind: 'typed', accepted: ['-1'] }, '-1'));
  assert.ok(!isRight({ kind: 'typed', accepted: ['-1'] }, '1'));
});

test('all three kinds are graded, and an empty field counts as open', () => {
  const ids = ['pick', 'typed', 'line'].map((kind) => CODE_QUESTIONS.find((q) => q.kind === kind).id);
  const attempt = {
    questions: ids.map((id) => ({ id, order: [] })),
    answers: { [ids[0]]: 0, [ids[1]]: '  ', [ids[2]]: questionById[ids[2]].answer },
    startedAt: 0,
    finishedAt: 60_000,
  };
  const { correct, items, missedIds } = gradeAttempt(attempt);
  assert.equal(correct, 2);
  assert.equal(items[1].chosen, null);
  assert.deepEqual(missedIds, []);
  assert.ok(hasAnswer(0) && !hasAnswer(''));
});

test('the JavaScript in the questions prints what the answer says', async () => {
  const { count, problems } = await checkQuestions('js');
  assert.ok(count >= 25);
  assert.deepEqual(problems, []);
});
