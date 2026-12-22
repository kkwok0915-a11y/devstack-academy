// Longer explanations for the core lessons, keyed by lesson id. They appear between
// the overview and "When to use it". Each entry: [heading, text].
export const READING = {
  // ---------------- SwiftUI ----------------
  'sw-1': [
    ['Stacks inside stacks', 'Real screens are stacks inside stacks. A row is an `HStack`, the text inside it is a `VStack`, and a badge on top of a photo is a `ZStack`. Build a small piece, turn it into its own `View`, and use it like any built-in view. When a body no longer fits on your screen, it is time to split it.'],
    ['Modifiers wrap', 'A modifier never edits a view. It returns a new view with the old one inside. That is why order matters: `.padding()` before `.background()` gives a different result than the other way round.'],
  ],
  'sw-2': [
    ['Why a plain property is not enough', 'SwiftUI creates and throws away view structs all the time, and a normal property would lose its value each time. `@State` keeps the value in a safe place that belongs to the view for as long as it is on screen.'],
    ['Data down, changes up', 'Pass a plain value when a child only shows something. Pass a binding when the child may change it. Text fields, toggles and sliders all take bindings, because changing a value is their whole job.'],
  ],
  'sw-3': [
    ['Who owns the store?', 'The view that creates the store keeps it with `@State`. Views below it receive the store as a normal property, or read it with `@Environment(CartStore.self)` after a parent has added it with `.environment(store)`. Use `@Bindable` when you need a `$` binding to one of its properties.'],
    ['What belongs in a store', 'Put data and rules in the store, and layout in the view. You can then test a method such as `add(_:)` without showing a screen. Details that matter to a single view, such as whether a menu is open, stay in that view as `@State`.'],
  ],
  'sw-4': [
    ['Values instead of screens', 'A `NavigationLink(value:)` or a button adds a value to the path. SwiftUI then asks your `navigationDestination` which view belongs to that value. The list does not need to know anything about the next screen.'],
    ['Deep links and saved state', 'The path is plain data, so you can build it yourself. When the app opens from a link to lesson 7, set the path to `[.lesson(id: "7")]`. The right screen appears, with a working Back button.'],
  ],
  'sw-5': [
    ['Loading when a screen appears', '`.task { await load() }` starts when the view appears and is cancelled when it goes away. You do not need `onAppear`, and you do not have to keep the task in a variable.'],
    ['What cancelling means', 'Cancelling does not stop code by force. It sets a flag, and well-behaved functions notice it: `Task.sleep` and `URLSession` throw an error at once. In your own long loops, check `Task.isCancelled` or call `try Task.checkCancellation()`.'],
  ],
  'sw-6': [
    ['How views agree on a size', 'Layout is a short conversation. The parent offers a size. The child answers with the size it wants, and the parent has to accept it. Then the parent decides on the position. Text takes only what it needs, while `Color` and `Spacer` take everything they are offered.'],
    ['Try these first', 'Use `Grid` for rows and columns that line up, `ViewThatFits` to choose between a wide and a narrow version, and `containerRelativeFrame` to size something by its container. Write your own `Layout` when none of them fits, for example for tags that wrap onto new lines.'],
  ],
  'sw-7': [
    ['Three places for state', 'State that the interface shows belongs to the main actor. State that several background tasks share belongs to an actor of its own. Everything else should be a value that is copied, never shared. If you can say which of the three a piece of data is, the compiler will rarely complain.'],
    ['Crossing the border', 'When a value moves from one actor to another, Swift checks that it is `Sendable`. Structs and enums made of Sendable parts usually pass without extra work. Classes often do not, because both sides could change them. New app projects in current Xcode versions run your code on the main actor by default, so you choose background work only where you need it.'],
  ],
  'sw-8': [
    ['What makes a view redraw', 'SwiftUI runs `body` again when something it reads has changed: state, a binding, an observed property or a value from the parent. Running `body` is normally very fast. It becomes a problem when it does heavy work, or when thousands of rows run again for a change that concerns only one of them.'],
    ['The usual fixes', 'Move heavy work out of `body` and keep the result. Pass each row only the values it shows, instead of the whole store. Use `LazyVStack` or `List` for long content, and give every row a stable `id`, so that SwiftUI can tell which rows are the same as before.'],
  ],

  // ---------------- Next.js ----------------
  'nx-1': [
    ['Layouts inside layouts', 'Each folder can have its own `layout.tsx`. The layout of `/docs` sits inside the root layout, and every page below `/docs` sits inside both. When you move between two docs pages, the layouts stay on screen and only the page changes.'],
    ['Folders with special names', 'Put a folder name in parentheses, such as `(marketing)`, to group pages without changing the address. Use `[...path]` to catch any number of segments, for example `/docs/a/b/c`.'],
  ],
  'nx-2': [
    ['What runs where', 'A Server Component runs on the server, and the browser receives only its result. It can read files, databases and secrets, but it cannot use state, effects or click handlers. A Client Component is also rendered on the server for the first load. Then it runs in the browser, where it becomes interactive.'],
    ['Drawing the border', 'The directive marks a border, not a single component. Everything that a client file imports becomes client code too. Keep that area small: a page on the server, with a few interactive islands such as a search box or a like button.'],
  ],
  'nx-3': [
    ['From form to database', 'Pass the function to the `action` of a form. When someone submits it, Next.js sends the fields to the server, runs your function and returns the updated page. You write no API route and no `fetch`.'],
    ['Show what is happening', 'Use `useActionState` from React to show errors and a saving state. Return expected problems, such as "Title is required", as data. Throw only when something is really broken, because that shows the error page.'],
  ],
  'nx-4': [
    ['How it works', 'The server keeps the connection open. It sends the finished parts of the page first, with your fallback where something is missing. When the slow part is ready, the server sends it through the same connection and React puts it in place. The browser makes no extra request.'],
    ['Where to put the boundaries', 'Group things that belong together, and separate things that load at different speeds. Many spinners that finish one after another feel restless. One boundary for each section of the page is a good start.'],
  ],
  'nx-5': [
    ['What to cache, and what not', 'Ask two questions. Is the result the same for many people? Is it fine if it is a few minutes old? If both answers are yes, cache it. Catalogue prices, articles and menus are good candidates. A shopping cart is not.'],
    ['Time or events', '`cacheLife` refreshes by the clock. `cacheTag` with `updateTag` or `revalidateTag` refreshes when something happens. Most apps use both: an event for quick updates, and a time limit in case an event was missed.'],
  ],
  'nx-6': [
    ['What it is good at', 'The proxy sees only the request, not the page. That is enough to send visitors without a session to the login page, to choose a language from the `Accept-Language` header, or to add a security header to every response.'],
    ['What belongs elsewhere', 'Do not load user data or check detailed permissions here. The proxy runs before every matching request, including pages that Next.js loads in advance. Do the real check in the page, the Server Action or the function that reads the data.'],
  ],
  'nx-7': [
    ['Fixed shell, live holes', 'While building, Next.js prepares everything it can know in advance. Where it meets a `<Suspense>` around live data, it leaves a hole and keeps the fallback. A visitor receives the prepared page at once, and the holes are filled in the same response.'],
    ['Finding the line', 'Anything that reads cookies, headers or data that is not cached belongs in a hole. Everything else can be part of the shell. If you forget a `<Suspense>`, Next.js tells you during development, so you cannot slow down a page by accident.'],
  ],
  'nx-8': [
    ['Logs, metrics and traces', 'A log is a message about one moment. A metric is a number over time, such as errors per minute. A trace follows one request through every step. Metrics tell you that something is wrong, traces show where, and logs explain why.'],
    ['Start small', 'Next.js already records spans for rendering, fetches and route handlers. Connect an exporter, look at your slowest page, and add your own span only where you need more detail, such as around a database call.'],
  ],

  // ---------------- GitHub ----------------
  'gh-1': [
    ['The daily loop', 'Start from an up-to-date `main`. Create a branch, make a few small commits, push, and open a pull request. When the checks are green and someone has approved it, merge it and delete the branch. Then start the next one.'],
    ['What makes a good pull request', 'It does one thing, and it is small enough to review in ten minutes. The title says what changes. The description says why, and how to test it. When the interface changes, a screenshot saves many words.'],
  ],
  'gh-2': [
    ['Three situations', 'You changed a file and want the old version back: `git restore file`. You staged something too early: `git restore --staged file`. You committed something wrong: `git revert` if others already have the commit, or `git reset` if nobody does.'],
    ['reset has three strengths', '`--soft` moves the branch but keeps your changes staged. The normal `--mixed` keeps the changes in your files and unstages them. `--hard` throws the changes away. If in doubt, leave out `--hard`.'],
  ],
  'gh-3': [
    ['What rebasing does', 'Git takes your commits off the branch, moves the branch to the newest `main`, and puts your commits back on top, one at a time. The result reads as if you had started today. The commits have the same changes but new ids.'],
    ['The words in the list', '`pick` keeps a commit. `reword` changes its message. `squash` joins it with the one above and lets you edit the message, while `fixup` does the same and drops the message. Delete a line, and the commit is gone. If it gets messy, `git rebase --abort` takes you back.'],
  ],
  'gh-4': [
    ['Workflow, job, step', 'A workflow is one YAML file. It contains jobs, which run at the same time on separate machines. Each job contains steps, which run one after another. A step either runs a command with `run`, or a ready-made action with `uses`.'],
    ['When a check fails', 'Open the pull request, follow the red cross to the log and read the first error, not the last. Run the same command on your own computer. Most failures come from a missing file, a different version or a test that depends on your machine.'],
  ],
  'gh-5': [
    ['Do it by hand first', 'After you mark one good and one bad commit, Git checks out a commit in the middle. Try your app, then type `git bisect good` or `git bisect bad`. Git jumps to the middle of what is left, until only one commit remains.'],
    ['Let a script decide', 'If a command can detect the bug, `git bisect run` repeats the test for you. The exit code decides: 0 means good, 125 means this commit cannot be tested, and most other codes mean bad.'],
  ],
  'gh-6': [
    ['From suggestion to rule', 'On its own, CODEOWNERS only asks the right people for a review. It becomes a rule when you turn on "Require review from Code Owners" in a ruleset for `main`.'],
    ['Useful rules for main', 'Require a pull request, at least one approval and passing checks. Block force pushes. Apply the rules to administrators too, because everyone makes mistakes.'],
  ],
  'gh-7': [
    ['Two ways to share steps', 'A reusable workflow shares whole jobs, and you call it with `uses` at the job level. A composite action shares a few steps, and you use it inside a job. Choose the first for a complete pipeline, and the second for a setup routine.'],
    ['Test on several systems', 'A matrix creates one job for each combination of values. Use it for the versions you promise to support. Set `fail-fast: false` if you want to see all results, instead of stopping at the first failure.'],
  ],
  'gh-8': [
    ['How the exchange works', 'The job asks GitHub for a signed token that says which repository, branch and workflow it belongs to. It sends this token to your cloud. The cloud checks the signature and your trust rule, then returns credentials that are valid for a short time, often an hour.'],
    ['Set it up once', 'In the cloud account, add GitHub as an identity provider and create a role that trusts one repository and branch. In the workflow, grant `id-token: write` and name the role. Then delete the old keys from your repository secrets.'],
  ],
};
