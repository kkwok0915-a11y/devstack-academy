// The original 40 lessons. Next.js entries are updated for version 16.
export const CORE_LESSONS = [
  // -------------------- SWIFTUI --------------------
  {
    id: 'sw-1',
    trackId: 'swiftui',
    tier: 'Beginner',
    title: 'Views, stacks and modifiers',
    duration: '6 min',
    summary: 'Compose UI declaratively using VStack, HStack, ZStack, and chained modifiers.',
    theory: {
      overview: 'Instead of manually creating views and mutating frames like in UIKit, SwiftUI lets you describe what the UI should look like using nested container stacks (VStack for vertical, HStack for horizontal, ZStack for layered depth). Every modifier you chain wraps the previous view in a new lightweight view.',
      keyPoints: [
        'Modifiers are applied from top to bottom—each one wraps the view returned by the modifier above it.',
        'Spacer() expands greedily along the stack axis to push sibling views apart.',
        'Use semantic styles like .headline, .secondary, and .ultraThinMaterial so your UI adapts automatically to Dark Mode and Dynamic Type.',
      ],
      whenToUse: 'Use stacks and chained modifiers as the foundation for every screen, card, and reusable component in SwiftUI.',
    },
    insight: 'Modifier order matters: .padding().background(.blue) gives a padded blue box, whereas .background(.blue).padding() puts transparent padding outside the blue box.',
    code: `struct ProfileCard: View {
  var body: some View {
    HStack(spacing: 12) {
      Image(systemName: "person.crop.circle.fill")
        .font(.largeTitle)
        .foregroundStyle(.orange)

      VStack(alignment: .leading, spacing: 4) {
        Text("Alex Rivera").font(.headline)
        Text("iOS Developer").font(.subheadline).foregroundStyle(.secondary)
      }
      Spacer()
    }
    .padding()
    .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 16))
  }
}`,
    check: {
      question: 'Which modifier order places a blue background behind the padding as well?',
      options: ['.background(.blue).padding()', '.padding().background(.blue)', 'Order does not matter'],
      answer: 1,
    },
  },
  {
    id: 'sw-2',
    trackId: 'swiftui',
    tier: 'Beginner',
    title: 'State and bindings',
    duration: '7 min',
    summary: 'Drive reactive UI updates with @State for local value types and @Binding for child views.',
    theory: {
      overview: 'Because SwiftUI Views are immutable structs recreated frequently, SwiftUI stores mutable data outside the struct using property wrappers. @State declares ownership of local view state, while @Binding gives a child view read/write access to state owned by its parent without duplicating it.',
      keyPoints: [
        'Prefix a @State variable with $ (e.g., $count) to project a two-way Binding<Value>.',
        'A single source of truth prevents parent and child views from drifting out of sync.',
        'Mark @State properties private so external callers cannot accidentally inject stale initial values.',
      ],
      whenToUse: 'Use @State for local UI state (toggles, counters, sheet visibility) and pass @Binding down to reusable child controls.',
    },
    insight: 'Always mark @State properties private so parent views do not accidentally initialize or overwrite internal view state.',
    code: `struct CounterView: View {
  @State private var count = 0

  var body: some View {
    VStack(spacing: 16) {
      Text("Count: \\(count)").font(.title.bold())
      StepperButton(value: $count)
    }
  }
}

struct StepperButton: View {
  @Binding var value: Int
  var body: some View {
    Button("Increment") { value += 1 }
      .buttonStyle(.borderedProminent)
  }
}`,
    check: {
      question: 'Which prefix passes a @State property as a two-way @Binding?',
      options: ['&', '$', '@'],
      answer: 1,
    },
  },
  {
    id: 'sw-3',
    trackId: 'swiftui',
    tier: 'Intermediate',
    title: 'Shared data with @Observable',
    duration: '9 min',
    summary: 'Replace ObservableObject and @Published boilerplate with Swift’s fine-grained @Observable macro.',
    theory: {
      overview: 'Older SwiftUI apps used ObservableObject and @Published, which broadcast an objectWillChange event whenever any published property mutated—forcing every observing view to re-evaluate. The @Observable macro instruments property getters and setters so SwiftUI tracks dependencies per property.',
      keyPoints: [
        'Only views that actually read a mutated property in body are invalidated and redrawn.',
        'Computed properties (like totalCount) are automatically tracked through the stored properties they read.',
        'You no longer need @ObservedObject or @StateObject—use plain let or @State for ownership.',
      ],
      whenToUse: 'Prefer @Observable for all shared view models and app stores on iOS 17+ / macOS 14+.',
    },
    insight: 'With @Observable, SwiftUI tracks only the properties actually read inside a View’s body—dramatically cutting unnecessary re-renders.',
    code: `@Observable
final class CartStore {
  var items: [String] = []
  var totalCount: Int { items.count }

  func add(_ item: String) {
    items.append(item)
  }
}

struct CartBadge: View {
  let store: CartStore
  var body: some View {
    Text("Items: \\(store.totalCount)")
  }
}`,
    check: {
      question: 'Why does @Observable generally outperform ObservableObject?',
      options: [
        'It updates only views that read the changed property',
        'It stores data in UserDefaults automatically',
        'It runs view bodies on a background thread',
      ],
      answer: 0,
    },
  },
  {
    id: 'sw-4',
    trackId: 'swiftui',
    tier: 'Intermediate',
    title: 'Navigation with NavigationStack',
    duration: '8 min',
    summary: 'Manage deep links and multi-screen flows programmatically with NavigationPath.',
    theory: {
      overview: 'Data-driven navigation separates "where to go" from "how to build the destination screen." By binding NavigationStack to an array of Hashable Route enum values, you can push screens, pop to root, or restore deep links simply by mutating the array.',
      keyPoints: [
        'Every pushed value must conform to Hashable so SwiftUI can identify and diff the navigation stack.',
        'Centralizing destinations in .navigationDestination(for:) avoids duplicating destination views inside list rows.',
        'Clearing the path array (path.removeAll()) instantly pops back to the root screen.',
      ],
      whenToUse: 'Use NavigationStack(path:) for any multi-screen app that needs deep linking, programmatic pops, or state restoration.',
    },
    insight: 'Define a Hashable Route enum instead of scattering NavigationLink destinations inside list rows.',
    code: `enum Route: Hashable {
  case lesson(id: String)
  case settings
}

struct RootNav: View {
  @State private var path: [Route] = []

  var body: some View {
    NavigationStack(path: $path) {
      Button("Open Settings") { path.append(.settings) }
        .navigationDestination(for: Route.self) { route in
          switch route {
          case .lesson(let id): Text("Lesson \\(id)")
          case .settings: Text("Settings")
          }
        }
    }
  }
}`,
    check: {
      question: 'What protocol must route values conform to for NavigationStack(path:)?',
      options: ['Identifiable', 'Hashable', 'Codable'],
      answer: 1,
    },
  },
  {
    id: 'sw-5',
    trackId: 'swiftui',
    tier: 'Advanced',
    title: 'Loading data with .task',
    duration: '10 min',
    summary: 'Tie async/await network calls cleanly to view lifecycles with automatic cancellation.',
    theory: {
      overview: 'Manual Task {} blocks inside .onAppear leak work when users navigate away or type rapidly in a search box. The .task modifier binds an asynchronous task directly to the view’s lifetime—automatically cancelling it when the view disappears or when its id value changes.',
      keyPoints: [
        '.task(id: query) cancels any previous in-flight work as soon as query mutates, then launches a fresh task.',
        'Debouncing with Task.sleep(for: .milliseconds(300)) works seamlessly because cancellation wakes sleep immediately.',
        'Always check Task.isCancelled before committing stale results to UI state.',
      ],
      whenToUse: 'Use .task and .task(id:) for loading screen data, live search, and reactive async fetches tied to view state.',
    },
    insight: 'Pass an `id` parameter to `.task(id: query)` so SwiftUI cancels the previous request whenever `query` changes.',
    code: `struct SearchView: View {
  @State private var query = ""
  @State private var results: [String] = []

  var body: some View {
    List(results, id: \\.self) { Text($0) }
      .searchable(text: $query)
      .task(id: query) {
        guard !query.isEmpty else { results = []; return }
        try? await Task.sleep(for: .milliseconds(300))
        guard !Task.isCancelled else { return }
        results = await fetchResults(query)
      }
  }
}`,
    check: {
      question: 'What happens to an in-flight .task(id:) when the id value changes?',
      options: [
        'It continues running until finished',
        'SwiftUI cancels it and starts a new task',
        'It throws a fatal runtime error',
      ],
      answer: 1,
    },
  },
  {
    id: 'sw-6',
    trackId: 'swiftui',
    tier: 'Advanced',
    title: 'Custom layouts',
    duration: '11 min',
    summary: 'Build flow layouts and radial menus without GeometryReader jitter using the Layout protocol.',
    theory: {
      overview: 'SwiftUI’s layout engine runs a two-step negotiation: parent proposes a size, child chooses its own size, and parent places the child. Conforming to the Layout protocol lets you participate directly in this single-pass algorithm without GeometryReader hacks.',
      keyPoints: [
        'sizeThatFits inspects subviews’ ideal/fitting sizes and returns the container’s final CGSize.',
        'placeSubviews positions each subview at an exact CGPoint with an anchor and size proposal.',
        'Because it runs in one layout pass, custom Layouts animate smoothly and never flicker.',
      ],
      whenToUse: 'Reach for the Layout protocol when building tag clouds, equal-width button rows, masonry grids, or radial layouts.',
    },
    insight: 'The Layout protocol computes exact sizes in a single pass, avoiding the extra layout cycles caused by PreferenceKey + GeometryReader.',
    code: `struct EqualWidthRow: Layout {
  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    let maxW = subviews.map { $0.sizeThatFits(.unspecified).width }.max() ?? 0
    let h = subviews.map { $0.sizeThatFits(.unspecified).height }.max() ?? 0
    return CGSize(width: maxW * CGFloat(subviews.count), height: h)
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    let w = bounds.width / CGFloat(max(subviews.count, 1))
    for (i, view) in subviews.enumerated() {
      view.place(at: CGPoint(x: bounds.minX + w * CGFloat(i), y: bounds.midY),
                 anchor: .leading,
                 proposal: ProposedViewSize(width: w, height: bounds.height))
    }
  }
}`,
    check: {
      question: 'Which two methods are required when conforming to the Layout protocol?',
      options: [
        'body and updateUIView',
        'sizeThatFits and placeSubviews',
        'measure and render',
      ],
      answer: 1,
    },
  },
  {
    id: 'sw-7',
    trackId: 'swiftui',
    tier: 'Pro',
    title: 'Swift 6 concurrency and @MainActor',
    duration: '12 min',
    summary: 'Eliminate data races at compile time with Sendable types, actors, and MainActor isolation.',
    theory: {
      overview: 'Data races happen when two threads access the same memory concurrently and at least one writes. Swift 6 eliminates them at compile time using isolation domains: actors protect their own mutable state, @MainActor isolates UI state to the main thread, and Sendable proves a value is safe to cross boundaries.',
      keyPoints: [
        'Value types (structs/enums) composed of Sendable properties are implicitly safe to share across tasks.',
        'Actors serialize access to their internal state—callers must `await` across actor boundaries.',
        'Annotate UI-bound view models with @MainActor so state mutations always happen safely on the main thread.',
      ],
      whenToUse: 'Use actors for shared caches/services and @MainActor on all SwiftUI view models under Swift 6 language mode.',
    },
    insight: 'In Swift 6 language mode, passing a non-Sendable class across actor boundaries is a compile-time error—prefer immutable structs or dedicated actors.',
    code: `actor ImageCache {
  private var store: [URL: Data] = [:]

  func get(_ url: URL) -> Data? { store[url] }
  func set(_ data: Data, for url: URL) { store[url] = data }
}

@MainActor
@Observable
final class AvatarModel {
  var data: Data?
  private let cache = ImageCache()

  func load(_ url: URL) async {
    data = await cache.get(url)
  }
}`,
    capstone: 'Refactor a shared networking service into a Swift 6 actor that caches decoded Sendable structs with TTL expiration.',
    check: {
      question: 'What does conforming a struct to Sendable guarantee in Swift 6?',
      options: [
        'It can be safely passed across concurrency domains without data races',
        'It is automatically copied to every device that uses iCloud',
        'It always runs its methods on the main thread',
      ],
      answer: 0,
    },
  },
  {
    id: 'sw-8',
    trackId: 'swiftui',
    tier: 'Pro',
    title: 'Performance and Instruments',
    duration: '12 min',
    summary: 'Diagnose excessive view invalidations using Self._printChanges() and the SwiftUI Instrument.',
    theory: {
      overview: 'Dropped frames in SwiftUI almost always stem from unnecessary body re-evaluations or expensive work inside body (like formatting dates or decoding images on every render). Profiling with Instruments and Self._printChanges() reveals the exact state change triggering each redraw.',
      keyPoints: [
        'Self._printChanges() prints which property or identity change caused a view body to re-run.',
        'Conforming heavy rows to Equatable lets SwiftUI skip diffing subtrees when inputs are unchanged.',
        'Keep view bodies pure and fast—precompute derived data and downsample large images off the main thread.',
      ],
      whenToUse: 'Use these profiling techniques whenever scrolling stutters or animations dip below 60/120 fps.',
    },
    insight: 'Calling Self._printChanges() inside a view’s body logs the exact @State or dependency that triggered the redraw in DEBUG builds.',
    code: `struct HeavyRow: View, Equatable {
  let title: String
  let score: Int

  nonisolated static func == (lhs: Self, rhs: Self) -> Bool {
    lhs.title == rhs.title && lhs.score == rhs.score
  }

  var body: some View {
    let _ = Self._printChanges()
    HStack {
      Text(title)
      Spacer()
      Text("\\(score)").monospacedDigit()
    }
  }
}`,
    capstone: 'Profile a 1,000-row LazyVStack list with heavy imagery and eliminate dropped frames using EquatableView and image downsampling.',
    check: {
      question: 'Which debug helper prints the exact property that triggered a SwiftUI view body re-evaluation?',
      options: ['Self._printChanges()', 'View.debugLayout()', 'SwiftUI.trace()'],
      answer: 0,
    },
  },

  // -------------------- NEXT.JS --------------------
  {
    id: 'nx-1',
    trackId: 'nextjs',
    tier: 'Beginner',
    title: 'Pages, layouts and routes',
    duration: '6 min',
    summary: 'Map folders to URL segments using page.tsx, layout.tsx, and dynamic [slug] routes.',
    theory: {
      overview: 'In the Next.js App Router, folders inside `app/` define URL path segments, while reserved filenames define UI behavior: `page.tsx` makes a route publicly accessible, `layout.tsx` wraps child routes with a persistent shell, and `[slug]` captures dynamic URL parameters.',
      keyPoints: [
        'Layouts mount once and preserve state when navigating between sibling pages.',
        'Dynamic route params are Promises in modern Next.js and should be awaited in async Server Components.',
        'Colocate helper components, tests, and styles inside route folders—only `page.tsx` or `route.ts` is exposed.',
      ],
      whenToUse: 'Structure every Next.js app around nested layouts for shared navbars, sidebars, and auth shells.',
    },
    insight: 'Layouts preserve state across navigations and do not re-render when switching between sibling child pages.',
    code: `// app/docs/[slug]/page.tsx
export default async function DocPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <article className="prose p-6">
      <h1>Documentation: {slug}</h1>
    </article>
  );
}`,
    check: {
      question: 'Which special file persists UI shell and state across sibling route navigations?',
      options: ['page.tsx', 'layout.tsx', 'template.tsx'],
      answer: 1,
    },
  },
  {
    id: 'nx-2',
    trackId: 'nextjs',
    tier: 'Beginner',
    title: 'Server and Client Components',
    duration: '7 min',
    summary: 'Keep heavy data fetching and secrets on the server; add "use client" only at interactive leaves.',
    theory: {
      overview: 'React Server Components (RSC) execute exclusively on the server, meaning their dependencies (markdown parsers, DB clients, API keys) never enter the browser bundle. Adding `"use client"` at the top of a file marks a boundary where React hydrates the component for interactivity (useState, useEffect, event handlers).',
      keyPoints: [
        'Every component in `app/` is a Server Component by default unless marked `"use client"`.',
        'Push `"use client"` as far down the component tree as possible to minimize client JS.',
        'You can pass Server Components as `children` into Client Components without turning them into client code.',
      ],
      whenToUse: 'Default to Server Components for data fetching and layout; use Client Components only for interactive widgets.',
    },
    insight: 'Components inside the App Router are Server Components by default—shipping zero component JavaScript to the browser.',
    code: `// app/components/LikeButton.tsx
'use client';
import { useState } from 'react';

export function LikeButton({ initial }: { initial: number }) {
  const [likes, setLikes] = useState(initial);
  return (
    <button onClick={() => setLikes((n) => n + 1)}>
      Likes: {likes}
    </button>
  );
}`,
    check: {
      question: 'By default, components in the Next.js App Router are:',
      options: ['Client Components', 'Server Components', 'Web Workers'],
      answer: 1,
    },
  },
  {
    id: 'nx-3',
    trackId: 'nextjs',
    tier: 'Intermediate',
    title: 'Saving data with Server Actions',
    duration: '8 min',
    summary: 'Handle form submissions and mutations securely without writing boilerplate REST API routes.',
    theory: {
      overview: 'Server Actions are async server functions marked with `"use server"` that can be invoked directly from `<form action={...}>` or Client Component event handlers. Under the hood, Next.js generates a secure POST endpoint and integrates seamlessly with cache revalidation.',
      keyPoints: [
        'Treat every Server Action like a public API endpoint—always authenticate the user and validate payloads.',
        'Call `revalidatePath()` or `updateTag()` after mutating data so the UI reflects fresh server state.',
        'Works with progressive enhancement: standard HTML forms submit even before client JS finishes hydrating.',
      ],
      whenToUse: 'Use Server Actions for form submissions, CRUD mutations, and authenticated user actions.',
    },
    insight: 'Always validate input (e.g., with Zod) and re-check auth inside every Server Action—they are publicly reachable POST endpoints.',
    code: `// app/actions.ts
'use server';
import { revalidatePath } from 'next/cache';

export async function createNote(formData: FormData) {
  const title = String(formData.get('title') ?? '').trim();
  if (!title) throw new Error('Title required');
  // await db.note.create({ data: { title } });
  revalidatePath('/notes');
}`,
    check: {
      question: 'Why must you still validate auth and inputs inside a Server Action?',
      options: [
        'Because Server Actions compile into public HTTP POST endpoints',
        'Because browsers disable TypeScript checks',
        'Because revalidatePath skips authentication',
      ],
      answer: 0,
    },
  },
  {
    id: 'nx-4',
    trackId: 'nextjs',
    tier: 'Intermediate',
    title: 'Streaming with Suspense',
    duration: '8 min',
    summary: 'Stream fast shell UI immediately while slower data queries resolve independently.',
    theory: {
      overview: 'Traditional Server-Side Rendering waits for every database query on the page to finish before sending the first byte of HTML. Streaming SSR with React `<Suspense>` sends the page shell and fallback skeletons immediately, then streams each slow section over the same HTTP connection as soon as it resolves.',
      keyPoints: [
        'Improves Time to First Byte (TTFB) and perceived speed dramatically on data-heavy dashboards.',
        'Place each independent slow query inside its own `<Suspense>` boundary so fast widgets appear right away.',
        'Use `loading.tsx` as a route-level automatic Suspense fallback.',
      ],
      whenToUse: 'Wrap analytics charts, recommendations, or third-party API widgets in Suspense boundaries.',
    },
    insight: 'Wrap slow async Server Components in separate <Suspense> boundaries so one slow query never blocks the entire page.',
    code: `import { Suspense } from 'react';
import { AnalyticsChart } from './AnalyticsChart';

export default function DashboardPage() {
  return (
    <main>
      <h1>Dashboard</h1>
      <Suspense fallback={<p>Loading chart…</p>}>
        <AnalyticsChart />
      </Suspense>
    </main>
  );
}`,
    check: {
      question: 'What is the main benefit of wrapping an async Server Component in <Suspense>?',
      options: [
        'The page shell streams immediately instead of waiting for the slowest query',
        'The component is rendered in the browser instead of on the server',
        'The result is cached, so the slow query runs only once',
      ],
      answer: 0,
    },
  },
  {
    id: 'nx-5',
    trackId: 'nextjs',
    tier: 'Advanced',
    title: 'Caching with "use cache" and tags',
    duration: '10 min',
    summary: 'Decide what is cached, for how long, and how to refresh it after a change.',
    theory: {
      overview: 'Caching makes apps fast, but stale data breaks user trust. In Next.js 16 with Cache Components, nothing is cached until you say so: put `"use cache"` at the top of an async function or component. `cacheLife` sets how long the result lives, and `cacheTag` gives it a label so you can refresh exactly that data after a change.',
      keyPoints: [
        'Turn the model on with `cacheComponents: true` in `next.config.ts`. New projects with the recommended settings already have it.',
        'In a Server Action, `updateTag("products")` expires the data at once, so people see their own change on the next load.',
        '`revalidateTag("products", "max")` serves the old version while a new one is made in the background. The second argument is required in version 16.',
        'Function arguments become part of the cache key. Pass a user id in as an argument instead of reading cookies inside a cached function.',
      ],
      whenToUse: 'Cache catalogues, articles and shared reference data. Leave live stock and personal data uncached.',
    },
    insight: 'Older tutorials use `fetch(url, { next: { tags, revalidate } })`. You will still see it in existing projects, but with Cache Components those options become `cacheTag` and `cacheLife`.',
    code: `// app/lib/products.ts
import { cacheLife, cacheTag } from 'next/cache';

export async function getProducts() {
  'use cache';
  cacheLife('hours');
  cacheTag('products');
  const res = await fetch('https://api.example.com/products');
  return res.json();
}

// app/actions.ts
'use server';
import { updateTag } from 'next/cache';

export async function changePrice(id: string, price: number) {
  // check permissions, then update the database
  updateTag('products');
}`,
    check: {
      question: 'Someone saves a new price in a Server Action and must see it straight away. Which call do you use?',
      options: ["updateTag('products')", "cacheLife('products')", 'router.back()'],
      answer: 0,
    },
  },
  {
    id: 'nx-6',
    trackId: 'nextjs',
    tier: 'Advanced',
    title: 'Proxy: run code before a request',
    duration: '9 min',
    summary: 'Redirect, rewrite and set headers before a page renders. This file was called middleware before Next.js 16.',
    theory: {
      overview: 'A `proxy.ts` file in the root of your project runs before a request reaches a page. It can look at cookies and headers and then redirect, rewrite the address or add response headers. Until version 15 the file was called `middleware.ts`, and you will still see that name in many projects.',
      keyPoints: [
        'Set a `matcher` so that the proxy skips static files and images.',
        'Keep it quick. Check that a session cookie exists here, and check the real permission where you read the data.',
        'Return `NextResponse.next()`, `.redirect()` or `.rewrite()` to decide what happens next.',
        'To update an old project, rename the file to `proxy.ts` and the function to `proxy`. An official codemod does it for you.',
      ],
      whenToUse: 'Use it for quick login redirects, language routing and security headers.',
    },
    insight: 'A proxy is not a security wall on its own. Always check who the user is again in the Server Action or function that touches the data.',
    code: `// proxy.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(req: NextRequest) {
  const session = req.cookies.get('session')?.value;
  if (!session) {
    return NextResponse.redirect(new URL('/login', req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ['/dashboard/:path*'] };`,
    check: {
      question: 'Why should proxy.ts define a `matcher`?',
      options: [
        'So it does not run for images and other static files',
        'So it can use React hooks',
        'So HTTPS redirects are turned off',
      ],
      answer: 0,
    },
  },
  {
    id: 'nx-7',
    trackId: 'nextjs',
    tier: 'Pro',
    title: 'Partial Prerendering',
    duration: '12 min',
    summary: 'Serve a static CDN shell at edge speed while streaming personalized dynamic holes.',
    theory: {
      overview: 'Historically, pages were forced to choose between fully static (fast CDN, no personalization) or fully dynamic (slower TTFB). Partial Prerendering (PPR) blends both in a single HTTP response: the static outer shell is prerendered at build time and served from the edge immediately, while dynamic `<Suspense>` holes stream in concurrently.',
      keyPoints: [
        'Static shell markup (header, product info, layout) arrives in milliseconds from the nearest CDN edge.',
        'Dynamic islands (cart count, live inventory, user greeting) stream seamlessly into their Suspense fallbacks.',
        'Eliminates the "all-or-nothing" dynamic opt-out caused by reading cookies or headers in one small widget.',
      ],
      whenToUse: 'Use it for product pages, marketing pages with a user menu, and content sites. In Next.js 16 you turn it on with `cacheComponents: true`.',
    },
    insight: 'Combining a static shell with dynamic Suspense islands gives you static-site TTFB with full per-request personalization.',
    code: `import { Suspense } from 'react';

export default function ProductPage({ id }: { id: string }) {
  return (
    <div className="grid gap-6">
      {/* Static shell prerendered at build time */}
      <ProductDetails id={id} />
      {/* Dynamic hole streamed per request */}
      <Suspense fallback={<div>Loading stock…</div>}>
        <LiveInventoryBadge id={id} />
      </Suspense>
    </div>
  );
}`,
    capstone: 'Design an e-commerce product page separating static catalog markup from per-user pricing and live cart islands.',
    check: {
      question: 'In Partial Prerendering, what gets served immediately from the CDN?',
      options: [
        'The static outer shell with Suspense fallback placeholders',
        'The entire personalized database query result',
        'Only CSS files with no HTML',
      ],
      answer: 0,
    },
  },
  {
    id: 'nx-8',
    trackId: 'nextjs',
    tier: 'Pro',
    title: 'Tracing with OpenTelemetry',
    duration: '11 min',
    summary: 'Instrument server renders, route handlers, and Server Actions via instrumentation.ts.',
    theory: {
      overview: 'When a production page slows down, logs alone rarely show whether the bottleneck was a DB query, a third-party API, or React rendering. OpenTelemetry (OTel) distributed tracing records timed spans for every hop in a request, initialized once at server startup via `instrumentation.ts`.',
      keyPoints: [
        'Next.js automatically invokes the exported `register()` function in `instrumentation.ts` on boot.',
        'Guard Node-only SDKs with `process.env.NEXT_RUNTIME === "nodejs"` so Edge bundles stay clean.',
        'Custom spans around Server Actions and DB calls reveal p95/p99 latency regressions early.',
      ],
      whenToUse: 'Enable OpenTelemetry in every production Next.js deployment to monitor latency, errors, and external API health.',
    },
    insight: 'Export a register() hook in instrumentation.ts so tracing initializes once per server startup across Node and Edge runtimes.',
    code: `// instrumentation.ts
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { NodeSDK } = await import('@opentelemetry/sdk-node');
    const sdk = new NodeSDK({ serviceName: 'devstack-web' });
    sdk.start();
  }
}`,
    capstone: 'Add OpenTelemetry spans around slow Server Actions and export p95 latency metrics to Grafana/Tempo.',
    check: {
      question: 'Which file initializes OpenTelemetry once when the Next.js server boots?',
      options: ['instrumentation.ts', 'proxy.ts', 'instrumentation.css'],
      answer: 0,
    },
  },

  // -------------------- SPRING BOOT --------------------
  {
    id: 'sb-1',
    trackId: 'springboot',
    tier: 'Beginner',
    title: 'REST controllers and auto-configuration',
    duration: '6 min',
    summary: 'Expose JSON HTTP endpoints in minutes using @RestController and starter dependencies.',
    theory: {
      overview: 'Spring Boot auto-configures an embedded web server (Tomcat) and JSON serialization (Jackson) automatically when `spring-boot-starter-web` is on the classpath. Annotating a class with `@RestController` combines `@Controller` and `@ResponseBody`, turning return values directly into JSON HTTP responses.',
      keyPoints: [
        'Use Java `record` types for immutable DTOs—they serialize cleanly with zero boilerplate.',
        'Never return raw JPA `@Entity` classes directly from controllers; DTOs prevent leaking internal columns or triggering lazy-load errors.',
        'Group related routes with class-level `@RequestMapping("/api/...")` and verb annotations like `@GetMapping`.',
      ],
      whenToUse: 'Use `@RestController` + Java records for every JSON REST endpoint in Spring Boot.',
    },
    insight: 'Use Java records for immutable request/response DTOs to avoid exposing internal JPA entities over the wire.',
    code: `@RestController
@RequestMapping("/api/courses")
public class CourseController {

  public record CourseDto(String id, String title) {}

  @GetMapping("/{id}")
  public CourseDto getCourse(@PathVariable String id) {
    return new CourseDto(id, "Spring Boot 4 Fundamentals");
  }
}`,
    check: {
      question: 'What does @RestController combine?',
      options: [
        '@Controller + @ResponseBody',
        '@Service + @Repository',
        '@Configuration + @Bean',
      ],
      answer: 0,
    },
  },
  {
    id: 'sb-2',
    trackId: 'springboot',
    tier: 'Beginner',
    title: 'Constructor dependency injection',
    duration: '7 min',
    summary: 'Wire beans cleanly with constructor injection for immutability and easy unit testing.',
    theory: {
      overview: 'Dependency Injection (DI) lets Spring supply a class’s collaborators instead of the class instantiating them with `new`. Constructor injection is the gold standard in modern Spring: when a bean has a single constructor, Spring injects its arguments automatically without even needing `@Autowired`.',
      keyPoints: [
        'Dependencies can be declared `private final`, guaranteeing the bean is always in a valid, initialized state.',
        'Unit tests can instantiate the service with plain `new EnrollmentService(mockRepo)`—no Spring context startup required.',
        'Circular dependencies fail fast at startup instead of hiding behind reflection.',
      ],
      whenToUse: 'Always use constructor injection for required dependencies across all `@Service`, `@Controller`, and `@Component` beans.',
    },
    insight: 'Avoid field injection (@Autowired on fields). Constructor injection lets fields be final and makes dependencies explicit.',
    code: `@Service
public class EnrollmentService {
  private final CourseRepository repo;

  public EnrollmentService(CourseRepository repo) {
    this.repo = repo;
  }

  public boolean exists(String id) {
    return repo.existsById(id);
  }
}`,
    check: {
      question: 'Why is constructor injection preferred over field @Autowired injection?',
      options: [
        'Allows final immutable fields and easier unit testing without Spring',
        'It starts the application faster because scanning is skipped',
        'It lets two classes depend on each other without an error',
      ],
      answer: 0,
    },
  },
  {
    id: 'sb-3',
    trackId: 'springboot',
    tier: 'Intermediate',
    title: 'Bean validation and global error handling',
    duration: '8 min',
    summary: 'Return clean RFC 9457 ProblemDetail JSON responses with @RestControllerAdvice.',
    theory: {
      overview: 'Scattering try/catch blocks across every controller leads to inconsistent error formats and leaked stack traces. `@RestControllerAdvice` intercepts exceptions globally and converts them into standardized RFC 9457 `ProblemDetail` JSON payloads with clear status codes, titles, and details.',
      keyPoints: [
        'Annotate DTO fields with Jakarta Bean Validation (`@NotBlank`, `@Email`, `@Min`) and add `@Valid` on controller parameters.',
        '`@ExceptionHandler` methods map specific exceptions (validation, not found, conflict) to exact HTTP status codes.',
        'Consistent `ProblemDetail` responses make client error handling predictable across all endpoints.',
      ],
      whenToUse: 'Add a single `GlobalExceptionHandler` class to every Spring Boot REST API from day one.',
    },
    insight: 'Standardizing error payloads with ProblemDetail makes frontend error handling predictable across every microservice.',
    code: `@RestControllerAdvice
public class GlobalExceptionHandler {

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ProblemDetail handleValidation(MethodArgumentNotValidException ex) {
    var detail = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
    detail.setTitle("Validation Failed");
    detail.setDetail("Check request body fields.");
    return detail;
  }
}`,
    check: {
      question: 'Which annotation centralizes exception handling across all REST controllers?',
      options: ['@RestControllerAdvice', '@Transactional', '@EnableAsync'],
      answer: 0,
    },
  },
  {
    id: 'sb-4',
    trackId: 'springboot',
    tier: 'Intermediate',
    title: 'Spring Data JPA and transactions',
    duration: '9 min',
    summary: 'Query relational databases safely and manage atomic writes with @Transactional.',
    theory: {
      overview: 'Database transactions ensure that multi-step operations either succeed together or roll back cleanly on failure. In Spring, `@Transactional` wraps a service method in a proxy that opens a transaction, commits on normal return, and rolls back on unchecked exceptions.',
      keyPoints: [
        'Place `@Transactional` on the service layer, not on individual repository methods or controllers.',
        'Marking queries `@Transactional(readOnly = true)` lets Hibernate skip dirty-checking snapshots and allows read-replica routing.',
        'Keep transactions short—never make slow external HTTP calls while holding a database transaction open.',
      ],
      whenToUse: 'Use `@Transactional` on every write workflow and `@Transactional(readOnly = true)` on read-only service methods.',
    },
    insight: 'Mark read-only service methods @Transactional(readOnly = true) so Hibernate skips dirty-checking snapshots and improves performance.',
    code: `@Service
public class OrderService {
  private final OrderRepo orders;

  public OrderService(OrderRepo orders) { this.orders = orders; }

  @Transactional(readOnly = true)
  public List<Order> listRecent() {
    return orders.findTop20ByOrderByCreatedAtDesc();
  }
}`,
    check: {
      question: 'What does @Transactional(readOnly = true) allow Hibernate to skip?',
      options: ['Dirty-checking entity snapshots', 'Opening a database connection', 'SQL generation'],
      answer: 0,
    },
  },
  {
    id: 'sb-5',
    trackId: 'springboot',
    tier: 'Advanced',
    title: 'Fixing the JPA N+1 query problem',
    duration: '10 min',
    summary: 'Eliminate hundreds of hidden SELECT queries using JOIN FETCH or @EntityGraph.',
    theory: {
      overview: 'The N+1 query problem is the #1 performance trap in ORM-backed apps: you run 1 query to fetch N parent entities (e.g., 50 Authors), and then iterating over each author’s lazy `books` list fires 50 additional SELECT queries—turning one fast page load into 51 database round-trips.',
      keyPoints: [
        'Keep associations `FetchType.LAZY` by default on the entity, then fetch eagerly only on queries that need them.',
        'Use `@EntityGraph(attributePaths = "books")` or JPQL `JOIN FETCH` to load parent and children in a single SQL JOIN.',
        'Enable SQL logging or query-count assertions in integration tests to catch N+1 regressions early.',
      ],
      whenToUse: 'Apply `@EntityGraph` or `JOIN FETCH` whenever an endpoint renders a list of parents along with their child collections.',
    },
    insight: 'Always inspect SQL logs in dev with spring.jpa.show-sql=true—a single loop over a lazy collection can silently trigger 100+ queries.',
    code: `public interface AuthorRepo extends JpaRepository<Author, Long> {
  @EntityGraph(attributePaths = "books")
  @Query("select a from Author a")
  List<Author> findAllWithBooks();
}`,
    check: {
      question: 'What causes the classic JPA N+1 query problem?',
      options: [
        'Loading N parent rows then firing 1 extra query per row for a lazy relation',
        'Using UUIDs instead of integers as the primary keys of both tables',
        'Opening one more connection than the connection pool allows',
      ],
      answer: 0,
    },
  },
  {
    id: 'sb-6',
    trackId: 'springboot',
    tier: 'Advanced',
    title: 'Virtual threads for high concurrency',
    duration: '9 min',
    summary: 'Scale blocking I/O endpoints massively by enabling Java Virtual Threads in one property.',
    theory: {
      overview: 'Traditional JVM platform threads map 1:1 to OS threads, limiting a server to a few hundred concurrent blocking requests. Java Virtual Threads are ultra-lightweight threads managed by the JVM that automatically unmount from carrier OS threads while waiting on JDBC or HTTP I/O—giving reactive-level throughput with simple imperative code.',
      keyPoints: [
        'Enable globally in Spring Boot with `spring.threads.virtual.enabled=true` on Java 21+.',
        'Ideal for I/O-bound workloads (REST APIs calling databases and downstream microservices).',
        'Avoid `synchronized` blocks around blocking I/O on older JVMs; prefer `ReentrantLock` if locking is needed.',
      ],
      whenToUse: 'Turn on Virtual Threads for I/O-heavy Spring MVC services instead of rewriting to complex reactive WebFlux.',
    },
    insight: 'With Virtual Threads enabled, Tomcat handles requests on lightweight threads that unmount during blocking JDBC/HTTP calls.',
    code: `# application.properties
spring.threads.virtual.enabled=true
server.tomcat.threads.max=200

// No code rewrite needed for blocking RestClient or JDBC calls!`,
    check: {
      question: 'Which application property enables Java Virtual Threads in Spring Boot?',
      options: [
        'spring.threads.virtual.enabled=true',
        'java.threads.loom=on',
        'server.reactive.enabled=true',
      ],
      answer: 0,
    },
  },
  {
    id: 'sb-7',
    trackId: 'springboot',
    tier: 'Pro',
    title: 'Stateless security with OAuth2 and JWT',
    duration: '12 min',
    summary: 'Configure a stateless Spring Security filter chain validating JWT Bearer tokens.',
    theory: {
      overview: 'In distributed microservices, storing HTTP sessions in server memory breaks horizontal scaling. Instead, clients send a signed JWT in the `Authorization: Bearer` header. Spring Security’s OAuth2 Resource Server validates the token signature against your IdP’s JWKS endpoint on every request with zero server-side session state.',
      keyPoints: [
        'Set `SessionCreationPolicy.STATELESS` so Spring never creates or looks up an `HttpSession`.',
        'Expose only explicit public endpoints (like `/actuator/health`) and require authentication for `anyRequest()`.',
        'Combine URL rules with method-level `@PreAuthorize("hasAuthority(\'SCOPE_admin\')")` for defense in depth.',
      ],
      whenToUse: 'Use stateless OAuth2 JWT security for mobile backends, SPAs, and microservice-to-microservice APIs.',
    },
    insight: 'Disable HTTP sessions (STATELESS) for REST APIs and enforce fine-grained scopes with @PreAuthorize on service methods.',
    code: `@Bean
SecurityFilterChain apiSecurity(HttpSecurity http) throws Exception {
  return http
    .csrf(csrf -> csrf.disable())
    .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
    .authorizeHttpRequests(auth -> auth
      .requestMatchers("/actuator/health").permitAll()
      .anyRequest().authenticated())
    .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
    .build();
}`,
    capstone: 'Configure a JWT Resource Server with role-based @PreAuthorize rules and an integration test verifying 401/403 behavior.',
    check: {
      question: 'Which session policy should stateless JWT REST APIs use?',
      options: [
        'SessionCreationPolicy.STATELESS',
        'SessionCreationPolicy.ALWAYS',
        'SessionCreationPolicy.IF_REQUIRED',
      ],
      answer: 0,
    },
  },
  {
    id: 'sb-8',
    trackId: 'springboot',
    tier: 'Pro',
    title: 'Actuator, Micrometer and graceful shutdown',
    duration: '11 min',
    summary: 'Prepare Spring Boot services for Kubernetes with health probes, metrics, and clean drains.',
    theory: {
      overview: 'Production containers are routinely restarted during rolling updates and autoscaling. Without graceful shutdown, killing a pod immediately drops every in-flight HTTP request. Spring Boot Actuator pairs Kubernetes liveness/readiness probes with graceful draining and Prometheus metrics out of the box.',
      keyPoints: [
        '`server.shutdown=graceful` stops accepting new traffic on SIGTERM while letting active requests finish.',
        'Readiness probes tell load balancers when a pod can receive traffic; liveness probes detect deadlocks.',
        'Expose `/actuator/prometheus` only on an internal management port or behind cluster network policies.',
      ],
      whenToUse: 'Configure Actuator probes and graceful shutdown on every Spring Boot service deployed to Docker or Kubernetes.',
    },
    insight: 'Enable server.shutdown=graceful so in-flight HTTP requests finish before pods terminate during rolling deploys.',
    code: `# application.yml
server:
  shutdown: graceful
spring:
  lifecycle:
    timeout-per-shutdown-phase: 20s
management:
  endpoints:
    web:
      exposure:
        include: health,info,prometheus
  endpoint:
    health:
      probes:
        enabled: true`,
    capstone: 'Wire Kubernetes liveness/readiness probes to /actuator/health/liveness and /readiness with graceful shutdown.',
    check: {
      question: 'What does server.shutdown=graceful prevent during deployments?',
      options: [
        'Abruptly dropping in-flight requests while the app stops',
        'Memory leaks that build up while the app is running',
        'Database migrations that run before the app starts',
      ],
      answer: 0,
    },
  },

  // -------------------- GITHUB --------------------
  {
    id: 'gh-1',
    trackId: 'github',
    tier: 'Beginner',
    title: 'Branches and pull requests',
    duration: '6 min',
    summary: 'Isolate every change on a short-lived branch, open a PR, and merge cleanly.',
    theory: {
      overview: 'In Git, a branch is simply a lightweight pointer to a commit. Doing every feature or bugfix on its own short-lived branch keeps `main` always deployable, enables peer code review via Pull Requests, and lets automated CI checks validate changes before merge.',
      keyPoints: [
        '`git switch -c feat/...` is the modern, unambiguous replacement for `git checkout -b`.',
        'Keep branches small and focused on one logical change so PR reviews are fast and thorough.',
        'Write commit messages in the imperative mood ("Add timer", not "Added timer") so they read like instructions.',
      ],
      whenToUse: 'Use feature branches and Pull Requests for every change—even on solo projects.',
    },
    insight: 'Write commit messages in the imperative mood: "Add login validation" instead of "Added login validation".',
    code: `git switch -c feat/quiz-timer
git add src/QuizTimer.jsx
git commit -m "Add countdown timer to quiz engine"
git push -u origin feat/quiz-timer`,
    check: {
      question: 'Which command creates and switches to a new branch in one step?',
      options: ['git switch -c branch-name', 'git branch -d branch-name', 'git reset --hard'],
      answer: 0,
    },
  },
  {
    id: 'gh-2',
    trackId: 'github',
    tier: 'Beginner',
    title: 'Undoing mistakes safely',
    duration: '7 min',
    summary: 'Know when to use git revert on shared branches versus git reset locally.',
    theory: {
      overview: 'Undoing work in Git depends on one golden rule: has the commit been pushed to a shared branch? `git reset` moves the branch pointer backward and rewrites history (great locally, dangerous on shared branches), while `git revert` preserves history by creating a brand-new commit that applies the exact inverse diff.',
      keyPoints: [
        'Use `git revert <sha>` on `main` or any shared branch so teammates never hit diverged history.',
        'Use `git restore --staged <file>` to unstage a file without losing your working-tree edits.',
        'Reserve `git reset --hard` strictly for throwing away local, unpushed experiments.',
      ],
      whenToUse: 'Always choose `git revert` to roll back a bad merge on `main`; use `restore`/`reset` only for local work.',
    },
    insight: 'Never rewrite commits already pushed to main. Use git revert to create a new commit that cleanly undoes an old one.',
    code: `# Safe on shared branches (creates inverse commit)
git revert <commit-sha>

# Local only: unstage without losing edits
git restore --staged index.html`,
    check: {
      question: 'Which command safely undoes a commit that is already pushed to a shared main branch?',
      options: ['git revert <sha>', 'git reset --hard <sha>', 'git push --force'],
      answer: 0,
    },
  },
  {
    id: 'gh-3',
    trackId: 'github',
    tier: 'Intermediate',
    title: 'Clean history with interactive rebase',
    duration: '8 min',
    summary: 'Squash WIP commits and reword messages before opening a PR for review.',
    theory: {
      overview: 'While developing a feature, it’s normal to create messy "wip" or "fix typo" commits. Interactive rebase (`git rebase -i`) replays your local commits on top of the latest `origin/main`, letting you squash noise into clean, atomic commits before reviewers see your PR.',
      keyPoints: [
        'Rebasing generates new commit SHAs, so pushing requires updating the remote branch pointer.',
        'Always use `--force-with-lease` instead of `--force`—it aborts if someone else pushed commits you haven’t fetched.',
        'Never rebase commits that others are already basing work on.',
      ],
      whenToUse: 'Run `git rebase -i origin/main` on your personal feature branch right before requesting review.',
    },
    insight: 'Always use --force-with-lease instead of --force when pushing a rebased branch so you never overwrite a teammate’s commit.',
    code: `git fetch origin
git rebase -i origin/main
# Mark extra commits as "squash" or "fixup"
git push --force-with-lease`,
    check: {
      question: 'Why is --force-with-lease safer than --force after a rebase?',
      options: [
        'It refuses to push if someone else updated the remote branch',
        'It automatically resolves merge conflicts',
        'It skips CI checks',
      ],
      answer: 0,
    },
  },
  {
    id: 'gh-4',
    trackId: 'github',
    tier: 'Intermediate',
    title: 'Automatic checks with GitHub Actions',
    duration: '9 min',
    summary: 'Automate linting, tests, and builds on every push and pull request.',
    theory: {
      overview: 'Continuous Integration (CI) runs automated verification on a clean cloud runner every time code is pushed or a PR is opened. GitHub Actions defines these pipelines as YAML files in `.github/workflows/`, catching broken builds, lint errors, and failing tests before merge.',
      keyPoints: [
        'Use `npm ci` instead of `npm install` so CI installs the exact lockfile tree reproducibly and fails on drift.',
        'Enable dependency caching (`cache: "npm"`) to cut workflow runtime dramatically.',
        'Pin third-party actions to specific major versions or commit SHAs to protect your supply chain.',
      ],
      whenToUse: 'Add a CI workflow running lint, test, and build to every repository before inviting collaborators.',
    },
    insight: 'Pin third-party actions to specific major versions (or full commit SHAs in high-security repos) and cache npm dependencies.',
    code: `name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with: { node-version: 24, cache: 'npm' }
      - run: npm ci && npm run build`,
    check: {
      question: 'Why use `npm ci` instead of `npm install` inside CI pipelines?',
      options: [
        'It installs exact versions from package-lock.json cleanly and faster',
        'It automatically upgrades outdated packages',
        'It skips devDependencies',
      ],
      answer: 0,
    },
  },
  {
    id: 'gh-5',
    trackId: 'github',
    tier: 'Advanced',
    title: 'Finding bugs with git bisect',
    duration: '8 min',
    summary: 'Find the exact commit that introduced a regression in O(log n) steps.',
    theory: {
      overview: 'When a bug appears after hundreds of commits, manually reading diffs is painfully slow. `git bisect` performs a binary search between a known-good commit and a broken commit—halving the search space each step so even 1,024 commits take only 10 checks.',
      keyPoints: [
        'Start with `git bisect start`, mark `bad HEAD` and `good <tag-or-sha>`.',
        'Passing an automated test command (`git bisect run npm test`) finds the exact offending commit hands-free.',
        'Always finish with `git bisect reset` to return HEAD to your original branch.',
      ],
      whenToUse: 'Use `git bisect` whenever a regression appears and you know a past version where the feature worked.',
    },
    insight: 'You can pass a test script to `git bisect run npm test` to hunt down regressions completely automatically.',
    code: `git bisect start
git bisect bad HEAD
git bisect good v2.4.0
git bisect run npm test
# Git prints the exact offending commit, then:
git bisect reset`,
    check: {
      question: 'How fast does git bisect locate a regression across 1,024 commits?',
      options: ['About 10 steps (log2)', 'About 512 steps', '1,024 steps'],
      answer: 0,
    },
  },
  {
    id: 'gh-6',
    trackId: 'github',
    tier: 'Advanced',
    title: 'Code owners and branch rules',
    duration: '8 min',
    summary: 'Require reviews from domain owners and block direct pushes to production branches.',
    theory: {
      overview: 'As a codebase grows, not every engineer knows every sensitive area (auth, payments, CI workflows). A `.github/CODEOWNERS` file maps file paths to teams, and GitHub Branch Rulesets enforce that those owners approve PRs—and that CI checks pass—before merging into `main`.',
      keyPoints: [
        'Place `CODEOWNERS` in `.github/CODEOWNERS` (or repo root) using gitignore-style path patterns.',
        'Later rules override earlier ones, so put a default fallback `* @org/platform-team` at the top.',
        'Combine CODEOWNERS with required status checks and blocked force-pushes in Branch Rulesets.',
      ],
      whenToUse: 'Enable CODEOWNERS and Branch Rulesets on any team repository to guard security-critical paths.',
    },
    insight: 'Combine CODEOWNERS with required status checks and linear history rulesets to keep main always deployable.',
    code: `# .github/CODEOWNERS
*               @org/platform-team
/src/security/  @org/security-leads
/.github/       @org/devops`,
    check: {
      question: 'Where should the CODEOWNERS file live so GitHub recognizes it automatically?',
      options: ['.github/CODEOWNERS', 'src/CODEOWNERS', 'docs/owners.json'],
      answer: 0,
    },
  },
  {
    id: 'gh-7',
    trackId: 'github',
    tier: 'Pro',
    title: 'Reusable workflows and matrix builds',
    duration: '11 min',
    summary: 'Eliminate duplicated YAML across microservices using workflow_call and matrix strategies.',
    theory: {
      overview: 'Copy-pasting CI YAML across 20 repositories creates a maintenance nightmare whenever you upgrade Node or add a security scanner. Reusable workflows (`on: workflow_call`) let one central workflow serve every repo, while `strategy.matrix` tests multiple OSes or runtime versions in parallel.',
      keyPoints: [
        'Declare `on: workflow_call` with typed `inputs` and `secrets` in the shared workflow.',
        'Version shared workflows with git tags (`@v2`) so downstream repos adopt breaking changes safely.',
        'Matrix builds fan out jobs in parallel, catching OS-specific bugs (e.g., macOS vs. Linux paths) automatically.',
      ],
      whenToUse: 'Use reusable workflows when managing 3+ repositories or microservices with shared build/deploy standards.',
    },
    insight: 'Centralize security scans, build steps, and deployment logic in one reusable workflow repository with semantic version tags.',
    code: `on:
  workflow_call:
    inputs:
      node-version: { required: true, type: string }

jobs:
  build:
    strategy:
      matrix: { os: [ubuntu-latest, macos-latest] }
    runs-on: \${{ matrix.os }}
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with: { node-version: '\${{ inputs.node-version }}' }
      - run: npm ci && npm test`,
    capstone: 'Extract duplicated CI files across 3 repositories into a single versioned reusable workflow with matrix testing.',
    check: {
      question: 'Which trigger allows a GitHub Action workflow to be called by another workflow?',
      options: ['on: workflow_call', 'on: workflow_share', 'on: include'],
      answer: 0,
    },
  },
  {
    id: 'gh-8',
    trackId: 'github',
    tier: 'Pro',
    title: 'Deploying without stored secrets',
    duration: '11 min',
    summary: 'Authenticate GitHub Actions to AWS/GCP/Azure with short-lived tokens—no stored secrets.',
    theory: {
      overview: 'Storing long-lived AWS or GCP access keys in GitHub Secrets is a high-risk security anti-pattern—keys get leaked, shared, and rarely rotated. With OpenID Connect (OIDC), GitHub mints a short-lived signed JWT proving the exact repo and branch, which your cloud IAM role trusts and exchanges for temporary credentials.',
      keyPoints: [
        'Grant `id-token: write` in the job’s `permissions` block so GitHub can request an OIDC JWT.',
        'Scope your cloud IAM trust policy to specific repos and branches (e.g., `ref:refs/heads/main`).',
        'Credentials expire automatically after the job ends—zero static secrets to rotate or leak.',
      ],
      whenToUse: 'Replace all static cloud deploy keys in GitHub Actions with OIDC federation.',
    },
    insight: 'OpenID Connect (OIDC) eliminates long-lived IAM access keys that can leak or go stale in repository secrets.',
    code: `permissions:
  id-token: write   # Required for OIDC JWT
  contents: read

steps:
  - uses: aws-actions/configure-aws-credentials@v6
    with:
      role-to-assume: arn:aws:iam::123456789012:role/gh-deploy
      aws-region: ap-southeast-2`,
    capstone: 'Replace static cloud access keys in a deploy workflow with least-privilege OIDC role assumption scoped to your main branch.',
    check: {
      question: 'Which permission is required for a GitHub Actions job to request an OIDC token?',
      options: ['id-token: write', 'secrets: read', 'packages: admin'],
      answer: 0,
    },
  },

  // -------------------- NODE.JS --------------------
  {
    id: 'nd-1',
    trackId: 'nodejs',
    tier: 'Beginner',
    title: 'ES modules and built-in APIs',
    duration: '6 min',
    summary: 'Use modern ES Modules, built-in fetch, and node: prefix imports with zero extra dependencies.',
    theory: {
      overview: 'Modern Node.js embraces standard ES Modules (`import`/`export`), top-level `await`, built-in `fetch`, and promise-based core APIs (`node:fs/promises`). Prefixing core modules with `node:` tells Node to load the built-in module directly—preventing typosquatting or npm package collisions.',
      keyPoints: [
        'Set `"type": "module"` in `package.json` to enable native ESM across `.js` files.',
        'Prefer `node:fs/promises` over sync `readFileSync` so file I/O never blocks the event loop.',
        'Built-in `fetch`, `crypto`, `URL`, and `test` eliminate dozens of legacy npm dependencies.',
      ],
      whenToUse: 'Start every new Node.js script, CLI, or backend service with ESM and `node:` prefixed core imports.',
    },
    insight: 'Always import core modules with the `node:` prefix (e.g., `node:fs/promises`) for clarity and faster resolution.',
    code: `import { readFile } from 'node:fs/promises';

const raw = await readFile('./config.json', 'utf8');
const config = JSON.parse(raw);
console.log('Loaded app:', config.name);`,
    check: {
      question: 'Why prefer `import fs from "node:fs/promises"` over `require("fs")`?',
      options: [
        'Explicitly targets built-in async ESM APIs with no npm package collision',
        'It executes code synchronously on the event loop',
        'It bypasses operating system permissions',
      ],
      answer: 0,
    },
  },
  {
    id: 'nd-2',
    trackId: 'nodejs',
    tier: 'Beginner',
    title: 'Async, await and error handling',
    duration: '7 min',
    summary: 'Run independent promises concurrently with Promise.all and handle failures cleanly.',
    theory: {
      overview: '`async`/`await` makes asynchronous code read cleanly, but awaiting independent operations one after another creates an unnecessary waterfall. Firing independent I/O calls concurrently with `Promise.all` runs them in parallel so total wait time equals the slowest single call rather than their sum.',
      keyPoints: [
        '`Promise.all([a, b])` runs all promises concurrently and rejects fast if any one fails.',
        'Use `Promise.allSettled([a, b])` when partial success is acceptable and you want every result or error.',
        'Always wrap top-level async handlers in try/catch or pass errors to your framework’s error middleware.',
      ],
      whenToUse: 'Use `Promise.all` whenever a route or function fetches two or more independent resources.',
    },
    insight: 'Don’t await independent requests sequentially in a loop—Promise.all slashes total latency to the single slowest request.',
    code: `export async function loadDashboard(userId) {
  const [profile, notifications] = await Promise.all([
    fetch(\`/api/users/\${userId}\`).then((r) => r.json()),
    fetch(\`/api/alerts/\${userId}\`).then((r) => r.json()),
  ]);
  return { profile, notifications };
}`,
    check: {
      question: 'Which method runs multiple independent promises in parallel and fails fast if any rejects?',
      options: ['Promise.all()', 'Promise.serial()', 'await loop'],
      answer: 0,
    },
  },
  {
    id: 'nd-3',
    trackId: 'nodejs',
    tier: 'Intermediate',
    title: 'Streams and backpressure',
    duration: '9 min',
    summary: 'Process multi-gigabyte files with constant memory using stream pipelines.',
    theory: {
      overview: 'Loading a 2 GB log file with `readFile()` buffers the entire file into RAM and crashes your process with an Out-Of-Memory error. Streams process data in small chunks (e.g., 64 KB) with backpressure—automatically pausing the reader whenever the writer can’t keep up.',
      keyPoints: [
        'Memory usage stays tiny and flat regardless of whether the file is 1 MB or 100 GB.',
        'Use `pipeline()` from `node:stream/promises` instead of `.pipe()` so errors propagate and file descriptors close cleanly.',
        'Transform streams (like `createGzip()`) compose naturally between readable and writable endpoints.',
      ],
      whenToUse: 'Use stream `pipeline()` for file uploads, CSV/log processing, compression, and proxying large HTTP bodies.',
    },
    insight: 'Use `pipeline()` from `node:stream/promises` instead of `.pipe()` so errors and stream cleanup propagate automatically.',
    code: `import { createReadStream, createWriteStream } from 'node:fs';
import { createGzip } from 'node:zlib';
import { pipeline } from 'node:stream/promises';

await pipeline(
  createReadStream('huge-log.txt'),
  createGzip(),
  createWriteStream('huge-log.txt.gz')
);`,
    check: {
      question: 'Why is `stream.pipeline()` preferred over chaining `.pipe()`?',
      options: [
        'It forwards errors and destroys streams cleanly on failure',
        'It buffers the entire file into RAM first',
        'It disables compression',
      ],
      answer: 0,
    },
  },
  {
    id: 'nd-4',
    trackId: 'nodejs',
    tier: 'Intermediate',
    title: 'The event loop and microtasks',
    duration: '8 min',
    summary: 'Predict execution order across synchronous code, Promise microtasks, and timers.',
    theory: {
      overview: 'The Node.js event loop processes work in distinct queues: first the current synchronous call stack runs to completion, then the entire microtask queue (`Promise.then`, `queueMicrotask`) drains completely, and only after that does the loop advance to macrotask phases like timers (`setTimeout`) and I/O callbacks.',
      keyPoints: [
        'Synchronous code always finishes before any async callback can run.',
        'Microtasks drain completely between every phase—even before `setTimeout(..., 0)`.',
        'Recursively scheduling microtasks forever will starve timers and I/O.',
      ],
      whenToUse: 'Understanding event loop ordering helps you debug subtle race conditions and avoid starving I/O.',
    },
    insight: 'Microtasks (Promise.then / queueMicrotask) always drain completely before the event loop advances to the next setTimeout callback.',
    code: `console.log('1: sync');
setTimeout(() => console.log('4: timer'), 0);
Promise.resolve().then(() => console.log('3: microtask'));
console.log('2: sync');
// Output order: 1, 2, 3, 4`,
    check: {
      question: 'Which callback runs first after synchronous code finishes?',
      options: ['Promise.then() microtask', 'setTimeout(..., 0)', 'setImmediate()'],
      answer: 0,
    },
  },
  {
    id: 'nd-5',
    trackId: 'nodejs',
    tier: 'Advanced',
    title: 'Worker threads for heavy calculation',
    duration: '10 min',
    summary: 'Offload heavy hashing, parsing, or image math so the main event loop stays responsive.',
    theory: {
      overview: 'Because Node.js executes JS on a single main thread, any CPU-intensive synchronous loop (like video encoding, large JSON/CSV parsing, or heavy cryptography) freezes the event loop for every connected user. Worker Threads spin up isolated V8 threads so heavy computation runs in parallel.',
      keyPoints: [
        'Workers communicate via message passing (`postMessage`) or zero-copy `SharedArrayBuffer`.',
        'Don’t use Worker Threads for normal I/O (HTTP, DB)—libuv already handles I/O asynchronously.',
        'In production, reuse a fixed-size worker pool instead of spawning a brand-new Worker per request.',
      ],
      whenToUse: 'Offload image processing, PDF generation, compression, or heavy parsing to a Worker Thread pool.',
    },
    insight: 'Never run synchronous heavy loops on the main thread—a single 500ms block stalls every concurrent HTTP user.',
    code: `import { Worker } from 'node:worker_threads';

export function runHeavyJob(payload) {
  return new Promise((resolve, reject) => {
    const worker = new Worker('./worker.js', { workerData: payload });
    worker.on('message', resolve);
    worker.on('error', reject);
  });
}`,
    check: {
      question: 'When should you reach for Node.js Worker Threads?',
      options: [
        'CPU-intensive work that would otherwise block the event loop',
        'Simple database queries or HTTP calls',
        'Static file serving',
      ],
      answer: 0,
    },
  },
  {
    id: 'nd-6',
    trackId: 'nodejs',
    tier: 'Advanced',
    title: 'The built-in test runner and TypeScript',
    duration: '8 min',
    summary: 'Run unit tests and TypeScript files directly using Node’s built-in tooling.',
    theory: {
      overview: 'Modern Node.js ships with a fast, zero-dependency test runner (`node:test`), strict assertions (`node:assert/strict`), mocking utilities, and native TypeScript type stripping. You can run unit tests directly with `node --test` without installing heavy third-party test frameworks.',
      keyPoints: [
        '`node --test` automatically discovers `*.test.js` / `*.test.ts` files and runs them in parallel.',
        'Use `node:assert/strict` so equality checks use `===` semantics rather than loose `==`.',
        'Zero config and instant startup make tests fast enough to run on every save.',
      ],
      whenToUse: 'Use `node:test` for backend services, CLI tools, and libraries where you want minimal dependencies and fast CI.',
    },
    insight: 'Node’s built-in `node:test` runner and `node:assert/strict` eliminate heavy test framework overhead for libraries and APIs.',
    code: `import test from 'node:test';
import assert from 'node:assert/strict';

test('adds XP correctly', () => {
  const addXp = (current, bonus) => current + bonus;
  assert.equal(addXp(100, 50), 150);
});
// Run with: node --test`,
    check: {
      question: 'Which command executes tests written with `node:test`?',
      options: ['node --test', 'npm run built-in', 'node --jest'],
      answer: 0,
    },
  },
  {
    id: 'nd-7',
    trackId: 'nodejs',
    tier: 'Pro',
    title: 'Time limits and graceful shutdown',
    duration: '11 min',
    summary: 'Propagate request timeouts cleanly and drain HTTP servers on SIGTERM.',
    theory: {
      overview: 'Production Node.js services must be resilient to slow upstream APIs and container restarts. `AbortSignal.timeout()` enforces strict outbound timeout budgets so hung requests never pile up, while catching `SIGTERM` lets your HTTP server stop accepting new connections and drain active ones cleanly.',
      keyPoints: [
        'Always set an explicit timeout on outbound `fetch` calls using `AbortSignal.timeout(ms)`.',
        'On `SIGTERM`, call `server.close()` and close DB pools before calling `process.exit(0)`.',
        'Add a fallback hard-exit timer (e.g., 15s) in case a keep-alive socket refuses to close.',
      ],
      whenToUse: 'Implement timeout budgets and SIGTERM draining in every production Node.js API server.',
    },
    insight: 'Use AbortSignal.timeout(5000) on outbound fetches so hung upstream services never exhaust your server’s memory or sockets.',
    code: `const res = await fetch('https://api.example.com/data', {
  signal: AbortSignal.timeout(5000),
});

process.on('SIGTERM', () => {
  server.close(() => {
    console.log('Drained all connections. Exiting cleanly.');
    process.exit(0);
  });
});`,
    capstone: 'Implement a production HTTP service with request timeout budgets, AbortSignal propagation, and SIGTERM connection draining.',
    check: {
      question: 'What does `AbortSignal.timeout(5000)` accomplish on a `fetch` call?',
      options: [
        'Automatically cancels the request if it takes longer than 5 seconds',
        'Waits 5 seconds before it sends the request to the server',
        'Sends the same request again every 5 seconds until it works',
      ],
      answer: 0,
    },
  },
  {
    id: 'nd-8',
    trackId: 'nodejs',
    tier: 'Pro',
    title: 'Memory leaks and heap snapshots',
    duration: '12 min',
    summary: 'Catch unbounded caches, forgotten listeners, and closure leaks in production.',
    theory: {
      overview: 'Even with V8’s garbage collector, Node.js apps leak memory when references remain reachable—most commonly via unbounded in-memory Maps/arrays, forgotten event listeners, or closures capturing large objects. Comparing two heap snapshots under load exposes exactly which objects are accumulating.',
      keyPoints: [
        'Healthy memory forms a flat sawtooth (rises, then drops back to baseline after GC); a leak forms an upward staircase.',
        'Always cap in-memory caches with a max size or TTL (LRU eviction).',
        'Use `node --inspect` and Chrome DevTools Heap Snapshot comparison to trace retaining paths.',
      ],
      whenToUse: 'Monitor heap metrics in production and bound every cache before deploying long-lived Node services.',
    },
    insight: 'Monitor `process.memoryUsage().heapUsed` over time; a steady sawtooth is healthy GC, while an upward staircase signals a leak.',
    code: `// Safe bounded LRU-style cap example
const MAX_CACHE = 500;
const cache = new Map();

export function setCache(key, val) {
  if (cache.size >= MAX_CACHE) {
    const oldest = cache.keys().next().value;
    cache.delete(oldest);
  }
  cache.set(key, val);
}`,
    capstone: 'Run `node --inspect`, capture two heap snapshots under load, and isolate a leaking event listener using Chrome DevTools.',
    check: {
      question: 'What memory pattern typically indicates a leak in a Node.js service?',
      options: [
        'Heap usage climbing steadily without dropping back down after GC',
        'A flat sawtooth wave that resets after each GC cycle',
        'Memory dropping to zero on startup',
      ],
      answer: 0,
    },
  },
];
