# DevStack Academy

Live site: https://devstack-academy.vercel.app

A website that takes a beginner to a professional level in **GitHub, React, Next.js, Swift and SwiftUI**, and then teaches the skills that a **senior developer** needs. There are also optional tracks for Spring Boot and Node.js.

Every lesson has four steps:

1. **Read** the idea in plain words, with the mistake most people make.
2. **Code**: study a working example, line by line. You can edit and run many of them on the page. Some lessons for senior developers show a document instead.
3. **Practise**: fill in missing code, use Git in a practice terminal, write a function that is tested for you, or decide what to do in a real situation.
4. **Quiz**: three questions, with the reason behind each answer.

Each level ends with a timed checkpoint exam. Each track has a final exam with a certificate, and the main tracks also have a project. Progress is saved in the browser, and you can back it up to a file.

## The learning path

Everybody starts with GitHub. The web path goes on with React and Next.js, and the iOS path with Swift and SwiftUI. Both lead to the senior skills, which have four levels:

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
    lessons/    One file per track, core.js with the original 40 lessons,
                and one file per level for the senior skills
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

## Built with

React, Vite, Tailwind CSS and Lucide icons. The site runs completely in the browser and needs no server.
