// Checks the logic behind exams, progress and answers. Run it with: npm test
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AFTER_PATHS,
  EXAMS,
  PATHS,
  examById,
  lessonById,
  lessonsOf,
  questionById,
} from '../src/data/index.js';
import { isRightAnswer } from '../src/lib/answers.js';
import { gradeAttempt, startAttempt } from '../src/lib/exam.js';
import { EMPTY, levelOf, nextLesson, readBackup, xpOf } from '../src/lib/progress.js';

test('an exam never repeats a question and asks about every lesson it can', () => {
  for (const exam of EXAMS) {
    const { questions } = startAttempt(exam);
    const lessons = new Set(questions.map(({ id }) => questionById[id].lessonId));
    const available = new Set(exam.pool.map((id) => questionById[id].lessonId));

    assert.equal(questions.length, exam.size, exam.id);
    assert.equal(new Set(questions.map(({ id }) => id)).size, exam.size, exam.id);
    assert.equal(lessons.size, Math.min(available.size, exam.size), exam.id);
  }
});

test('an exam is graded correctly', () => {
  const attempt = startAttempt(examById['react-final'], 0);
  for (const { id } of attempt.questions.slice(0, 15)) {
    attempt.answers[id] = questionById[id].answer;
  }
  const result = gradeAttempt({ ...attempt, finishedAt: 10 * 60_000 });

  assert.equal(result.percent, 75);
  assert.equal(result.minutesUsed, 10);
  assert.equal(result.items.filter((item) => item.chosen === null).length, 5);
});

test('progress from the first version of the site is kept', () => {
  const old = { completedLessons: ['sw-1', 'gone'], masteredCards: ['fc-1'], xp: 480, darkMode: true };
  const progress = readBackup(JSON.stringify(old));

  assert.deepEqual(progress.lessons, ['sw-1']);
  assert.deepEqual(progress.cards, ['fc-1']);
  assert.equal(progress.theme, 'dark');
  assert.equal(xpOf(progress), 480);
});

test('a damaged or unrelated backup does no harm', () => {
  for (const text of ['', 'hello', 'null', '[]', '{"name":"other"}']) {
    assert.equal(readBackup(text), null);
  }
  const broken = { version: 2, lessons: 'x', quiz: [1], exams: { 'react-final': null }, steps: { swift: [0, 99] } };
  const progress = readBackup(JSON.stringify(broken));
  assert.deepEqual(progress.lessons, []);
  assert.deepEqual(progress.steps, { swift: [0] });
  assert.equal(progress.exams['react-final'].best, 0);
});

test('levels and the next lesson follow your progress', () => {
  assert.equal(levelOf(0).title, 'Novice');
  assert.equal(levelOf(300).title, 'Apprentice');
  assert.equal(levelOf(99999).next, null);

  assert.equal(nextLesson(EMPTY).id, 'gh-b1');
  assert.equal(nextLesson({ ...EMPTY, last: 'sf-2' }).id, 'sf-2');
  assert.equal(nextLesson({ ...EMPTY, last: 'sf-1', lessons: ['sf-1'] }), lessonById['sf-2']);
});

test('both paths lead to the senior skills', () => {
  for (const path of Object.values(PATHS)) {
    const lessons = path.tracks.flatMap((id) => lessonsOf(id)).map((lesson) => lesson.id);
    assert.equal(nextLesson({ ...EMPTY, path: path.id, lessons }), lessonsOf(AFTER_PATHS)[0]);

    const all = [...lessons, ...lessonsOf(AFTER_PATHS).map((lesson) => lesson.id)];
    assert.equal(nextLesson({ ...EMPTY, path: path.id, lessons: all }), null);
  }
});

test('small differences in typed answers are forgiven', () => {
  assert.ok(isRightAnswer(' s+1 ', ['s + 1']));
  assert.ok(isRightAnswer('“use client”', ["'use client'"], { sameQuotes: true }));
  assert.ok(!isRightAnswer("'Finale'", ['"Finale"']));
  assert.ok(!isRightAnswer('Let', ['let']));
  assert.ok(isRightAnswer('primary key', ['PRIMARY KEY'], { anyCase: true }));
});
