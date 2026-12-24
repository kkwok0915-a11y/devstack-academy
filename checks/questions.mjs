// Runs the code of the exam questions: what does it really print, and which line does the
// compiler really refuse? Usage: node checks/questions.mjs js|java|swift
import { execFile } from 'node:child_process';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CODE_QUESTIONS } from '../src/data/index.js';

const run = (command, args) =>
  new Promise((done) => {
    execFile(command, args, { timeout: 120_000 }, (error, stdout, stderr) =>
      done({ failed: Boolean(error), stdout: stdout.trim(), stderr: stderr.trim() })
    );
  });

const LANGUAGES = {
  js: { langs: ['js', 'jsx', 'ts'], file: (q) => (q.lang === 'ts' ? 'main.ts' : 'main.mjs'), print: (file) => run(process.execPath, [file]) },
  java: { langs: ['java'], file: () => 'Main.java', print: (file) => run('java', [file]) },
  swift: {
    langs: ['swift'],
    file: () => 'main.swift',
    async print(file) {
      const program = file.replace('.swift', '');
      const built = await run('swiftc', ['-swift-version', '6', '-o', program, file]);
      return built.failed ? built : run(program, []);
    },
    // The first error decides, as main.swift:7:3: error: …
    async refusedLine(file) {
      const { stderr } = await run('swiftc', ['-swift-version', '6', '-typecheck', file]);
      return Number(/main\.swift:(\d+):\d+: error/.exec(stderr)?.[1]) - 1;
    },
  },
};

// Returns a list of problems. An empty list is good.
export async function checkQuestions(name) {
  const { langs, file, print, refusedLine } = LANGUAGES[name];
  const questions = CODE_QUESTIONS.filter((q) => langs.includes(q.lang) && (q.prints || q.fails));
  const problems = [];

  async function check(question) {
    const folder = await mkdtemp(join(tmpdir(), 'question-'));
    const path = join(folder, file(question));
    await writeFile(path, `${question.code}\n`);
    if (question.fails) {
      const line = await refusedLine(path);
      if (line !== question.answer) problems.push(`${question.id}: the compiler refuses line ${line + 1}, not ${question.answer + 1}`);
      return;
    }
    const { stdout, stderr } = await print(path);
    if (stdout !== question.accepted[0]) problems.push(`${question.id}: expected ${JSON.stringify(question.accepted[0])}, got ${JSON.stringify(stdout || stderr.slice(-600))}`);
  }

  const waiting = [...questions];
  const worker = async () => {
    while (waiting.length > 0) await check(waiting.shift());
  };
  await Promise.all([1, 2, 3, 4].map(worker));
  return { count: questions.length, problems };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { count, problems } = await checkQuestions(process.argv[2]);
  console.log(`${count} exam questions checked`);
  for (const problem of problems) console.error(problem);
  process.exit(problems.length > 0 || count === 0 ? 1 : 0);
}
