import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Eye, Lightbulb, Play, RotateCcw, X } from 'lucide-react';
import { BLANK, acceptedAnswers, cleanCommand, isRightAnswer } from '../lib/answers.js';
import { highlight } from '../lib/highlight.js';
import { runJavaScript } from '../lib/runner.js';
import { useSessionState } from '../lib/storage.js';
import { Output } from './CodeStudy.jsx';
import Editor from './Editor.jsx';
import Text from './Text.jsx';

function Message({ good, children }) {
  const Icon = good ? Check : X;
  return (
    <p
      role="status"
      className={`mt-4 flex gap-3 rounded-md px-4 py-3 ${good ? 'bg-good-soft' : 'bg-bad-soft'}`}
    >
      <Icon className={`mt-0.5 size-5 shrink-0 ${good ? 'text-good' : 'text-bad'}`} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

function Hint({ children }) {
  return (
    <p className="mt-4 flex gap-3 rounded-md bg-panel px-4 py-3">
      <Lightbulb className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <span>
        <Text>{children}</Text>
      </span>
    </p>
  );
}

// ---------------- Fill in the missing code ----------------

// Each gap becomes one special character, so that the highlighter can treat the code
// as a whole. The characters come from a range that real text never uses.
const FIRST_GAP = 0xe000;
const GAPS = /([\ue000-\ue0ff])/;

function FillPractice({ lesson, language, onSolved }) {
  const { code, hint } = lesson.exercise;
  const answers = useMemo(() => [...code.matchAll(BLANK)].map((m) => acceptedAnswers(m[1])), [code]);
  const lines = useMemo(() => {
    let gap = FIRST_GAP;
    const withGaps = code.replace(BLANK, () => String.fromCharCode(gap++));
    return highlight(withGaps, language);
  }, [code, language]);

  const nothing = answers.map(() => '');
  const [saved, setTyped] = useSessionState(`fill:${lesson.id}`, nothing);
  const typed = saved.length === answers.length ? saved : nothing; // the exercise may have changed
  const [marks, setMarks] = useState(null); // true or false for each gap, after checking
  const [tries, setTries] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const sameQuotes = !['swift', 'java'].includes(language);
  const rightCount = marks?.filter(Boolean).length ?? 0;
  const solved = marks !== null && rightCount === answers.length;

  function check(event) {
    event.preventDefault();
    const next = answers.map((accepted, i) => isRightAnswer(typed[i], accepted, { sameQuotes }));
    setMarks(next);
    setTries(tries + 1);
    if (next.every(Boolean)) onSolved();
  }

  function change(i, value) {
    setTyped(typed.map((text, j) => (j === i ? value : text)));
    if (marks) setMarks(marks.map((mark, j) => (j === i ? null : mark)));
  }

  function renderGap(character, key) {
    const i = character.charCodeAt(0) - FIRST_GAP;
    const mark = marks?.[i];
    const state = mark === true ? 'blank-right' : mark === false ? 'blank-wrong' : '';
    return (
      <input
        key={key}
        value={typed[i]}
        onChange={(event) => change(i, event.target.value)}
        aria-label={`Gap ${i + 1} of ${answers.length}`}
        aria-invalid={mark === false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        style={{ width: `${Math.max(answers[i][0].length, typed[i].length, 2) + 1.5}ch` }}
        className={`blank ${state}`}
      />
    );
  }

  return (
    <form onSubmit={check}>
      <div className="code rounded-lg">
        <div className="code-lines">
          {lines.map((tokens, i) => (
            <div key={i} className="code-line">
              {tokens.map((token, j) => (
                <span key={j} className={`tok-${token.type}`}>
                  {token.text
                    .split(GAPS)
                    .map((part, k) => (GAPS.test(part) ? renderGap(part, k) : part))}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {marks && (
        <Message good={solved}>
          {solved
            ? 'All correct. You wrote working code.'
            : `${rightCount} of ${answers.length} are right. Have another look at the others.`}
        </Message>
      )}
      {showHint && !solved && <Hint>{hint}</Hint>}

      <div className="mt-4 flex flex-wrap gap-3">
        <button className="btn btn-main">Check my code</button>
        {!solved && !showHint && (
          <button type="button" onClick={() => setShowHint(true)} className="btn btn-quiet">
            <Lightbulb className="size-4" aria-hidden="true" /> Hint
          </button>
        )}
        {!solved && tries >= 2 && (
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => {
              setTyped(answers.map(([first]) => first));
              setMarks(null);
            }}
          >
            <Eye className="size-4" aria-hidden="true" /> Show the answers
          </button>
        )}
        {solved && (
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => {
              setTyped(nothing);
              setMarks(null);
              setTries(0);
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" /> Do it again
          </button>
        )}
      </div>
    </form>
  );
}

// ---------------- Type commands in a practice terminal ----------------

function TerminalPractice({ lesson, onSolved }) {
  const { steps } = lesson.exercise;
  const [stepIndex, setStepIndex] = useState(0);
  const [history, setHistory] = useState([]); // [{ command, reply }]
  const [command, setCommand] = useState('');
  const [misses, setMisses] = useState(0);
  const screen = useRef(null);
  const input = useRef(null);
  const step = steps[stepIndex];

  useEffect(() => {
    screen.current.scrollTop = screen.current.scrollHeight;
  }, [history]);

  function replyTo(text) {
    const [program, action] = text.split(' ');
    if (!['git', 'gh', 'npm'].includes(program)) return `command not found: ${program}`;
    const [, expectedAction] = step.answer.split(' ');
    return action === expectedAction
      ? `Nearly. "${program} ${action}" is right, but check what comes after it.`
      : 'That command does not do what this step asks for. Nothing was changed.';
  }

  function run(event) {
    event.preventDefault();
    const text = cleanCommand(command);
    if (!text) return;
    setCommand('');

    if (new RegExp(step.accept).test(text)) {
      setHistory([...history, { command: text, reply: step.output }]);
      setMisses(0);
      setStepIndex(stepIndex + 1);
      if (stepIndex + 1 === steps.length) onSolved();
    } else {
      setHistory([...history, { command: text, reply: replyTo(text) }]);
      setMisses(misses + 1);
    }
  }

  function restart() {
    setStepIndex(0);
    setHistory([]);
    setMisses(0);
  }

  return (
    <div>
      <ol className="mb-4 space-y-2">
        {steps.map(({ goal }, i) => {
          const done = i < stepIndex;
          return (
            <li
              key={goal}
              aria-current={i === stepIndex ? 'step' : undefined}
              className={`flex gap-3 ${i > stepIndex ? 'text-mute' : ''} ${i === stepIndex ? 'font-semibold' : ''}`}
            >
              <span
                className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold ${
                  done ? 'border-line bg-line text-on-line' : i === stepIndex ? 'border-line' : 'border-rule'
                }`}
              >
                {done ? <Check className="size-4" aria-label="Done" /> : i + 1}
              </span>
              <span>{goal}</span>
            </li>
          );
        })}
      </ol>

      <div
        className="overflow-hidden rounded-lg bg-code-ground font-mono text-[0.9375rem] leading-relaxed text-code-ink"
        onClick={() => input.current?.focus()}
      >
        <div ref={screen} className="max-h-72 overflow-y-auto px-4 pt-4" aria-live="polite">
          {history.map(({ command: past, reply }, i) => (
            <div key={i} className="mb-3 break-words whitespace-pre-wrap">
              <p>
                <span className="text-code-mute">$ </span>
                {past}
              </p>
              {reply && <p className="text-code-mute">{reply}</p>}
            </div>
          ))}
        </div>
        {step ? (
          <form onSubmit={run} className="flex items-center gap-2 px-4 pt-1 pb-4">
            <span aria-hidden="true" className="text-code-mute">
              $
            </span>
            <input
              ref={input}
              value={command}
              onChange={(event) => setCommand(event.target.value)}
              aria-label={`Command for step ${stepIndex + 1}: ${step.goal}`}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Type a command"
              className="min-h-9 w-full rounded bg-transparent px-1 text-base text-white placeholder:text-[#8d97a0]"
            />
            <button className="min-h-9 shrink-0 rounded px-3 font-sans text-sm font-semibold hover:bg-white/10">
              Run
            </button>
          </form>
        ) : (
          <p className="px-4 pb-4 text-code-mute">Finished.</p>
        )}
      </div>

      {!step && <Message good>You did every step. These are the same commands you use in a real project.</Message>}
      {step && misses >= 2 && (
        <Hint>{`One way to do it: \`${step.answer}\``}</Hint>
      )}

      {history.length > 0 && (
        <button type="button" onClick={restart} className="btn btn-quiet mt-4">
          <RotateCcw className="size-4" aria-hidden="true" /> {step ? 'Start over' : 'Do it again'}
        </button>
      )}
    </div>
  );
}

// ---------------- Write a function that is tested for you ----------------

function TestResult({ test: [expression, expected, label], result }) {
  const Icon = result.passed ? Check : X;
  return (
    <li className="flex gap-3 py-2">
      <Icon
        className={`mt-1 size-5 shrink-0 ${result.passed ? 'text-good' : 'text-bad'}`}
        aria-label={result.passed ? 'Passed' : 'Failed'}
      />
      <div className="min-w-0">
        <p className={label ? '' : 'font-mono text-[0.9375rem] break-words'}>{label ?? expression}</p>
        {!result.passed && (
          <p className="text-[0.9375rem]">
            Expected <span className="font-mono">{JSON.stringify(expected)}</span>, but got{' '}
            <span className="font-mono">{result.got}</span>
          </p>
        )}
      </div>
    </li>
  );
}

function JavaScriptPractice({ lesson, onSolved }) {
  const { starter, tests, solution, hint } = lesson.exercise;
  const [code, setCode] = useSessionState(`js:${lesson.id}`, starter);
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [tries, setTries] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const solved = result?.results?.every((test) => test.passed) ?? false;

  async function check() {
    setRunning(true);
    const next = await runJavaScript(code, tests);
    setResult(next);
    setRunning(false);
    setTries((n) => n + 1);
    if (next.results?.every((test) => test.passed)) onSolved();
  }

  return (
    <div>
      <div className="overflow-hidden rounded-lg bg-code-ground text-code-ink">
        <Editor value={code} onChange={setCode} language="js" label="Your code" />
        {(result?.logs.length > 0 || result?.error) && <Output result={result} />}
      </div>

      {result?.results && (
        <section className="mt-4" aria-live="polite">
          <h3 className="text-lg">Tests</h3>
          <ul className="mt-1 divide-y divide-rule border-y border-rule">
            {tests.map((item, i) => (
              <TestResult key={item[0]} test={item} result={result.results[i]} />
            ))}
          </ul>
        </section>
      )}
      {solved && <Message good>Every test passed. Nice work.</Message>}
      {showHint && !solved && <Hint>{hint}</Hint>}

      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={check} disabled={running} className="btn btn-main">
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

const KINDS = {
  fill: FillPractice,
  terminal: TerminalPractice,
  js: JavaScriptPractice,
};

export default function Practice({ lesson, language, onSolved }) {
  const Kind = KINDS[lesson.exercise.type];
  return (
    <div>
      <p className="mb-5 max-w-[65ch] text-lg">
        <Text>{lesson.exercise.prompt}</Text>
      </p>
      <Kind lesson={lesson} language={lesson.exercise.lang ?? language} onSolved={onSolved} />
    </div>
  );
}
