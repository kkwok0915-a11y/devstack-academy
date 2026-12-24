import { code, line, pick, prints, typed } from './kinds.js';

export const REACT_EXAM = {
  'rx-h1': [
    pick('What happens when somebody clicks the word "Email"?', code`
<form>
  <label>Email</label>
  <input id="email" type="email">
  <button>Send</button>
</form>`,
      ['Nothing at all', 'The cursor jumps into the field', 'The browser checks the address', 'The form is sent'],
      'The label does not know its field. Write `<label for="email">`, or put the field inside the label.', 'html'),
  ],
  'rx-h2': [
    typed('How many pixels wide is the box, from border to border? No other rules exist.', code`
.box {
  width: 200px;
  padding: 20px;
  border: 5px solid black;
  margin: 10px;
}`,
      ['250', '250px'],
      'Without `box-sizing: border-box`, the width is only the content. Add twice 20 for the padding and twice 5 for the border. The margin is outside.', 'css'),
    typed('Which colour does the text have?', code`
<style>
  #intro { color: red; }
  p { color: green; }
  .note { color: blue; }
</style>
<p id="intro" class="note">Hello</p>`,
      'red',
      'An id beats a class, and a class beats a tag. The order counts only between rules of the same strength.', 'html'),
  ],
  'rx-1': [
    prints(code`
function greet(name) {
  'Hello ' + name;
}
console.log(greet('Mia'));`,
      'undefined',
      'The function builds the text, but nothing returns it. Without `return`, a function gives back `undefined`.', 'js'),
    prints(code`
console.log('5' + 2);
console.log('5' - 2);
console.log(0 === '');`,
      '52\n3\nfalse',
      '`+` with a text joins texts, and `-` turns both into numbers. `===` also compares the type.', 'js'),
  ],
  'rx-2': [
    prints(code`
const a = [3, 1, 2];
const b = a.sort();
b.push(9);
console.log(a.length, a[0]);`,
      '4 1',
      '`sort` changes the array itself and returns the same one. So a and b are two names for one array. `toSorted()` would make a copy.', 'js'),
    prints(code`
const mia = { name: 'Mia', tags: ['js'] };
const tom = { ...mia, name: 'Tom' };
tom.tags.push('css');
console.log(mia.name, mia.tags.length);`,
      'Mia 2',
      'The spread copies only the first level. Both objects share the same array of tags.', 'js'),
  ],
  'rx-3': [
    prints(code`
async function load() {
  return 5;
}
const a = load();
console.log(typeof a);
console.log((await a) + 1);`,
      'object\n6',
      'An async function always returns a promise, and a promise is an object. Only `await` takes the 5 out of it.', 'js'),
    line('This function always returns undefined. Which line is wrong?', code`
async function loadName(id) {
  const response = await fetch('/api/users/' + id);
  if (!response.ok) throw new Error('Not found');
  const user = response.json(); «
  return user.name;
}`,
      '`response.json()` returns a promise too. Without `await`, `user` is this promise, and a promise has no name.', { lang: 'js' }),
  ],
  'rx-4': [
    pick('What appears on the page?', code`
function card() {
  return <p>Hi</p>;
}

export default function App() {
  return <card />;
}`,
      ['Nothing that you can see', 'The text Hi', 'The text card', 'An error in red'],
      'A name with a small letter is a normal HTML tag for React. It creates an empty `<card>` element, and your function never runs.'),
  ],
  'rx-5': [
    line('The price on the page grows with every render. Which line is the reason?', code`
function Price({ product }) {
  const label = product.name + ':';
  product.cents = product.cents * 2; «
  return <p>{label} {product.cents}</p>;
}`,
      'The component changes an object that belongs to its parent. Calculate a new value, such as `const doubled = product.cents * 2`.'),
    pick('What appears on the page?', code`
function Box({ title, children }) {
  return <section><h2>{title}</h2></section>;
}

export default function App() {
  return <Box title="Cart"><p>Two items</p></Box>;
}`,
      ['Only the title Cart', 'Only the text Two items', 'Cart and Two items', 'An error in red'],
      'Box receives the paragraph as `children`, but it never shows it. React does not add it by itself.'),
  ],
  'rx-6': [
    typed('Somebody clicks once. What is the count then?', code`
const [count, setCount] = useState(0);

function handleClick() {
  setCount(count + 1);
  setCount((c) => c + 1);
  setCount(count + 5);
  setCount((c) => c + 1);
}`,
      '6',
      '`count` is 0 during the whole click. React goes through the list: 1, then 2, then 5, then 6. Only the updater form sees the step before.'),
    typed('The count is 3. What does one click print?', code`
const [count, setCount] = useState(3);

function handleClick() {
  setCount(count + 1);
  console.log(count);
}`,
      '3',
      'State does not change inside a render that is already running. The new value arrives with the next render.'),
    line('React complains that the number of hooks has changed. Which line has to move?', code`
function Profile({ user }) {
  if (!user) return <p>Please sign in</p>;
  const [open, setOpen] = useState(false); «
  return <button onClick={() => setOpen(!open)}>{user.name}</button>;
}`,
      'Without a user, the function ends before the hook. Hooks belong to the top, above every `return`.'),
  ],
  'rx-7': [
    typed('`items` is an empty array. What does the page show?', code`
function Cart({ items }) {
  return <div>{items.length && <p>You have items</p>}</div>;
}`,
      ['0', 'the number 0'],
      '`0 && …` gives 0, and React shows numbers. Write `items.length > 0 && …`.'),
    pick('The page shows three todos. You delete the first one. Which text disappears from the fields?', code`
{todos.map((todo, i) => (
  <li key={i}>
    <input defaultValue={todo.text} />
  </li>
))}`,
      ['The last one', 'The first one', 'All of them', 'None of them'],
      'The keys 0 and 1 are still there, so React keeps the first two fields with their text and removes the third. Use an id of the todo as key.'),
  ],
  'rx-8': [
    line('Somebody changes the first name, but the greeting stays "Mia Chan". Which line is the reason?', code`
function Greeting() {
  const [first, setFirst] = useState('Mia');
  const [last, setLast] = useState('Chan');
  const [full, setFull] = useState(first + ' ' + last); «
  return (
    <>
      <input value={first} onChange={(e) => setFirst(e.target.value)} />
      <p>Hello {full}</p>
    </>
  );
}`,
      '`useState` uses its first value only once. Calculate it instead: `const full = first + " " + last`.'),
  ],
  'rx-9': [
    typed('The page has been open for five seconds. Which number does it show?', code`
const [count, setCount] = useState(0);

useEffect(() => {
  const id = setInterval(() => setCount(count + 1), 1000);
  return () => clearInterval(id);
}, []);

return <p>{count}</p>;`,
      '1',
      'The effect runs once, and its `count` is 0 for ever. So it sets 0 + 1 again and again. `setCount((c) => c + 1)` solves it.'),
    pick('What does this component do?', code`
function Search({ text }) {
  const [results, setResults] = useState([]);
  const options = { text, limit: 10 };

  useEffect(() => {
    search(options).then(setResults);
  }, [options]);

  return <Results list={results} />;
}`,
      ['It searches again and again', 'It searches once for each text', 'It searches only the first time', 'It never searches'],
      '`options` is a new object in every render, so the effect runs after every render. Each result causes the next render. Use `[text]`.'),
  ],
  'rx-10': [
    typed('Somebody clicks three times. What does the button show?', code`
function Counter() {
  const clicks = useRef(0);
  return (
    <button onClick={() => { clicks.current += 1; }}>
      {clicks.current}
    </button>
  );
}`,
      '0',
      'The ref is 3 by now, but changing a ref does not start a new render. What people see belongs into state.'),
    line('After a while, dozens of listeners hang on the window. Which line does not do its job?', code`
function useWidth() {
  const [width, setWidth] = useState(window.innerWidth);
  useEffect(() => {
    const update = () => setWidth(window.innerWidth);
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', () => update()); «
  }, []);
  return width;
}`,
      '`() => update()` is a new function, and nobody has ever added it. Remove exactly the function that you have added: `update`.'),
  ],
  'rx-11': [
    line('After "add", the page does not change. Which line breaks the rule for reducers?', code`
function reducer(items, action) {
  switch (action.type) {
    case 'add':
      items.push(action.item); «
      return items;
    case 'clear':
      return [];
    default:
      throw new Error('Unknown action');
  }
}`,
      '`push` changes the old array. React gets the same array back and thinks that nothing has happened. Return `[...items, action.item]`.'),
    pick('App renders once a second because of a clock. `user` stays the same. What do the components do that read the context? The React Compiler is off.', code`
function App() {
  const now = useClock();
  const [user, setUser] = useState(null);
  return (
    <UserContext value={{ user, setUser }}>
      <Header now={now} />
    </UserContext>
  );
}`,
      ['All render every second', 'None of them renders', 'They render when user changes', 'They render once, then stop'],
      '`{{ user, setUser }}` is a new object in every render. For React, the context has changed, even if its content is the same.'),
  ],
  'rx-12': [
    typed('The list has 100 items. Somebody types one letter. How many rows render? The React Compiler is off.', code`
const Row = memo(function Row({ item, onPick }) {
  return <li onClick={onPick}>{item.name}</li>;
});

function List({ items, pick }) {
  const [text, setText] = useState('');
  return (
    <>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      {items.map((item) => (
        <Row key={item.id} item={item} onPick={() => pick(item)} />
      ))}
    </>
  );
}`,
      ['100', 'all', 'all 100'],
      '`() => pick(item)` is a new function each time, so every prop comparison fails. `memo` only costs time here.'),
    pick('A new product arrives in `items`. What does the list show?', code`
function Products({ items }) {
  const sorted = useMemo(
    () => items.toSorted((a, b) => a.price - b.price),
    []
  );
  return sorted.map((item) => <p key={item.id}>{item.name}</p>);
}`,
      ['The old products only', 'All products, sorted', 'All, with the new one last', 'Only the new product'],
      'Without `items` in the list of dependencies, React keeps the first result for ever.'),
  ],
  'rx-13': [
    typed('The page shows 10 likes. Somebody clicks, and the server refuses. Which number does the page show in the end?', code`
const [shown, addLike] = useOptimistic(likes, (n) => n + 1);

async function like() {
  addLike();
  const error = await saveLike(); // the server says no
  if (error) setMessage(error);
}

return <form action={like}><button>{shown}</button></form>;`,
      '10',
      'The page shows 11 while the action runs. After that, React goes back to the real value, and `likes` has never changed.'),
    line('The console says "formData.get is not a function". Which line has to change?', code`
async function save(formData) { «
  const name = formData.get('name');
  if (!name) return { error: 'Please enter a name' };
  await store(name);
  return { error: null };
}

function Editor() {
  const [state, action] = useActionState(save, { error: null });
  return <form action={action}><input name="name" /></form>;
}`,
      '`useActionState` passes the previous state first. The function needs `(previousState, formData)`.'),
    pick('Saving takes three seconds. What does the button do in this time?', code`
function Editor() {
  const { pending } = useFormStatus();
  return (
    <form action={save}>
      <button disabled={pending}>Save</button>
    </form>
  );
}`,
      ['It stays active', 'It is disabled for 3 seconds', 'It is disabled for ever', 'It disappears'],
      '`useFormStatus` looks for a form above the component. Here, the form is inside. Put the button into a component of its own.'),
  ],
  'rx-14': [
    line('Saving works in the browser, but this test fails. Which line does not wait?', code`
test('saves the note', async () => {
  const user = userEvent.setup();
  render(<Editor />);
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(screen.getByText('Saved')).toBeVisible(); «
});`,
      'The message comes after a request. `getBy` looks once and gives up. Use `await screen.findByText("Saved")`.'),
    pick('What does the page show after a click on Buy?', code`
<ErrorBoundary fallback={<p>Oh no</p>}>
  <button onClick={() => { throw new Error('Broken'); }}>
    Buy
  </button>
</ErrorBoundary>`,
      ['The button, as before', 'The text Oh no', 'The text Broken', 'An empty page'],
      'Error boundaries catch errors while React renders. An event handler runs later, so catch the error there and put it into state.'),
    pick('There is no error message on the page. What does the test do?', code`
test('shows no error', () => {
  render(<Form />);
  expect(screen.getByRole('alert')).toBeNull();
});`,
      ['It fails', 'It passes', 'It waits, then passes', 'It is skipped'],
      '`getBy` throws when it finds nothing, so `toBeNull` never gets its turn. `queryByRole` returns null instead.'),
  ],
};
