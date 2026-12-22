import { q, fill } from './helpers.js';

export const NEXTJS_LESSONS = [
  {
    id: 'nx-b1', trackId: 'nextjs', tier: 'Beginner', minutes: 8, order: 1,
    title: 'Create your first Next.js app',
    summary: 'See what Next.js adds to React, start a project and find your way around it.',
    read: [
      'React draws the user interface. It does not decide how pages get their addresses, how data is loaded, or how the app runs on a server. Next.js is a framework that adds these parts, so you can build a whole website. Finish the React track up to "Forms and sharing state" before you begin here.',
      { h: 'Start a project', p: 'Run `npx create-next-app@latest my-site` and accept the recommended settings. Then `cd my-site` and `npm run dev`. Open http://localhost:3000. The page updates whenever you save a file.' },
      { h: 'Find your way around', p: 'The `app` folder holds your pages. `app/page.tsx` is the home page, and `app/layout.tsx` is the frame around every page. The `public` folder holds images and other files that are served as they are. `next.config.ts` holds settings.' },
      { h: 'A word about TypeScript', p: 'The recommended setup uses TypeScript, which is JavaScript with types. `{ title: string }` says that title must be text. If you know Swift, this will feel familiar. Your editor warns you about mistakes before you run anything.' },
    ],
    code: `// app/layout.tsx: the frame around every page
import type { ReactNode } from 'react';
import './globals.css';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>My site</header>
        {children}
      </body>
    </html>
  );
}

// app/page.tsx: the home page at /
export default function HomePage() {
  return <h1>Hello from Next.js</h1>;
}`,
    notes: [
      ['{ children: ReactNode }', 'The type of the props. children can be anything React can show.'],
      ['<html lang="en">', 'The root layout must contain the html and body tags.'],
      ['export default', 'Next.js uses the default export of page.tsx as the page.'],
    ],
    keyPoints: ['React is a library for interfaces, and Next.js is a framework for whole apps.', '`npm run dev` is for working, `npm run build` and `npm start` run it as in production.', 'The root layout is required, and it wraps every page.'],
    mistake: 'Learning Next.js before React. Most of the confusing parts turn out to be React questions.',
    exercise: fill('Start a project and write its home page.', `# In the terminal
npx ⟦create-next-app⟧@latest my-site
cd my-site
npm run ⟦dev⟧

// app/⟦page⟧.tsx
export ⟦default⟧ function HomePage() {
  return <h1>My first page</h1>;
}`, 'The home page file has the same name as every other page file.'),
    questions: [
      q('Which file is the home page of an App Router project?', ['app/page.tsx', 'app/index.html', 'pages/home.tsx'], 'Each folder in `app` can have a `page.tsx`. The one at the top is the page at `/`.'),
      q('What does Next.js add on top of React?', ['Routing, data loading and server rendering', 'A new way to write components', 'A database'], 'You still write normal React components.'),
      q('Where do you put a logo that is served as it is?', ['In the public folder', 'In the app folder, next to page.tsx', 'In next.config.ts'], '`public/logo.png` is available at `/logo.png`.'),
    ],
  },
  {
    id: 'nx-b2', trackId: 'nextjs', tier: 'Beginner', minutes: 8, order: 3,
    title: 'Links, images and page titles',
    summary: 'Use the built-in parts that make a site fast and easy to find.',
    read: [
      'Next.js replaces a few HTML tags with better versions. Using them is one of the cheapest ways to make a site quick.',
      { h: 'Link', p: '`<Link href="/about">` moves between pages without a full reload, so the layout and its state stay in place. Next.js also starts loading linked pages before anyone clicks. Use a normal `<a>` only for links to other websites.' },
      { h: 'Image', p: 'Big images are the most common reason for slow pages. The `Image` component serves the right size for each screen, loads images only when they come close to the visible area, and reserves the space so the page does not jump. It needs a width and height, unless you import the image file directly.' },
      { h: 'Metadata', p: 'Export a `metadata` object from a page or layout to set the title and description that search engines and shared links show. For pages with changing content, export an async `generateMetadata` function instead.' },
    ],
    code: `// app/courses/page.tsx
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import cover from './cover.jpg';

export const metadata: Metadata = {
  title: 'Courses',
  description: 'Learn Swift, React, Next.js and GitHub.',
};

export default function CoursesPage() {
  return (
    <main>
      <h1>Courses</h1>
      <Image src={cover} alt="A desk with an open laptop" />
      <Link href="/courses/react">Start with React</Link>
    </main>
  );
}`,
    notes: [
      ["import cover from './cover.jpg'", 'Next.js reads the width and height from the file.'],
      ['alt=', 'Describes the image for people who cannot see it. Use alt="" for pure decoration.'],
      ['<Link href=', 'Moves to the page without a reload.'],
    ],
    keyPoints: ['Inside your site use `Link`. For other sites use `<a>`.', 'Every image needs a useful `alt` text.', 'Metadata works only in Server Components, not in files with "use client".'],
    mistake: 'Using `<a href="/about">` for your own pages. The browser reloads everything, and all state on the page is lost.',
    exercise: fill('Build an about page with a title, a photo and a link home.', `import ⟦Image⟧ from 'next/image';
import Link from '⟦next/link⟧';

export const ⟦metadata⟧ = { title: 'About us' };

export default function AboutPage() {
  return (
    <main>
      <Image src="/team.jpg" ⟦alt⟧="Our team" width={800} ⟦height⟧={500} />
      <Link ⟦href⟧="/">Home</Link>
    </main>
  );
}`, 'An image from the public folder needs both of its dimensions.'),
    questions: [
      q('Why use Link instead of an a tag inside your site?', ['It changes page without a full reload', 'It looks better', 'It works only without JavaScript'], 'Shared layouts stay in place, and pages can be loaded in advance.'),
      q('Why does Image need a width and height?', ['To reserve space so the page does not jump', 'To crop the image', 'To calculate the file name'], 'Next.js knows the shape before the file has arrived.'),
      q('How do you set the browser tab title of a page?', ['Export a metadata object', 'Use a title component inside the h1', 'Edit public/title.txt'], 'For content that changes, export `generateMetadata` instead.'),
    ],
  },
  {
    id: 'nx-i1', trackId: 'nextjs', tier: 'Intermediate', minutes: 10, order: 5,
    title: 'Loading data and handling problems',
    summary: 'Fetch data right inside a component, and plan for waiting, missing and broken pages.',
    read: [
      'A Server Component can be an `async` function. You write `await` in the component itself, with no effect, no loading state and no extra API route. The code runs on the server, so it can also talk directly to a database.',
      { h: 'Special files for each state', p: 'Put `loading.tsx` next to a page to show something while its data loads. `error.tsx` appears when something throws, and it must be a Client Component because it offers a retry button. `not-found.tsx` appears when you call `notFound()`.' },
      { h: 'Load in parallel', p: 'Two awaits in a row take the sum of both times. If the requests are independent, start them together with `Promise.all`, or put each in its own component with its own `<Suspense>`.' },
      { h: 'Keep secrets on the server', p: 'Environment variables live in `.env.local`, which Git ignores. Only names that start with `NEXT_PUBLIC_` reach the browser. Everything with that prefix is visible to anyone, so never put a secret in one.' },
    ],
    code: `// app/courses/[slug]/page.tsx
import { notFound } from 'next/navigation';

async function getCourse(slug: string) {
  const res = await fetch(\`https://api.example.com/courses/\${slug}\`, {
    headers: { Authorization: \`Bearer \${process.env.API_KEY}\` },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Could not load the course');
  return res.json();
}

export default async function CoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();
  return <h1>{course.title}</h1>;
}

// app/courses/[slug]/loading.tsx
export default function Loading() {
  return <p>Loading course…</p>;
}`,
    notes: [
      ['process.env.API_KEY', 'Read on the server only. It never reaches the browser.'],
      ['throw new Error', 'Shows the closest error.tsx.'],
      ['notFound()', 'Stops rendering and shows the closest not-found.tsx.'],
      ['await params', 'Route parameters arrive as a promise.'],
    ],
    keyPoints: ['Fetch data in the component that needs it.', 'Missing and broken are different cases. Use `notFound()` for one and throw for the other.', 'With Cache Components turned on, data that is not cached must sit below a `<Suspense>` or `loading.tsx`.'],
    mistake: 'Calling your own API route from a Server Component. You are already on the server, so call the function directly and save a network trip.',
    exercise: fill('Load a product page, or show the not-found page.', `import { ⟦notFound⟧ } from 'next/navigation';

export default ⟦async⟧ function ProductPage({ params }) {
  const { id } = ⟦await⟧ params;
  const [product, reviews] = await Promise.⟦all⟧([
    getProduct(id),
    getReviews(id),
  ]);

  if (⟦!⟧product) notFound();
  return <h1>{product.name} ({reviews.length} reviews)</h1>;
}`, 'Both requests should start at the same time.'),
    questions: [
      q('Which file shows a message while a page loads its data?', ['loading.tsx', 'wait.tsx', 'suspense.tsx'], 'Next.js wraps the page in a Suspense boundary with this file as the fallback.'),
      q('Which variable can be read in the browser?', ['NEXT_PUBLIC_MAP_KEY', 'DATABASE_URL', 'API_SECRET'], 'Only names with the `NEXT_PUBLIC_` prefix are included in browser code.'),
      q('Why must error.tsx be a Client Component?', ['It handles errors in the browser and offers a retry', 'It needs access to the database', 'All special files must be'], 'Error boundaries and click handlers run in the browser.'),
    ],
  },
  {
    id: 'nx-a1', trackId: 'nextjs', tier: 'Advanced', minutes: 9, order: 9, lang: 'bash',
    title: 'Deploy your app',
    summary: 'Get your project online, with a preview for every change and secrets in the right place.',
    read: [
      'A project becomes real when other people can open it. Connect your GitHub repository to a host, and each push to `main` updates the live site.',
      { h: 'Check it first', p: 'Run `npm run build` on your own computer. It checks types, prepares the pages and shows which ones are static and which are rendered on request. Fix every error here, because the host runs the same command.' },
      { h: 'Vercel, or your own server', p: 'Vercel makes Next.js and needs almost no setup: import the repository, add your environment variables and deploy. You can also run the app on any server with Node.js, or in Docker, by using `next build` and `next start`.' },
      { h: 'Preview, then release', p: 'With a host such as Vercel, every pull request gets its own address. Open it on your phone and send it to a friend before you merge. If a release goes wrong, go back to the last working deployment first, and look for the cause afterwards.' },
    ],
    code: `# 1. Build it the way the host will
npm run build
npm start                 # try the real version on localhost:3000

# 2. Put it on GitHub
git add .
git commit -m "Prepare first release"
git push

# 3. Settings to add on the host (never commit these)
# DATABASE_URL=postgres://...
# NEXT_PUBLIC_SITE_URL=https://my-site.com`,
    notes: [
      ['npm start', 'Runs the production build. It behaves differently from dev, so test it.'],
      ['DATABASE_URL', 'Add it in the settings of your host, separately for preview and production.'],
    ],
    keyPoints: ['If it does not build on your computer, it will not build on the host.', 'Use different databases for preview and production.', 'Change to an environment variable? Deploy again, because public ones are built into the code.'],
    mistake: 'Testing only with `npm run dev`. Caching and static pages behave differently in production.',
    exercise: fill('Prepare and publish a release.', `# Create the production version
npm run ⟦build⟧

# Run that version locally
npm ⟦start¦run start⟧

# A file for local secrets that Git ignores
.env.⟦local⟧

# A value that the browser is allowed to see
⟦NEXT_PUBLIC_⟧SITE_URL=https://my-site.com`, 'The last blank is a prefix that ends with an underscore.'),
    questions: [
      q('Your site works with npm run dev but fails on the host. What do you try first?', ['npm run build on your own computer', 'A different browser', 'Deleting the repository'], 'The host runs the build, so you will usually see the same error locally.'),
      q('Where do production secrets belong?', ['In the environment settings of the host', 'In a committed .env file', 'In a NEXT_PUBLIC_ variable'], 'Keep them out of Git and out of browser code.'),
      q('A release breaks the site. What is the best first step?', ['Go back to the last working deployment', 'Fix the bug directly on the server', 'Wait for users to report details'], 'Restore the service first, then find the cause without pressure.'),
    ],
  },
];
