import { q, fill, js } from './helpers.js';

export const REACT_LESSONS = [
  {
    id: 'rx-1', trackId: 'react', tier: 'Beginner', minutes: 9,
    title: 'JavaScript basics: values and functions',
    summary: 'Learn the small part of JavaScript that every React component is made of.',
    read: [
      'React is a JavaScript library, so you need some JavaScript first. You do not need all of it. Values, functions, arrays, objects and waiting for data carry most React code. This lesson and the next two cover them.',
      { h: 'Naming values', p: '`const` gives a value a name that cannot be reassigned. `let` allows you to change it later. Use `const` unless you need to reassign. You may see `var` in old code, but do not use it in new code.' },
      { h: 'Functions', p: 'A function takes inputs and returns a result. The arrow form, `(a, b) => a + b`, is the one you will write most in React. If there are curly braces after the arrow, you must write `return` yourself.' },
      { h: 'Text and decisions', p: 'Text inside backticks can include values with `${...}`. Compare with `===`, which checks value and type. The short form `condition ? a : b` picks one of two values, and React code uses it all the time.' },
    ],
    code: `const name = 'Mia';
let points = 40;

const addBonus = (score, bonus = 10) => score + bonus;

points = addBonus(points);

const message = points >= 50 ? 'Level up!' : 'Keep going';
console.log(\`\${name} has \${points} points. \${message}\`);`,
    runnable: true,
    notes: [
      ['(score, bonus = 10) =>', 'An arrow function. bonus is 10 unless the caller passes something else.'],
      ['points >= 50 ?', 'If the test is true you get the first value, otherwise the second.'],
      ['${name}', 'Inside backticks, this inserts the value of name.'],
    ],
    keyPoints: ['`const` by default, `let` when you must reassign.', 'Always compare with `===` and `!==`.', 'A function without `return` gives back `undefined`.'],
    mistake: 'Writing `(a) => { a * 2 }`. The braces start a function body, so without `return` the result is `undefined`.',
    exercise: js('Write `priceLabel(price, currency)`. It returns text such as "AUD 12", and "Free" when the price is 0. The currency is "AUD" if nobody passes one.',
      `const priceLabel = (price, currency = 'AUD') => {
  // your code here
};`,
      [["priceLabel(12)", 'AUD 12'], ["priceLabel(0)", 'Free'], ["priceLabel(5, 'NZD')", 'NZD 5']],
      `const priceLabel = (price, currency = 'AUD') => {
  if (price === 0) return 'Free';
  return \`\${currency} \${price}\`;
};`, 'Handle the 0 case first and return early. Then build the text with backticks.'),
    questions: [
      q('What does `const double = (n) => { n * 2 }` return for `double(4)`?', ['undefined', '8', 'An error'], 'With curly braces you need an explicit `return`.'),
      q("What is `5 === '5'`?", ['false', 'true', 'An error'], '`===` compares type as well as value, and a number is not a string.'),
      q('Which line fails?', ['const a = 1; a = 2;', 'let b = 1; b = 2;', 'const c = [1]; c.push(2);'], 'A `const` cannot be reassigned. The contents of an array held in a `const` can still change.'),
    ],
  },
  {
    id: 'rx-2', trackId: 'react', tier: 'Beginner', minutes: 10,
    title: 'JavaScript basics: arrays and objects',
    summary: 'Work with lists and records, and make changed copies instead of editing the original.',
    read: [
      'Data in a web app is mostly lists of objects: an array of messages, each with an id, a text and an author. React asks you to treat this data as read-only and to make new copies when something changes. This lesson shows you how.',
      { h: 'Objects', p: 'An object groups named values: `{ id: 1, title: "Read" }`. Read one with a dot, `task.title`. Destructuring pulls several out at once: `const { id, title } = task`.' },
      { h: 'map, filter and find', p: '`map` builds a new array by changing each item. `filter` builds a new array with only the items that pass a test. `find` returns the first match, or `undefined`. None of them touches the original array.' },
      { h: 'Copying with spread', p: 'Three dots copy the contents of an array or object into a new one. `[...tasks, extra]` is a new array with one more item. `{ ...task, done: true }` is a copy of the task with one field replaced. Later fields win over earlier ones.' },
    ],
    code: `const tasks = [
  { id: 1, title: 'Read', done: true },
  { id: 2, title: 'Code', done: false },
];

const titles = tasks.map((task) => task.title);
const open = tasks.filter((task) => !task.done);

// Mark task 2 as done without changing the original
const updated = tasks.map((task) =>
  task.id === 2 ? { ...task, done: true } : task
);

console.log(titles);
console.log(open.length, 'open before');
console.log(updated.filter((t) => !t.done).length, 'open after');
console.log('original still says', tasks[1].done);`,
    runnable: true,
    notes: [
      ['task.id === 2 ?', 'Replace the matching item and keep every other item as it is.'],
      ['{ ...task, done: true }', 'A new object with all the old fields and a new value for done.'],
    ],
    keyPoints: ['`push`, `sort` and `splice` change the original array. `map`, `filter` and spread do not.', 'Use `toSorted()` to get a sorted copy.', 'You will use the "map and replace one item" pattern in almost every React app.'],
    mistake: 'Forgetting `return` or parentheses when an arrow returns an object. Write `() => ({ id: 1 })`, because `() => { id: 1 }` is a function body.',
    exercise: js('Write `toggle(tasks, id)`. It returns a new array where the task with that id has its `done` value flipped. The original array must not change.',
      `const toggle = (tasks, id) => {
  // your code here
};`,
      [
        ["toggle([{ id: 1, done: false }, { id: 2, done: false }], 2)", [{ id: 1, done: false }, { id: 2, done: true }]],
        ["toggle([{ id: 1, done: true }], 1)", [{ id: 1, done: false }]],
        ["(() => { const list = [{ id: 1, done: false }]; toggle(list, 1); return list[0].done; })()", false, 'done in the original list, after toggling a copy'],
      ],
      `const toggle = (tasks, id) =>
  tasks.map((task) =>
    task.id === id ? { ...task, done: !task.done } : task
  );`, 'Use map. For the matching id, return a copy with done set to !task.done.'),
    questions: [
      q('What is `{ ...{ a: 1, b: 2 }, b: 5 }`?', ['{ a: 1, b: 5 }', '{ a: 1, b: 2 }', '{ a: 1, b: 2, b: 5 }'], 'Later fields replace earlier ones.'),
      q('Which of these changes the original array?', ['list.push(4)', 'list.map((n) => n + 1)', '[...list, 4]'], '`push` edits the array in place. The other two create a new one.'),
      q('What does `find` return when nothing matches?', ['undefined', 'An empty array', '-1'], 'Check for `undefined` before you use the result.'),
    ],
  },
  {
    id: 'rx-3', trackId: 'react', tier: 'Beginner', minutes: 10,
    title: 'JavaScript basics: async code and modules',
    summary: 'Wait for slow work such as network requests, and split code into files.',
    read: [
      'Fetching data takes time, and JavaScript does not stop to wait. A slow function returns a promise: an object that stands for a result that will arrive later.',
      { h: 'async and await', p: 'Inside a function marked `async`, `await` pauses that function until the promise has a result. The rest of the page keeps working. An async function always returns a promise itself.' },
      { h: 'When things go wrong', p: 'If a promise fails, `await` throws an error, and you catch it with `try` and `catch`. With `fetch` there is a trap: it only fails when there is no connection. A 404 or 500 response counts as a success, so check `response.ok`.' },
      { h: 'Modules', p: 'Each file is a module. `export` makes something available to other files, and `import` brings it in. A named export needs curly braces: `import { sum } from "./math.js"`. A default export does not: `import App from "./App.jsx"`.' },
    ],
    code: `// A fake request that takes 300 ms
const loadUser = (id) =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (id > 0) resolve({ id, name: 'Mia' });
      else reject(new Error('No such user'));
    }, 300);
  });

const show = async (id) => {
  try {
    const user = await loadUser(id);
    console.log('Loaded', user.name);
  } catch (error) {
    console.log('Failed:', error.message);
  }
};

console.log('Start');
await show(1);
await show(-1);
console.log('End');`,
    runnable: true,
    notes: [
      ['new Promise', 'You rarely write this yourself. fetch and most libraries give you promises.'],
      ['await loadUser(id)', 'Pauses show until the user arrives.'],
      ['catch (error)', 'Runs when the promise was rejected.'],
    ],
    keyPoints: ['Forgetting `await` gives you a promise, not the data.', '`Promise.all([a(), b()])` runs independent requests together.', 'Always check `response.ok` after `fetch`.'],
    mistake: 'Using `await` inside `forEach`. `forEach` does not wait. Use a `for...of` loop, or `Promise.all` with `map`.',
    exercise: js('Write an async function `loadName(getUser)`. It awaits `getUser()` and returns the user\'s name. If that fails, it returns "Unknown".',
      `const loadName = async (getUser) => {
  // your code here
};`,
      [
        ["await loadName(async () => ({ name: 'Mia' }))", 'Mia'],
        ["await loadName(async () => { throw new Error('Offline'); })", 'Unknown'],
      ],
      `const loadName = async (getUser) => {
  try {
    const user = await getUser();
    return user.name;
  } catch {
    return 'Unknown';
  }
};`, 'Put the await inside try, and return the fallback from catch.'),
    questions: [
      q('A server answers with status 500. What does `await fetch(url)` do?', ['It gives you a response with ok set to false', 'It throws an error that you have to catch', 'It returns undefined after a few seconds'], '`fetch` only rejects when the request itself fails. You check `response.ok` for the rest.'),
      q('What does an async function return?', ['A promise', 'The value directly', 'undefined'], 'Even `async () => 5` returns a promise that resolves to 5.'),
      q('How do you import `export const sum = ...` from math.js?', ["import { sum } from './math.js'", "import sum from './math.js'", "import './math.js' as sum"], 'Named exports need curly braces.'),
    ],
  },
  {
    id: 'rx-4', trackId: 'react', tier: 'Beginner', minutes: 9,
    title: 'Your first component and JSX',
    summary: 'Build pieces of a page as functions that return markup.',
    read: [
      'A React app is a tree of components. A component is a JavaScript function that returns what should appear on screen. You write `Header`, `SearchBox` and `ProductCard` once, and then use them like HTML tags.',
      { h: 'JSX', p: 'The markup inside a component is JSX. It looks like HTML, but it is JavaScript, so a few things differ. You write `className` instead of `class`, every tag must be closed, and a component returns one parent element. Use `<>...</>` when you do not want an extra div.' },
      { h: 'Curly braces open a window to JavaScript', p: 'Inside `{ }` you can put any expression: a variable, a calculation or a function call. An `if` statement is not an expression, so use `condition ? a : b` instead.' },
      { h: 'Start a project', p: 'You need Node.js installed. Run `npm create vite@latest my-app -- --template react`, then `cd my-app`, `npm install` and `npm run dev`. Open the address it prints and edit `src/App.jsx`. The page updates each time you save.' },
    ],
    code: `function Avatar() {
  const user = { name: 'Mia Chen', photo: '/mia.jpg' };
  return <img className="avatar" src={user.photo} alt={user.name} />;
}

export default function App() {
  const hour = new Date().getHours();

  return (
    <main>
      <Avatar />
      <h1>{hour < 12 ? 'Good morning' : 'Hello'}</h1>
      <p>You have {2 + 3} new messages.</p>
    </main>
  );
}`,
    notes: [
      ['function Avatar()', 'Component names start with a capital letter. React treats lowercase names as HTML tags.'],
      ['src={user.photo}', 'Curly braces, no quotes. With quotes it would be the literal text.'],
      ['return (', 'Parentheses let the JSX start on its own line.'],
    ],
    keyPoints: ['Component = a function with a capital name that returns JSX.', 'Curly braces hold expressions, not statements.', 'Close every tag, including `<img />` and `<br />`.'],
    mistake: 'Defining a component inside another component. React sees a brand-new component on every render and throws away its state. Keep components at the top level of the file.',
    exercise: fill('Finish this card component.', `⟦export⟧ default function CourseCard() {
  const course = { title: 'React', lessons: 14 };

  ⟦return⟧ (
    <article ⟦className⟧="card">
      <h2>⟦{⟧course.title⟦}⟧</h2>
      <p>{course.⟦lessons⟧} lessons</p>
    </article>
  );
}`, 'In JSX the class attribute has a different name, and JavaScript values go inside curly braces.'),
    questions: [
      q('Why does `<profile />` not show your component?', ['Component names must start with a capital letter', 'It needs a closing tag', 'Components cannot be named profile'], 'React reads lowercase tags as built-in HTML elements.'),
      q('Which of these can you put inside `{ }` in JSX?', ["isOpen ? 'Open' : 'Closed'", 'if (isOpen) { ... }', 'for (const x of list) { ... }'], 'Only expressions work there. `if` and `for` are statements.'),
      q('A component must return two sibling headings without an extra div. What do you use?', ['A fragment: <>...</>', 'Two return statements', 'An array without keys'], 'A fragment groups elements without adding anything to the page.'),
    ],
  },
  {
    id: 'rx-5', trackId: 'react', tier: 'Beginner', minutes: 8,
    title: 'Props and composition',
    summary: 'Pass data into components, and build big ones out of small ones.',
    read: [
      'A component that always shows the same thing is not much use. Props are the inputs of a component, just like the parameters of a function. The parent passes them as attributes, and the child receives them as one object.',
      { h: 'Reading props', p: 'Most code destructures props right in the parameter list: `function Card({ title, price })`. You can give defaults there too: `{ size = "medium" }`. Pass text in quotes and everything else in curly braces: `<Card title="Tea" price={4} />`.' },
      { h: 'Props are read-only', p: 'A component never changes its own props. Data flows down from parent to child. When a child needs to tell the parent something, the parent passes down a function for the child to call.' },
      { h: 'children', p: 'Whatever you put between the opening and closing tags arrives as the `children` prop. This is how you make wrappers such as cards, dialogs and page layouts without knowing what goes inside.' },
    ],
    code: `function Card({ title, children }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function Price({ amount, currency = 'AUD' }) {
  return <strong>{currency} {amount.toFixed(2)}</strong>;
}

export default function Shop() {
  return (
    <Card title="Green tea">
      <p>Fresh from the hills.</p>
      <Price amount={4.5} />
    </Card>
  );
}`,
    notes: [
      ['{ title, children }', 'Destructured props. children holds what is between the tags.'],
      ["currency = 'AUD'", 'Used when the parent does not pass a currency.'],
      ['amount={4.5}', 'A number goes in braces. amount="4.5" would pass text.'],
    ],
    keyPoints: ['Props go down, and function calls go up.', 'Never assign to a prop.', 'Reach for `children` before adding ten configuration props.'],
    mistake: 'Passing numbers and booleans as text. `<Row active="false" />` passes the text "false", which counts as true.',
    exercise: fill('Make a button that takes a label, a click handler and an optional size.', `function ActionButton({ label, onPress, size ⟦=⟧ 'medium' }) {
  return (
    <button className={size} onClick=⟦{⟧onPress⟦}⟧>
      {⟦label⟧}
    </button>
  );
}

function Panel({ ⟦children⟧ }) {
  return <div className="panel">{children}</div>;
}`, 'What sits between the tags of a component always arrives in a prop with the same name.'),
    questions: [
      q('How does a child tell its parent that something happened?', ['It calls a function passed in as a prop', 'It changes the props', 'It returns a value from its JSX'], 'The parent owns the data and passes down a function such as `onSave`.'),
      q('What does `<Toggle on="false" />` pass?', ['The text "false"', 'The boolean false', 'Nothing'], 'Use `on={false}` for the boolean.'),
      q('What is in `children` for `<Box><p>Hi</p></Box>`?', ['The paragraph element', 'The text "Box"', 'An empty array'], '`children` is whatever sits between the opening and closing tags.'),
    ],
  },
  {
    id: 'rx-6', trackId: 'react', tier: 'Intermediate', minutes: 10,
    title: 'State and events',
    summary: 'Make components remember things and react to clicks.',
    read: [
      'Props come from outside. State belongs to the component itself: whether a menu is open, what is typed in a box, how many items are in the cart. When state changes, React runs your component again and updates the page.',
      { h: 'useState', p: '`const [count, setCount] = useState(0)` gives you the current value and a function to change it. You never assign to `count`. You call `setCount`, and React renders the component again with the new value.' },
      { h: 'State is a snapshot', p: 'Within one render, `count` is a fixed number. Calling `setCount(count + 1)` three times in one click still adds only 1, because `count` is the same in all three. When the new value depends on the old one, pass a function: `setCount((c) => c + 1)`.' },
      { h: 'Never edit state in place', p: 'React compares the old and new value to decide what to do. If you `push` into the same array, it looks unchanged and nothing updates. Create a new array or object instead, as you practised with arrays and objects.' },
    ],
    code: `import { useState } from 'react';

export default function Cart() {
  const [items, setItems] = useState([]);
  const total = items.length;   // worked out from state, not stored

  function addItem() {
    setItems((current) => [...current, 'Tea']);
  }

  return (
    <div>
      <button onClick={addItem}>Add tea</button>
      <button onClick={() => setItems([])} disabled={total === 0}>
        Empty cart
      </button>
      <p>{total} in your cart</p>
    </div>
  );
}`,
    notes: [
      ['const total = items.length', 'Calculate what you can. Extra state can get out of step.'],
      ['(current) => [...current', 'An updater function. It always receives the latest value.'],
      ['onClick={addItem}', 'Pass the function itself. addItem() would run it during rendering.'],
    ],
    keyPoints: ['Call hooks at the top level of a component, never inside `if` or loops.', 'Use the updater form when the next value depends on the last one.', 'If you can calculate it from props or state, do not store it in state.'],
    mistake: 'Writing `onClick={save()}`. That calls `save` on every render. Write `onClick={save}` or `onClick={() => save(id)}`.',
    exercise: fill('Build a like button that toggles and counts.', `import { ⟦useState⟧ } from 'react';

export default function LikeButton() {
  const [liked, ⟦setLiked⟧] = useState(⟦false⟧);
  const [count, setCount] = useState(0);

  function handleClick() {
    setLiked(!liked);
    setCount((⟦c⟧) => liked ? c - 1 : c + 1);
  }

  return <button onClick={⟦handleClick⟧}>{count} likes</button>;
}`, 'The setter is named after its value. Pass the click handler without calling it.'),
    questions: [
      q('count is 0. A click runs `setCount(count + 1)` twice. What is the new count?', ['1', '2', '0'], 'Both calls use the same snapshot, so both set it to 1. The updater form would give 2.'),
      q('You call `items.push(x); setItems(items)` and nothing updates. Why?', ['It is the same array, so React sees no change', 'push is asynchronous', 'setItems only accepts numbers'], 'React compares references. Pass a new array: `setItems([...items, x])`.'),
      q('You have `firstName` and `lastName` in state. Where should `fullName` live?', ['Calculate it while rendering', 'In a third useState', 'In a useEffect'], 'Values you can derive should not be stored, because copies get out of step.'),
    ],
  },
  {
    id: 'rx-7', trackId: 'react', tier: 'Intermediate', minutes: 8,
    title: 'Lists, keys and conditional display',
    summary: 'Show arrays of data, handle empty states and give React stable keys.',
    read: [
      'To show a list, turn an array of data into an array of elements with `map`. Each element needs a `key`, which tells React which item is which when the list changes.',
      { h: 'Choosing a key', p: 'Use an id from your data. Using the array index works only for lists that never change order. If you delete the first row of an index-keyed list, React thinks the last row disappeared, and typed text or focus ends up on the wrong row.' },
      { h: 'Showing something only sometimes', p: 'Use `&&` to show something or nothing, and `? :` to choose between two things. For bigger differences, return early at the top of the component.' },
      { h: 'Plan for every state', p: 'Real lists can be loading, empty, broken or full. Decide what each one looks like. An empty list should say what to do next.' },
    ],
    code: `export default function TaskList({ tasks, onDelete }) {
  if (tasks.length === 0) {
    return <p>No tasks yet. Add your first one above.</p>;
  }

  return (
    <ul>
      {tasks.map((task) => (
        <li key={task.id}>
          {task.title}
          {task.urgent && <strong> (urgent)</strong>}
          <button onClick={() => onDelete(task.id)}>Delete</button>
        </li>
      ))}
    </ul>
  );
}`,
    notes: [
      ['if (tasks.length === 0)', 'An early return keeps the main markup simple.'],
      ['key={task.id}', 'Goes on the outermost element inside map.'],
      ['task.urgent &&', 'Shows the label only when urgent is true.'],
    ],
    keyPoints: ['Keys must be unique among siblings and stay the same between renders.', 'Never create keys with `Math.random()`. Every render would rebuild the whole list.', 'Design the empty state on purpose.'],
    mistake: 'Writing `{items.length && <List />}`. When the length is 0, React prints the 0. Write `items.length > 0 &&`.',
    exercise: fill('Show a list of messages with an empty state.', `function Inbox({ messages }) {
  if (messages.length === ⟦0⟧) {
    return <p>No messages yet.</p>;
  }
  return (
    <ul>
      {messages.⟦map⟧((message) => (
        <li ⟦key⟧={message.⟦id⟧}>
          {message.unread ⟦&&⟧ <span>New</span>}
          {message.text}
        </li>
      ))}
    </ul>
  );
}`, 'Turn each message into an element, and identify it with something stable from the data.'),
    questions: [
      q('Why is the array index a poor key for a list you can reorder?', ['The index stays with the position, not with the item', 'Indexes are not unique', 'React does not accept numbers as keys'], 'State such as typed text would stay in place while the items move.'),
      q('What does `{0 && <Badge />}` show?', ['0', 'Nothing', 'The badge'], '`&&` returns the left value when it is falsy, and React renders the number 0.'),
      q('Where does the `key` go?', ['On the outermost element returned inside map', 'On the ul that surrounds the list', 'On every element inside the list item'], 'React uses it to match siblings in the list.'),
    ],
  },
  {
    id: 'rx-8', trackId: 'react', tier: 'Intermediate', minutes: 9,
    title: 'Forms and sharing state',
    summary: 'Read what people type, and move state up so that several components can use it.',
    read: [
      'In a controlled input, React state holds the text. You pass `value` and update the state in `onChange`. Because the text lives in state, you can check it, format it or clear it whenever you like.',
      { h: 'Submitting', p: 'Handle `onSubmit` on the form, not `onClick` on the button, so that the Enter key works too. Call `event.preventDefault()` to stop the browser from reloading the page.' },
      { h: 'Lifting state up', p: 'Two components need the same data: a search box and a results list, for example. Move the state to their closest shared parent. The parent passes the value to one and the change function to the other. There is one source of truth, so they can never disagree.' },
      { h: 'Labels matter', p: 'Connect each input to a `<label>`. People who use screen readers depend on it, and everyone gets a larger area to click.' },
    ],
    code: `import { useState } from 'react';

function SearchBox({ value, onChange }) {
  return (
    <label>
      Search
      <input value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function Results({ products, query }) {
  const visible = products.filter((p) =>
    p.toLowerCase().includes(query.toLowerCase())
  );
  return <ul>{visible.map((p) => <li key={p}>{p}</li>)}</ul>;
}

export default function ProductSearch({ products }) {
  const [query, setQuery] = useState('');
  return (
    <>
      <SearchBox value={query} onChange={setQuery} />
      <Results products={products} query={query} />
    </>
  );
}`,
    notes: [
      ['value={value}', 'State decides what the input shows.'],
      ['e.target.value', 'The current text in the input.'],
      ["useState('')", 'Lives in the parent, because both children need it.'],
    ],
    keyPoints: ['`value` without `onChange` gives you an input nobody can type in.', 'Put state in the closest parent that needs it, and no higher.', 'Start text state as an empty string, never `undefined`.'],
    mistake: 'Copying a prop into state with `useState(props.value)`. It is only read on the first render, so later changes from the parent are ignored.',
    exercise: fill('Finish this sign-up form.', `function SignUp({ onJoin }) {
  const [email, setEmail] = useState('');

  function handleSubmit(event) {
    event.⟦preventDefault⟧();
    onJoin(email);
    setEmail('');
  }

  return (
    <form ⟦onSubmit⟧={handleSubmit}>
      <label>
        Email
        <input
          type="email"
          ⟦value⟧={email}
          onChange={(e) => setEmail(e.⟦target⟧.value)}
        />
      </label>
      <button>Join</button>
    </form>
  );
}`, 'Listen on the form, not the button, and stop the page from reloading.'),
    questions: [
      q('Why use onSubmit on the form instead of onClick on the button?', ['It also handles the Enter key', 'onClick does not work inside forms', 'It sends the data faster'], 'It also runs the built-in checks, such as a valid email address.'),
      q('Two sibling components must show the same value. Where does the state go?', ['In their closest shared parent', 'In both of them', 'In a global variable'], 'This is called lifting state up.'),
      q('An input has `value={name}` but no onChange. What happens?', ['Nobody can type in it', 'It works normally', 'React removes it'], 'State controls the value and nothing ever updates that state.'),
    ],
  },
  {
    id: 'rx-9', trackId: 'react', tier: 'Intermediate', minutes: 11,
    title: 'Effects and loading data',
    summary: 'Connect components to the outside world with useEffect, and know when not to use it.',
    read: [
      'Rendering should only calculate what to show. Some work reaches outside React: a timer, a browser API, a connection to a server. `useEffect` runs such work after the page has updated.',
      { h: 'Dependencies', p: 'The array at the end lists every value from the component that the effect uses. React runs the effect again when one of them changes. An empty array means it runs only when the component appears. Leaving the array out runs it after every render, which is rarely what you want.' },
      { h: 'Cleanup', p: 'Return a function to undo what you started: clear the timer, close the connection, cancel the request. React calls it before the effect runs again and when the component disappears. In development, Strict Mode runs each effect twice to help you find missing cleanup.' },
      { h: 'You might not need it', p: 'Do not use an effect to calculate something from props or state. Do it while rendering. Do not use one to respond to a click either. Do that in the event handler. For loading data in real apps, a framework such as Next.js, or a library such as TanStack Query, handles caching and race conditions for you.' },
    ],
    code: `import { useEffect, useState } from 'react';

export default function Profile({ userId }) {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setUser(null);
    setError(null);

    async function load() {
      try {
        const response = await fetch(\`/api/users/\${userId}\`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Could not load the profile');
        setUser(await response.json());
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message);
      }
    }

    load();
    return () => controller.abort();
  }, [userId]);

  if (error) return <p role="alert">{error}</p>;
  if (!user) return <p>Loading…</p>;
  return <h1>{user.name}</h1>;
}`,
    notes: [
      ['new AbortController()', 'Lets us cancel the request.'],
      ['return () => controller.abort()', 'Cleanup. If userId changes, the old request is cancelled and cannot overwrite the new result.'],
      ['[userId]', 'Load again whenever userId changes.'],
    ],
    keyPoints: ['Effects are for syncing with something outside React.', 'List every dependency. The linter is right almost every time.', 'Handle loading, error and success, always.'],
    mistake: 'Setting state in an effect without dependencies. The effect sets state, the component renders, the effect runs again, and you have an endless loop.',
    exercise: fill('Show the seconds since the page opened.', `function Stopwatch() {
  const [seconds, setSeconds] = useState(0);

  ⟦useEffect⟧(() => {
    const id = setInterval(() => {
      setSeconds((s) => ⟦s + 1¦s+1⟧);
    }, 1000);

    ⟦return⟧ () => ⟦clearInterval⟧(id);
  }, ⟦[]⟧);

  return <p>{seconds} s</p>;
}`, 'Start one timer when the component appears, and stop that same timer when it goes away.'),
    questions: [
      q('What does the function you return from an effect do?', ['Cleans up before the next run and when the component is removed', 'Runs before the first render and prepares the data', 'Passes a value back to the parent component'], 'Use it to stop timers, close connections and cancel requests.'),
      q('You need the total price of the items in state. Where do you calculate it?', ['Directly while rendering', 'In a useEffect that sets a total state', 'In a cleanup function'], 'An effect would add an extra render and a second source of truth.'),
      q('An effect uses `roomId` but the dependency array is empty. What goes wrong?', ['It keeps using the first roomId', 'It runs forever', 'React adds the dependency for you'], 'The effect never runs again, so it stays connected to the old room.'),
    ],
  },
  {
    id: 'rx-10', trackId: 'react', tier: 'Advanced', minutes: 10,
    title: 'Refs and custom hooks',
    summary: 'Reach a DOM element when you must, and move reusable logic into your own hooks.',
    read: [
      'A ref is a box that keeps a value between renders without causing a new render when it changes. It is most often used to hold a DOM element, so you can focus an input or measure a box.',
      { h: 'Refs or state?', p: 'If the value affects what is on screen, use state. If it is only bookkeeping, such as a timer id, use a ref. Do not read or write `ref.current` while rendering, only in event handlers and effects.' },
      { h: 'Custom hooks', p: 'When two components repeat the same `useState` and `useEffect` code, move it into a function whose name starts with `use`. That is all a custom hook is. Each component that calls it gets its own separate state. Hooks share logic, not data.' },
      { h: 'Good hooks hide details', p: 'A good hook has a name that states its purpose, such as `useOnlineStatus`, and returns only what the component needs. The component then reads like a description of what it does.' },
    ],
    code: `import { useEffect, useRef, useState } from 'react';

function useDebounced(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}

export default function Search({ products }) {
  const [text, setText] = useState('');
  const inputRef = useRef(null);
  const query = useDebounced(text);
  const matches = products.filter((p) => p.includes(query));

  function clear() {
    setText('');
    inputRef.current.focus();
  }

  return (
    <div>
      <input ref={inputRef} value={text} onChange={(e) => setText(e.target.value)} />
      <button onClick={clear}>Clear</button>
      <p>{matches.length} products match</p>
    </div>
  );
}`,
    notes: [
      ['return () => clearTimeout(id)', 'Each key press cancels the last timer, so the value only updates after a pause.'],
      ['ref={inputRef}', 'React puts the real input element into inputRef.current.'],
      ['useDebounced(text)', 'The component says what it wants and not how it works.'],
    ],
    keyPoints: ['Changing a ref does not update the page.', 'Hook names must start with `use`, so that React and the linter can check them.', 'In React 19 you can accept `ref` as a normal prop. `forwardRef` is no longer needed.'],
    mistake: 'Expecting a custom hook to share state between components. Two components calling `useCounter()` get two counters. Lift the state up or use context to share it.',
    exercise: fill('Write a hook that stores a value in localStorage.', `function ⟦useStored⟧(key, initial) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved ? JSON.⟦parse⟧(saved) : initial;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.⟦stringify⟧(value));
  }, [key, ⟦value⟧]);

  return [value, setValue];
}

const [theme, setTheme] = useStored('theme', 'light');`, 'The last line shows the name of the hook. The effect must run again whenever the value changes.'),
    questions: [
      q('Two components call the same custom hook. Do they share its state?', ['No, each gets its own state', 'Yes, always', 'Only if they are siblings'], 'Hooks reuse logic. To share data, lift the state up or use context.'),
      q('Where should an interval id that is never shown on screen be kept?', ['In a ref', 'In state', 'In a prop'], 'Changing a ref does not cause a render that nobody needs.'),
      q('Why must a hook name start with `use`?', ['So tools can check that the rules of hooks are followed', 'Because React ignores functions with other names', 'Because it makes the function asynchronous'], 'The linter uses the name to find hooks called inside conditions or loops.'),
    ],
  },
  {
    id: 'rx-11', trackId: 'react', tier: 'Advanced', minutes: 11,
    title: 'Reducers and context',
    summary: 'Organise complex state in one place and share it without passing props through every level.',
    read: [
      'When many event handlers update the same state in different ways, the logic gets scattered. A reducer collects it into one function: given the current state and an action, it returns the next state.',
      { h: 'useReducer', p: 'Components call `dispatch({ type: "added", title })`. The action says what happened, and the reducer decides what that means for the state. A reducer is a plain function without side effects, so you can test it without React.' },
      { h: 'Context', p: 'Passing a prop through five components that do not use it is called prop drilling. Context lets a parent offer a value to everything below it. Any component inside can read it with `useContext`, or with `use`.' },
      { h: 'Use context with care', p: 'Every component that reads a context renders again when its value changes. It suits things that change rarely, such as the theme or the signed-in user. For fast-changing shared state, consider a small store library such as Zustand.' },
    ],
    code: `import { createContext, useContext, useReducer } from 'react';

function cartReducer(cart, action) {
  switch (action.type) {
    case 'added':
      return [...cart, { id: action.id, quantity: 1 }];
    case 'removed':
      return cart.filter((item) => item.id !== action.id);
    default:
      throw new Error('Unknown action: ' + action.type);
  }
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, []);
  return <CartContext value={{ cart, dispatch }}>{children}</CartContext>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error('useCart needs a CartProvider above it');
  return value;
}`,
    notes: [
      ["case 'added'", 'Actions describe what happened, in the past tense.'],
      ['throw new Error', 'A typo in an action type fails loudly instead of doing nothing.'],
      ['<CartContext value=', 'Since React 19 the context itself is the provider. Older code uses CartContext.Provider.'],
      ['export function useCart', 'A small hook gives a clear error when the provider is missing.'],
    ],
    keyPoints: ['Reducers must return new state and never edit the old one.', 'Try passing `children` before you reach for context.', 'Split contexts that change at different speeds.'],
    mistake: 'Putting all app state into one context. A single key press then renders half of the app again.',
    exercise: js('Write a `reducer(state, action)` for a counter. "increased" adds `action.by`, "reset" sets the count to 0, and any other type throws an error. Never edit `state` itself.',
      `const reducer = (state, action) => {
  switch (action.type) {
    // your code here
  }
};`,
      [
        ["reducer({ count: 2 }, { type: 'increased', by: 3 })", { count: 5 }],
        ["reducer({ count: 9 }, { type: 'reset' })", { count: 0 }],
        ["(() => { const s = { count: 1 }; reducer(s, { type: 'increased', by: 1 }); return s.count; })()", 1, 'count in the original state, after an action'],
        ["(() => { try { reducer({ count: 1 }, { type: 'oops' }); return 'no error'; } catch { return 'error'; } })()", 'error', 'an unknown action type'],
      ],
      `const reducer = (state, action) => {
  switch (action.type) {
    case 'increased':
      return { ...state, count: state.count + action.by };
    case 'reset':
      return { ...state, count: 0 };
    default:
      throw new Error('Unknown action: ' + action.type);
  }
};`, 'Return a new object from each case, and throw in default.'),
    questions: [
      q('What must a reducer never do?', ['Change the existing state or cause side effects', 'Use a switch statement with more than two cases', 'Return an object instead of a single value'], 'It has to be pure. React may call it twice in development to check.'),
      q('Which value is a good fit for context?', ['The current theme', 'The mouse position', 'Text typed into one input'], 'It changes rarely and many components need it.'),
      q('Which action name follows good practice?', ["'item_removed'", "'setItems'", "'doUpdate'"], 'Describe what happened. The reducer decides how the state changes.'),
    ],
  },
  {
    id: 'rx-12', trackId: 'react', tier: 'Advanced', minutes: 10,
    title: 'Making React fast',
    summary: 'Measure first, understand why things render, and know what the React Compiler does for you.',
    read: [
      'Rendering means React calls your function. It does not mean the page changes. Most renders are cheap, so extra ones often do not matter. Find a real problem before you optimise.',
      { h: 'Measure', p: 'The Profiler tab in React DevTools records which components rendered, why, and how long they took. Test a production build, because development mode is much slower.' },
      { h: 'Fix the structure first', p: 'A component renders when its state changes or when its parent renders. Moving state down to the small component that uses it often solves the problem. Passing slow parts as `children` works as well, because they are created by a parent that did not render again.' },
      { h: 'Memoisation and the compiler', p: '`memo` skips a component whose props have not changed. `useMemo` keeps a calculated value, and `useCallback` keeps a function. The React Compiler, stable since late 2025, adds this for you at build time. With it enabled, you rarely write these by hand, but you will meet them in existing code.' },
      { h: 'Long lists and heavy screens', p: 'For thousands of rows, draw only the visible ones with a virtual list library. Load rarely used screens on demand with `lazy`. `useDeferredValue` keeps typing smooth while a slow list catches up.' },
    ],
    code: `import { lazy, memo, Suspense, useDeferredValue, useState } from 'react';

const Chart = lazy(() => import('./Chart.jsx'));

const ResultList = memo(function ResultList({ query, items }) {
  const matches = items.filter((item) => item.name.includes(query));
  return <ul>{matches.map((m) => <li key={m.id}>{m.name}</li>)}</ul>;
});

export default function Explorer({ items }) {
  const [query, setQuery] = useState('');
  const [showChart, setShowChart] = useState(false);
  const slowQuery = useDeferredValue(query);

  return (
    <>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <ResultList query={slowQuery} items={items} />
      <button onClick={() => setShowChart(true)}>Show chart</button>
      {showChart && (
        <Suspense fallback={<p>Loading chart…</p>}>
          <Chart items={items} />
        </Suspense>
      )}
    </>
  );
}`,
    notes: [
      ['lazy(() => import', 'The chart code is downloaded only when it is first shown.'],
      ['useDeferredValue(query)', 'The input updates at once. The list follows when there is time.'],
      ['memo(function', 'Skips the slow list while slowQuery is still the old value.'],
    ],
    keyPoints: ['Measure, change one thing, then measure again.', 'Move state closer to where it is used.', '`memo` does nothing if you pass a new object or function on every render.'],
    mistake: 'Wrapping everything in `useMemo`. It costs memory, makes code harder to read and usually changes nothing you can measure.',
    exercise: fill('Load the editor on demand and keep typing smooth.', `const Editor = ⟦lazy⟧(() => ⟦import⟧('./Editor.jsx'));

function Page({ notes }) {
  const [filter, setFilter] = useState('');
  const deferred = ⟦useDeferredValue⟧(filter);

  return (
    <>
      <input value={filter} onChange={(e) => setFilter(e.target.value)} />
      <NoteList notes={notes} filter={⟦deferred⟧} />
      <⟦Suspense⟧ fallback={<p>Loading editor…</p>}>
        <Editor />
      </Suspense>
    </>
  );
}`, 'The slow list should get the value that is allowed to lag behind.'),
    questions: [
      q('An app feels slow. What do you do first?', ['Record it with the Profiler', 'Add useMemo everywhere', 'Rewrite it in another framework'], 'Without measuring, you will probably optimise the wrong part.'),
      q('`<List style={{ color: "red" }} />` renders every time even though List uses memo. Why?', ['A new object is created on every render', 'memo ignores style props', 'memo only works with numbers'], 'The props are compared by reference. The React Compiler avoids this for you.'),
      q('What does the React Compiler do?', ['Adds memoisation automatically at build time', 'Converts React to native code', 'Checks your types'], 'It needs components that follow the rules of React.'),
    ],
  },
  {
    id: 'rx-13', trackId: 'react', tier: 'Pro', minutes: 12,
    title: 'Actions, Suspense and optimistic updates',
    summary: 'Use the modern React 19 tools for forms, loading states and instant feedback.',
    read: [
      'React 19 added built-in tools for the work every app repeats: submit a form, show that it is saving, display an error and update the screen. An action is an async function that you pass to a form or start in a transition.',
      { h: 'useActionState', p: 'Pass it your action and a starting state. It returns the latest state, an action for the form, and a pending flag. Your action receives the previous state and the form data, and whatever it returns becomes the new state. That replaces three `useState` calls.' },
      { h: 'useOptimistic', p: 'People expect a message to appear when they press send, not one second later. `useOptimistic` shows the expected result straight away. When the action ends, React goes back to the real state, so a failed request rolls back by itself.' },
      { h: 'Suspense and use', p: '`use(promise)` reads a promise while rendering. Until it is ready, the closest `<Suspense>` above shows its fallback. Create the promise outside the component, for example in a framework loader or a cache, because a promise made while rendering would be new each time.' },
    ],
    code: `import { useActionState, useOptimistic } from 'react';

export default function Comments({ comments, saveComment }) {
  const [shown, addOptimistic] = useOptimistic(
    comments,
    (current, text) => [...current, { id: 'temp', text, sending: true }]
  );

  const [error, submit, isPending] = useActionState(
    async (_previous, formData) => {
      const text = String(formData.get('text')).trim();
      if (!text) return 'Write something first.';
      addOptimistic(text);
      try {
        await saveComment(text);
        return null;
      } catch {
        return 'Not sent. Check your connection and try again.';
      }
    },
    null
  );

  return (
    <form action={submit}>
      <ul>
        {shown.map((c) => (
          <li key={c.id}>{c.text}{c.sending && ' (sending)'}</li>
        ))}
      </ul>
      <input name="text" aria-label="Comment" />
      <button disabled={isPending}>Send</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}`,
    notes: [
      ['useOptimistic(', 'The second argument describes how the list looks while the request is on its way.'],
      ['(_previous, formData)', 'The first argument is the last returned state.'],
      ['<form action={submit}>', 'A function instead of a URL. React handles the submit event.'],
    ],
    keyPoints: ['Return expected problems as state. Throw unexpected ones to an error boundary.', 'React clears uncontrolled inputs when the action ends without throwing, so return the text if people may need it again.', 'Only be optimistic about actions that nearly always succeed. Never do it for payments.'],
    mistake: 'Calling `use(fetch(url))` directly in a component. It creates a new promise on every render, so the fallback never goes away.',
    exercise: fill('Finish a form that saves a name.', `function NameForm({ save }) {
  const [message, submit, ⟦isPending⟧] = ⟦useActionState⟧(
    async (previous, ⟦formData⟧) => {
      await save(formData.⟦get⟧('name'));
      return 'Saved';
    },
    null
  );

  return (
    <form ⟦action⟧={submit}>
      <input name="name" />
      <button disabled={isPending}>Save</button>
      <p>{message}</p>
    </form>
  );
}`, 'The form gets a function in the attribute that normally holds a URL. Look at the button for the name of the first blank.'),
    questions: [
      q('What happens to an optimistic update when the action fails?', ['React goes back to the real state', 'It stays on screen for good', 'The page reloads'], 'The optimistic value only exists while the action is running.'),
      q('What does `useActionState` return?', ['The latest state, a form action and a pending flag', 'The form data, an error and a reset function', 'A promise, its result and a cancel function'], 'It covers the usual result, error and "saving" states in one hook.'),
      q('Which action should not be optimistic?', ['Charging a credit card', 'Liking a post', 'Marking a message as read'], 'Never tell someone that a payment worked before it has.'),
    ],
    challenge: 'Build a comment box that shows new comments instantly, rolls back when saving fails and keeps the text so that the person can try again.',
  },
  {
    id: 'rx-14', trackId: 'react', tier: 'Pro', minutes: 12,
    title: 'Testing and error boundaries',
    summary: 'Test the way people use your app, and stop one broken component from taking down the page.',
    read: [
      'Good React tests do what a person does: find the button by its name, click it and check what appears. They do not look at state or class names, so you can rewrite the inside of a component without touching its tests.',
      { h: 'The usual tools', p: 'Vitest runs the tests, and React Testing Library renders components and finds elements. Prefer `getByRole` with a name. If a test cannot find your button that way, a screen reader probably cannot either.' },
      { h: 'Three levels', p: 'Test pure logic, such as reducers and price rules, with fast unit tests. Test components together with the components they use. Add a few end-to-end tests in Playwright for the paths that matter most, such as signing in and paying.' },
      { h: 'Error boundaries', p: 'If a component throws while rendering, React removes the whole tree and leaves a blank page. An error boundary catches the error and shows a fallback for just that part. It is the one thing you still write as a class, or you can use the `react-error-boundary` package. It does not catch errors in event handlers.' },
    ],
    code: `import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { SignUp } from './SignUp.jsx';

test('sends the email address when the form is submitted', async () => {
  const user = userEvent.setup();
  const onJoin = vi.fn();
  render(<SignUp onJoin={onJoin} />);

  await user.type(screen.getByLabelText('Email'), 'mia@example.com');
  await user.click(screen.getByRole('button', { name: 'Join' }));

  expect(onJoin).toHaveBeenCalledWith('mia@example.com');
  expect(await screen.findByText('Check your inbox')).toBeVisible();
});`,
    notes: [
      ['vi.fn()', 'A fake function that remembers how it was called.'],
      ['getByRole', 'Finds the button the way assistive technology does.'],
      ['await screen.findByText', 'Waits for text that appears a moment later.'],
    ],
    keyPoints: ['`getBy` expects it now, `findBy` waits for it, and `queryBy` checks that it is absent.', 'Place boundaries around independent parts of a page, not only around the whole app.', 'Mock the network, not your own components.'],
    mistake: 'Testing implementation details, such as "setState was called". These tests fail when you tidy up and pass when the feature is broken.',
    exercise: fill('Test that a counter goes up when clicked.', `test('counts clicks', async () => {
  const user = userEvent.⟦setup⟧();
  ⟦render⟧(<Counter />);

  await user.⟦click⟧(screen.⟦getByRole⟧('button', { name: 'Add' }));

  ⟦expect⟧(screen.getByText('Count: 1')).toBeVisible();
});`, 'Find the button by role and name.'),
    questions: [
      q('Which query proves that an element is NOT on the page?', ['queryByText', 'getByText', 'findByText'], '`queryBy` returns null when nothing matches. The other two throw an error.'),
      q('What does an error boundary catch?', ['Errors thrown while rendering the components below it', 'Errors thrown inside click handlers below it', 'Errors in requests that fail on the server'], 'Handle errors in event handlers with try and catch.'),
      q('Why find a button by its role and name instead of a CSS class?', ['It matches what users see, so restyling does not break the test', 'It runs faster', 'CSS classes are not available in tests'], 'It also tells you when a control has no accessible name.'),
    ],
    challenge: 'Take one app you built and add tests for its three most important actions. Then break the code on purpose and check that each test fails.',
  },
];
