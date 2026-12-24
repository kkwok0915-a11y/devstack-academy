import { code, line, pick, typed } from './kinds.js';

export const NEXTJS_EXAM = {
  'nx-b1': [
    pick('What does the address /shop/price show?', code`
app/
  layout.tsx
  page.tsx
  shop/
    page.tsx
    price.tsx
    [id]/
      page.tsx`,
      ['The page in [id]', 'The component price.tsx', 'The page in shop', 'A 404 page'],
      'Only `page.tsx` becomes an address, so price.tsx plays no role. But `[id]` fits every word, and here the id is "price".', 'text'),
  ],
  'nx-1': [
    line('The page says that there is no such product, for every address. Which line is wrong?', code`
export default async function Page({ params }) {
  const { id } = params; «
  const product = await getProduct(id);
  if (!product) return <p>No such product</p>;
  return <h1>{product.name}</h1>;
}`,
      '`params` is a promise. Without `await`, the id is `undefined`.'),
    typed('Which address belongs to this file?', code`
app/(shop)/_parts/header.tsx
app/(shop)/layout.tsx
app/(shop)/cart/page.tsx      <-- this one`,
      ['/cart', 'cart'],
      'A folder in round brackets only groups files. It is not part of the address.', 'text'),
  ],
  'nx-b2': [
    pick('What happens during `npm run build`?', code`
'use client';
import { useState } from 'react';

export const metadata = { title: 'Shop' };

export default function Page() {
  const [open, setOpen] = useState(false);
  return <button onClick={() => setOpen(!open)}>Menu</button>;
}`,
      ['It fails', 'It works, with the title Shop', 'It works, without a title', 'It asks for a layout'],
      'Metadata works only in Server Components. Keep the page on the server, and move the button into a file of its own.'),
  ],
  'nx-2': [
    pick('The site runs in production, and somebody opens it. Where do the two words appear?', code`
// app/page.tsx
import Counter from './counter';
export default function Page() {
  console.log('page');
  return <Counter />;
}

// app/counter.tsx
'use client';
export default function Counter() {
  console.log('counter');
  return <button>0</button>;
}`,
      ['page: server. counter: server and browser', 'page: server. counter: only the browser', 'page: browser. counter: only the browser', 'page: server. counter: only the server'],
      'Client Components run on the server too, because it writes the first HTML. Then they run again in the browser. This surprises many people.'),
    line('The build fails with "Event handlers cannot be passed". Which line does not belong into a Server Component?', code`
export default async function Page() {
  const items = await getItems();
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id} onClick={() => alert(item.name)}> «
          {item.name}
        </li>
      ))}
    </ul>
  );
}`,
      'A click happens in the browser, and this component runs only on the server. Put the clickable part into a Client Component.'),
    pick('`Profile` starts with "use client" and shows only the name. Can a visitor find the hash?', code`
export default async function Page() {
  // { name: 'Mia', email: '…', passwordHash: '…' }
  const user = await db.user.findCurrent();
  return <Profile user={user} />;
}`,
      ['Yes, all props go to the browser', 'Yes, but only if Profile prints it', 'No, the page runs on the server', 'No, Next.js removes unused props'],
      'Everything that you pass to a Client Component is written into the page. Pass only what it needs: `name={user.name}`.'),
  ],
  'nx-i1': [
    pick('The note does not exist. What do people see?', code`
export default async function Page({ params }) {
  const { id } = await params;
  try {
    const note = await getNote(id);
    if (!note) notFound();
    return <h1>{note.title}</h1>;
  } catch {
    return <p>Something went wrong</p>;
  }
}`,
      ['Something went wrong', 'The page not-found.tsx', 'The page error.tsx', 'An empty heading'],
      '`notFound()` works by throwing, and your own `catch` catches it. Call it outside of the `try`.'),
    typed('How many seconds does it take until all three are there?', code`
const user = await getUser(id);   // 1 second
const [orders, news] = await Promise.all([
  getOrders(user),                // 2 seconds
  getNews(),                      // 3 seconds
]);`,
      ['4', '4 seconds'],
      'The user comes first, because the orders need it. The other two run side by side, so only the slower one counts: 1 + 3.'),
  ],
  'nx-3': [
    pick('Only admins see the delete button. Can a visitor delete notes?', code`
'use server';

export async function deleteNote(id) {
  await db.note.delete({ where: { id } });
  revalidatePath('/notes');
}`,
      ['Yes, with a request of their own', 'Yes, but only their own notes', 'No, the button is hidden', 'No, actions are private'],
      'A Server Action is an address that everybody can call. Check inside the action who is asking.'),
    pick('Saving works. What does the form show?', code`
export async function save(previous, formData) {
  try {
    await db.note.create({ data: { title: formData.get('title') } });
    redirect('/notes');
  } catch {
    return { error: 'Could not save' };
  }
}`,
      ['Could not save', 'The list of notes', 'Nothing, it stays empty', 'The page error.tsx'],
      '`redirect()` works by throwing, so it lands in your `catch`. Put it below the `try`.'),
  ],
  'nx-4': [
    typed('After how many seconds does the price appear?', code`
<Suspense fallback={<p>Loading</p>}>
  <Price />    {/* needs 1 second */}
  <Reviews />  {/* needs 4 seconds */}
</Suspense>`,
      ['4', '4 seconds'],
      'A boundary shows its content only when all of it is ready. Give the reviews a boundary of their own.'),
    pick('What do people see in the first three seconds? There is no loading.tsx.', code`
export default async function Page() {
  const reviews = await getReviews(); // 4 seconds
  return (
    <>
      <h1>Shop</h1>
      <Suspense fallback={<p>Loading</p>}>
        <Reviews items={reviews} />
      </Suspense>
    </>
  );
}`,
      ['Nothing of this page', 'The heading and Loading', 'Only the heading', 'Only Loading'],
      'The page itself waits, above the boundary. Load the data inside of `Reviews`, and the heading appears at once.'),
  ],
  'nx-5': [
    line('Next.js refuses this function. Which line is not allowed here?', code`
async function getCart() {
  'use cache';
  const session = (await cookies()).get('session'); «
  const cart = await db.cart.find(session.value);
  return cart.items;
}`,
      'A cached function is shared by many requests, so it cannot read the cookies of one person. Read them outside, and pass the value in.'),
    typed('How many times does `load` run?', code`
async function getPrices(currency) {
  'use cache';
  return load(currency);
}

await getPrices('EUR');
await getPrices('AUD');
await getPrices('EUR');`,
      ['2', 'two', 'twice'],
      'The arguments are part of the key. EUR and AUD are two entries, and the third call finds the first one.'),
    pick('A product was added. The list that opens next does not contain it. Which change helps?', code`
'use server';

export async function addProduct(formData) {
  await db.product.create({ data: { name: formData.get('name') } });
  revalidateTag('products', 'max');
  redirect('/products');
}`,
      ["updateTag('products') instead", "revalidateTag('products') twice", 'redirect before revalidateTag', "'use cache' in addProduct"],
      '`revalidateTag` with "max" still serves the old list while it makes a new one. `updateTag` throws it away at once, so people see their own change.'),
  ],
  'nx-a1': [
    typed('SHOP_SECRET is set on the server. What does the page show after it has loaded?', code`
'use client';
import { useEffect, useState } from 'react';

export default function Pay() {
  const [text, setText] = useState('');
  useEffect(() => setText(typeof process.env.SHOP_SECRET), []);
  return <p>{text}</p>;
}`,
      'undefined',
      'The effect runs in the browser, and only names with `NEXT_PUBLIC_` arrive there. That protects you.'),
  ],
  'nx-6': [
    pick('Which address does the proxy not see?', code`
export function proxy(request) {
  const isSignedIn = request.cookies.has('session');
  if (isSignedIn) return NextResponse.next();
  return NextResponse.redirect(new URL('/login', request.url));
}

export const config = { matcher: ['/admin'] };`,
      ['/admin/users', '/admin?tab=users', '/admin', 'It sees all three'],
      "`/admin` fits only this one address. For everything below it, write `'/admin/:path*'`."),
    pick('There is no matcher. Somebody without a session opens /login. What happens?', code`
export function proxy(request) {
  if (!request.cookies.has('session')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();
}`,
      ['An endless redirect', 'The login page appears', 'The home page appears', 'An empty page appears'],
      'The proxy also runs for /login, and it sends people to /login again. After some rounds, the browser gives up. Leave this address out.'),
  ],
  'nx-7': [
    line('The build complains about data outside of <Suspense>. Cache Components are on. Which line is it?', code`
export default async function Page() {
  const name = (await cookies()).get('name')?.value; «
  return (
    <>
      <h1>Hello {name}</h1>
      <Suspense fallback={<p>Loading</p>}>
        <Orders />
      </Suspense>
    </>
  );
}`,
      'Reading a cookie at the top makes the whole page wait for the request. Put the greeting into a component of its own, below a boundary.'),
    pick('Cache Components are on. What is in the static shell that everybody gets at once?', code`
<h1>Shop</h1>
<Products />           {/* 'use cache' */}
<Suspense fallback={<p>Your cart</p>}>
  <Cart />             {/* reads a cookie */}
</Suspense>`,
      ['Heading, products and "Your cart"', 'Heading and products, without a cart', 'Only the heading, and nothing else', 'Everything, with the first cart'],
      'The shell holds everything that is the same for all people, and the fallbacks for the rest. The real cart follows for each person.'),
  ],
  'nx-8': [
    line('Some spans never arrive in the tool. Which line leaves the function too early?', code`
return tracer.startActiveSpan('load-cart', async (span) => {
  const cart = await loadCart(id);
  if (!cart) return null; «
  span.setAttribute('cart.items', cart.items.length);
  span.end();
  return cart;
});`,
      'A span is only sent after `end()`. Put `span.end()` into a `finally`, and it runs in every case.'),
    pick('What do you improve first?', code`
GET /shop              1200 ms
  render               1180 ms
    getUser              40 ms
    getProducts         900 ms
      db.query (x 30)   870 ms
    getNews             200 ms`,
      ['One query instead of 30', 'The query for the user', 'A cache for the news', 'The rendering in React'],
      'The 30 queries take 870 of 1200 milliseconds. `render` looks large, but it contains everything below it.', 'text'),
    pick('How often does `register` run?', code`
// instrumentation.ts
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./tracing-node');
  }
}`,
      ['Once for each server that starts', 'Once for every request', 'Once for every page', 'Once, during the build'],
      'Next.js calls it when a server instance starts, before the first request. So it is the right place to switch on tracing.'),
  ],
};
