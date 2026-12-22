// Set lang when a snippet is written in another language than its track.
const s = (label, code, lang) => ({ label, code, lang });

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
  senior: {
    essentials: [
      s('Describe a pull request', '# What\nCustomers can download their invoices.\n\n# Why\nSupport sends about 40 invoices a week by hand.\n\n# How to test\nSign in as a customer, open an order and choose "Invoice".\n\n# Risk and way back\nLow. Switch off the flag "invoice-download".', 'text'),
      s('Look things up quickly', 'const byId = new Map(items.map((i) => [i.id, i]));\nconst item = byId.get(id);'),
      s('See why a query is slow', 'EXPLAIN ANALYZE\nSELECT * FROM orders WHERE customer_id = 42;', 'sql'),
      s('Check and change in one step', '-- If no row changed, somebody else was faster\nUPDATE products SET stock = stock - 1\nWHERE id = 7 AND stock > 0;', 'sql'),
      s('Find out why a line exists', 'git blame src/price.js\ngit log -L 40,60:src/price.js', 'bash'),
      s('Status codes', '200 OK            201 Created\n400 Bad request   401 Not signed in\n403 Not allowed   404 Not found\n429 Too many      500 Our fault', 'http'),
    ],
    pro: [
      s('Pause before a retry', '// 1, 2 and 4 seconds, plus a little chance\nconst delay = (attempt) =>\n  1000 * 2 ** attempt + Math.random() * 500;'),
      s('Add an index while people save data', 'CREATE INDEX CONCURRENTLY orders_by_customer\n  ON orders (customer_id, created_at DESC);', 'sql'),
      s('Failure that a target allows in 30 days', '99%      7 hours 12 minutes\n99.9%    43 minutes\n99.99%   4 minutes', 'text'),
      s('Update during an outage', 'Since 14:02, one in three payments has failed. We are going back to the last version. Next update at 14:45.', 'text'),
      s('Decision record', '# 7. Title of the decision\n\nDate:\nStatus: proposed\n\n## Situation\n\n## Decision\n\n## Options\n\n## Consequences', 'text'),
      s('Design document', '# Problem\n\n# Goals, with numbers\n\n# Not part of this\n\n# Proposal\n\n# Alternatives, including doing nothing\n\n# Risks, and how we notice them\n\n# Steps, with the scary part first', 'text'),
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
