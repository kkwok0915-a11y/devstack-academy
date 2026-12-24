import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Eye, Lightbulb, RotateCcw } from 'lucide-react';
import { filesOf } from '../data/index.js';
import { BLANK, acceptedAnswers, cleanCommand, isRightAnswer } from '../lib/answers.js';
import { highlight } from '../lib/highlight.js';
import { useSessionState } from '../lib/storage.js';
import Decisions from './Decisions.jsx';
import { Hint, Message } from './Message.jsx';
import Text from './Text.jsx';
import WorkbookTask from './WorkbookTask.jsx';
import WriteCode from './WriteCode.jsx';

// ---------------- Fill in the missing code ----------------

// Each gap becomes one special character, so that the highlighter can treat the code
// as a whole. The characters come from a range that real text never uses.
const FIRST_GAP = 0xe000;
const GAPS = /([\ue000-\ue0ff])/;

function FillPractice({ id, task, language, onSolved }) {
  const { code, hint } = task;
  const answers = useMemo(() => [...code.matchAll(BLANK)].map((m) => acceptedAnswers(m[1])), [code]);
  const lines = useMemo(() => {
    let gap = FIRST_GAP;
    const withGaps = code.replace(BLANK, () => String.fromCharCode(gap++));
    return highlight(withGaps, language);
  }, [code, language]);

  const nothing = answers.map(() => '');
  const [saved, setTyped] = useSessionState(`fill:${id}`, nothing);
  const typed = saved.length === answers.length ? saved : nothing; // the exercise may have changed
  const [marks, setMarks] = useState(null); // true or false for each gap, after checking
  const [tries, setTries] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const isText = language === 'text';
  const rules = {
    sameQuotes: !['swift', 'java'].includes(language),
    anyCase: isText || language === 'sql',
  };
  const rightCount = marks?.filter(Boolean).length ?? 0;
  const solved = marks !== null && rightCount === answers.length;

  function check(event) {
    event.preventDefault();
    const next = answers.map((accepted, i) => isRightAnswer(typed[i], accepted, rules));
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
      <div className={`code rounded-lg ${isText ? 'code-text' : ''}`}>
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
            ? `All correct. ${isText ? 'This is a document that people can use.' : 'You wrote working code.'}`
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

// Programs that the practice terminal knows. A step can use others as well.
const PROGRAMS = ['git', 'gh', 'npm', 'node', 'java', 'docker', 'curl'];

function TerminalPractice({ task, onSolved }) {
  const { steps } = task;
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
    const known = [...PROGRAMS, ...steps.map(({ answer }) => answer.split(' ')[0])];
    if (!known.includes(program)) return `command not found: ${program}`;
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

const KINDS = {
  fill: FillPractice,
  terminal: TerminalPractice,
  js: WriteCode,
  react: WriteCode,
  html: WriteCode,
  decide: Decisions,
};

function Task({ lesson, task, onSolved, name = '' }) {
  const Kind = KINDS[task.type];
  const language = task.lang ?? filesOf(lesson)[0].lang;
  return (
    <>
      <p className="mb-5 max-w-[65ch] text-lg">
        <Text>{task.prompt}</Text>
      </p>
      <Kind id={`${lesson.id}${name}`} task={task} language={language} onSolved={onSolved} />
    </>
  );
}

export default function Practice({ lesson, onSolved, onBuilt }) {
  return (
    <div>
      <Task lesson={lesson} task={lesson.exercise} onSolved={onSolved} />
      {(lesson.build || lesson.inWorkbook) && (
        <section className="mt-12 border-t-4 border-line pt-5">
          <h2 className="mb-3 text-2xl">Now write it yourself</h2>
          {lesson.build ? (
            <Task lesson={lesson} task={lesson.build} name=":build" onSolved={onBuilt} />
          ) : (
            <WorkbookTask lesson={lesson} />
          )}
        </section>
      )}
    </div>
  );
}
