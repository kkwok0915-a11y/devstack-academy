// Reads the code examples out of the lessons, so that exactly what people see is checked.
import { LESSONS, filesOf } from '../src/data/index.js';

const byId = Object.fromEntries(LESSONS.map((lesson) => [lesson.id, lesson]));
const filled = (code) => code.replace(/⟦([^⟧]*)⟧/g, (_, blank) => blank.split('¦')[0]);

export function code(id, name) {
  const files = filesOf(byId[id]);
  const file = name ? files.find((f) => f.name === name) : files[0];
  if (!file) throw new Error(`${id} has no file "${name}", only ${files.map((f) => f.name)}`);
  return file.code;
}
export const exercise = (id) => filled(byId[id].exercise.code);
export const solution = (id) => byId[id].exercise.solution;

// Replaces a piece of a lesson, and fails when the piece is no longer there.
export function swap(text, ...pairs) {
  for (const [from, to] of pairs) {
    if (!text.includes(from)) throw new Error(`Not in the lesson: ${from}`);
    text = text.replaceAll(from, to);
  }
  return text;
}
