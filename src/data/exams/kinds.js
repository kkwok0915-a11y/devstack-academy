// Authoring helpers for the questions that appear only in exams. All of them show code.
// There are three kinds: choose an option, type the answer, and click a line.

// Keeps a backslash as it is, so that Swift code needs no extra ones. Only \` and \$ are
// different: they stand for a ` and a $ that belong to the code.
export const code = (strings) => strings.raw[0].replace(/\\([`$])/g, '$1').replace(/^\n|\s+$/g, '');

// As in q(), write the right option FIRST. Give the others about the same length.
export const pick = (question, text, options, why, lang) => ({
  kind: 'pick', question, code: text, options, answer: 0, why, lang,
});

// `answer` can be a list, if there is more than one way to write it. The first one is shown.
export const typed = (question, text, answer, why, lang) => ({
  kind: 'typed', question, code: text, accepted: [answer].flat(), why, lang,
});

// The same, for code that prints something. The checks run this code and compare.
export const prints = (text, answer, why, lang) => ({
  ...typed('What does this code print?', text, answer, why, lang), prints: true,
});

// Put a « at the end of the right line. With `fails`, the checks make sure that the compiler
// refuses exactly this line.
export function line(question, text, why, { lang, fails = false } = {}) {
  const lines = text.split('\n');
  return {
    kind: 'line', question, why, lang, fails,
    code: lines.map((each) => each.replace(/\s*«$/, '')).join('\n'),
    answer: lines.findIndex((each) => each.endsWith('«')),
  };
}
