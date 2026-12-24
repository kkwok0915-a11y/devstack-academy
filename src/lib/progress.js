import {
  FLASHCARDS,
  LESSONS,
  PATHS,
  PROJECTS,
  TRACKS,
  examById,
  lessonById,
  lessonsOf,
  questionById,
  trackById,
} from '../data/index.js';
import { cleanReview, learned, missed, reviewed, today, without } from './review.js';
import { readJson, writeJson } from './storage.js';

const KEY = 'devstack_academy_v2';
const VERSION_1_KEY = 'devstack_academy_pro_v1';

export const EMPTY = {
  version: 2,
  lessons: [], // ids of finished lessons
  quiz: {}, // lesson id -> best number of correct answers
  practice: [], // ids of lessons with a solved exercise
  builds: [], // ids of lessons whose second exercise is solved
  exams: {}, // exam id -> { best, attempts, passedOn }
  cards: [], // ids of flashcards you know
  review: {}, // id of a question or a card -> when it comes back, see review.js
  steps: {}, // track id -> finished project steps
  path: null, // 'web', 'ios', 'backend' or null
  last: null, // the lesson you opened most recently
  name: '', // shown on certificates
  theme: null, // 'light', 'dark' or null to follow the device
  bonusXp: 0, // XP carried over from the first version of the site
};

export const XP = {
  lesson: 50,
  practice: 20,
  build: 30,
  perfectQuiz: 15,
  checkpoint: 60,
  final: 150,
  path: 300,
  step: 15,
  card: 5,
};

// A path with its exams gives between 4,800 and 6,300 XP, "Mobile + backend" about 2,300, and
// the senior skills about 2,700.
const LEVELS = [
  { title: 'Novice', from: 0 },
  { title: 'Apprentice', from: 300 },
  { title: 'Developer', from: 1200 },
  { title: 'Experienced Developer', from: 3500 },
  { title: 'Senior Engineer', from: 7000 },
  { title: 'Staff Architect', from: 10500 },
];

// ---------------- Loading and saving ----------------

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const wholeNumber = (value, max) =>
  Number.isFinite(value) ? Math.min(max, Math.max(0, Math.round(value))) : 0;

function knownIds(value, isKnown) {
  return Array.isArray(value) ? [...new Set(value)].filter(isKnown) : [];
}

function knownEntries(value, isKnown, tidy) {
  if (!isObject(value)) return {};
  return Object.fromEntries(
    Object.entries(value)
      .filter(([id]) => isKnown(id))
      .map(([id, entry]) => [id, tidy(entry, id)])
  );
}

const isLesson = (id) => Object.hasOwn(lessonById, id);
const isCard = (id) => FLASHCARDS.some((card) => card.id === id);
const canReview = (id) => Object.hasOwn(questionById, id) || isCard(id);

// Keeps only what this version understands. A damaged backup can never break the site.
function clean(data) {
  const cards = knownIds(data.cards, isCard);
  return {
    version: 2,
    lessons: knownIds(data.lessons, isLesson),
    quiz: knownEntries(data.quiz, isLesson, (best, id) =>
      wholeNumber(best, lessonById[id].questions.length)
    ),
    practice: knownIds(data.practice, (id) => isLesson(id) && Boolean(lessonById[id].exercise)),
    builds: knownIds(data.builds, (id) => isLesson(id) && (Boolean(lessonById[id].build) || lessonById[id].inWorkbook)),
    exams: knownEntries(
      data.exams,
      (id) => Object.hasOwn(examById, id),
      (exam) => ({
        best: wholeNumber(exam?.best, 100),
        attempts: wholeNumber(exam?.attempts, 9999),
        passedOn: typeof exam?.passedOn === 'string' ? exam.passedOn : null,
      })
    ),
    cards,
    review: cleanReview(data.review, canReview, cards),
    steps: knownEntries(
      data.steps,
      (id) => Object.hasOwn(PROJECTS, id),
      (steps, id) => knownIds(steps, (step) => step in PROJECTS[id].steps)
    ),
    path: Object.hasOwn(PATHS, data.path) ? data.path : null,
    last: isLesson(data.last) ? data.last : null,
    name: typeof data.name === 'string' ? data.name.slice(0, 60) : '',
    theme: ['light', 'dark'].includes(data.theme) ? data.theme : null,
    bonusXp: wholeNumber(data.bonusXp, 100000),
  };
}

// The first version stored other names, and a running XP total.
function fromVersion1(old) {
  const next = clean({
    lessons: old.completedLessons,
    cards: old.masteredCards,
    theme: old.darkMode === false ? 'light' : 'dark',
  });
  next.bonusXp = Math.max(0, wholeNumber(old.xp, 100000) - xpOf(next));
  return next;
}

function convert(data) {
  if (!isObject(data)) return null;
  if (data.version === 2) return clean(data);
  if (Array.isArray(data.completedLessons)) return fromVersion1(data);
  return null;
}

export function loadProgress() {
  return (
    convert(readJson('localStorage', KEY)) ??
    convert(readJson('localStorage', VERSION_1_KEY)) ??
    EMPTY
  );
}

export function saveProgress(progress) {
  writeJson('localStorage', KEY, progress);
}

// Returns the progress in a backup file, or null when the file is something else.
export function readBackup(text) {
  try {
    return convert(JSON.parse(text));
  } catch {
    return null;
  }
}

// ---------------- Numbers for the screens ----------------

// XP is worked out from what you finished. Repeating a quiz never adds XP twice.
export function xpOf(progress) {
  const perfect = Object.entries(progress.quiz).filter(
    ([id, best]) => best === lessonById[id].questions.length
  ).length;
  const exams = Object.entries(progress.exams).reduce(
    (sum, [id, exam]) => sum + (exam.passedOn ? XP[examById[id].kind] : 0),
    0
  );
  const steps = Object.values(progress.steps).flat().length;

  return (
    progress.bonusXp +
    progress.lessons.length * XP.lesson +
    progress.practice.length * XP.practice +
    progress.builds.length * XP.build +
    perfect * XP.perfectQuiz +
    exams +
    steps * XP.step +
    progress.cards.length * XP.card
  );
}

export function levelOf(xp) {
  const index = LEVELS.findLastIndex((level) => xp >= level.from);
  const next = LEVELS[index + 1];
  const { title, from } = LEVELS[index];
  return {
    number: index + 1,
    title,
    next: next ? { title: next.title, xpLeft: next.from - xp } : null,
    percent: next ? Math.round(((xp - from) / (next.from - from)) * 100) : 100,
  };
}

export const passMark = (lesson) => Math.ceil((lesson.questions.length * 2) / 3);

export function trackStats(progress, trackId) {
  const lessons = lessonsOf(trackId);
  const open = lessons.filter((lesson) => !progress.lessons.includes(lesson.id));
  return {
    total: lessons.length,
    done: lessons.length - open.length,
    next: open[0] ?? null,
    minutesLeft: open.reduce((sum, lesson) => sum + lesson.minutes, 0),
  };
}

// The lessons that a track builds on, and that you have not finished yet.
// Once you have started the track itself, you no longer need them.
export function openPreparation(progress, trackId) {
  if (trackStats(progress, trackId).done > 0) return [];
  const ids = trackById[trackId].prepare ?? [];
  return ids.filter((id) => !progress.lessons.includes(id)).map((id) => lessonById[id]);
}

// The tracks of your path and those after it, or all of them if you have not chosen one.
const tracksFor = (progress) =>
  progress.path
    ? [...PATHS[progress.path].tracks, ...PATHS[progress.path].then]
    : TRACKS.map((track) => track.id);

// Some lessons of another track only prepare you for a track of your path. This is the id of
// that track, or undefined for all other lessons.
export function preparesFor(progress, lesson) {
  const tracks = tracksFor(progress);
  if (tracks.includes(lesson.trackId)) return undefined;
  return tracks.find((trackId) => trackById[trackId].prepare?.includes(lesson.id));
}

// The next lesson to take in a track, beginning with those that prepare you for it.
export const nextIn = (progress, trackId) =>
  openPreparation(progress, trackId)[0] ?? trackStats(progress, trackId).next;

// Where "Continue" leads: the lesson you left open, then the rest of that track, then the
// rest of your path, and at the end the tracks that come after it.
export function nextLesson(progress) {
  const last = lessonById[progress.last];
  if (last && !progress.lessons.includes(last.id)) return last;

  const tracks = tracksFor(progress);
  if (last) tracks.unshift(preparesFor(progress, last) ?? last.trackId);
  for (const trackId of tracks) {
    const lesson = nextIn(progress, trackId);
    if (lesson) return lesson;
  }
  return null;
}

export function lessonAfter(lesson) {
  const lessons = lessonsOf(lesson.trackId);
  return lessons[lessons.indexOf(lesson) + 1] ?? null;
}

// ---------------- Changes ----------------

const add = (list, id) => (list.includes(id) ? list : [...list, id]);
const toggle = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

export function createActions(setProgress) {
  const change = (update) => setProgress((p) => ({ ...p, ...update(p) }));

  return {
    openLesson: (id) => change(() => ({ last: id })),
    toggleLesson: (id) => change((p) => ({ lessons: toggle(p.lessons, id) })),
    solvePractice: (id) => change((p) => ({ practice: add(p.practice, id) })),
    toggleBuild: (id) => change((p) => ({ builds: toggle(p.builds, id) })),
    solveBuild: (id) => change((p) => ({ builds: add(p.builds, id) })),

    // missedIds: the questions with a wrong answer. They come back in the daily review.
    finishQuiz: (id, correct, missedIds = []) =>
      change((p) => ({
        review: missed(p.review, missedIds, today()),
        quiz: { ...p.quiz, [id]: Math.max(p.quiz[id] ?? 0, correct) },
        lessons: correct >= passMark(lessonById[id]) ? add(p.lessons, id) : p.lessons,
      })),

    finishExam: (id, percent, missedIds = []) =>
      change((p) => {
        const before = p.exams[id] ?? { best: 0, attempts: 0, passedOn: null };
        const passed = percent >= examById[id].pass;
        return {
          review: missed(p.review, missedIds, today()),
          exams: {
            ...p.exams,
            [id]: {
              best: Math.max(before.best, percent),
              attempts: before.attempts + 1,
              passedOn: before.passedOn ?? (passed ? new Date().toISOString() : null),
            },
          },
        };
      }),

    learnCard: (id) =>
      change((p) => ({ cards: add(p.cards, id), review: learned(p.review, id, today()) })),
    forgetCards: (ids) =>
      change((p) => ({
        cards: p.cards.filter((id) => !ids.includes(id)),
        review: without(p.review, ids),
      })),
    finishReview: (id, knewIt) =>
      change((p) => ({ review: reviewed(p.review, id, knewIt, today()) })),

    toggleStep: (trackId, step) =>
      change((p) => ({ steps: { ...p.steps, [trackId]: toggle(p.steps[trackId] ?? [], step) } })),

    choosePath: (path) => change(() => ({ path })),
    setTheme: (theme) => change(() => ({ theme })),
    setName: (name) => change(() => ({ name: name.slice(0, 60) })),
    restore: (progress) => setProgress(progress),
    reset: () => setProgress((p) => ({ ...EMPTY, theme: p.theme })),
  };
}

export const allLessonsDone = (progress, trackId) => trackStats(progress, trackId).next === null;
export const lessonCount = LESSONS.length;
export const trackOf = (item) => trackById[item.trackId];
