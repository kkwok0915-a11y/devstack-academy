import { useSyncExternalStore } from 'react';
import { PROJECTS, examById, lessonById, trackById } from '../data/index.js';

// Every screen has its own address after the #, so the back button, reloading and
// bookmarks all work. For example: #track-swift, #lesson-sf-1-quiz, #exam-react-final

const LESSON = /^lesson-([a-z]+-[a-z]*\d+)(?:-(code|practice|quiz))?$/;
const WITH_ID = /^(track|project|exam|certificate|cards|cheats)-(.+)$/;

export function parseRoute(hash) {
  if (hash === '') return { page: 'home' };
  if (['exams', 'cards', 'cheats', 'progress', 'review'].includes(hash)) return { page: hash };

  const [, lessonId, step = 'read'] = LESSON.exec(hash) ?? [];
  if (Object.hasOwn(lessonById, lessonId)) {
    return { page: 'lesson', lesson: lessonById[lessonId], step };
  }

  const [, page, id] = WITH_ID.exec(hash) ?? [];
  if (page === 'exam' || page === 'certificate') {
    if (Object.hasOwn(examById, id)) return { page, exam: examById[id] };
  } else if (page === 'project') {
    if (Object.hasOwn(PROJECTS, id)) return { page, track: trackById[id] };
  } else if (Object.hasOwn(trackById, id)) {
    return { page, track: trackById[id] };
  }
  return { page: 'missing' };
}

export const lessonLink = (lesson, step = 'read') =>
  step === 'read' ? `#lesson-${lesson.id}` : `#lesson-${lesson.id}-${step}`;

function subscribe(onChange) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

export function useHash() {
  return useSyncExternalStore(subscribe, () => window.location.hash.slice(1));
}
