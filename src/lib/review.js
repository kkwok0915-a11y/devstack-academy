// When something comes back. A question you missed returns tomorrow. Each time you know it, it
// stays away longer, and when you do not, it starts again.
const PAUSES = [1, 3, 7, 14, 30, 60]; // days

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const pad = (number) => String(number).padStart(2, '0');

// Days are texts such as '2026-12-24', in the time zone of the person.
export const dayOf = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const today = () => dayOf(new Date());

export function addDays(day, days) {
  const [year, month, date] = day.split('-').map(Number);
  return dayOf(new Date(year, month - 1, date + days));
}

const entry = (step, day) => ({ step, due: addDays(day, PAUSES[step]) });

// These return a changed copy of the review: { id of a question or card: { step, due } }

export const missed = (review, ids, day) => ({
  ...review,
  ...Object.fromEntries(ids.map((id) => [id, entry(0, day)])),
});

// A flashcard that you know starts one step later than a question that you missed.
export const learned = (review, id, day) => (review[id] ? review : { ...review, [id]: entry(1, day) });

export function reviewed(review, id, knewIt, day) {
  const step = knewIt ? Math.min(review[id].step + 1, PAUSES.length - 1) : 0;
  return { ...review, [id]: entry(step, day) };
}

export const without = (review, ids) =>
  Object.fromEntries(Object.entries(review).filter(([id]) => !ids.includes(id)));

// Everything that waits today, and the oldest first
export const dueIds = (review, day = today()) =>
  Object.entries(review)
    .filter(([, { due }]) => due <= day)
    .toSorted(([, a], [, b]) => a.due.localeCompare(b.due))
    .map(([id]) => id);

// The day when the next one comes, or null
export const nextDay = (review, day = today()) =>
  Object.values(review)
    .map(({ due }) => due)
    .filter((due) => due > day)
    .toSorted()[0] ?? null;

// ---------------- Loading ----------------

export function cleanReview(value, isKnown, cards, day = today()) {
  const saved = typeof value === 'object' && value !== null && !Array.isArray(value) ? value : {};
  const review = {};
  for (const [id, item] of Object.entries(saved)) {
    if (!isKnown(id) || !DAY.test(item?.due) || !Number.isInteger(item.step) || !PAUSES[item.step]) continue;
    // A wrong clock must not hide something for years
    const latest = addDays(day, PAUSES.at(-1));
    review[id] = { step: item.step, due: item.due > latest ? latest : item.due };
  }

  // Cards from the time before there was a review. A few of them come back each day.
  const old = cards.filter((id) => !review[id]);
  old.forEach((id, i) => {
    review[id] = { step: 1, due: addDays(day, 1 + Math.floor(i / 5)) };
  });
  return review;
}
