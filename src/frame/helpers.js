import { NextStop, next, nextModules } from './next.js';

// What the tests of an exercise can use. Each one says in plain words what went wrong.
const PATIENCE = 1000;
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
const tidy = (text) => text.replace(/\s+/g, ' ').trim();

export function show(value) {
  if (typeof value === 'string') return `"${value}"`;
  if (value instanceof Error) return value.message;
  if (typeof value === 'function') return 'a function';
  return JSON.stringify(value) ?? String(value);
}

export function same(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => k in b && same(a[k], b[k]));
}

// box: the element with the page. mount: puts a React element into it.
export function createHelpers(box, mount) {
  const visibleText = () => tidy(box.innerText ?? '');
  const page = () => {
    const text = visibleText();
    return text ? `The page shows: "${text.slice(0, 160)}"` : 'The page is empty';
  };

  // Tries again for a while, because a screen may need a moment.
  async function until(attempt, problem, patience = PATIENCE) {
    const end = performance.now() + patience;
    for (;;) {
      const result = attempt();
      if (result) return result;
      if (performance.now() > end) throw new Error(problem());
      await pause(20);
    }
  }

  const nameOf = (element) => tidy(element.getAttribute('aria-label') ?? element.textContent);

  function labelled(label) {
    return [...box.querySelectorAll('input, textarea, select')].find((field) => {
      const names = [...(field.labels ?? [])].map((x) => tidy(x.textContent));
      names.push(field.getAttribute('aria-label'), field.placeholder, field.name);
      return names.some((name) => name?.toLowerCase().includes(label.toLowerCase()));
    });
  }

  const findField = (label) => until(() => labelled(label), () => `There is no field for "${label}". ${page()}`);
  const findButton = (name) =>
    until(
      () => [...box.querySelectorAll('button, a[href], [role=button]')].find((x) => nameOf(x) === name),
      () => `There is no button or link called "${name}". ${page()}`
    );

  async function click(name) {
    const button = await findButton(name);
    if (button.disabled) throw new Error(`The button "${name}" is switched off (disabled)`);
    button.click();
    await pause(0);
  }

  async function type(label, value) {
    const field = await findField(label);
    if (['checkbox', 'radio'].includes(field.type)) {
      if (field.checked !== value) field.click();
    } else {
      // React notices a change only if the browser itself sets the value.
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value').set.call(field, value);
      field.dispatchEvent(new Event(field.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    }
    await pause(0);
  }

  return {
    next,
    ...nextModules['next/server'],
    show: mount,
    click,
    type,
    wait: pause,
    field: findField,
    button: findButton,
    text: visibleText,
    all: (selector) => [...box.querySelectorAll(selector)],
    find: (selector) => until(() => box.querySelector(selector), () => `Nothing on the page fits "${selector}". ${page()}`),
    sees: (text) => until(() => visibleText().includes(text), () => `Expected to see "${text}". ${page()}`),
    hides: (text) => until(() => !visibleText().includes(text), () => `"${text}" should not be on the page`),
    equal(got, wanted, what = 'The result') {
      if (!same(got, wanted)) throw new Error(`${what} should be ${show(wanted)}, but it is ${show(got)}`);
    },
    check(isTrue, problem) {
      if (!isTrue) throw new Error(problem);
    },
    // A function that writes down how it was called
    spy(answer = () => undefined) {
      const spy = (...values) => {
        spy.calls.push(values);
        return answer(...values);
      };
      spy.calls = [];
      return spy;
    },
    async stops(work) {
      try {
        await work();
      } catch (error) {
        if (error instanceof NextStop) return error;
        throw error;
      }
      return { kind: 'none', url: null };
    },
  };
}
