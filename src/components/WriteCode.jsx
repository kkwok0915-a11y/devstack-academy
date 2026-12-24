import { useState } from 'react';
import { Check, Eye, Lightbulb, Play, RotateCcw, X } from 'lucide-react';
import { usePracticeFrame } from '../lib/practiceFrame.js';
import { runJavaScript } from '../lib/runner.js';
import { useSessionState } from '../lib/storage.js';
import { Output } from './CodeStudy.jsx';
import Editor from './Editor.jsx';
import { Hint, Message } from './Message.jsx';
import Preview from './Preview.jsx';

function TestResult({ name, isCode, result, expected }) {
  const Icon = result.passed ? Check : X;
  return (
    <li className="flex gap-3 py-2">
      <Icon
        className={`mt-1 size-5 shrink-0 ${result.passed ? 'text-good' : 'text-bad'}`}
        aria-label={result.passed ? 'Passed' : 'Failed'}
      />
      <div className="min-w-0">
        <p className={isCode ? 'font-mono text-[0.9375rem] break-words' : ''}>{name}</p>
        {!result.passed &&
          (result.problem ? (
            <p className="text-[0.9375rem] break-words">{result.problem}</p>
          ) : (
            <p className="text-[0.9375rem]">
              Expected <span className="font-mono">{JSON.stringify(expected)}</span>, but got{' '}
              <span className="font-mono">{result.got}</span>
            </p>
          ))}
      </div>
    </li>
  );
}

// A test of a function is [expression, expected value, name], and a test of a page is
// [name, steps]. This brings both into one shape for the list on the screen.
const describeTest = (task, test) =>
  task.type === 'js'
    ? { name: test[2] ?? test[0], isCode: !test[2], expected: test[1] }
    : { name: test[0], isCode: false };

// Write a function, a component or a page, and let the site test it.
export default function WriteCode({ id, task, onSolved }) {
  const { type, starter, tests, solution, hint } = task;
  const [code, setCode] = useSessionState(`${type}:${id}`, starter);
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [tries, setTries] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const onPage = type !== 'js';
  const frame = usePracticeFrame(onPage ? { code, kind: type, preview: task.preview } : null);
  const solved = result?.results?.every((test) => test.passed) ?? false;

  async function check() {
    setRunning(true);
    const next = await (onPage ? frame.runTests(code, tests) : runJavaScript(code, tests));
    setResult(next);
    setRunning(false);
    setTries((n) => n + 1);
    if (next.results?.every((test) => test.passed)) onSolved();
  }

  return (
    <div>
      <div className="overflow-hidden rounded-lg bg-code-ground text-code-ink">
        <Editor
          value={code}
          onChange={setCode}
          language={type === 'react' ? 'jsx' : type}
          label="Your code"
        />
        {!onPage && (result?.logs.length > 0 || result?.error) && <Output result={result} />}
      </div>

      {onPage && <Preview frame={frame} />}

      {result?.results && (
        <section className="mt-4" aria-live="polite">
          <h3 className="text-lg">Tests</h3>
          <ul className="mt-1 divide-y divide-rule border-y border-rule">
            {tests.map((test, i) => (
              <TestResult key={test[0]} {...describeTest(task, test)} result={result.results[i]} />
            ))}
          </ul>
        </section>
      )}
      {onPage && result?.error && (
        <Message>
          {`The tests cannot start. ${result.error.line ? `Line ${result.error.line}: ` : ''}${result.error.message}`}
        </Message>
      )}
      {solved && <Message good>Every test passed. Nice work.</Message>}
      {showHint && !solved && <Hint>{hint}</Hint>}

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={check}
          disabled={running || (onPage && !frame.ready)}
          className="btn btn-main"
        >
          <Play className="size-4" aria-hidden="true" /> {running ? 'Running' : 'Run the tests'}
        </button>
        {!solved && !showHint && (
          <button type="button" onClick={() => setShowHint(true)} className="btn btn-quiet">
            <Lightbulb className="size-4" aria-hidden="true" /> Hint
          </button>
        )}
        {!solved && tries >= 2 && (
          <button type="button" onClick={() => setCode(solution)} className="btn btn-quiet">
            <Eye className="size-4" aria-hidden="true" /> Show a solution
          </button>
        )}
        {code !== starter && (
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => {
              setCode(starter);
              setResult(null);
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" /> Reset
          </button>
        )}
      </div>
    </div>
  );
}
