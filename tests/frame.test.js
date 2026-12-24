import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BUILDS } from '../src/data/builds.js';
import { compile, guardLoops } from '../src/frame/compile.js';

test('every loop gets a check, and still does the same', () => {
  const samples = {
    'let s = 0; for (let i = 0; i < 4; i++) s += i; return s;': 6,
    'let n = 0; while (n < 5) n++; return n;': 5,
    'let n = 9; do { n--; } while (n > 3); return n;': 3,
    'let n = 0; for (;;) { if (++n === 7) break; } return n;': 7,
    'let s = 0; for (const x of [1, 2, 3]) s += x; return s;': 6,
    "let t = ''; for (let i = 0; i < 3; i++) { for (let j = 0; j < i; j++) t += `${i}${j};`; } return t;": '10;20;21;',
    "// for (;;)\nreturn 'while (true) { for (;;) }';": 'while (true) { for (;;) }',
  };
  for (const [code, expected] of Object.entries(samples)) {
    let checks = 0;
    const run = new Function('__alive', guardLoops(code));
    assert.equal(run(() => (checks += 1) > 0), expected, code);
    if (/^let.*(while|;.*;)/.test(code) && !code.includes(' of ')) assert.ok(checks > 0, code);
  }
});

test('an endless loop can be stopped', () => {
  for (const code of ['while (true) {}', 'for (;;);', 'do {} while (1)', 'for (let i = 0; i < 1; i--) {}']) {
    let rounds = 0;
    const stop = () => {
      rounds += 1;
      if (rounds > 100) throw new Error('stopped');
      return true;
    };
    assert.throws(() => new Function('__alive', guardLoops(code))(stop), /stopped/, code);
  }
});

test('a mistake is reported with its line', () => {
  assert.throws(() => compile('const a = 1;\nconst b = ;\n'), (error) => error.line === 2);
});

test('the starters and solutions of all exercises can be compiled', () => {
  for (const [id, { type, starter, solution, preview, tests }] of Object.entries(BUILDS)) {
    const steps = tests.map(([, body]) => `async () => {${body}\n}`).join(',\n');
    for (const code of type === 'html' ? [''] : [starter, solution]) {
      assert.doesNotThrow(() => compile(`${code}\n;[${preview ?? 'null'},\n${steps}];`), id);
    }
  }
});
