import { transform } from 'sucrase';
import { highlight } from '../lib/highlight.js';

// Turns what a learner typed (JSX, with or without types, and imports) into JavaScript that
// a browser can run. The lines stay where they are, so error messages show the right line.
export function compile(code) {
  try {
    const { code: plain } = transform(code, {
      transforms: ['typescript', 'jsx', 'imports'],
      production: true,
      preserveDynamicImport: true,
    });
    return guardLoops(plain);
  } catch (error) {
    const line = Number(/\((\d+):\d+\)$/.exec(error.message)?.[1]) || null;
    const message = error.message.replace(/^Error transforming [^:]*: /, '').replace(/ \(\d+:\d+\)$/, '');
    throw Object.assign(new SyntaxError(message), { line });
  }
}

// Adds a check to the condition of every loop. Without it, a loop that never ends would
// freeze the whole tab. The check itself is __alive() in frame/index.js.
export function guardLoops(code) {
  const lines = highlight(code, 'js');
  const tokens = lines.flatMap((line, i) => (i ? [{ type: 'plain', text: '\n' }, ...line] : line));

  let out = '';
  let waiting = null; // 'for' or 'while', until its opening bracket
  const open = []; // for each open bracket: its loop, and where the condition begins
  const guard = (from) => {
    const condition = out.slice(from).trim();
    out = `${out.slice(0, from)} __alive()${condition ? ` && (${out.slice(from)})` : ''}`;
  };

  for (const { type, text } of tokens) {
    if (type === 'comment' || type === 'string') {
      out += text;
    } else if (type === 'keyword' && ['for', 'while'].includes(text)) {
      waiting = text;
      out += text;
    } else {
      for (const character of text) {
        const loop = open.at(-1);
        if (')]}'.includes(character)) {
          open.pop();
          if (loop?.kind === 'while') guard(loop.from);
        } else if (character === ';' && loop?.kind === 'for') {
          // for (start; condition; step)
          if (loop.from) guard(loop.from);
          loop.from = loop.from ? null : out.length + 1;
          if (!loop.from) loop.kind = null;
        }
        out += character;
        if ('([{'.includes(character)) {
          open.push(character === '(' ? { kind: waiting, from: waiting === 'while' ? out.length : null } : null);
          waiting = null;
        }
      }
    }
  }
  return parses(out) ? out : code;
}

// Unusual code could confuse the function above. Then the code runs without the check.
function parses(code) {
  try {
    new Function(code);
    return true;
  } catch {
    return false;
  }
}
