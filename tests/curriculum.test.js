// Checks the course content. Run it with: npm test
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CHEAT_SHEETS,
  EXAMS,
  FLASHCARDS,
  LESSONS,
  PATHS,
  PROJECTS,
  QUESTIONS,
  TIERS,
  TRACKS,
  lessonsOf,
} from '../src/data/index.js';
import { BLANK, acceptedAnswers, cleanCommand, isRightAnswer } from '../src/lib/answers.js';

const withExercise = (type) => LESSONS.filter((lesson) => lesson.exercise?.type === type);

test('every id is used only once', () => {
  for (const list of [TRACKS, LESSONS, QUESTIONS, FLASHCARDS, EXAMS]) {
    const ids = list.map((item) => item.id);
    assert.deepEqual(
      ids.filter((id, i) => ids.indexOf(id) !== i),
      []
    );
  }
});

test('lessons in a track go from Beginner to Pro', () => {
  for (const track of TRACKS) {
    const tiers = lessonsOf(track.id).map((lesson) => TIERS.indexOf(lesson.tier));
    assert.deepEqual(tiers, tiers.toSorted(), track.name);
    assert.equal(new Set(tiers).size, TIERS.length, `${track.name} needs lessons in every level`);
  }
});

test('every lesson is complete', () => {
  for (const lesson of LESSONS) {
    assert.ok(lesson.title && lesson.summary && lesson.minutes > 0, lesson.id);
    assert.ok(lesson.read.length > 0 && lesson.keyPoints.length > 0, lesson.id);
    for (const [snippet] of lesson.notes) {
      assert.ok(lesson.code.includes(snippet), `${lesson.id}: "${snippet}" is not in the code`);
    }
  }
});

test('every question has a right answer, different options and a reason', () => {
  for (const lesson of LESSONS) assert.equal(lesson.questions.length, 3, lesson.id);
  for (const question of QUESTIONS) {
    assert.ok(question.options[question.answer], question.id);
    assert.equal(new Set(question.options).size, question.options.length, question.id);
    assert.ok(question.why, question.id);
  }
});

test('fill-in exercises have gaps, and their answers are accepted', () => {
  for (const { id, exercise } of withExercise('fill')) {
    const gaps = [...exercise.code.matchAll(BLANK)].map((match) => acceptedAnswers(match[1]));
    assert.ok(gaps.length > 0, id);
    for (const accepted of gaps) assert.ok(isRightAnswer(accepted[0], accepted), id);
  }
});

test('the example command of every terminal step is accepted', () => {
  for (const { id, exercise } of withExercise('terminal')) {
    for (const step of exercise.steps) {
      assert.match(cleanCommand(step.answer), new RegExp(step.accept), `${id}: ${step.goal}`);
    }
  }
});

test('JavaScript solutions pass their tests', async () => {
  const AsyncFunction = (async () => {}).constructor;
  for (const { id, exercise } of withExercise('js')) {
    for (const [expression, expected] of exercise.tests) {
      const run = new AsyncFunction(`${exercise.solution}\nreturn (${expression});`);
      assert.deepEqual(await run(), expected, `${id}: ${expression}`);
    }
  }
});

test('every situation has a strongest choice, others to compare, and a result for each', () => {
  for (const { id, exercise } of withExercise('decide')) {
    assert.ok(exercise.steps.length >= 3, id);
    for (const { situation, choices } of exercise.steps) {
      const texts = choices.map((choice) => choice.text);
      assert.ok(situation && choices.length >= 3, `${id}: ${situation}`);
      assert.equal(new Set(texts).size, texts.length, `${id}: ${situation}`);
      for (const { text, result } of choices) assert.ok(text && result, `${id}: ${situation}`);
    }
  }
});

test('every exam has enough questions', () => {
  for (const exam of EXAMS) {
    assert.ok(exam.size >= 5 && exam.pool.length >= exam.size, exam.id);
  }
});

test('paths, projects and cheat sheets belong to a track', () => {
  const ids = TRACKS.map((track) => track.id);
  for (const path of Object.values(PATHS)) {
    for (const id of path.tracks) assert.ok(ids.includes(id), id);
  }
  for (const id of Object.keys(PROJECTS)) assert.ok(ids.includes(id), id);
  assert.deepEqual(Object.keys(CHEAT_SHEETS).toSorted(), ids.toSorted());
});
