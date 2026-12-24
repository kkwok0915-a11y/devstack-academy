import { html, react } from './lessons/helpers.js';

// "Now write it yourself": the second exercise of a lesson, without any gaps to fill.
export const REACT_BUILDS = {
  'rx-h1': html(
    'Build the page of a small café. It needs one main heading with the name `Café Luna`, a list with at least three drinks, and a field for the email address with the label `Your email`. Add a button that says `Send me the menu`.',
    `<main>
  <!-- your page here -->
</main>`,
    [
      ['There is one main heading with the name', `equal(all('h1').length, 1, 'The number of h1 elements'); await sees('Café Luna');`],
      ['The drinks are a list with at least three entries', `check(all('ul > li, ol > li').length >= 3, 'I found ' + all('ul > li, ol > li').length + ' entries (li) in a list');`],
      ['The email field has a label that belongs to it', `const input = all('input[type=email]')[0]; check(input, 'There is no input with type="email"'); check([...input.labels].some((l) => l.textContent.includes('Your email')), 'The label "Your email" does not belong to the field yet');`],
      ['There is a button', `await button('Send me the menu');`],
    ],
    `<main>
  <h1>Café Luna</h1>
  <p>Open every day from 8 to 5.</p>

  <h2>Drinks</h2>
  <ul>
    <li>Flat white</li>
    <li>Green tea</li>
    <li>Lemonade</li>
  </ul>

  <label>
    Your email
    <input type="email">
  </label>
  <button>Send me the menu</button>
</main>`,
    'Put the field inside the `<label>` element. Then the two belong together, and a click on the text also reaches the field.'
  ),

  'rx-h2': html(
    'The HTML is ready, but it looks plain. Write the CSS. The two buttons should stand next to each other with `12px` between them. The element with the class `card` gets `24px` of space inside, a border and round corners. The button with the class `main` gets a dark background and white text.',
    `<style>
  /* your rules here */
</style>

<div class="card">
  <h2>Delete this photo?</h2>
  <p>You cannot get it back.</p>
  <div class="actions">
    <button>Keep it</button>
    <button class="main">Delete</button>
  </div>
</div>`,
    [
      ['The buttons are 12px apart, in one row', `const [a, b] = all('.actions button').map((x) => x.getBoundingClientRect()); check(Math.abs(a.top - b.top) < 2, 'The buttons are not in one row'); equal(Math.round(b.left - a.right), 12, 'The space between the buttons, in pixels,');`],
      ['The card has 24px of space inside', `equal(getComputedStyle(all('.card')[0]).padding, '24px', 'The padding');`],
      ['The card has a border and round corners', `const card = getComputedStyle(all('.card')[0]); check(parseFloat(card.borderTopWidth) > 0 && card.borderTopStyle !== 'none', 'There is no border yet'); check(parseFloat(card.borderTopLeftRadius) > 0, 'The corners are not round yet');`],
      ['The main button has white text on a dark background', `const main = getComputedStyle(all('button.main')[0]); equal(main.color, 'rgb(255, 255, 255)', 'The colour of the text'); const [r, g, b, alpha = 1] = main.backgroundColor.match(/[\\d.]+/g).map(Number); check(alpha > 0 && r + g + b < 420, 'The background is not dark enough to read white text on it: ' + main.backgroundColor);`],
    ],
    `<style>
  .card {
    max-width: 320px;
    padding: 24px;
    border: 2px solid #d5d9dd;
    border-radius: 12px;
  }

  .actions {
    display: flex;
    gap: 12px;
  }

  .main {
    border: 0;
    border-radius: 6px;
    background: #9c2417;
    color: white;
  }
</style>

<div class="card">
  <h2>Delete this photo?</h2>
  <p>You cannot get it back.</p>
  <div class="actions">
    <button>Keep it</button>
    <button class="main">Delete</button>
  </div>
</div>`,
    '`display: flex` puts the buttons in a row, and `gap` sets the space between them. A class in CSS starts with a dot, as in `.card`.'
  ),

  'rx-4': react(
    'Write a component `WeatherCard`. Inside an `<article>`, it shows the name of the city in an `<h2>`, and the temperature as text such as `31 °C`. If it is 30 degrees or more, it also shows `Drink enough water`.',
    `const weather = { city: 'Adelaide', degrees: 31 };

export default function WeatherCard() {
  return null; // your code here
}`,
    '<WeatherCard />',
    [
      ['The city is a heading inside an article', `await show(<WeatherCard />); equal((await find('article h2')).textContent, weather.city, 'The heading');`],
      ['It shows the temperature', `await show(<WeatherCard />); await sees('31 °C');`],
      ['It gives advice on a hot day', `await show(<WeatherCard />); await sees('Drink enough water');`],
      ['It gives no advice on a cool day', `weather.degrees = 18; await show(<WeatherCard />); await sees('18 °C'); await hides('Drink enough water');`],
    ],
    `const weather = { city: 'Adelaide', degrees: 31 };

export default function WeatherCard() {
  return (
    <article>
      <h2>{weather.city}</h2>
      <p>{weather.degrees} °C</p>
      {weather.degrees >= 30 && <p>Drink enough water</p>}
    </article>
  );
}`,
    'Curly brackets put a value into the markup: `{weather.city}`. For the advice, use `condition && <p>...</p>`.'
  ),

  'rx-5': react(
    'Write two components. `Badge` shows its `children` in a `<span>`. `Course` takes `title`, `lessons` and `isNew`. It shows the title in an `<h3>`, a text such as `12 lessons`, and a `Badge` that says `New`, but only for new courses. If there is one lesson, the text is `1 lesson`.',
    `function Badge() {
  return null; // your code here
}

export default function Course() {
  return null; // your code here
}`,
    `<>
  <Course title="Swift" lessons={13} isNew />
  <Course title="Welcome" lessons={1} />
</>`,
    [
      ['Badge shows what stands between its tags', `await show(<Badge>Sale</Badge>); equal((await find('span')).textContent, 'Sale', 'The text of the badge');`],
      ['Course shows its title and the number of lessons', `await show(<Course title="Git" lessons={8} />); equal((await find('h3')).textContent, 'Git', 'The heading'); await sees('8 lessons');`],
      ['Only new courses have a badge', `await show(<Course title="Git" lessons={8} isNew />); await sees('New'); await show(<Course title="Git" lessons={8} />); await sees('Git'); await hides('New');`],
      ['One lesson is not "1 lessons"', `await show(<Course title="Hi" lessons={1} />); await sees('1 lesson'); await hides('1 lessons');`],
    ],
    `function Badge({ children }) {
  return <span>{children}</span>;
}

export default function Course({ title, lessons, isNew }) {
  return (
    <section>
      <h3>{title}</h3>
      <p>
        {lessons} {lessons === 1 ? 'lesson' : 'lessons'}
      </p>
      {isNew && <Badge>New</Badge>}
    </section>
  );
}`,
    'Take the props apart in the brackets of the function: `function Course({ title, lessons, isNew })`. What stands between two tags arrives as `children`.'
  ),

  'rx-6': react(
    'Build a component `Stepper` for the number of tickets. It starts at 1. The button `+` adds one and the button `-` takes one away. Nobody can order fewer than 1 or more than 5, so switch the button off when a limit is reached. Below, show the price: `Total: $30` for two tickets at $15.',
    `import { useState } from 'react';

export default function Stepper() {
  return null; // your code here
}`,
    '<Stepper />',
    [
      ['It starts with one ticket', `await show(<Stepper />); await sees('Total: $15');`],
      ['Plus and minus change the total', `await show(<Stepper />); await click('+'); await click('+'); await sees('Total: $45'); await click('-'); await sees('Total: $30');`],
      ['Minus is switched off at 1', `await show(<Stepper />); equal((await button('-')).disabled, true, 'disabled of the minus button');`],
      ['Plus is switched off at 5', `await show(<Stepper />); for (let i = 0; i < 4; i++) await click('+'); await sees('Total: $75'); equal((await button('+')).disabled, true, 'disabled of the plus button');`],
      ['Two steppers do not share their number', `await show(<><Stepper /><Stepper /></>); await click('+'); await sees('Total: $30'); await sees('Total: $15');`],
    ],
    `import { useState } from 'react';

const PRICE = 15;

export default function Stepper() {
  const [count, setCount] = useState(1);

  return (
    <div>
      <button disabled={count === 1} onClick={() => setCount(count - 1)}>
        -
      </button>
      <strong> {count} </strong>
      <button disabled={count === 5} onClick={() => setCount(count + 1)}>
        +
      </button>
      <p>Total: \${count * PRICE}</p>
    </div>
  );
}`,
    'Keep only the number of tickets in state. The total can be worked out from it each time. A button has a prop `disabled`.'
  ),

  'rx-7': react(
    'Write `Playlist`. It gets `songs`, a list of objects such as `{ id: 1, title: "Halo", seconds: 215 }`. Show each title with its length as `3:35` in a list. If there are no songs, show `Your playlist is empty` instead of the list.',
    `export default function Playlist({ songs }) {
  return null; // your code here
}`,
    `<Playlist
  songs={[
    { id: 1, title: 'Morning light', seconds: 215 },
    { id: 2, title: 'Slow train', seconds: 184 },
  ]}
/>`,
    [
      ['Every song is an entry in the list', `await show(<Playlist songs={[{ id: 1, title: 'One', seconds: 215 }, { id: 2, title: 'Two', seconds: 90 }]} />); await sees('One'); await sees('Two'); equal(all('li').length, 2, 'The number of entries');`],
      ['The length has minutes and seconds', `await show(<Playlist songs={[{ id: 1, title: 'One', seconds: 215 }]} />); await sees('3:35');`],
      ['Short seconds get a zero', `await show(<Playlist songs={[{ id: 1, title: 'One', seconds: 184 }]} />); await sees('3:04');`],
      ['An empty playlist says so, and shows no list', `await show(<Playlist songs={[]} />); await sees('Your playlist is empty'); equal(all('ul, ol').length, 0, 'The number of lists');`],
      ['Entries keep their place when a song is added at the top', `
let add;
function Test() {
  const [songs, setSongs] = React.useState([{ id: 1, title: 'One', seconds: 60 }]);
  add = () => setSongs([{ id: 2, title: 'Two', seconds: 60 }, ...songs]);
  return <Playlist songs={songs} />;
}
await show(<Test />); const first = await find('li'); add(); await sees('Two');
check(all('li')[1] === first, 'React mixed up the entries. Use the id of the song as the key.');`],
    ],
    `function length(seconds) {
  const rest = String(seconds % 60).padStart(2, '0');
  return \`\${Math.floor(seconds / 60)}:\${rest}\`;
}

export default function Playlist({ songs }) {
  if (songs.length === 0) return <p>Your playlist is empty</p>;

  return (
    <ul>
      {songs.map((song) => (
        <li key={song.id}>
          {song.title} {length(song.seconds)}
        </li>
      ))}
    </ul>
  );
}`,
    '`Math.floor(seconds / 60)` gives the minutes, and `seconds % 60` the rest. `String(4).padStart(2, "0")` returns "04".'
  ),

  'rx-8': react(
    'Build a `GuestList`. A form has a field with the label `Name` and the button `Add`. Adding a guest puts the name at the end of a list and empties the field. Names without any letters are not added, and spaces around a name are removed. Above the list, show `2 guests`.',
    `import { useState } from 'react';

export default function GuestList() {
  return null; // your code here
}`,
    '<GuestList />',
    [
      ['A new name appears in the list', `await show(<GuestList />); await type('Name', 'Mia'); await click('Add'); await sees('Mia'); equal(all('li').length, 1, 'The number of entries');`],
      ['The field is empty afterwards', `await show(<GuestList />); await type('Name', 'Mia'); await click('Add'); await wait(30); equal((await field('Name')).value, '', 'The text in the field');`],
      ['The order stays, and the number is right', `await show(<GuestList />); for (const name of ['Mia', 'Tom']) { await type('Name', name); await click('Add'); } await sees('2 guests'); equal(all('li').map((x) => x.textContent.trim()), ['Mia', 'Tom'], 'The list');`],
      ['Empty names are not added', `await show(<GuestList />); await type('Name', '   '); await click('Add'); await wait(30); equal(all('li').length, 0, 'The number of entries');`],
      ['Spaces around a name are removed', `await show(<GuestList />); await type('Name', '  Ana '); await click('Add'); equal((await find('li')).textContent, 'Ana', 'The entry');`],
    ],
    `import { useState } from 'react';

export default function GuestList() {
  const [name, setName] = useState('');
  const [guests, setGuests] = useState([]);

  function add(event) {
    event.preventDefault();
    const clean = name.trim();
    if (!clean) return;
    setGuests([...guests, { id: guests.length, name: clean }]);
    setName('');
  }

  return (
    <form onSubmit={add}>
      <label>
        Name <input value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <button>Add</button>
      <p>{guests.length} guests</p>
      <ul>
        {guests.map((guest) => <li key={guest.id}>{guest.name}</li>)}
      </ul>
    </form>
  );
}`,
    'You need two pieces of state: the text in the field, and the list of guests. Listen to `onSubmit` of the form, and call `event.preventDefault()` first.'
  ),

  'rx-9': react(
    'Write `Author`. It gets an `id` and a function `loadAuthor(id)`, which returns a promise of an object with a `name`. Show `Loading` at first, and then the name. If loading fails, show `Could not load the author`. When the `id` changes quickly, a slow old answer must never replace a newer one.',
    `import { useEffect, useState } from 'react';

export default function Author({ id, loadAuthor }) {
  return null; // your code here
}`,
    `<Author
  id={1}
  loadAuthor={(id) =>
    new Promise((done) => setTimeout(() => done({ name: 'Ada, author ' + id }), 800))
  }
/>`,
    [
      ['It shows that it is loading', `await show(<Author id={1} loadAuthor={() => new Promise(() => {})} />); await sees('Loading');`],
      ['It shows the name', `await show(<Author id={1} loadAuthor={async () => ({ name: 'Ada' })} />); await sees('Ada'); await hides('Loading');`],
      ['It tells people when loading fails', `await show(<Author id={1} loadAuthor={async () => { throw new Error('no network'); }} />); await sees('Could not load the author');`],
      ['It loads again when the id changes', `
let change;
const load = spy(async (id) => ({ name: 'Author ' + id }));
function Test() { const [id, setId] = React.useState(1); change = setId; return <Author id={id} loadAuthor={load} />; }
await show(<Test />); await sees('Author 1'); change(2); await sees('Author 2');
equal(load.calls.length, 2, 'The number of calls');`],
      ['A slow old answer does not win', `
let change;
const load = (id) => new Promise((done) => setTimeout(() => done({ name: 'Author ' + id }), id === 1 ? 250 : 20));
function Test() { const [id, setId] = React.useState(1); change = setId; return <Author id={id} loadAuthor={load} />; }
await show(<Test />); change(2); await sees('Author 2'); await wait(400); await sees('Author 2');`],
    ],
    `import { useEffect, useState } from 'react';

export default function Author({ id, loadAuthor }) {
  const [author, setAuthor] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    setAuthor(null);
    setFailed(false);

    loadAuthor(id).then(
      (result) => { if (current) setAuthor(result); },
      () => { if (current) setFailed(true); }
    );

    return () => { current = false; };
  }, [id]);

  if (failed) return <p role="alert">Could not load the author</p>;
  if (!author) return <p>Loading</p>;
  return <h2>{author.name}</h2>;
}`,
    'Create a variable `let current = true` inside the effect, and return a function that sets it to `false`. Use an answer only while `current` is still true. The effect depends on `id`.'
  ),

  'rx-10': react(
    'Write your own hook `useToggle(start)`. It returns the current value and a function that flips it. Then use it in `Details`: the button says `Show details` or `Hide details`, and the `children` are on the page only while the details are open.',
    `import { useState } from 'react';

function useToggle(start = false) {
  // your code here
}

export default function Details({ children }) {
  return null; // your code here
}`,
    '<Details>The parcel arrives on Monday.</Details>',
    [
      ['useToggle flips its value', `
function Test() { const [on, flip] = useToggle(true); return <button onClick={flip}>{on ? 'on' : 'off'}</button>; }
await show(<Test />); await click('on'); await click('off'); await button('on');`],
      ['useToggle starts with false if you pass nothing', `
function Test() { const [on] = useToggle(); return <p>{String(on)}</p>; }
await show(<Test />); await sees('false');`],
      ['Two flips in one click cancel each other out', `
function Test() { const [on, flip] = useToggle(false); return <button onClick={() => { flip(); flip(); }}>{on ? 'on' : 'off'}</button>; }
await show(<Test />); await click('off'); await wait(30); await button('off');`],
      ['Details are closed at first', `await show(<Details>Secret</Details>); await button('Show details'); await hides('Secret');`],
      ['The button opens and closes them', `await show(<Details>Secret</Details>); await click('Show details'); await sees('Secret'); await click('Hide details'); await hides('Secret');`],
    ],
    `import { useState } from 'react';

function useToggle(start = false) {
  const [value, setValue] = useState(start);
  const flip = () => setValue((current) => !current);
  return [value, flip];
}

export default function Details({ children }) {
  const [open, flip] = useToggle();
  return (
    <section>
      <button onClick={flip} aria-expanded={open}>
        {open ? 'Hide details' : 'Show details'}
      </button>
      {open && <p>{children}</p>}
    </section>
  );
}`,
    'A hook is a normal function that uses other hooks. To flip safely, pass a function to the setter: `setValue((current) => !current)`.'
  ),

  'rx-11': react(
    'Share one colour theme with a whole page. Write `ThemeProvider`, which keeps the theme (`light` at first), and a hook `useTheme()`, which returns `{ theme, toggle }`. Then finish `ThemeButton`: it shows the current theme, and a click switches between `light` and `dark`. Outside of the provider, `useTheme()` throws an error.',
    `import { createContext, useContext, useState } from 'react';

export function ThemeProvider({ children }) {
  return children; // your code here
}

export function useTheme() {
  // your code here
}

export function ThemeButton() {
  return <button>?</button>; // your code here
}`,
    `<ThemeProvider>
  <ThemeButton />
  <ThemeButton />
</ThemeProvider>`,
    [
      ['The theme is light at first', `await show(<ThemeProvider><ThemeButton /></ThemeProvider>); await button('light');`],
      ['A click switches to dark, and back', `await show(<ThemeProvider><ThemeButton /></ThemeProvider>); await click('light'); await click('dark'); await button('light');`],
      ['All parts of the page see the same theme', `
function Label() { return <p>Theme: {useTheme().theme}</p>; }
await show(<ThemeProvider><ThemeButton /><div><Label /></div></ThemeProvider>); await click('light'); await sees('Theme: dark');`],
      ['Without a provider, useTheme throws an error', `
let problem = null;
try { await show(<ThemeButton />); } catch (error) { problem = error; }
check(problem, 'It should throw an error, so that people find the missing provider');`],
    ],
    `import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');
  const toggle = () => setTheme((now) => (now === 'light' ? 'dark' : 'light'));
  return <ThemeContext value={{ theme, toggle }}>{children}</ThemeContext>;
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme needs a ThemeProvider above it');
  return value;
}

export function ThemeButton() {
  const { theme, toggle } = useTheme();
  return <button onClick={toggle}>{theme}</button>;
}`,
    'Create the context with `createContext(null)`. In `useTheme`, read it with `useContext`, and throw an error if the value is still `null`.'
  ),

  'rx-12': react(
    'Typing into this search is slow, because all 200 rows are drawn again for every letter, even those that have not changed. Change the code so that a `Row` is drawn again only when its own props change. `drawn.count` counts how often a row was drawn.',
    `import { useState } from 'react';

const drawn = { count: 0 };
const items = Array.from({ length: 200 }, (_, i) => ({ id: i, name: 'Item ' + i }));

function Row({ item, onPick }) {
  drawn.count += 1;
  return <li><button onClick={() => onPick(item.id)}>{item.name}</button></li>;
}

export default function Search() {
  const [text, setText] = useState('');
  const [picked, setPicked] = useState(null);

  const pick = (id) => setPicked(id);

  return (
    <>
      <label>
        Note <input value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <p>Picked: {picked ?? 'nothing'}</p>
      <ul>
        {items.map((item) => <Row key={item.id} item={item} onPick={pick} />)}
      </ul>
    </>
  );
}`,
    '<Search />',
    [
      ['All rows are still there', `await show(<Search />); equal(all('li').length, 200, 'The number of rows');`],
      ['Typing draws no row again', `await show(<Search />); drawn.count = 0; await type('Note', 'a'); await type('Note', 'ab'); await wait(50); equal((await field('Note')).value, 'ab', 'The text in the field'); equal(drawn.count, 0, 'The number of rows drawn while typing');`],
      ['Picking a row still works', `await show(<Search />); await click('Item 7'); await sees('Picked: 7');`],
    ],
    `import { memo, useCallback, useState } from 'react';

const drawn = { count: 0 };
const items = Array.from({ length: 200 }, (_, i) => ({ id: i, name: 'Item ' + i }));

const Row = memo(function Row({ item, onPick }) {
  drawn.count += 1;
  return <li><button onClick={() => onPick(item.id)}>{item.name}</button></li>;
});

export default function Search() {
  const [text, setText] = useState('');
  const [picked, setPicked] = useState(null);

  const pick = useCallback((id) => setPicked(id), []);

  return (
    <>
      <label>
        Note <input value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <p>Picked: {picked ?? 'nothing'}</p>
      <ul>
        {items.map((item) => <Row key={item.id} item={item} onPick={pick} />)}
      </ul>
    </>
  );
}`,
    'Two steps belong together. `memo` compares the props of a row. But `pick` is a new function each time, so the props always look different. Keep it the same with `useCallback`. In a project with the React Compiler, both happen by themselves.'
  ),

  'rx-13': react(
    'Write a `Feedback` form with `useActionState`. It has a field with the label `Message` and the button `Send`. It calls the prop `send(text)`, which returns a promise. While it is sending, the button is switched off. Afterwards the form shows `Thank you`. For an empty message, it shows `Write something first` and does not call `send`.',
    `import { useActionState } from 'react';

export default function Feedback({ send }) {
  return null; // your code here
}`,
    '<Feedback send={() => new Promise((done) => setTimeout(done, 1000))} />',
    [
      ['It sends the text', `const send = spy(async () => {}); await show(<Feedback send={send} />); await type('Message', 'Great site'); await click('Send'); await sees('Thank you'); equal(send.calls, [['Great site']], 'The calls of send');`],
      ['The button is switched off while it is sending', `let done; await show(<Feedback send={() => new Promise((r) => { done = r; })} />); await type('Message', 'Hi'); const b = await button('Send'); b.click(); await wait(60); equal(all('button')[0].disabled, true, 'disabled of the button'); done(); await sees('Thank you'); equal(all('button')[0].disabled, false, 'disabled of the button afterwards');`],
      ['An empty message is not sent', `const send = spy(async () => {}); await show(<Feedback send={send} />); await click('Send'); await sees('Write something first'); equal(send.calls.length, 0, 'The number of calls');`],
    ],
    `import { useActionState } from 'react';

export default function Feedback({ send }) {
  async function save(previous, formData) {
    const text = String(formData.get('message')).trim();
    if (!text) return 'Write something first';
    await send(text);
    return 'Thank you';
  }
  const [status, submit, isPending] = useActionState(save, null);

  return (
    <form action={submit}>
      <label>
        Message <input name="message" />
      </label>
      <button disabled={isPending}>Send</button>
      {status && <p role="status">{status}</p>}
    </form>
  );
}`,
    '`useActionState` returns three things: the last result, the action for the form, and whether it is still running. The field needs a `name`, so that `formData.get()` finds it.'
  ),

  'rx-14': react(
    'One broken part should not take the whole page down. Write an error boundary `SafeArea`. Normally it shows its `children`. If one of them throws an error, it shows `This part is not available` and a button `Try again`, which draws the children again. This is one of the few places where React still needs a class.',
    `import { Component } from 'react';

export default class SafeArea extends Component {
  render() {
    return this.props.children; // your code here
  }
}

// A part that breaks half of the time, to try it out
export function Lucky() {
  if (Math.random() < 0.5) throw new Error('Bad luck');
  return <p>It worked</p>;
}`,
    `<>
  <h2>My page</h2>
  <SafeArea><Lucky /></SafeArea>
</>`,
    [
      ['It shows its children', `await show(<SafeArea><p>All fine</p></SafeArea>); await sees('All fine');`],
      ['It catches an error, and the rest of the page stays', `function Broken() { throw new Error('boom'); } await show(<><h1>Shop</h1><SafeArea><Broken /></SafeArea></>); await sees('Shop'); await sees('This part is not available');`],
      ['"Try again" draws the children again', `let broken = true; function Part() { if (broken) throw new Error('boom'); return <p>Back again</p>; } await show(<SafeArea><Part /></SafeArea>); await sees('This part is not available'); broken = false; await click('Try again'); await sees('Back again');`],
    ],
    `import { Component } from 'react';

export default class SafeArea extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert">
        <p>This part is not available</p>
        <button onClick={() => this.setState({ failed: false })}>Try again</button>
      </div>
    );
  }
}

// A part that breaks half of the time, to try it out
export function Lucky() {
  if (Math.random() < 0.5) throw new Error('Bad luck');
  return <p>It worked</p>;
}`,
    'React calls `static getDerivedStateFromError()` when a child throws. Return the new state from it, and look at this state in `render()`.'
  ),
};
