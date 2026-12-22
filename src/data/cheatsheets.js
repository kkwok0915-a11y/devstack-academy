const s = (label, code) => ({ label, code });

export const CHEAT_SHEETS = {
  swift: {
    essentials: [
      s('Constant and variable', 'let name = "Mia"\nvar score = 0'),
      s('Text with values', 'print("\\(name) has \\(score) points")'),
      s('Function', 'func area(width: Double, height: Double) -> Double {\n  width * height\n}'),
      s('Unwrap an optional', 'guard let user else { return }\nlet city = user.city ?? "Unknown"'),
      s('Loop', 'for item in items { print(item) }\nfor i in 0..<5 { print(i) }'),
      s('Enum with switch', 'switch status {\ncase .loading: showSpinner()\ncase .done(let data): show(data)\n}'),
    ],
    pro: [
      s('Transform a list', 'let names = users.filter { $0.isActive }.map { $0.name }'),
      s('Decode JSON', 'let user = try JSONDecoder().decode(User.self, from: data)'),
      s('Run work in parallel', 'async let a = loadA()\nasync let b = loadB()\nlet (x, y) = try await (a, b)'),
      s('Avoid a cycle', 'button.onTap = { [weak self] in self?.save() }'),
      s('Test', '@Test func adds() {\n  #expect(add(1, 2) == 3)\n}'),
    ],
  },
  swiftui: {
    essentials: [
      s('Local state', '@State private var isOpen = false'),
      s('Two-way binding', 'Toggle("Alerts", isOn: $isOpen)'),
      s('Shared store', '@Observable final class AppStore { var name = "" }'),
      s('List', 'List(items) { item in Text(item.title) }'),
      s('Sheet', '.sheet(isPresented: $isOpen) { SettingsView() }'),
    ],
    pro: [
      s('Load and cancel', '.task(id: query) { await search(query) }'),
      s('Why did this redraw?', 'let _ = Self._printChanges()'),
      s('Protect shared state', 'actor Cache { private var map: [String: Data] = [:] }'),
      s('Navigate from code', 'NavigationStack(path: $path) { ... }\npath.append(.settings)'),
    ],
  },
  react: {
    essentials: [
      s('Line things up in a row (CSS)', '.row {\n  display: flex;\n  gap: 12px;\n  align-items: center;\n}'),
      s('Component with props', 'function Card({ title, children }) {\n  return <section><h2>{title}</h2>{children}</section>;\n}'),
      s('State', 'const [count, setCount] = useState(0);\nsetCount((c) => c + 1);'),
      s('List', '{items.map((item) => <li key={item.id}>{item.name}</li>)}'),
      s('Conditional', '{isOpen ? <Menu /> : null}\n{count > 0 && <Badge count={count} />}'),
      s('Input', '<input value={text} onChange={(e) => setText(e.target.value)} />'),
      s('Change one item in a list', 'setItems(items.map((i) => i.id === id ? { ...i, done: true } : i));'),
    ],
    pro: [
      s('Effect with cleanup', 'useEffect(() => {\n  const id = setInterval(tick, 1000);\n  return () => clearInterval(id);\n}, []);'),
      s('Reducer', 'const [state, dispatch] = useReducer(reducer, initial);\ndispatch({ type: "added", item });'),
      s('Form action', 'const [error, submit, isPending] = useActionState(save, null);\n<form action={submit}>...</form>'),
      s('Load a component on demand', 'const Chart = lazy(() => import("./Chart.jsx"));'),
      s('Test', 'await user.click(screen.getByRole("button", { name: "Save" }));'),
    ],
  },
  nextjs: {
    essentials: [
      s('New project', 'npx create-next-app@latest my-app'),
      s('Page with a parameter', 'export default async function Page({ params }) {\n  const { slug } = await params;\n}'),
      s('Browser code', "'use client';"),
      s('Link', '<Link href="/about">About</Link>'),
      s('Form that saves', "'use server';\nexport async function save(formData) {\n  // check the user, save, then:\n  revalidatePath('/notes');\n}"),
    ],
    pro: [
      s('Cache a function', "'use cache';\ncacheLife('hours');\ncacheTag('products');"),
      s('Refresh cached data', "updateTag('products');              // at once\nrevalidateTag('products', 'max');   // in the background"),
      s('Stream a slow part', '<Suspense fallback={<Skeleton />}><Data /></Suspense>'),
      s('Run before a request', "// proxy.ts\nexport const config = { matcher: ['/admin/:path*'] };"),
      s('Start tracing', '// instrumentation.ts\nexport async function register() {}'),
    ],
  },
  github: {
    essentials: [
      s('See what changed', 'git status\ngit diff'),
      s('Save a snapshot', 'git add file.js\ngit commit -m "Add search box"'),
      s('New branch', 'git switch -c feat/search'),
      s('Send and receive', 'git pull\ngit push'),
      s('Unstage a file', 'git restore --staged file.js'),
      s('Undo a shared commit', 'git revert <commit>'),
    ],
    pro: [
      s('Clean up your branch', 'git rebase -i origin/main\ngit push --force-with-lease'),
      s('Find the commit that broke it', 'git bisect start\ngit bisect bad\ngit bisect good v1.0\ngit bisect run npm test'),
      s('Get back a lost commit', 'git reflog\ngit switch -c rescue <commit>'),
      s('Put work aside', 'git stash\ngit stash pop'),
      s('Open a pull request', 'gh pr create --fill'),
      s('Cloud login without a key', 'permissions: { id-token: write, contents: read }'),
    ],
  },
  springboot: {
    essentials: [
      s('REST controller', '@RestController @RequestMapping("/api/v1")'),
      s('Read-only transaction', '@Transactional(readOnly = true)'),
      s('Shared error handling', '@RestControllerAdvice'),
    ],
    pro: [
      s('Virtual threads', 'spring.threads.virtual.enabled=true'),
      s('Avoid N+1 queries', '@EntityGraph(attributePaths = "items")'),
      s('Graceful shutdown', 'server.shutdown=graceful'),
    ],
  },
  nodejs: {
    essentials: [
      s('Read files', "import { readFile } from 'node:fs/promises';"),
      s('Run requests together', 'await Promise.all([reqA, reqB]);'),
      s('Run tests', 'node --test'),
    ],
    pro: [
      s('Safe streams', 'await pipeline(source, transform, target);'),
      s('Request with a time limit', 'fetch(url, { signal: AbortSignal.timeout(5000) })'),
      s('Inspect memory', 'node --inspect server.js'),
    ],
  },
};
