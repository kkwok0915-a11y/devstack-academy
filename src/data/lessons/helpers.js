// Authoring helpers. In q(), always write the correct option FIRST:
// options are shuffled every time a question is shown.
export const q = (question, options, why) => ({ question, options, answer: 0, why });

// Fill-in-the-blank practice. Wrap each blank in ⟦ ⟧ and separate accepted
// answers with ¦, for example ⟦let¦var⟧. Set lang when it differs from the lesson.
export const fill = (prompt, code, hint, lang) => ({ type: 'fill', prompt, code, hint, lang });

// Simulated terminal. Each step: [goal, regex the command must match, output, example answer]
export const terminal = (prompt, steps) => ({
  type: 'terminal',
  prompt,
  steps: steps.map(([goal, accept, output, answer]) => ({ goal, accept, output, answer })),
});

// Real JavaScript, executed in the browser. Each test: [expression, expected value, label].
// The label is optional. Use it when the expression is hard to read.
export const js = (prompt, starter, tests, solution, hint) => ({
  type: 'js',
  prompt,
  starter,
  tests,
  solution,
  hint,
});

// Situations without code. Each step: [situation, [choice, what happens then], ...]
// Write the strongest choice FIRST. The choices are shuffled, like the options in q().
export const decide = (prompt, steps) => ({
  type: 'decide',
  prompt,
  steps: steps.map(([situation, ...choices]) => ({
    situation,
    choices: choices.map(([text, result]) => ({ text, result })),
  })),
});

// A React component that is shown while you type, and tested in a real page. `preview` is the
// element to show. Each test: [what it checks, steps]. src/frame/helpers.js lists everything
// that the steps can use, such as show(), click(), type() and sees().
export const react = (prompt, starter, preview, tests, solution, hint) => ({
  type: 'react',
  prompt,
  starter,
  preview,
  tests,
  solution,
  hint,
});

// The same for HTML and CSS.
export const html = (prompt, starter, tests, solution, hint) => ({
  type: 'html',
  prompt,
  starter,
  tests,
  solution,
  hint,
});
