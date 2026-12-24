import { lessonById, questionById } from '../data/index.js';
import { shuffle, shuffledOrder } from './shuffle.js';

// Picks questions so that every lesson gets its turn before any lesson is asked twice.
function pickQuestions(exam) {
  const groups = {};
  for (const id of shuffle(exam.pool)) {
    (groups[questionById[id].lessonId] ??= []).push(id);
  }
  const byLesson = Object.values(groups);

  const picked = [];
  for (let round = 0; picked.length < exam.size; round += 1) {
    const candidates = shuffle(byLesson.map((ids) => ids[round]).filter(Boolean));
    picked.push(...candidates.slice(0, exam.size - picked.length));
  }
  return shuffle(picked);
}

export function startAttempt(exam, now = Date.now()) {
  return {
    examId: exam.id,
    questions: pickQuestions(exam).map((id) => ({
      id,
      order: shuffledOrder(questionById[id].options),
    })),
    answers: {}, // question id -> index of the chosen option
    flags: [], // ids of questions to look at again
    index: 0, // the question on screen
    startedAt: now,
    endsAt: now + exam.minutes * 60_000,
    finishedAt: null,
  };
}

export function gradeAttempt(attempt) {
  const items = attempt.questions.map(({ id, order }) => {
    const question = questionById[id];
    const chosen = attempt.answers[id] ?? null;
    return { question, order, chosen, correct: chosen === question.answer };
  });
  const correct = items.filter((item) => item.correct).length;
  const weakLessons = [
    ...new Set(items.filter((item) => !item.correct).map((item) => item.question.lessonId)),
  ].map((id) => lessonById[id]);

  return {
    items,
    correct,
    total: items.length,
    percent: Math.round((correct / items.length) * 100),
    weakLessons,
    missedIds: items.filter((x) => x.chosen !== null && !x.correct).map((x) => x.question.id),
    minutesUsed: Math.max(1, Math.round((attempt.finishedAt - attempt.startedAt) / 60_000)),
  };
}
