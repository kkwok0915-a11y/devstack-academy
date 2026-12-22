import { q, fill, js, terminal } from './helpers.js';

const raw = String.raw;

// Additions to the core lessons, keyed by lesson id: the reason behind the answer to
// the core question (why), code notes, a common mistake, practice and more questions.
export const EXTRAS = {
  // ---------------- SwiftUI ----------------
  'sw-1': {
    why: 'Each modifier wraps the view before it. With the padding first, the background covers the padded view. The other way round, the padding stays outside the blue box.',
    notes: [
      ['var body: some View', 'Every view has a body. It describes what is on screen.'],
      ['HStack(spacing: 12)', 'Puts the icon, the text and the free space side by side.'],
      ['.foregroundStyle(.secondary)', 'A softer text colour that adapts to dark mode by itself.'],
      ['.background(.ultraThinMaterial', 'Comes after padding, so the background covers the padding too.'],
    ],
    mistake: 'Setting fixed widths and heights to line things up. They break with larger text sizes and on other screens. Use stacks, spacing and `Spacer()` instead.',
    exercise: fill('Lay out a title above a row with an icon and a price.', raw`struct ProductRow: ⟦View⟧ {
  var ⟦body⟧: some View {
    ⟦VStack⟧(alignment: .leading) {
      Text("Green tea").font(.headline)
      ⟦HStack⟧ {
        Image(systemName: "leaf")
        ⟦Spacer⟧()
        Text("$4.50")
      }
    }
    .padding()
  }
}`, 'V is for vertical, H is for horizontal. One view pushes the icon and price apart.'),
    questions: [
      q('Which container places views on top of each other?', ['ZStack', 'VStack', 'HStack'], 'Z is the axis that points towards you, so views are layered.'),
      q('What does Spacer() do inside an HStack?', ['Takes up the free width and pushes views apart', 'Adds exactly 8 points of space', 'Hides the views next to it'], 'It grows along the direction of the stack.'),
    ],
  },
  'sw-2': {
    why: 'The dollar sign turns a state property into a binding, which lets a child view read and change the value.',
    notes: [
      ['@State private var count', 'SwiftUI stores this value and redraws the view when it changes.'],
      ['StepperButton(value: $count)', 'The dollar sign passes a binding, so the child can change the value.'],
      ['@Binding var value: Int', 'A connection to state that lives in the parent.'],
    ],
    mistake: 'Filling `@State` from a parent and expecting it to follow later changes. State is set once, when the view first appears. Use a `@Binding` or a plain property when the parent owns the value.',
    exercise: fill('Connect a switch in a child view to state in its parent.', raw`struct SettingsView: View {
  ⟦@State⟧ private var soundOn = true

  var body: some View {
    SoundRow(isOn: ⟦$⟧soundOn)
  }
}

struct SoundRow: View {
  ⟦@Binding⟧ var isOn: Bool

  var body: some View {
    Toggle("Sound", isOn: ⟦$isOn⟧)
  }
}`, 'The owner uses one property wrapper and the borrower uses another. Toggle needs a binding too.'),
    questions: [
      q('Which view should declare the @State for a value that parent and child both use?', ['The parent, which owns the value', 'The child, which shows the value', 'Both, so that each has its own copy'], 'The child receives a binding, so there is only one source of truth.'),
      q('Why can you not write `count += 1` in a plain `var` property of a View?', ['Views are structs, and body cannot change them', 'Int cannot be changed', 'You need a class for numbers'], '`@State` moves the storage outside the struct, so SwiftUI can change it and redraw.'),
    ],
  },
  'sw-3': {
    why: 'With ObservableObject, any change to a published property redraws every view that observes the object. @Observable tracks what each view really reads.',
    notes: [
      ['@Observable', 'Lets SwiftUI track every property of the class.'],
      ['var totalCount: Int', 'Calculated from items, so changes to items count as well.'],
      ['let store: CartStore', 'A plain property is enough to read a store that another view owns.'],
    ],
    mistake: 'Writing `let store = CartStore()` inside a view. SwiftUI recreates views often, and the data would be lost each time. The view that creates the store should own it with `@State`.',
    exercise: fill('Create a shared store and own it in a view.', raw`⟦@Observable⟧
final ⟦class⟧ TimerStore {
  var seconds = 0
}

struct TimerScreen: View {
  ⟦@State⟧ private var store = TimerStore()

  var body: some View {
    Text("\(store.⟦seconds⟧)")
  }
}`, 'The view that creates the store owns it, just like any other local state.'),
    questions: [
      q('A view only reads `store.name`. What happens when `store.age` changes?', ['The view is not redrawn', 'The view is redrawn', 'The app crashes'], 'Observation tracks exactly which properties each body reads.'),
      q('You need a binding to a property of an @Observable object that was passed in. What do you use?', ['@Bindable', '@StateObject', '@Published'], '`@Bindable var store: Store` lets you write `$store.name`.'),
    ],
  },
  'sw-4': {
    why: 'SwiftUI has to tell route values apart to know which screens are open, and Hashable makes that possible.',
    notes: [
      ['enum Route: Hashable', 'Lists every screen that can be opened.'],
      ['NavigationStack(path: $path)', 'The stack always shows what is in the array.'],
      ['path.append(.settings)', 'Opening a screen means adding a value.'],
      ['.navigationDestination(for: Route.self)', 'One place that turns each route into a view.'],
    ],
    mistake: 'Putting `.navigationDestination` inside a `List` or another lazy container. It might not be loaded when it is needed. Attach it outside the list.',
    exercise: fill('Open a detail screen from code.', raw`enum Route: ⟦Hashable⟧ { case detail(id: Int) }

struct Home: View {
  @State private var path: [Route] = []

  var body: some View {
    ⟦NavigationStack⟧(path: ⟦$path⟧) {
      Button("Open") { path.⟦append⟧(.detail(id: 7)) }
        .⟦navigationDestination⟧(for: Route.self) { route in
          switch route {
          case .detail(let id): Text("Item \(id)")
          }
        }
    }
  }
}`, 'Pushing a screen means adding a value to the path.'),
    questions: [
      q('How do you return to the first screen from anywhere?', ['Empty the path array', 'Call dismiss() once', 'Create a new NavigationStack'], 'The path is the list of open screens, so an empty path means the root.'),
      q('Why keep routes as data in an array?', ['You can restore them and open deep links', 'It uses less memory than views', 'SwiftUI does not support links'], 'You can build the same array from a URL or from saved state.'),
    ],
  },
  'sw-5': {
    why: 'The old task no longer matches the current value, so SwiftUI cancels it and starts again with the new one.',
    notes: [
      ['.searchable(text: $query)', 'Adds a search field and keeps query up to date.'],
      ['.task(id: query)', 'Starts again whenever query changes, and cancels the last run.'],
      ['Task.sleep(for: .milliseconds(300))', 'Waits for a short pause in typing. Cancelling ends the wait early.'],
      ['guard !Task.isCancelled', 'Stops an old search from replacing newer results.'],
    ],
    mistake: 'Showing every error to the user. A cancelled request also throws an error, and that is not a problem anyone needs to see.',
    exercise: fill('Load articles when the screen appears, and again when the topic changes.', raw`struct NewsView: View {
  let topic: String
  @State private var articles: [String] = []

  var body: some View {
    List(articles, id: \.self) { Text($0) }
      .⟦task⟧(⟦id⟧: topic) {
        let result = ⟦await⟧ loadArticles(topic)
        guard !Task.⟦isCancelled⟧ else { return }
        articles = result
      }
  }
}`, 'Check that the work is still wanted before you show the result.'),
    questions: [
      q('Why is .task better than starting a Task in onAppear?', ['It is cancelled when the view goes away', 'It runs before the view is created', 'It can run code without using await'], 'SwiftUI ties the life of the task to the life of the view.'),
      q('How does a sleep of 300 ms in `.task(id: query)` reduce requests while typing?', ['Each key press cancels the previous wait', 'It blocks the keyboard', 'It merges all requests into one'], 'Only the last query survives long enough to send its request.'),
    ],
  },
  'sw-6': {
    why: 'First you report the size of the container, and then you place each subview inside it.',
    notes: [
      ['func sizeThatFits', 'Step one: tell the parent how much room the row needs.'],
      ['$0.sizeThatFits(.unspecified).width', 'Asks each child for its ideal width.'],
      ['func placeSubviews', 'Step two: put every child in its position.'],
      ['bounds.minX + w * CGFloat(i)', 'Each child starts one column further to the right.'],
    ],
    mistake: 'Reaching for a custom layout too early. Stacks, `Grid` and `ViewThatFits` solve most cases with far less code.',
    exercise: fill('Complete a layout that stacks views vertically.', raw`struct SimpleColumn: ⟦Layout⟧ {
  func ⟦sizeThatFits⟧(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    let sizes = subviews.map { $0.sizeThatFits(.unspecified) }
    return CGSize(width: sizes.map(\.width).max() ?? 0,
                  height: sizes.map(\.height).reduce(0, +))
  }

  func ⟦placeSubviews⟧(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    var y = bounds.⟦minY⟧
    for view in subviews {
      view.⟦place⟧(at: CGPoint(x: bounds.minX, y: y), proposal: .unspecified)
      y += view.sizeThatFits(.unspecified).height
    }
  }
}`, 'First report a size, then put each view in its spot, starting at the top edge.'),
    questions: [
      q('Who decides the final size of a view in SwiftUI?', ['The child, after the parent proposes a size', 'The parent, after it measures the child', 'The screen, depending on the device'], 'The parent proposes, the child chooses, and the parent places it.'),
      q('Why use bounds.minX instead of 0 when you place subviews?', ['The container may not start at 0', 'A CGFloat can never be exactly 0', 'It keeps the views on the right side'], 'The bounds are in the coordinates of the parent.'),
    ],
  },
  'sw-7': {
    why: 'Sendable is a promise, checked by the compiler, that sharing the value between tasks cannot cause a data race.',
    notes: [
      ['actor ImageCache', 'Only one task at a time can touch store.'],
      ['@MainActor', 'Everything in this class runs on the main thread, where the interface lives.'],
      ['data = await cache.get(url)', 'Waits for its turn with the actor, then carries on in the main actor.'],
    ],
    mistake: 'Silencing the compiler with `@unchecked Sendable`. That turns the check off, so a data race can come back without any warning. Use a struct or an actor instead.',
    exercise: fill('Protect shared state, and keep the view model on the main actor.', raw`⟦actor⟧ TokenStore {
  private var token: String?
  func save(_ value: String) { token = value }
  func current() -> String? { token }
}

⟦@MainActor⟧
@Observable
final class LoginModel {
  var isSignedIn = false
  private let store = TokenStore()

  func check() ⟦async⟧ {
    isSignedIn = ⟦await⟧ store.current() != nil
  }
}

struct User: ⟦Sendable⟧ { let name: String }`, 'The last one marks a value as safe to pass between tasks.'),
    questions: [
      q('Which type protects its state by letting in one task at a time?', ['actor', 'struct', 'enum'], 'Calls from outside must use `await`, because they may have to wait for their turn.'),
      q('Why put @MainActor on a view model?', ['The interface must be updated on the main thread', 'It makes network calls faster', 'It saves memory'], 'The compiler then checks that its state is only touched from the main actor.'),
    ],
  },
  'sw-8': {
    why: 'It prints the name of the property that changed. The underscore shows that it is only meant for debugging.',
    notes: [
      ['struct HeavyRow: View, Equatable', 'SwiftUI can compare two rows before it redraws one.'],
      ['nonisolated static func ==', 'nonisolated allows the comparison to run anywhere, which Swift 6 asks for here.'],
      ['Self._printChanges()', 'Prints what caused this redraw. Remove it before you release.'],
      ['.monospacedDigit()', 'All digits get the same width, so changing numbers do not jump.'],
    ],
    mistake: 'Guessing what is slow. Record with the SwiftUI template in Instruments first, because the slow part is often somewhere else.',
    exercise: fill('Find out why a row is redrawn, and let SwiftUI skip it.', raw`struct PriceRow: View, ⟦Equatable⟧ {
  let name: String
  let price: Double

  var body: some View {
    let _ = Self.⟦_printChanges⟧()
    HStack {
      Text(name)
      Text(price, format: .number)
    }
  }
}

struct PriceList: View {
  let rows: [PriceRow]
  var body: some View {
    ScrollView {
      ⟦LazyVStack⟧ {
        ForEach(rows, ⟦id⟧: \.name) { $0.equatable() }
      }
    }
  }
}`, 'For a long list, create rows only when they scroll into view.'),
    questions: [
      q('What is wrong with creating a DateFormatter inside body?', ['It is created again on every redraw', 'DateFormatter is not allowed in SwiftUI', 'It must be a struct'], 'Create expensive objects once and reuse them, or use `Text(date, format:)`.'),
      q('What should you test performance with?', ['A release build on a real device', 'The simulator in debug mode', 'Xcode previews'], 'Debug builds and the simulator do not behave like the phone in your hand.'),
    ],
  },

  // ---------------- Next.js ----------------
  'nx-1': {
    why: 'A layout stays in place while you move between the pages below it. A template looks similar, but it is created again each time.',
    notes: [
      ['// app/docs/[slug]/page.tsx', 'The folder in square brackets becomes a parameter.'],
      ['params: Promise<{ slug: string }>', 'The parameters arrive as a promise.'],
      ['const { slug } = await params', 'Wait for them, then take out slug.'],
    ],
    mistake: 'Naming a file after its page, such as `about.tsx`. Next.js only looks for `page.tsx`. Make a folder called `about` and put a `page.tsx` inside it.',
    exercise: fill('Create a page for /blog/[slug].', raw`// app/blog/⟦[slug]⟧/⟦page⟧.tsx
export default ⟦async⟧ function Post({
  params,
}: {
  params: ⟦Promise⟧<{ slug: string }>;
}) {
  const { slug } = ⟦await⟧ params;
  return <h1>{slug}</h1>;
}`, 'The folder name uses square brackets, and the parameters arrive later.'),
    questions: [
      q('Which address does `app/shop/cart/page.tsx` create?', ['/shop/cart', '/cart', '/shop/cart/page'], 'Folders become parts of the address. The file name does not appear.'),
      q('You add `app/shop/helpers.ts`. Can visitors open it?', ['No, only page and route files are public', 'Yes, at the address /shop/helpers', 'Yes, but only in development mode'], 'You can safely keep helper files next to your pages.'),
    ],
  },
  'nx-2': {
    why: 'They run on the server, and their code is not sent to the browser. Add `"use client"` only where you need interaction.',
    notes: [
      ["'use client';", 'This file, and everything it imports, also runs in the browser.'],
      ['{ initial }: { initial: number }', 'The server passes in the first value as a prop.'],
      ['useState(initial)', 'State only works in Client Components.'],
    ],
    mistake: 'Putting `"use client"` at the top of a whole page because one button needs it. Move the button into its own file and keep the page on the server.',
    exercise: fill('Keep the page on the server and only the button in the browser.', raw`// app/ui/CopyButton.tsx
⟦'use client'⟧;
import { useState } from 'react';

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = ⟦useState⟧(false);
  return (
    <button ⟦onClick⟧={() => { navigator.clipboard.writeText(text); setCopied(true); }}>
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

// app/page.tsx (no directive needed here)
import { ⟦CopyButton⟧ } from './ui/CopyButton';

export default async function Page() {
  const code = await getInviteCode();
  return <CopyButton text={code} />;
}`, 'The first line of the file is a text directive in quotes.'),
    questions: [
      q('Which component must be a Client Component?', ['One with an onClick handler', 'One that reads from a database', 'One that shows a heading'], 'Events, state and browser APIs need code in the browser.'),
      q('What can you pass from a Server Component to a Client Component?', ['Data that can be serialised, such as text, numbers and plain objects', 'Any value, including functions and class instances', 'Only text, so numbers must be converted first'], 'Props travel over the network. Server Actions are the exception for functions.'),
    ],
  },
  'nx-3': {
    why: 'Next.js creates an address for each action. Anyone can send a request to it, with any data they like.',
    notes: [
      ["'use server';", 'Forms can call every exported function in this file.'],
      ['formData: FormData', 'The values of all named inputs in the form.'],
      ['if (!title) throw', 'Never trust input. Check it on the server too.'],
      ["revalidatePath('/notes')", 'Makes the new note appear the next time the list is shown.'],
    ],
    mistake: 'Skipping the permission check because the button is hidden. Hidden is not protected. Check the user inside the action.',
    exercise: fill('Write a Server Action that adds a task.', raw`⟦'use server'⟧;
import { revalidatePath } from 'next/cache';
import { auth } from './auth';
import { db } from './db';

export ⟦async⟧ function addTask(formData: ⟦FormData⟧) {
  const user = await auth();
  if (!user) throw new Error('Sign in first');

  const title = String(formData.⟦get⟧('title') ?? '').trim();
  if (!title) return;

  await db.task.create({ data: { title, userId: user.id } });
  ⟦revalidatePath⟧('/tasks');
}`, 'After saving, tell Next.js that the page at /tasks is out of date.'),
    questions: [
      q('How do you connect a Server Action to a form?', ['<form action={addTask}>', '<form onSubmit="addTask">', '<form method={addTask}>'], 'Pass the function itself to the `action` attribute.'),
      q('The button is hidden from normal users. Is a delete action safe?', ['No, the action must check permissions itself', 'Yes, nobody can call it', 'Yes, if the button is disabled too'], 'Anyone can send a request to a Server Action, even without the button.'),
    ],
  },
  'nx-4': {
    why: 'Everything outside the boundary is sent straight away, and the slow part follows as soon as it is ready.',
    notes: [
      ['import { AnalyticsChart }', 'An async Server Component that loads its own data.'],
      ['<h1>Dashboard</h1>', 'Sent immediately, because it waits for nothing.'],
      ['<Suspense fallback=', 'Shown until the chart is ready. Then the chart takes its place.'],
    ],
    mistake: 'Using a fallback of a different size. The page jumps when the real content arrives. Give the fallback the same height.',
    exercise: fill('Let the page appear before the slow reviews arrive.', raw`import { ⟦Suspense⟧ } from 'react';

async function Reviews() {
  const reviews = await getReviews(); // slow
  return <p>{reviews.length} reviews</p>;
}

export default function Page() {
  return (
    <>
      <h1>Green tea</h1>
      <Suspense ⟦fallback⟧={<p>Loading reviews…</p>}>
        <⟦Reviews⟧ />
      </⟦Suspense⟧>
    </>
  );
}`, 'Wrap only the slow part, and say what to show in the meantime.'),
    questions: [
      q('Three slow widgets sit in one Suspense boundary. When do they appear?', ['Together, when the slowest is ready', 'One by one, as each becomes ready', 'Together, when the fastest is ready'], 'Give each its own boundary if they should appear separately.'),
      q('Where must the slow await be for Suspense to help?', ['Inside a component below the boundary', 'In the page component, above the boundary', 'In next.config.ts'], 'If the page itself waits, the boundary is not even rendered yet.'),
    ],
  },
  'nx-5': {
    why: '`updateTag` expires the data at once, so the next load is fresh. `cacheLife` only sets how long something may stay in the cache.',
    notes: [
      ["'use cache';", 'Next.js may reuse the result of this function.'],
      ["cacheLife('hours')", 'How long the result may be used. The built-in choices go from seconds to max.'],
      ["cacheTag('products')", 'A label that you can refresh later.'],
      ["updateTag('products')", 'Everything with this label is loaded fresh next time.'],
    ],
    mistake: 'Reading cookies inside a cached function. Next.js does not allow it, because the result would be shared between people. Read them outside, and pass the value in.',
    exercise: fill('Cache a list of articles for days, and refresh it when one is published.', raw`import { cacheLife, cacheTag, updateTag } from 'next/cache';

export async function getArticles() {
  ⟦'use cache'⟧;
  ⟦cacheLife⟧('days');
  ⟦cacheTag⟧('articles');
  return db.article.findMany();
}

export async function publish(id: string) {
  'use server';
  await db.article.publish(id);
  ⟦updateTag⟧(⟦'articles'⟧);
}`, 'The label you refresh has to match the label you gave the cached data.'),
    questions: [
      q("What does `revalidateTag('posts', 'max')` do?", ['Serves the old version while a new one is prepared', 'Makes every visitor wait for fresh data', 'Deletes the posts'], 'Use `updateTag` in a Server Action when people must see the change immediately.'),
      q('What should you never cache in a shared cache?', ["One user's private data without the user id in the key", 'A list of countries that rarely changes', 'A blog post that everyone can read'], 'Without the id in the key, one person could see data that belongs to another.'),
    ],
  },
  'nx-6': {
    why: 'Without a matcher, the proxy also runs for every image, script and stylesheet. That slows the site down for no benefit.',
    notes: [
      ["req.cookies.get('session')", 'Checks only that a cookie exists. It does not prove who the user is.'],
      ['NextResponse.redirect(', 'Sends the visitor to another page.'],
      ['NextResponse.next()', 'Carries on as normal.'],
      ["matcher: ['/dashboard/:path*']", 'Runs only for addresses that begin with /dashboard.'],
    ],
    mistake: 'Asking the database here. This code runs before every matching request, so it slows down every page.',
    exercise: fill('Send people without a session to the login page.', raw`// ⟦proxy⟧.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function ⟦proxy⟧(request: NextRequest) {
  if (!request.⟦cookies⟧.has('session')) {
    return NextResponse.⟦redirect⟧(new URL('/login', request.url));
  }
  return NextResponse.⟦next⟧();
}

export const config = { ⟦matcher⟧: ['/account/:path*'] };`, 'In Next.js 16 the file and the function share the same new name.'),
    questions: [
      q('What was proxy.ts called before Next.js 16?', ['middleware.ts', 'server.ts', 'gateway.ts'], 'Only the name of the file and function changed. The logic stays the same.'),
      q('Is a cookie check in the proxy enough to protect private data?', ['No, check the user again where the data is read', 'Yes, nothing can pass it', 'Yes, if the matcher covers all pages'], 'A cookie can exist and still be invalid. Verify it next to the data.'),
    ],
  },
  'nx-7': {
    why: 'The shell is prepared in advance and is the same for everyone. The personal parts are streamed into it afterwards.',
    notes: [
      ['<ProductDetails id={id} />', 'The same for everyone, so it can be prepared in advance.'],
      ['<Suspense fallback=', 'Marks the hole that is filled on each request.'],
      ['<LiveInventoryBadge id={id} />', 'Reads live data and arrives a moment later.'],
    ],
    mistake: 'Reading cookies at the top of the page. Then the whole page has to wait for the request. Read them in the small component that needs them.',
    exercise: fill('Turn on Cache Components and split a page into fixed and live parts.', raw`// next.config.ts
export default { ⟦cacheComponents⟧: true };

// app/product/page.tsx
async function Details() {
  ⟦'use cache'⟧;
  return <h1>{(await getProduct()).name}</h1>;
}

async function Stock() {
  return <p>{await getLiveStock()} left</p>;
}

export default function Page() {
  return (
    <>
      <⟦Details⟧ />
      <⟦Suspense⟧ fallback={<p>Checking stock…</p>}>
        <⟦Stock⟧ />
      </Suspense>
    </>
  );
}`, 'The live part goes inside the boundary, and the fixed part stays outside.'),
    questions: [
      q('Which part of a shop page belongs in a dynamic hole?', ['The number of items in your cart', 'The product description', 'The page footer'], 'It differs for each visitor and each request.'),
      q('What do visitors see while the dynamic part loads?', ['The fixed page with the fallback in place', 'A blank page until everything is ready', 'The page from the previous visit'], 'The shell is ready in advance, so it arrives immediately.'),
    ],
  },
  'nx-8': {
    why: 'Next.js looks for this file and calls its `register` function once when the server starts.',
    notes: [
      ['export async function register()', 'Next.js calls this once when the server starts.'],
      ["process.env.NEXT_RUNTIME === 'nodejs'", 'This SDK works only in Node.js, so skip it elsewhere.'],
      ["await import('@opentelemetry/sdk-node')", 'Loaded only when it is needed.'],
    ],
    mistake: 'Recording everything. Traces cost money and can contain personal data. Record a sample of the requests, and never put names or email addresses in a span.',
    exercise: fill('Start tracing when the server boots, but only in Node.js.', raw`// ⟦instrumentation⟧.ts
export async function ⟦register⟧() {
  if (process.env.⟦NEXT_RUNTIME⟧ === '⟦nodejs⟧') {
    await import('./tracing.node');
  }
}`, 'Next.js calls one function with a fixed name when the server starts.'),
    questions: [
      q('What does a trace show that a log line does not?', ['How long each step of one request took', 'The text of the error', 'The time of the request'], 'A trace is made of timed spans, so the slow step stands out.'),
      q('Why look at the 95th percentile instead of the average?', ['It shows how slow the app is for the unlucky users', 'It is always lower, so it looks better in a report', 'It shows the speed of the fastest requests'], 'A good average can hide that one in twenty requests is painfully slow.'),
    ],
  },

  // ---------------- GitHub ----------------
  'gh-1': {
    why: '`-c` stands for create. `git branch -d` deletes a branch, and `git reset --hard` throws changes away.',
    notes: [
      ['git switch -c feat/quiz-timer', 'Creates the branch and moves to it.'],
      ['git add src/QuizTimer.jsx', 'Stages only the file that belongs to this change.'],
      ['git push -u origin feat/quiz-timer', 'Sends the branch to GitHub, which then offers to open a pull request.'],
    ],
    mistake: 'Keeping a branch open for weeks. The longer it lives, the more `main` changes, and the harder the merge becomes. Merge small parts early.',
    exercise: terminal('Make a change on its own branch and send it to GitHub.', [
      ['Create and switch to a branch named feat/search', '^git (switch -c|switch --create|checkout -b) feat/search$', "Switched to a new branch 'feat/search'", 'git switch -c feat/search'],
      ['Stage search.js', '^git add (search\\.js|\\.|-A|--all)$', '', 'git add search.js'],
      ['Commit with a message that starts with a verb, such as "Add search box"', '^git commit -m ["\'](Add|Create|Build|Implement|Introduce)\\b.*["\']$', '[feat/search 7c1e2d0] Add search box\n 1 file changed, 24 insertions(+)', 'git commit -m "Add search box"'],
      ['Push the new branch and link it to origin', '^git push (-u|--set-upstream) origin feat/search$', "remote: Create a pull request for 'feat/search' on GitHub\n * [new branch]      feat/search -> feat/search", 'git push -u origin feat/search'],
    ]),
    questions: [
      q('What is a branch in Git?', ['A movable pointer to a commit', 'A full copy of the project folder', 'A separate repository'], 'That is why creating one is instant and costs almost nothing.'),
      q('What is the main purpose of a pull request?', ['To discuss and check changes before they are merged', 'To download the latest changes from the main branch', 'To keep a backup of a branch on GitHub'], 'Reviews and automatic checks happen there.'),
    ],
  },
  'gh-2': {
    why: 'It adds a new commit that undoes the old one, so the shared history is not rewritten.',
    notes: [
      ['git revert <commit-sha>', 'Replace the placeholder with the id of the commit. You find it with git log.'],
      ['git restore --staged index.html', 'Takes the file out of the next commit. Your edits stay.'],
    ],
    mistake: 'Running `git reset --hard` with uncommitted work. It throws away changes that were never committed, and Git cannot bring those back.',
    exercise: terminal('Undo two different mistakes safely.', [
      ['You staged notes.txt by accident. Unstage it, but keep your edits', '^git (restore --staged|reset( HEAD)?( --)?) notes\\.txt$', '', 'git restore --staged notes.txt'],
      ['Find the bad commit in the short history', '^git log --oneline$', 'a81c3f2 (HEAD -> main, origin/main) Change tax rate\n5d02b7e Add checkout page\n4f2a91c Add README', 'git log --oneline'],
      ['The tax commit a81c3f2 is already on GitHub. Undo it without rewriting history', '^git revert (a81c3f2|HEAD)( --no-edit)?$', '[main c93e7aa] Revert "Change tax rate"\n 1 file changed, 1 insertion(+), 1 deletion(-)', 'git revert a81c3f2'],
    ]),
    questions: [
      q('What does git revert do?', ['Adds a new commit that reverses an older one', 'Deletes the older commit from the history', 'Moves the branch back to the older commit'], 'History stays complete, so nobody else is affected.'),
      q('You ran `git reset --hard` and lost a local commit. Where do you look first?', ['git reflog', 'git stash list', 'The GitHub trash'], 'The reflog lists where your branch pointed recently, so you can usually get the commit back.'),
    ],
  },
  'gh-3': {
    why: 'It checks that the remote branch is still where you last saw it. If a teammate has pushed in the meantime, your push stops.',
    notes: [
      ['git fetch origin', 'Gets the newest main first, without touching your files.'],
      ['git rebase -i origin/main', 'Opens a list of your commits, and you choose what happens to each one.'],
      ['git push --force-with-lease', 'Needed because the rebase created new commits.'],
    ],
    mistake: 'Rebasing a branch that a teammate uses too. Their copy no longer fits yours. Agree on it first, or merge instead.',
    exercise: terminal('Tidy up your branch before asking for a review.', [
      ['Download the newest commits without changing your files', '^git fetch( origin)?$', 'From https://github.com/mia/my-site\n   4f2a91c..8bd03e1  main -> origin/main', 'git fetch origin'],
      ['Start an interactive rebase on top of origin/main', '^git rebase (-i|--interactive) origin/main$', 'pick 1a2b3c4 Add search box\nfixup 5d6e7f8 wip\nfixup 9a0b1c2 fix typo\n\nSuccessfully rebased and updated refs/heads/feat/search.', 'git rebase -i origin/main'],
      ['Push the rewritten branch in the safe way', '^git push --force-with-lease( origin feat/search)?$', ' + 9a0b1c2...e77f012 feat/search -> feat/search (forced update)', 'git push --force-with-lease'],
    ]),
    questions: [
      q('What does "fixup" do in an interactive rebase?', ['Joins the commit to the one above and drops its message', 'Fixes bugs automatically', 'Deletes the commit and its changes'], '"squash" does the same, but lets you combine the messages.'),
      q('When should you not rebase?', ['When others already work on top of those commits', 'When your branch has more than three commits', 'When you work alone'], 'Rebasing creates new commits, so other people would have to repair their branches.'),
    ],
  },
  'gh-4': {
    why: '`npm ci` installs exactly what the lockfile lists, and it fails if the lockfile and package.json do not match.',
    lang: 'yaml',
    notes: [
      ['on: [push, pull_request]', 'When the workflow runs.'],
      ['runs-on: ubuntu-latest', 'A fresh Linux machine for each run.'],
      ['uses: actions/checkout@v7', 'Downloads your code onto that machine.'],
      ['npm ci && npm run build', 'Installs the exact versions from the lockfile, then builds.'],
    ],
    mistake: 'Ignoring a red check because "it always fails". Once people stop trusting the checks, they protect nothing. Repair or remove unreliable tests.',
    exercise: fill('Write a workflow that tests every pull request.', raw`# .github/⟦workflows⟧/ci.yml
name: CI
⟦on⟧: [push, pull_request]

jobs:
  test:
    ⟦runs-on⟧: ubuntu-latest
    steps:
      - ⟦uses⟧: actions/checkout@v7
      - uses: actions/setup-node@v7
        with: { node-version: 24, cache: npm }
      - ⟦run⟧: npm ⟦ci⟧
      - run: npm test`, 'An action from someone else and a shell command of your own use two different keys.'),
    questions: [
      q('Where do GitHub Actions workflows live?', ['.github/workflows', 'actions/', 'package.json'], 'Each YAML file in that folder is one workflow.'),
      q('Why does almost every job begin with actions/checkout?', ['The runner starts empty and needs your code', 'The runner has to sign in to GitHub first', 'It installs the right version of Node.js'], 'Every job gets a fresh machine without your repository on it.'),
    ],
  },
  'gh-5': {
    why: 'Each step halves the number of commits that are left, and 2 to the power of 10 is 1,024.',
    notes: [
      ['git bisect good v2.4.0', 'A version you know worked.'],
      ['git bisect run npm test', 'Runs the tests at each step and decides by itself.'],
      ['git bisect reset', 'Takes you back to the branch you started on.'],
    ],
    mistake: 'Using a test that also fails for other reasons. Write a small script that checks only the bug you are looking for.',
    exercise: terminal('Find the commit that broke the app. Version v1.2 still worked.', [
      ['Start bisecting', '^git bisect start$', 'status: waiting for both good and bad commits', 'git bisect start'],
      ['Mark the current commit as broken', '^git bisect bad( HEAD)?$', 'status: waiting for good commit(s), bad commit known', 'git bisect bad'],
      ['Mark v1.2 as working', '^git bisect good v1\\.2$', 'Bisecting: 63 revisions left to test after this (roughly 6 steps)', 'git bisect good v1.2'],
      ['Let npm test decide for each commit', '^git bisect run npm (run )?test$', 'c4d5e6f is the first bad commit\n    Change date format', 'git bisect run npm test'],
      ['Go back to where you started', '^git bisect reset$', "Switched to branch 'main'", 'git bisect reset'],
    ]),
    questions: [
      q('What does `git bisect run` use to decide whether a commit is good?', ['The exit code of your command', 'The commit message', 'The date of the commit'], '0 means good. Most other codes mean bad, and 125 means skip.'),
      q('What makes bisect much more useful?', ['Small commits that each work on their own', 'Long commit messages with many details', 'One large commit at the end of each week'], 'If the guilty commit changes ten lines, you have almost found the bug.'),
    ],
  },
  'gh-6': {
    why: 'GitHub looks for a file named CODEOWNERS in the .github folder, the root folder and the docs folder.',
    lang: 'yaml',
    notes: [
      ['*               @org/platform-team', 'The default owner for every file.'],
      ['/src/security/', 'Everything in this folder needs the security team.'],
      ['/.github/', 'Protects the workflows, and this file too.'],
    ],
    mistake: 'Naming one person as the owner. When that person is on holiday, nothing can be merged. Use teams.',
    exercise: fill('Set owners for parts of a project.', raw`# .github/⟦CODEOWNERS⟧

# Everyone else's fallback comes first
⟦*⟧                 @acme/platform

# Payments need the payments team
/src/payments/    ⟦@acme/payments⟧

# All Markdown files anywhere
⟦*.md⟧              @acme/docs`, 'The team is written with an @, the organisation and the team name.'),
    questions: [
      q('Two CODEOWNERS rules match the same file. Which one counts?', ['The last matching rule', 'The first matching rule', 'Both rules'], 'That is why the general rule goes at the top and special ones below.'),
      q('What does a required status check do?', ['Blocks merging until the check passes', 'Runs the tests more often', 'Emails the author'], 'Set it in a ruleset for your main branch.'),
    ],
  },
  'gh-7': {
    why: '`workflow_call` makes a workflow reusable. The caller refers to it with `uses`.',
    lang: 'yaml',
    notes: [
      ['workflow_call', 'Lets other workflows call this one.'],
      ['node-version: { required: true, type: string }', 'A value that every caller has to pass in.'],
      ['matrix: { os:', 'Creates one job for each system in the list.'],
      ['runs-on: ${{ matrix.os }}', 'Each job runs on its own system from the matrix.'],
    ],
    mistake: 'Listing systems in the matrix but leaving `runs-on: ubuntu-latest`. Every job then runs on the same system, and the matrix tests nothing new.',
    exercise: fill('Call a shared workflow from another repository.', raw`# Shared repository: .github/workflows/test.yml
on:
  ⟦workflow_call⟧:
    ⟦inputs⟧:
      node: { required: true, type: string }

# Your project: .github/workflows/ci.yml
on: [push]
jobs:
  test:
    ⟦uses⟧: acme/workflows/.github/workflows/test.yml@v2
    ⟦with⟧:
      node: '24'`, 'You call a workflow with the same key that you use for an action.'),
    questions: [
      q('A matrix has 3 operating systems and 2 Node.js versions. How many jobs run?', ['6', '5', '3'], 'Every combination gets its own job.'),
      q('Why call a shared workflow with @v2 and not @main?', ['A change on main could break every project at once', 'A workflow on main can only be used once a day', 'A version number makes the workflow run faster'], 'With a version, each project chooses when to upgrade.'),
    ],
  },
  'gh-8': {
    why: 'It lets the job request a signed token from GitHub. The cloud checks that token instead of a stored key.',
    lang: 'yaml',
    notes: [
      ['id-token: write', 'Lets the job ask GitHub for a signed token.'],
      ['contents: read', 'Once you list permissions, all others are off. Name each one you need.'],
      ['role-to-assume', 'The role in AWS that trusts this repository.'],
    ],
    mistake: 'Trusting `repo:my-org/*` in the cloud role. Any repository in the organisation could then deploy. Name the repository and the branch.',
    exercise: fill('Deploy to AWS without a stored key.', raw`permissions:
  ⟦id-token⟧: ⟦write⟧
  ⟦contents⟧: read

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: aws-actions/configure-aws-credentials@v6
        with:
          ⟦role-to-assume⟧: arn:aws:iam::123456789012:role/deploy
          aws-region: ap-southeast-2`, 'The first permission lets the job ask GitHub for a token that proves its identity.'),
    questions: [
      q('What is the main advantage of OIDC over a stored cloud key?', ['There is no long-lived secret to leak', 'Deployments are faster', 'It works without a cloud account'], 'Each run gets its own credentials that expire soon after.'),
      q('Your cloud role trusts any repository in the organisation. What should you change?', ['Limit it to one repository and branch', 'Protect it with a longer password', 'Give it a name nobody can guess'], 'Otherwise a workflow in any other project could deploy to production.'),
    ],
  },
};
