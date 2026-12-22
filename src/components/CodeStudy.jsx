import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { ArrowRight, ExternalLink, Play, RotateCcw } from 'lucide-react';
import { filesOf } from '../data/index.js';
import { runJavaScript } from '../lib/runner.js';
import { useSessionState } from '../lib/storage.js';
import CodeBlock, { CopyButton } from './CodeBlock.jsx';
import Editor from './Editor.jsx';
import Text from './Text.jsx';

export function Output({ result }) {
  const box = useRef(null);

  // The output appears below the code, so bring it into view.
  useEffect(() => {
    box.current.scrollIntoView({ block: 'nearest' });
  }, [result]);

  return (
    <div ref={box} aria-live="polite" className="border-t border-white/15 px-4 py-3 font-mono text-[0.9375rem]">
      <p className="mb-1 font-sans text-sm text-code-mute">Output</p>
      {result.logs.map((line, i) => (
        <p key={i} className="whitespace-pre-wrap">
          {line}
        </p>
      ))}
      {result.error && (
        <p className="text-[#ff9d90]">
          {result.error.line && `Line ${result.error.line}: `}
          {result.error.message}
        </p>
      )}
      {!result.error && result.logs.length === 0 && (
        <p className="text-code-mute">Nothing was printed. Use console.log() to show a value.</p>
      )}
    </div>
  );
}

function Toolbar({ children }) {
  return (
    <div className="flex flex-wrap items-center gap-x-1 border-b border-white/15 px-2 py-1.5">
      {children}
    </div>
  );
}

function ToolbarButton({ icon: Icon, children, ...props }) {
  return (
    <button
      type="button"
      className="inline-flex min-h-9 items-center gap-1.5 rounded px-2 text-sm font-semibold hover:bg-white/10 disabled:opacity-45"
      {...props}
    >
      <Icon className="size-4" aria-hidden="true" />
      {children}
    </button>
  );
}

// Code that runs right here: JavaScript prints its output, HTML and CSS show a preview.
function LiveCode({ lesson, language }) {
  const [code, setCode] = useSessionState(`code:${lesson.id}`, lesson.code);
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const preview = useDeferredValue(code);
  const isHtml = language === 'html';

  async function run() {
    setRunning(true);
    setResult(await runJavaScript(code));
    setRunning(false);
  }

  return (
    <>
      <div className="overflow-hidden rounded-lg bg-code-ground text-code-ink">
        <Toolbar>
          {!isHtml && (
            <ToolbarButton icon={Play} onClick={run} disabled={running}>
              {running ? 'Running' : 'Run'}
            </ToolbarButton>
          )}
          <ToolbarButton
            icon={RotateCcw}
            disabled={code === lesson.code}
            onClick={() => {
              setCode(lesson.code);
              setResult(null);
            }}
          >
            Reset
          </ToolbarButton>
          <CopyButton text={code} />
          <span className="ml-auto px-2 text-sm text-code-mute">You can edit this code</span>
        </Toolbar>
        <Editor value={code} onChange={setCode} language={language} label="Example code" />
        {result && <Output result={result} />}
      </div>

      {isHtml && (
        <div className="mt-4 overflow-hidden rounded-lg border-2 border-rule">
          <p className="border-b border-rule bg-panel px-4 py-2 text-sm font-semibold">Preview</p>
          <iframe
            title="Preview of the page"
            sandbox=""
            srcDoc={`<!doctype html><style>:root{color-scheme:light}body{margin:20px;background:#fff;color:#17191c;font:16px/1.5 sans-serif}</style>${preview}`}
            className="block h-80 w-full bg-white"
          />
        </div>
      )}
    </>
  );
}

// Several files, or the same thing in several languages, as tabs above the code.
function FileTabs({ files, current, onChoose }) {
  const tabs = useRef([]);

  // The arrow keys move between the tabs, as people know it from other programs.
  function handleKeyDown(event) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const next = (current + step + files.length) % files.length;
    onChoose(next);
    tabs.current[next].focus();
  }

  return (
    <div role="tablist" aria-label="Files" onKeyDown={handleKeyDown} className="mb-3 flex flex-wrap gap-2">
      {files.map(({ name }, i) => (
        <button
          key={name}
          ref={(element) => {
            tabs.current[i] = element;
          }}
          type="button"
          role="tab"
          id={`tab-${i}`}
          aria-selected={i === current}
          aria-controls="file"
          tabIndex={i === current ? 0 : -1}
          onClick={() => onChoose(i)}
          className={`min-h-11 rounded-md border-2 px-4 font-semibold ${
            i === current ? 'border-line bg-line text-on-line' : 'border-rule hover:border-ink'
          }`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

function Notes({ notes, onMark }) {
  return (
    <section className="mt-8">
      <h2 className="text-xl">What the lines mean</h2>
      <dl className="mt-3 divide-y divide-rule border-y border-rule">
        {notes.map(([snippet, meaning]) => (
          <div
            key={snippet}
            onMouseEnter={() => onMark(snippet)}
            onMouseLeave={() => onMark(null)}
            className="grid grid-cols-1 gap-x-6 gap-y-1 py-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
          >
            <dt className="font-mono text-[0.9375rem] font-semibold break-words">{snippet}</dt>
            <dd>
              <Text>{meaning}</Text>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// The code step of a lesson: an example, and what its lines mean.
export default function CodeStudy({ lesson, track }) {
  const [marked, setMarked] = useState(null);
  const [chosen, setChosen] = useState(0);
  const top = useRef(null);
  const files = filesOf(lesson);
  const file = files[chosen];

  function choose(index) {
    setChosen(index);
    setMarked(null);
  }

  const content = (
    <>
      {lesson.runnable ? (
        <LiveCode lesson={lesson} language={file.lang} />
      ) : (
        <div className="overflow-hidden rounded-lg bg-code-ground text-code-ink">
          <Toolbar>
            <CopyButton key={chosen} text={file.code} />
            {track.playground && (
              <a
                href={track.playground.url}
                target="_blank"
                rel="noreferrer"
                className="ml-auto inline-flex min-h-9 items-center gap-1.5 rounded px-2 text-sm font-semibold hover:bg-white/10"
              >
                Try it in {track.playground.name}
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            )}
          </Toolbar>
          <CodeBlock key={chosen} code={file.code} language={file.lang} markedText={marked} />
        </div>
      )}
      {file.notes && <Notes notes={file.notes} onMark={setMarked} />}
    </>
  );

  if (files.length === 1) return <div>{content}</div>;

  return (
    <div ref={top} className="scroll-mt-4">
      <FileTabs files={files} current={chosen} onChoose={choose} />
      <div role="tabpanel" id="file" aria-labelledby={`tab-${chosen}`}>
        {content}
      </div>
      {chosen < files.length - 1 && (
        <button
          type="button"
          className="btn btn-quiet mt-6"
          onClick={() => {
            choose(chosen + 1);
            top.current.scrollIntoView();
          }}
        >
          Go on with {files[chosen + 1].name}
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
