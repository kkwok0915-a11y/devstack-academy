// Questions in lessons have only options. Exams also ask for a typed answer or for a line.

// Spaces, line breaks, commas, quotes, brackets and capital letters make no difference.
const tidy = (text) =>
  text
    .normalize('NFKC')
    .replace(/["'`“”‘’[\]()]/g, '')
    .replace(/[\s,;]+/g, ' ')
    .trim()
    .toLowerCase();

export const hasAnswer = (value) => value !== undefined && value !== null && String(value).trim() !== '';

export function isRight(question, value) {
  if (!hasAnswer(value)) return false;
  if (question.kind === 'typed') return question.accepted.some((answer) => tidy(answer) === tidy(value));
  return value === question.answer;
}
