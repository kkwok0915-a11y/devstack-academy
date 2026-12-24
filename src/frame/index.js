// This program runs inside a sandboxed frame, away from the site and its saved progress.
// It shows what a learner wrote, and runs the tests of the exercise.
import * as React from 'react';
import * as ReactDOM from 'react-dom';
import { createRoot } from 'react-dom/client';
import { compile } from './compile.js';
import { createHelpers, show } from './helpers.js';
import { NextStop, nextModules, resetNext } from './next.js';

const LOOP_LIMIT = 1500; // milliseconds
const TEST_LIMIT = 6000;
const send = (message) => window.parent.postMessage(message, '*');

// ---------------- Loops that never end ----------------

let breath = performance.now();
let rounds = 0;
setInterval(() => {
  breath = performance.now();
}, 100);
window.__alive = () => {
  rounds += 1;
  if (rounds % 500 === 0 && performance.now() - breath > LOOP_LIMIT) {
    throw new Error('Stopped, because a loop never ends');
  }
  return true;
};

// ---------------- React, with components that load data ----------------

// On a server, a component can be an async function. A browser does not support that, so
// this waits for its result in the usual way.
const loads = new WeakMap(); // the props of an element -> the promise of its content
const wrappers = new WeakMap();
const isAsync = (type) => typeof type === 'function' && type.constructor.name === 'AsyncFunction';

function wrap(type) {
  if (!wrappers.has(type)) {
    const Loaded = (props) => {
      if (!loads.has(props)) loads.set(props, type(props));
      return React.use(loads.get(props));
    };
    Loaded.displayName = type.name;
    wrappers.set(type, Loaded);
  }
  return wrappers.get(type);
}

const react = {
  ...React,
  createElement: (type, ...rest) => React.createElement(isAsync(type) ? wrap(type) : type, ...rest),
};

const MODULES = Object.fromEntries(
  Object.entries({
    react: { ...react, default: react },
    'react-dom': { ...ReactDOM, default: ReactDOM },
    ...nextModules,
  }).map(([name, module]) => [name, { ...module, __esModule: true }])
);

class Boundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    this.props.onError(error);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (error.kind === 'not-found') return React.createElement('h1', null, 'This page could not be found');
    return React.createElement('p', { className: 'problem' }, error.message);
  }
}

// ---------------- Running code ----------------

// Runs the code, and returns the value of `after`: a piece of code that can use everything
// in it, such as the element to show or the function with a test.
function load(code, after) {
  const module = { exports: {} };
  let given;
  const require = (name) => {
    if (Object.hasOwn(MODULES, name)) return MODULES[name];
    throw new Error(`This page knows no module called '${name}'`);
  };
  const give = (value) => {
    given = value;
  };
  const script = compile(`${code}\n;__give(${after}\n);`);
  // Everything stands on the first line, so that line numbers stay right.
  // oxlint-disable-next-line no-eval -- running this code is the purpose of the frame
  const run = (0, eval)(`(function (React, require, module, exports, __give) {${script}\n})\n//# sourceURL=your-code.jsx`);
  run(react, require, module, module.exports, give);
  return given;
}

function describe(error, code = '') {
  const line = error?.line ?? Number(/your-code\.jsx:(\d+)/.exec(error?.stack ?? '')?.[1]);
  const isTheirs = line > 0 && line <= code.split('\n').length;
  return { message: error instanceof Error ? error.message : show(error), line: isTheirs ? line : null };
}

// ---------------- Two places on the page: one to look at, one for the tests ----------------

const preview = document.getElementById('preview');
const stage = document.getElementById('stage');

function createStage(element) {
  let root = null;
  return {
    clear() {
      root?.unmount();
      root = null;
      element.replaceChildren();
    },
    mount(content, onError) {
      this.clear();
      root = createRoot(element, {
        onUncaughtError: onError,
        onCaughtError() {},
        onRecoverableError() {},
      });
      root.render(
        React.createElement(
          Boundary,
          { onError },
          React.createElement(React.Suspense, { fallback: 'Loading' }, content)
        )
      );
    },
  };
}

const previewStage = createStage(preview);
const testStage = createStage(stage);

// What the preview has to say: its messages, and the first problem. The site gets both again
// whenever something changes, for example after a click.
let logs = [];
let current = null; // { id, code, error } of the page in the preview
let timer = null;

function update() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (current) send({ type: 'shown', id: current.id, error: current.error, logs });
  }, 30);
}

function report(error) {
  if (!current || error instanceof NextStop) return;
  current.error ??= describe(error, current.code);
  update();
}

function showPreview({ id, kind, code, preview: element }) {
  logs = [];
  current = { id, code, error: null };
  resetNext();
  try {
    if (kind === 'html') preview.innerHTML = code;
    else previewStage.mount(load(code, element), report);
  } catch (error) {
    report(error);
  }
  update();
}

// Problems in a click or in a promise. React reports those in components itself.
window.addEventListener('error', ({ error }) => error && report(error));
window.addEventListener('unhandledrejection', ({ reason }) => report(reason));

async function runTest(run, helpers) {
  let timer;
  try {
    const tooLong = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('This took too long')), TEST_LIMIT);
    });
    await Promise.race([run(helpers), tooLong]);
    return { passed: true };
  } catch (error) {
    return { passed: false, problem: describe(error).message };
  } finally {
    clearTimeout(timer);
  }
}

async function runTests({ id, kind, code, tests }) {
  logs = [];
  current = null;
  const results = [];
  try {
    for (const [, body] of tests) {
      // Every test starts with a fresh copy of the code.
      resetNext();
      let failure = null;
      const helpers = createHelpers(stage, async (content) => {
        failure = null;
        testStage.mount(content, (error) => {
          failure = error;
        });
        await new Promise((done) => setTimeout(done, 30));
        if (failure && !(failure instanceof NextStop)) throw failure;
      });
      helpers.source = code;
      if (kind === 'html') {
        testStage.clear();
        stage.innerHTML = code;
      }
      // The names of the helpers belong to the test, so a learner can use the same names.
      const test = `async ({ ${Object.keys(helpers).join(', ')} }) => {${body}\n}`;
      const run = load(kind === 'html' ? '' : code, test);
      results.push(await runTest(run, helpers));
    }
    send({ type: 'results', id, results, logs, error: null });
  } catch (error) {
    // The code does not start at all, so there is nothing to test.
    send({ type: 'results', id, results: null, logs, error: describe(error, code) });
  } finally {
    testStage.clear();
  }
}

// ---------------- What the page itself does ----------------

for (const kind of ['log', 'info', 'warn', 'error']) {
  const original = console[kind].bind(console);
  console[kind] = (first, ...rest) => {
    original(first, ...rest);
    // React fills its warnings in like printf
    let text = typeof first === 'string' ? first : show(first);
    const values = [...rest];
    if (typeof first === 'string') text = text.replace(/%[sdo]/g, () => String(values.shift() ?? ''));
    if (kind === 'error') text = text.split('\n')[0];
    else text = [text, ...values.map((v) => (typeof v === 'string' ? v : show(v)))].join(' ');
    if (logs.length < 50 && !text.startsWith('The above error')) logs.push(text.trim());
    update();
  };
}

// A form without preventDefault, or a link, would leave the page.
window.addEventListener('submit', (event) => {
  if (event.defaultPrevented) return;
  event.preventDefault();
  console.warn('A real page would reload now. Did you forget event.preventDefault()?');
});
window.addEventListener('click', (event) => {
  const link = event.target.closest?.('a[href]');
  if (link && !event.defaultPrevented) event.preventDefault();
});

new ResizeObserver(() => send({ type: 'height', height: Math.ceil(preview.getBoundingClientRect().height) })).observe(
  preview
);

window.addEventListener('message', ({ source, data }) => {
  if (source !== window.parent) return;
  if (data.type === 'preview') showPreview(data);
  if (data.type === 'test') runTests(data);
});
send({ type: 'ready' });
