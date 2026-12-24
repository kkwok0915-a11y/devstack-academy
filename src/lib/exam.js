import { lessonById, questionById } from '../data/index.js';
import { hasAnswer, isRight } from './grading.js';
import { shuffle, shuffledOrder } from './shuffle.js';

// Picks questions, and always from the lessons that have been asked the least so far.
function pickQuestions(exam) {
  const asked = {}; // lesson id -> number of questions
  const picked = [];

  function take(ids, count) {
    const left = shuffle(ids);
    for (let i = 0; i < count && left.length > 0; i += 1) {
      const times = left.map((id) => asked[questionById[id].lessonId] ?? 0);
      const [id] = left.splice(times.indexOf(Math.min(...times)), 1);
      asked[questionById[id].lessonId] = Math.min(...times) + 1;
      picked.push(id);
    }
  }

  take(exam.pool.code, exam.codeSize);
  take(exam.pool.concepts, exam.size - picked.length);
  return shuffle(picked);
}

export function startAttempt(exam, now = Date.now()) {
  return {
    examId: exam.id,
    questions: pickQuestions(exam).map((id) => ({
      id,
      order: shuffledOrder(questionById[id].options ?? []),
    })),
    answers: {}, // question id -> index of the option or the line, or the typed text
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
    const chosen = hasAnswer(attempt.answers[id]) ? attempt.answers[id] : null;
    return { question, order, chosen, correct: isRight(question, chosen) };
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
