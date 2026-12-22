// Runs JavaScript that a learner typed. The code runs in a web worker, away from the
// page, so a mistake or an endless loop cannot freeze the site.

const TIME_LIMIT = 3000;

// Everything on these lines is available to the learner's code.
const PRELUDE = `
const __send = (type, data) => postMessage({ type, data });
const __show = (value, inside) => {
  if (typeof value === 'string') return inside ? "'" + value + "'" : value;
  if (typeof value === 'function') return 'function ' + (value.name || '(no name)');
  if (value instanceof Error) return value.name + ': ' + value.message;
  if (value instanceof Promise) return 'Promise (did you forget await?)';
  if (value instanceof Map) return 'Map ' + __show([...value], true);
  if (value instanceof Set) return 'Set ' + __show([...value], true);
  if (Array.isArray(value)) return '[' + value.map((v) => __show(v, true)).join(', ') + ']';
  if (typeof value === 'object' && value !== null) {
    const parts = Object.entries(value).map(([k, v]) => k + ': ' + __show(v, true));
    return parts.length ? '{ ' + parts.join(', ') + ' }' : '{}';
  }
  return String(value);
};
const __same = (a, b) => {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => k in b && __same(a[k], b[k]));
};
const __log = (...values) => __send('log', values.map((v) => __show(v)).join(' '));
const console = { log: __log, info: __log, warn: __log, error: __log, debug: __log, table: __log };
const __timers = new Set();
const __setTimeout = self.setTimeout.bind(self);
const __clearTimeout = self.clearTimeout.bind(self);
const setTimeout = (fn, ms, ...args) => {
  const id = __setTimeout(() => { __timers.delete(id); fn(...args); }, ms);
  __timers.add(id);
  return id;
};
const clearTimeout = (id) => { __timers.delete(id); __clearTimeout(id); };
const __fail = (error) => __send('error', {
  message: error instanceof Error ? error.name + ': ' + error.message : 'Uncaught ' + __show(error, true),
  line: Number(/:(\\d+):\\d+/.exec(error?.stack ?? '')?.[1]) || null,
});
`;

const PRELUDE_LINES = PRELUDE.split('\n').length;

function buildScript(code, tests) {
  const checks = tests.map(([expression]) => `async () => (${expression})`).join(',\n');
  const expected = JSON.stringify(tests.map(([, value]) => value));

  // The learner's code starts on its own line, so error lines are easy to work out.
  return `${PRELUDE}(async () => { const __checks = await (async () => {
${code}
;return [${checks}];
})();
const __expected = ${expected};
const __results = [];
for (const [i, check] of __checks.entries()) {
  try {
    const got = await check();
    __results.push({ passed: __same(got, __expected[i]), got: __show(got, true) });
  } catch (error) {
    __results.push({ passed: false, got: __show(error) });
  }
}
__send('results', __results);
while (__timers.size) await new Promise((done) => __setTimeout(done, 10));
__send('done');
})().catch(__fail);`;
}

const codeLine = (line) => (line > PRELUDE_LINES ? line - PRELUDE_LINES : null);

// tests: [[expression, expected value], ...]. Leave it out to only run the code.
export function runJavaScript(code, tests = []) {
  return new Promise((resolve) => {
    const logs = [];
    let results = null;

    const url = URL.createObjectURL(
      new Blob([buildScript(code, tests)], { type: 'text/javascript' })
    );
    const worker = new Worker(url);

    function finish(error = null) {
      clearTimeout(limit);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({ logs, results, error });
    }

    const limit = setTimeout(() => {
      // Results without "done" means that only a timer is still running.
      if (results) finish();
      else {
        finish({
          message: `Stopped after ${TIME_LIMIT / 1000} seconds. Look for a loop that never ends.`,
          line: null,
        });
      }
    }, TIME_LIMIT);

    worker.onmessage = ({ data }) => {
      if (data.type === 'log' && logs.length < 200) logs.push(data.data);
      if (data.type === 'results') results = data.data;
      if (data.type === 'error') {
        finish({ message: data.data.message, line: codeLine(data.data.line) });
      }
      if (data.type === 'done') finish();
    };

    // Code that cannot be read at all, such as a missing bracket, ends up here.
    worker.onerror = (event) => {
      event.preventDefault();
      finish({
        message: (event.message || 'The code could not start').replace(/^Uncaught /, ''),
        line: codeLine(event.lineno),
      });
    };
  });
}
