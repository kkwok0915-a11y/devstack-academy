import { PATHS, TIERS, TRACKS, levelName } from './tracks.js';
import { CORE_LESSONS } from './lessons/core.js';
import { EXTRAS } from './lessons/extras.js';
import { READING } from './lessons/reading.js';
import { SWIFT_LESSONS } from './lessons/swift.js';
import { WEB_LESSONS } from './lessons/web.js';
import { REACT_LESSONS } from './lessons/react.js';
import { NEXTJS_LESSONS } from './lessons/nextjs.js';
import { GITHUB_LESSONS } from './lessons/github.js';
import { NODEJS_LESSONS } from './lessons/nodejs.js';
import { SPRINGBOOT_LESSONS } from './lessons/springboot.js';
import { CONNECT_LESSONS } from './lessons/mobile-connect.js';
import { TRUST_LESSONS } from './lessons/mobile-trust.js';
import { LIVE_LESSONS } from './lessons/mobile-live.js';
import { TOGETHER_LESSONS } from './lessons/mobile-together.js';
import { CRAFT_LESSONS } from './lessons/senior-craft.js';
import { SYSTEMS_LESSONS } from './lessons/senior-systems.js';
import { PRODUCTION_LESSONS } from './lessons/senior-production.js';
import { LEADERSHIP_LESSONS } from './lessons/senior-leadership.js';
import { BUILDS } from './builds.js';
import { FLASHCARDS } from './cards.js';
import { CHEAT_SHEETS } from './cheatsheets.js';
import { PROJECTS } from './projects.js';
import { WORKBOOKS } from './workbooks.js';

export { CHEAT_SHEETS, FLASHCARDS, PATHS, PROJECTS, TIERS, TRACKS, levelName };

// The core lessons use an older shape. Convert them, so that every screen
// can rely on one format.
function fromCore(lesson) {
  const extra = EXTRAS[lesson.id];
  return {
    id: lesson.id,
    trackId: lesson.trackId,
    tier: lesson.tier,
    title: lesson.title,
    minutes: parseInt(lesson.duration, 10),
    summary: lesson.summary,
    read: [
      lesson.theory.overview,
      ...(READING[lesson.id] ?? []).map(([h, p]) => ({ h, p })),
      { h: 'When to use it', p: lesson.theory.whenToUse },
    ],
    keyPoints: lesson.theory.keyPoints,
    insight: lesson.insight,
    code: lesson.code,
    lang: extra.lang,
    notes: extra.notes,
    runnable: extra.runnable,
    mistake: extra.mistake,
    challenge: lesson.capstone,
    exercise: extra.exercise,
    questions: [{ ...lesson.check, why: extra.why }, ...extra.questions],
  };
}

const ADDED_LESSONS = [
  ...SWIFT_LESSONS,
  ...WEB_LESSONS,
  ...REACT_LESSONS,
  ...NEXTJS_LESSONS,
  ...GITHUB_LESSONS,
  ...NODEJS_LESSONS,
  ...SPRINGBOOT_LESSONS,
  ...CONNECT_LESSONS,
  ...TRUST_LESSONS,
  ...LIVE_LESSONS,
  ...TOGETHER_LESSONS,
  ...CRAFT_LESSONS,
  ...SYSTEMS_LESSONS,
  ...PRODUCTION_LESSONS,
  ...LEADERSHIP_LESSONS,
];

function buildTrack(trackId) {
  const added = ADDED_LESSONS.filter((l) => l.trackId === trackId);
  const list = CORE_LESSONS.filter((l) => l.trackId === trackId).map(fromCore);
  // `order` is the final position in the track, counted from 1.
  for (const lesson of added) {
    if (lesson.order) list.splice(lesson.order - 1, 0, lesson);
    else list.push(lesson);
  }
  return list;
}

// Many lessons have a second exercise without gaps: on the page, or in a workbook.
export const LESSONS = TRACKS.flatMap((track) => buildTrack(track.id)).map((lesson) => ({
  ...lesson,
  build: BUILDS[lesson.id],
  inWorkbook: Boolean(WORKBOOKS[lesson.trackId]?.files[lesson.id]),
}));

export const trackById = Object.fromEntries(TRACKS.map((t) => [t.id, t]));
export const lessonById = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
export const lessonsOf = (trackId) => LESSONS.filter((l) => l.trackId === trackId);

// The code of a lesson as a list of files. Most lessons have a single one without a name.
export const filesOf = (lesson) =>
  lesson.files ?? [{ code: lesson.code, lang: lesson.lang ?? trackById[lesson.trackId].lang, notes: lesson.notes }];

export const QUESTIONS = LESSONS.flatMap((lesson) =>
  lesson.questions.map((question, i) => ({
    ...question,
    id: `${lesson.id}:${i}`,
    lessonId: lesson.id,
    trackId: lesson.trackId,
    tier: lesson.tier,
  }))
);
export const questionById = Object.fromEntries(QUESTIONS.map((x) => [x.id, x]));

// ---------------- Exams ----------------
const PASS = 80;

const checkpoints = TRACKS.flatMap((track) =>
  TIERS.map((tier) => {
    const pool = QUESTIONS.filter((x) => x.trackId === track.id && x.tier === tier);
    const size = Math.min(10, pool.length);
    return {
      id: `${track.id}-${tier.toLowerCase()}`, kind: 'checkpoint', trackId: track.id, tier,
      title: `${track.name}${track.stages ? ':' : ''} ${levelName(track, tier)} checkpoint`, pool: pool.map((x) => x.id), size, minutes: size, pass: PASS,
    };
  })
);

const finals = TRACKS.map((track) => ({
  id: `${track.id}-final`, kind: 'final', trackId: track.id,
  title: `${track.name} final exam`,
  pool: QUESTIONS.filter((x) => x.trackId === track.id).map((x) => x.id),
  size: 20, minutes: 25, pass: PASS,
}));

const certifications = Object.values(PATHS).map((path) => ({
  id: path.exam, kind: 'path', pathId: path.id,
  title: `${path.name} certification`,
  pool: QUESTIONS.filter((x) => path.tracks.includes(x.trackId) && x.tier !== 'Beginner').map((x) => x.id),
  size: 30, minutes: 40, pass: PASS,
}));

export const EXAMS = [...checkpoints, ...finals, ...certifications];
export const examById = Object.fromEntries(EXAMS.map((e) => [e.id, e]));
