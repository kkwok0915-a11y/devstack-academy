// Checks the course content. Run it with: npm test
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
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
  examById,
  filesOf,
  lessonById,
  lessonsOf,
} from '../src/data/index.js';
import { BUILDS } from '../src/data/builds.js';
import { WORKBOOKS } from '../src/data/workbooks.js';
import { PARTIES } from '../src/data/parties.js';
import { BLANK, acceptedAnswers, cleanCommand, isRightAnswer } from '../src/lib/answers.js';
import { LANGUAGES, highlight } from '../src/lib/highlight.js';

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
  }
});

test('every code example has notes that fit, and a language with colours', () => {
  for (const lesson of LESSONS) {
    const files = filesOf(lesson);
    const names = files.map((file) => file.name);
    assert.equal(new Set(names).size, files.length, `${lesson.id}: two files with the same name`);
    assert.ok(files.length === 1 || names.every(Boolean), `${lesson.id}: a file without a name`);

    for (const { code, lang, notes } of files) {
      assert.ok(notes.length > 0 && Object.hasOwn(LANGUAGES, lang), `${lesson.id}: ${lang}`);
      for (const [snippet, meaning] of notes) {
        assert.ok(code.includes(snippet), `${lesson.id}: "${snippet}" is not in the code`);
        assert.ok(meaning, `${lesson.id}: ${snippet}`);
      }
      // Colouring the code must not lose a single character
      const lines = highlight(code, lang).map((line) => line.map((piece) => piece.text).join(''));
      assert.equal(lines.join('\n'), code, lesson.id);
    }
  }
});

test('every diagram names known parties, and says what they send', () => {
  for (const { id, flow } of LESSONS.filter((lesson) => lesson.flow)) {
    const used = flow.steps.flatMap(([from, to]) => [from, to]);
    assert.ok(flow.title && flow.steps.length >= 3, id);
    for (const party of used) assert.ok(Object.hasOwn(PARTIES, party), `${id}: ${party}`);
    for (const party of Object.keys(flow.names ?? {})) assert.ok(used.includes(party), `${id}: ${party}`);
    for (const [, , message] of flow.steps) assert.ok(message, id);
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
    assert.ok(exam.size >= 5 && exam.pool.code.length >= 5 && exam.pool.concepts.length >= exam.size - exam.codeSize, exam.id);
  }
});

test('every track has a project, a cheat sheet and flashcards', () => {
  const ids = TRACKS.map((track) => track.id).toSorted();
  assert.deepEqual(Object.keys(PROJECTS).toSorted(), ids);
  assert.deepEqual(Object.keys(CHEAT_SHEETS).toSorted(), ids);
  assert.deepEqual([...new Set(FLASHCARDS.map((card) => card.trackId))].toSorted(), ids);

  for (const id of ids) {
    const { title, brief, steps, stretch } = PROJECTS[id];
    assert.ok(title && brief && stretch && steps.length >= 5, id);
    for (const { label, code, lang } of Object.values(CHEAT_SHEETS[id]).flat()) {
      assert.ok(label && code && (!lang || Object.hasOwn(LANGUAGES, lang)), `${id}: ${label}`);
    }
  }
});

test('every path names real tracks, and prepares people with real lessons', () => {
  const ids = TRACKS.map((track) => track.id);
  for (const path of Object.values(PATHS)) {
    const all = [...path.tracks, ...path.then];
    assert.equal(new Set(all).size, all.length, path.id);
    for (const id of all) assert.ok(ids.includes(id), id);
    assert.equal(examById[path.exam].pathId, path.id);
  }
  for (const track of TRACKS) {
    for (const id of track.prepare ?? []) {
      assert.ok(lessonById[id] && lessonById[id].trackId !== track.id, `${track.id}: ${id}`);
    }
  }
});

test('every exercise in a workbook exists, with its tests and a solution', () => {
  for (const [trackId, { zip, folder, files }] of Object.entries(WORKBOOKS)) {
    const project = new URL(`../downloads/${zip.replace('.zip', '')}/`, import.meta.url);
    const there = readdirSync(project, { recursive: true }).map((path) => path.replaceAll('\\', '/'));
    for (const [id, file] of Object.entries(files)) {
      assert.equal(lessonById[id]?.trackId, trackId, id);
      assert.ok(there.includes(`${folder}/${file}`), `${zip}: ${file}`);
      assert.ok(there.some((path) => new RegExp(`^solutions/${file}`, 'i').test(path)), `no solution: ${file}`);
      const number = file.replace(/_.*/, '');
      assert.ok(there.some((path) => /test/i.test(path) && path.includes(number)), `no test: ${file}`);
    }
  }
});

test('the exercises without gaps have everything they need', () => {
  const lessons = LESSONS.filter((lesson) => lesson.build);
  assert.equal(lessons.length, Object.keys(BUILDS).length, 'an exercise belongs to no lesson');
  for (const { id, build } of lessons) {
    assert.ok(['react', 'html'].includes(build.type), id);
    assert.ok(build.prompt && build.hint && build.starter !== build.solution, id);
    assert.ok(build.type === 'html' || build.preview, `${id}: nothing to show`);
    assert.ok(build.tests.length >= 2 && build.tests.every(([name, steps]) => name && steps), id);
  }
});
