# DevStack Academy

Live site: https://devstack-academy.vercel.app

A website that takes a beginner to a professional level in **GitHub, React, Next.js, Swift, SwiftUI, Node.js and Spring Boot**. It then shows how an **iPhone app and its server work together**, and teaches the skills that a **senior developer** needs.

Every lesson has four steps:

1. **Read** the idea in plain words, with the mistake most people make.
2. **Code**: study a working example, line by line. You can edit and run many of them on the page. When an app talks to a server, you see the code of both sides. Some lessons show a document instead.
3. **Practise**: fill in missing code, use Git in a practice terminal, write a function that is tested for you, or decide what to do in a real situation.
4. **Quiz**: three questions, with the reason behind each answer.

Each level ends with a timed checkpoint exam. Most exam questions show code: choose what it does, type what it prints, or click the line with the mistake. Each track has a project and a final exam with a certificate, and each path has a certification exam. Progress is saved in the browser, and you can back it up to a file. A daily review brings back the questions you missed and the flashcards you know, each time after a longer pause.

After the first visit, the site also works offline, and you can put it on the home screen of a phone. `tools/offline-plugin.js` writes the list of files for this into the finished site.

## The learning paths

| Path | Tracks | Then |
| --- | --- | --- |
| Web | GitHub, React, Next.js | Senior skills |
| iOS | GitHub, Swift, SwiftUI | Mobile + backend, senior skills |
| Backend | GitHub, Node.js, Spring Boot | Mobile + backend, senior skills |

**Mobile + backend** follows one iPhone app and its server. The server is written twice, in Node.js and in Spring Boot:

| Level | What it covers |
| --- | --- |
| Connect | The way of a request, the contract, JSON and Swift, a first app, your own Mac as the server |
| Trust | Sign-in, tokens, bad connections, errors that help people |
| Live | Long lists, working offline, photos, push messages, live updates |
| Together | Choosing a backend, using both, old versions of the app, tracing, tests, fake apps |

The **senior skills** also have four levels:

| Level | What it covers |
| --- | --- |
| Craft | Readable code, TypeScript, tests, debugging, old code, data structures |
| Systems | Databases, APIs, security, architecture, system design |
| Production | Performance, failures, releases, monitoring, outages, accessibility |
| Leadership | Planning, decisions, trade-offs, reviews, AI tools, your own career |

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
npm run dev
```

Open the address that appears in the terminal, usually http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site and updates it while you edit |
| `npm test` | Checks the lessons, quizzes, exams and saved progress |
| `npm run lint` | Looks for common mistakes in the code |
| `npm run build` | Creates the finished site in `dist` |

## How a change goes live

1. Make the change on a branch, and open a pull request.
2. GitHub Actions runs the linter, the tests and a build (`.github/workflows/ci.yml`). Vercel adds a link to a private preview.
3. Merge the pull request into `main`. Vercel runs the tests again, builds the site and puts it online (`vercel.json`).

If a test or the build fails, the live site stays as it is. To go back to an older version, open the project in Vercel, choose a deployment that worked and roll back to it.

## Find your way around

```text
src/
  data/         Everything people read: tracks, lessons, quizzes, flashcards, projects
    lessons/    One file per track, one file per level for "Mobile + backend" and the
                senior skills, and core.js with the original lessons
  pages/        One file per screen
  components/   Parts that several screens share
  lib/          Logic without a screen: progress, exams, code runner, highlighting
  index.css     Colours, fonts and shared styles
tests/          Automatic checks
```

## Add a lesson

Add an object like this to a file in `src/data/lessons/`, for example at the end of `react.js`:

```js
{
  id: 'rx-15', trackId: 'react', tier: 'Pro', minutes: 10,
  title: 'Your title',
  summary: 'One sentence about what people will learn.',
  read: [
    'An opening paragraph.',
    { h: 'A heading', p: 'Text under the heading. Put `code` in backticks.' },
  ],
  code: `const example = true;`,
  notes: [['const example', 'What this part of the code means.']],
  keyPoints: ['Something to remember.'],
  mistake: 'A common mistake, and how to avoid it.',
  exercise: fill('What to do.', `const answer = ⟦42⟧;`, 'A hint.'),
  questions: [
    q('A question?', ['The right answer', 'A wrong one', 'Another wrong one'], 'The reason.'),
    // two more
  ],
}
```

In `q()`, always write the right answer first. The site shuffles the options. Then run `npm test`, which tells you if something is missing.

There are four kinds of exercise: `fill`, `terminal`, `js` and `decide`. The comments in `src/data/lessons/helpers.js` explain each one.

A lesson appears at the end of its track, in the order of the file. In the Next.js and GitHub tracks, set `order` to choose its position.

### Exam questions with code

`src/data/exams/` has the questions that appear only in exams, one file per track. There are three kinds, and `kinds.js` explains them:

```js
'rx-7': [
  pick('What does the page show?', code`<p>{0 && 'Hi'}</p>`, ['0', 'Hi', 'Nothing', 'An error'], 'The reason.'),
  typed('How many rows render?', code`…`, ['100', 'all'], 'The reason.'),
  line('Which line is wrong?', code`
const a = 1;
a = 2; «`, 'The reason.'),
],
```

Use `prints(code, answer, why)` for code that prints something. `npm test` runs the JavaScript ones and compares. `node checks/questions.mjs swift` (or `java`) does the same for the others, and the monthly check runs both. Give the wrong options about the same length as the right one, so that nobody can guess it.

### Exercises where people write everything themselves

`src/data/builds.js` adds a second exercise to a lesson, below the one with gaps. People write a React component or a page, see it while they type, and run its tests. An entry looks like this:

```js
'rx-4': react('The task', 'starter code', '<WeatherCard />', [['What it checks', `await show(<WeatherCard />); await sees('31 °C');`]], 'a solution', 'a hint'),
```

The code runs in a sandboxed frame, which cannot reach the site or the saved progress. `src/frame/helpers.js` has everything that a test can use, and `src/frame/next.js` has small stand-ins for the parts of Next.js. `tools/frame-plugin.js` packs the frame into one file.

Two more fields are useful when several programs work together. `src/data/lessons/mobile-connect.js` has examples of both:

- `files` replaces `code` and `notes`, and shows several files next to each other: `[{ name: 'Node.js', lang: 'js', code: '…', notes: [['…', '…']] }]`.
- `flow` draws who sends what to whom: `{ title: '…', steps: [['app', 'server', 'GET /items', 'What happens here']] }`. The names come from `src/data/parties.js`.

### Projects to download

Swift, SwiftUI and Spring Boot need a real computer, so their exercises are small projects in `downloads/`, with starter code, tests and solutions. `src/data/workbooks.js` says which file belongs to which lesson. `tools/downloads-plugin.js` packs every folder in `downloads/` into a zip file when the site is built.

`downloads/shopping-list` is the complete app of the track "Mobile + backend". Its own README shows how to run and test it.

`checks/workbook.sh swift` (or `swiftui`, or `spring`) checks a workbook: every exercise has to fail with the starter code, and pass with the solution.

## Keep the lessons correct

Swift, Node.js and Spring Boot change, and an example that works today can fail next year. On the first day of each month, GitHub runs `.github/workflows/monthly.yml`:

- the examples of the Node.js, Spring Boot and "Mobile + backend" lessons, with the newest packages
- the three workbooks, first with the starter code and then with the solutions
- the shopping list app: both servers, and the iPhone app in the Simulator

The scripts are in `checks/`. They read the code directly from `src/data/lessons/`, so they test what people see. If something fails, GitHub sends an email to the owner of the repository. You can also start the check yourself, under Actions, "Monthly check", "Run workflow".

GitHub switches off monthly runs in a public repository after 60 days without a commit, and sends an email first. To switch them on again, open the workflow under Actions, and press "Enable workflow".

## Change a track or a path

`src/data/tracks.js` holds both. `PATHS` lists the tracks of each path, and in `then` those that follow after its certification. A track can list lessons of another track in `prepare`. They come first for everybody who has not learned that part yet.

## Built with

React, Vite, Tailwind CSS and Lucide icons. The site runs completely in the browser and needs no server.
