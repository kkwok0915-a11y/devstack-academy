import { react } from './lessons/helpers.js';

// The frame calls these pages the way Next.js does: a page can be an async function, and
// `params` is a promise. src/frame/next.js has the stand-ins for next/link and the others.
export const NEXTJS_BUILDS = {
  'nx-b1': react(
    'Write the frame around every page and the home page itself. `RootLayout` shows a `<header>` with the text `Trail Club`, then its `children` inside `<main>`, and a `<footer>`. `HomePage` shows the heading `Find your next walk`. Leave out `<html>` and `<body>` here, because this practice page already has them.',
    `// app/layout.tsx
export function RootLayout({ children }: { children: React.ReactNode }) {
  return children; // your code here
}

// app/page.tsx
export default function HomePage() {
  return null; // your code here
}`,
    '<RootLayout><HomePage /></RootLayout>',
    [
      ['The layout has a header, a main part and a footer', `await show(<RootLayout>Hi</RootLayout>); await find('header'); await find('main'); await find('footer'); await sees('Trail Club');`],
      ['Every page appears inside main', `await show(<RootLayout><p id="page">Any page</p></RootLayout>); check((await find('#page')).closest('main'), 'The page is not inside main');`],
      ['The home page has its heading', `await show(<HomePage />); equal((await find('h1')).textContent, 'Find your next walk', 'The heading');`],
      ['The home page does not repeat the header', `await show(<HomePage />); equal(all('header').length, 0, 'The number of headers in HomePage');`],
    ],
    `// app/layout.tsx
export function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header>Trail Club</header>
      <main>{children}</main>
      <footer>Made by walkers, for walkers</footer>
    </>
  );
}

// app/page.tsx
export default function HomePage() {
  return <h1>Find your next walk</h1>;
}`,
    'The layout gets the page as `children`. Put it between `<main>` and `</main>`. Everything that all pages share belongs in the layout, and not in the page.'
  ),

  'nx-1': react(
    'Write the page for `app/trails/[region]/[slug]/page.tsx`. For the address `/trails/hills/morialta`, it shows the heading `morialta` and the text `Region: hills`. Remember that `params` is a promise.',
    `type Props = {
  params: Promise<{ region: string; slug: string }>;
};

export default function TrailPage({ params }: Props) {
  return null; // your code here
}`,
    `<TrailPage params={Promise.resolve({ region: 'hills', slug: 'morialta' })} />`,
    [
      ['It shows the part of the address as the heading', `await show(<TrailPage params={Promise.resolve({ region: 'coast', slug: 'cape-willoughby' })} />); equal((await find('h1')).textContent, 'cape-willoughby', 'The heading');`],
      ['It shows the region', `await show(<TrailPage params={Promise.resolve({ region: 'coast', slug: 'x' })} />); await sees('Region: coast');`],
      ['It waits until the address is known', `await show(<TrailPage params={new Promise((r) => setTimeout(() => r({ region: 'north', slug: 'late' }), 150))} />); await sees('late');`],
    ],
    `type Props = {
  params: Promise<{ region: string; slug: string }>;
};

export default async function TrailPage({ params }: Props) {
  const { region, slug } = await params;
  return (
    <article>
      <h1>{slug}</h1>
      <p>Region: {region}</p>
    </article>
  );
}`,
    'A page may be an `async` function. Then you can write `const { region, slug } = await params;`.'
  ),

  'nx-b2': react(
    'Write a `TrailCard` with a photo and a link. Use `Image` and `Link` from Next.js. The photo is the prop `photo`, 400 wide and 240 high. Its description is `Photo of` and the name. The link shows the name and leads to `/trails/` and the `slug`. Also export `metadata` with the title `All trails`.',
    `// your imports here

export default function TrailCard({ name, slug, photo }) {
  return null; // your code here
}`,
    `<TrailCard
  name="Morialta"
  slug="morialta"
  photo="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='240'%3E%3Crect width='400' height='240' fill='%23bfe0e8'/%3E%3Cpath d='M0 240 140 70 250 190 310 130 400 240z' fill='%232c7a35'/%3E%3C/svg%3E"
/>`,
    [
      ['The link leads to the page of the trail', `await show(<TrailCard name="Mount Lofty" slug="lofty" photo="/a.jpg" />); const link = await find('a'); equal(link.getAttribute('href'), '/trails/lofty', 'The address'); await sees('Mount Lofty');`],
      ['The photo has a description', `await show(<TrailCard name="Mount Lofty" slug="lofty" photo="/a.jpg" />); equal((await find('img')).alt, 'Photo of Mount Lofty', 'The text in alt');`],
      ['The photo has its size, so nothing jumps while it loads', `await show(<TrailCard name="Mount Lofty" slug="lofty" photo="/a.jpg" />); const img = await find('img'); equal([img.getAttribute('width'), img.getAttribute('height')], ['400', '240'], 'Width and height');`],
      ['It uses the parts of Next.js', `equal([typeof Image, typeof Link], ['function', 'function'], 'Image and Link');`],
      ['The page has a title', `equal(metadata.title, 'All trails', 'metadata.title');`],
    ],
    `import Image from 'next/image';
import Link from 'next/link';

export const metadata = { title: 'All trails' };

export default function TrailCard({ name, slug, photo }) {
  return (
    <article>
      <Image src={photo} alt={\`Photo of \${name}\`} width={400} height={240} />
      <p>
        <Link href={\`/trails/\${slug}\`}>{name}</Link>
      </p>
    </article>
  );
}`,
    'Import them with `import Image from "next/image"` and `import Link from "next/link"`. `metadata` is an exported constant, not a part of the component.'
  ),

  'nx-2': react(
    'A page should stay on the server, and only the part that people click runs in the browser. Write `SaveButton` for the file `app/SaveButton.tsx`, with the line that makes it a Client Component. It says `Save`, and after a click `Saved`. It also calls `onSave`, if somebody passes it.',
    `// app/SaveButton.tsx

export function SaveButton({ onSave }) {
  return null; // your code here
}`,
    '<><h2>Morialta</h2><SaveButton /></>',
    [
      ['The file is marked for the browser', `const first = source.split('\\n').map((l) => l.trim()).find((l) => l && !l.startsWith('//')); check(/^['"]use client['"];?$/.test(first), 'The first line of code should be "use client". It is: ' + first);`],
      ['It changes after a click', `await show(<SaveButton />); await click('Save'); await button('Saved');`],
      ['It calls onSave once', `const onSave = spy(); await show(<SaveButton onSave={onSave} />); await click('Save'); equal(onSave.calls.length, 1, 'The number of calls');`],
    ],
    `// app/SaveButton.tsx
'use client';
import { useState } from 'react';

export function SaveButton({ onSave }) {
  const [saved, setSaved] = useState(false);

  function handleClick() {
    setSaved(true);
    onSave?.();
  }

  return <button onClick={handleClick}>{saved ? 'Saved' : 'Save'}</button>;
}`,
    '`"use client"` stands above the imports. `onSave?.()` calls the function only if there is one.'
  ),

  'nx-i1': react(
    'Write the page of a trail that loads its data itself. `getTrail(slug)` returns a promise of `{ name, km }`, or of `null` if there is no such trail. Show the name as a heading and `12 km`. For an unknown trail, show the not-found page of Next.js.',
    `import { notFound } from 'next/navigation';

// A small stand-in for your database
const trails = { morialta: { name: 'Morialta Falls', km: 7 } };
const getTrail = async (slug) => trails[slug] ?? null;

export default async function TrailPage({ params }) {
  return null; // your code here
}`,
    `<TrailPage params={Promise.resolve({ slug: 'morialta' })} />`,
    [
      ['It shows the trail', `trails.lofty = { name: 'Mount Lofty', km: 12 }; await show(<TrailPage params={Promise.resolve({ slug: 'lofty' })} />); equal((await find('h1')).textContent, 'Mount Lofty', 'The heading'); await sees('12 km');`],
      ['An unknown trail leads to the not-found page', `const stop = await stops(() => TrailPage({ params: Promise.resolve({ slug: 'nowhere' }) })); equal(stop.kind, 'not-found', 'What the page does');`],
    ],
    `import { notFound } from 'next/navigation';

// A small stand-in for your database
const trails = { morialta: { name: 'Morialta Falls', km: 7 } };
const getTrail = async (slug) => trails[slug] ?? null;

export default async function TrailPage({ params }) {
  const { slug } = await params;
  const trail = await getTrail(slug);
  if (!trail) notFound();

  return (
    <article>
      <h1>{trail.name}</h1>
      <p>{trail.km} km</p>
    </article>
  );
}`,
    'First wait for `params`, then for `getTrail(slug)`. Call `notFound()` before you use the trail. It stops the page, so you need no `return`.'
  ),

  'nx-3': react(
    'Write the Server Action `addReview(formData)`. It reads `text` and `stars` from the form. The text must not be empty, and the stars must be a whole number from 1 to 5. If something is wrong, return `{ error: "..." }` and save nothing. Otherwise add `{ text, stars, userId }` to `reviews`, and refresh the page `/reviews`. Only people who have signed in may write: `getUser()` returns a user or `null`.',
    `'use server';
import { revalidatePath } from 'next/cache';

// Stand-ins for the database and the sign-in
const reviews = [];
const session = { user: { id: 'mia' } };
const getUser = async () => session.user;

export async function addReview(formData) {
  // your code here
}`,
    `<form action={addReview}>
  <label>Review <input name="text" /></label>
  <label> Stars <input name="stars" type="number" defaultValue="5" /></label>
  <button>Send</button>
</form>`,
    [
      ['A good review is saved with the user', `const form = new FormData(); form.set('text', ' Lovely walk '); form.set('stars', '4'); await addReview(form); equal(reviews, [{ text: 'Lovely walk', stars: 4, userId: 'mia' }], 'The list of reviews');`],
      ['The page is refreshed', `const form = new FormData(); form.set('text', 'Nice'); form.set('stars', '5'); await addReview(form); equal(next.revalidated, ['/reviews'], 'The refreshed pages');`],
      ['An empty text is refused', `const form = new FormData(); form.set('text', '   '); form.set('stars', '5'); const result = await addReview(form); check(result?.error, 'It should return { error: ... }'); equal(reviews.length, 0, 'The number of reviews');`],
      ['Impossible stars are refused', `for (const stars of ['0', '6', '2.5', 'many', '']) { const form = new FormData(); form.set('text', 'Nice'); form.set('stars', stars); const result = await addReview(form); check(result?.error, 'Stars "' + stars + '" should be refused'); } equal(reviews.length, 0, 'The number of reviews');`],
      ['Nobody can write without signing in', `session.user = null; const form = new FormData(); form.set('text', 'Spam'); form.set('stars', '5'); let refused = false; try { refused = Boolean((await addReview(form))?.error); } catch { refused = true; } check(refused, 'It should return an error, or throw one'); equal(reviews.length, 0, 'The number of reviews');`],
    ],
    `'use server';
import { revalidatePath } from 'next/cache';

// Stand-ins for the database and the sign-in
const reviews = [];
const session = { user: { id: 'mia' } };
const getUser = async () => session.user;

export async function addReview(formData) {
  const user = await getUser();
  if (!user) return { error: 'Sign in first' };

  const text = String(formData.get('text') ?? '').trim();
  const stars = Number(formData.get('stars'));
  if (!text) return { error: 'Write a few words' };
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return { error: 'Choose 1 to 5 stars' };
  }

  reviews.push({ text, stars, userId: user.id });
  revalidatePath('/reviews');
}`,
    'Everything in a form arrives as text, so turn the stars into a number with `Number(...)`. `Number.isInteger()` is false for 2.5 and for "many". Take the user from `getUser()`, and never from the form.'
  ),

  'nx-4': react(
    'This page waits for the slow weather before it shows anything. Change `TrailPage` so that the heading appears at once. In the place of the weather, people see `Loading the weather` until it arrives.',
    `import { Suspense } from 'react';

const getWeather = () =>
  new Promise((done) => setTimeout(() => done('Sunny, 24 °C'), 700));

export default async function TrailPage() {
  const weather = await getWeather();
  return (
    <article>
      <h1>Morialta Falls</h1>
      <p>{weather}</p>
    </article>
  );
}`,
    '<TrailPage />',
    [
      ['The heading is there at once', `await show(<TrailPage />); check(text().includes('Morialta Falls'), 'After a moment, the page still shows: "' + text() + '"');`],
      ['People see that the weather is on its way', `await show(<TrailPage />); check(text().includes('Loading the weather'), 'After a moment, the page shows: "' + text() + '"');`],
      ['The weather arrives', `await show(<TrailPage />); await wait(800); await sees('Sunny, 24 °C'); await hides('Loading the weather');`],
    ],
    `import { Suspense } from 'react';

const getWeather = () =>
  new Promise((done) => setTimeout(() => done('Sunny, 24 °C'), 700));

async function Weather() {
  const weather = await getWeather();
  return <p>{weather}</p>;
}

export default function TrailPage() {
  return (
    <article>
      <h1>Morialta Falls</h1>
      <Suspense fallback={<p>Loading the weather</p>}>
        <Weather />
      </Suspense>
    </article>
  );
}`,
    'Move the waiting into a component of its own, such as `Weather`. Then put `<Suspense fallback={...}>` around it. The page itself no longer waits for anything.'
  ),

  'nx-5': react(
    'Write two functions for a shop. `getPrices()` returns the result of `loadPrices()`. Next.js should keep it for `hours`, under the tag `prices`. `changePrice(id, cents)` saves a new price with `savePrice(id, cents)`, and then makes sure that everybody sees it at once.',
    `import { cacheLife, cacheTag, updateTag } from 'next/cache';

// Stand-ins for the database
const prices = { tea: 450 };
const loadPrices = async () => ({ ...prices });
const savePrice = async (id, cents) => { prices[id] = cents; };

export async function getPrices() {
  // your code here
}

export async function changePrice(id, cents) {
  'use server';
  // your code here
}`,
    '<p>This exercise has nothing to look at. Run the tests.</p>',
    [
      ['getPrices returns the prices', `equal(await getPrices(), { tea: 450 }, 'The result');`],
      ['getPrices is marked for the cache', `check(/async function getPrices\\(\\)\\s*\\{\\s*['"]use cache['"]/.test(source), 'The first line inside getPrices should be "use cache"');`],
      ['It is kept for hours, under the tag "prices"', `await getPrices(); equal(next.cacheLife, 'hours', 'cacheLife'); equal(next.cacheTags, ['prices'], 'The tags');`],
      ['changePrice saves the price and refreshes the tag', `await changePrice('tea', 500); equal(prices.tea, 500, 'The new price'); equal(next.revalidated, ['prices'], 'The refreshed tags');`],
      ['The cache is refreshed only after the price is saved', `let saved = false; const old = prices.tea; const work = changePrice('tea', old + 1); check(next.revalidated.length === 0, 'The tag was refreshed before the price was saved. Did you forget await?'); await work;`],
    ],
    `import { cacheLife, cacheTag, updateTag } from 'next/cache';

// Stand-ins for the database
const prices = { tea: 450 };
const loadPrices = async () => ({ ...prices });
const savePrice = async (id, cents) => { prices[id] = cents; };

export async function getPrices() {
  'use cache';
  cacheLife('hours');
  cacheTag('prices');
  return loadPrices();
}

export async function changePrice(id, cents) {
  'use server';
  await savePrice(id, cents);
  updateTag('prices');
}`,
    '`"use cache"` is the first line of the function. Wait for `savePrice` with `await`, and refresh the tag after that. Otherwise the old price could be stored again.'
  ),

  'nx-a1': react(
    'A missing setting should stop the start of your site, and not surprise somebody a week later. Write `readSettings(env)`. It needs `DATABASE_URL` and `AUTH_SECRET`. If one or both are missing or empty, throw an error that names all of them. `SITE_URL` may be missing, and is then `http://localhost:3000`. Return `{ databaseUrl, authSecret, siteUrl }`.',
    `export function readSettings(env) {
  // your code here
}`,
    '<p>This exercise has nothing to look at. Run the tests.</p>',
    [
      ['It returns all settings', `equal(readSettings({ DATABASE_URL: 'db', AUTH_SECRET: 's', SITE_URL: 'https://a.example' }), { databaseUrl: 'db', authSecret: 's', siteUrl: 'https://a.example' }, 'The settings');`],
      ['The address of the site has a default', `equal(readSettings({ DATABASE_URL: 'db', AUTH_SECRET: 's' }).siteUrl, 'http://localhost:3000', 'siteUrl');`],
      ['The error names everything that is missing', `let message = ''; try { readSettings({}); } catch (error) { message = error.message; } check(message.includes('DATABASE_URL') && message.includes('AUTH_SECRET'), 'The message is: "' + message + '"');`],
      ['An empty value counts as missing', `let message = ''; try { readSettings({ DATABASE_URL: 'db', AUTH_SECRET: '' }); } catch (error) { message = error.message; } check(message.includes('AUTH_SECRET') && !message.includes('DATABASE_URL'), 'The message is: "' + message + '"');`],
      ['The error does not contain a secret', `let message = ''; try { readSettings({ AUTH_SECRET: 'top-secret-value' }); } catch (error) { message = error.message; } check(message && !message.includes('top-secret-value'), 'The message is: "' + message + '"');`],
    ],
    `const REQUIRED = ['DATABASE_URL', 'AUTH_SECRET'];

export function readSettings(env) {
  const missing = REQUIRED.filter((name) => !env[name]);
  if (missing.length > 0) {
    throw new Error(\`Missing settings: \${missing.join(', ')}\`);
  }

  return {
    databaseUrl: env.DATABASE_URL,
    authSecret: env.AUTH_SECRET,
    siteUrl: env.SITE_URL ?? 'http://localhost:3000',
  };
}`,
    'Put the names into a list, and keep those without a value: `names.filter((name) => !env[name])`. Then throw a single error with `missing.join(", ")`.'
  ),

  'nx-6': react(
    'Write `proxy(request)` for a site with a members area. Without the cookie `session`, everything below `/members` leads to `/login`. The login page learns where the person wanted to go: `/login?next=/members/maps`. All other requests go on as usual.',
    `import { NextResponse } from 'next/server';

export function proxy(request) {
  // your code here
}

export const config = { matcher: ['/members/:path*'] };`,
    '<p>This exercise has nothing to look at. Run the tests.</p>',
    [
      ['Without a session, people get to the login page', `const answer = proxy(new NextRequest('https://trails.example/members')); check(answer.status >= 300 && answer.status < 400, 'The status is ' + answer.status); equal(new URL(answer.headers.get('location')).pathname, '/login', 'The address');`],
      ['The login page learns where they wanted to go', `const answer = proxy(new NextRequest('https://trails.example/members/maps')); equal(new URL(answer.headers.get('location')).searchParams.get('next'), '/members/maps', 'next');`],
      ['With a session, the request goes on', `const answer = proxy(new NextRequest('https://trails.example/members', { cookies: { session: 'abc' } })); check(!answer || answer.headers.get('x-middleware-next') === '1', 'The request was stopped');`],
      ['People stay on the same site', `const answer = proxy(new NextRequest('https://preview.example/members')); equal(new URL(answer.headers.get('location')).host, 'preview.example', 'The host');`],
    ],
    `import { NextResponse } from 'next/server';

export function proxy(request) {
  if (request.cookies.has('session')) return NextResponse.next();

  const login = new URL('/login', request.url);
  login.searchParams.set('next', request.nextUrl.pathname);
  return NextResponse.redirect(login);
}

export const config = { matcher: ['/members/:path*'] };`,
    '`new URL("/login", request.url)` keeps the host of the request. Add the wanted page with `url.searchParams.set("next", request.nextUrl.pathname)`.'
  ),

  'nx-7': react(
    'Split a shop page into a fixed part and two live parts. `Details` is the same for everybody, so it needs no waiting. `Stock` and `Recommended` load for each visitor, and one takes much longer than the other. Each live part gets a placeholder of its own, so that a slow one does not hold up a fast one: `Checking stock` and `Looking for ideas`.',
    `import { Suspense } from 'react';

const after = (ms, value) => new Promise((done) => setTimeout(() => done(value), ms));

function Details() {
  return <h1>Hiking boots</h1>;
}

async function Stock() {
  const count = await after(200, 3);
  return <p>{count} left in stock</p>;
}

async function Recommended() {
  const name = await after(900, 'Wool socks');
  return <p>Goes well with: {name}</p>;
}

export default function ProductPage() {
  return null; // your code here
}`,
    '<ProductPage />',
    [
      ['The fixed part is there at once', `await show(<ProductPage />); check(text().includes('Hiking boots'), 'After a moment, the page shows: "' + text() + '"');`],
      ['Both live parts have a placeholder', `await show(<ProductPage />); check(text().includes('Checking stock') && text().includes('Looking for ideas'), 'After a moment, the page shows: "' + text() + '"');`],
      ['The fast part does not wait for the slow one', `await show(<ProductPage />); await sees('3 left in stock'); check(text().includes('Looking for ideas'), 'The slow part should still be loading');`],
      ['In the end, everything is there', `await show(<ProductPage />); await wait(900); await sees('Goes well with: Wool socks'); await hides('Checking stock');`],
    ],
    `import { Suspense } from 'react';

const after = (ms, value) => new Promise((done) => setTimeout(() => done(value), ms));

function Details() {
  return <h1>Hiking boots</h1>;
}

async function Stock() {
  const count = await after(200, 3);
  return <p>{count} left in stock</p>;
}

async function Recommended() {
  const name = await after(900, 'Wool socks');
  return <p>Goes well with: {name}</p>;
}

export default function ProductPage() {
  return (
    <main>
      <Details />
      <Suspense fallback={<p>Checking stock</p>}>
        <Stock />
      </Suspense>
      <Suspense fallback={<p>Looking for ideas</p>}>
        <Recommended />
      </Suspense>
    </main>
  );
}`,
    'Use two `Suspense` elements, one for each live part. With a single one around both, the stock would have to wait for the ideas.'
  ),

  'nx-8': react(
    'Write `timed(name, work, report)`. It runs the async function `work`, and returns its result. Then it calls `report({ name, ms, ok })` with the time it took. If `work` fails, it also reports, with `ok: false`, and throws the same error again. This is what a tracing tool does around each step of a request.',
    `export async function timed(name, work, report) {
  // your code here
}`,
    '<p>This exercise has nothing to look at. Run the tests.</p>',
    [
      ['It returns the result of the work', `equal(await timed('load', async () => 42, () => {}), 42, 'The result');`],
      ['It reports the name and the time', `const report = spy(); await timed('load', () => wait(80), report); const [entry] = report.calls[0]; equal([entry.name, entry.ok], ['load', true], 'name and ok'); check(entry.ms >= 70 && entry.ms < 600, 'It should take about 80 ms, but it says ' + entry.ms);`],
      ['It reports a failure as well, once', `const report = spy(); try { await timed('save', async () => { throw new Error('full'); }, report); } catch { /* expected */ } equal(report.calls.length, 1, 'The number of reports'); equal(report.calls[0][0].ok, false, 'ok');`],
      ['The error still reaches the caller', `let message = null; try { await timed('save', async () => { throw new Error('full'); }, () => {}); } catch (error) { message = error.message; } equal(message, 'full', 'The error');`],
    ],
    `export async function timed(name, work, report) {
  const start = performance.now();
  let ok = false;
  try {
    const result = await work();
    ok = true;
    return result;
  } finally {
    report({ name, ms: performance.now() - start, ok });
  }
}`,
    '`finally` runs in both cases: after the `return`, and when an error passes through. Set `ok` to true only after `await work()`.'
  ),
};
