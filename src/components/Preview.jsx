import { useCallback, useEffect, useRef, useState } from 'react';

const TYPING_PAUSE = 400; // milliseconds
const TIME_LIMIT = 60000;

// Shows and tests a page or a component in a sandboxed frame. The frame has no access to the
// site, so nothing that somebody types there can touch the saved progress.
// Pass null if the exercise does not need a frame.
export function usePracticeFrame(task) {
  const [page, setPage] = useState(null); // the program inside the frame, or 'failed'
  const [ready, setReady] = useState(false);
  const [height, setHeight] = useState(0);
  const [shown, setShown] = useState({ error: null, logs: [] });
  const element = useRef(null);
  const job = useRef(0);
  const waiting = useRef(new Map()); // job -> the function that takes the results

  const needed = task !== null;
  useEffect(() => {
    if (!needed) return;
    import('virtual:frame').then(
      (file) => setPage(file.default),
      () => setPage('failed')
    );
  }, [needed]);

  useEffect(() => {
    function receive({ source, data }) {
      if (!element.current || source !== element.current.contentWindow) return;
      if (data.type === 'ready') setReady(true);
      if (data.type === 'height') setHeight(data.height);
      if (data.type === 'shown' && data.id === job.current) setShown(data);
      if (data.type === 'results') {
        waiting.current.get(data.id)?.(data);
        waiting.current.delete(data.id);
      }
    }
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, []);

  const post = useCallback((message) => {
    job.current += 1;
    element.current.contentWindow.postMessage({ ...message, id: job.current }, '*');
    return job.current;
  }, []);

  // Draws the page again after a short pause in typing
  const { code, kind, preview } = task ?? {};
  const first = useRef(true);
  useEffect(() => {
    if (!ready) return undefined;
    const pause = first.current ? 0 : TYPING_PAUSE;
    first.current = false;
    const timer = setTimeout(() => post({ type: 'preview', code, kind, preview }), pause);
    return () => clearTimeout(timer);
  }, [ready, code, kind, preview, post]);

  function runTests(text, tests) {
    return new Promise((resolve) => {
      const id = post({ type: 'test', code: text, kind, tests });
      waiting.current.set(id, resolve);
      setTimeout(() => {
        const problem = { message: 'There was no answer. Load the page again.', line: null };
        if (waiting.current.delete(id)) resolve({ results: null, logs: [], error: problem });
      }, TIME_LIMIT);
    });
  }

  return { page, ready, height, shown, element, runTests };
}

export function Preview({ frame }) {
  const { page, height, shown, element } = frame;
  return (
    <div className="mt-4 overflow-hidden rounded-lg border-2 border-rule">
      <p className="border-b border-rule bg-panel px-4 py-2 text-sm font-semibold">
        Your page, while you type
      </p>
      {page === 'failed' ? (
        <p className="px-4 py-6">The preview could not be loaded. Check your connection, then reload the page.</p>
      ) : page ? (
        <iframe
          ref={element}
          title="What your code shows"
          sandbox="allow-scripts allow-forms"
          srcDoc={page}
          style={{ height: Math.min(480, Math.max(96, height)) }}
          className="block w-full bg-white"
        />
      ) : (
        <p className="px-4 py-6 text-mute">Loading</p>
      )}
      {(shown.error || shown.logs.length > 0) && (
        <div aria-live="polite" className="border-t border-rule bg-panel px-4 py-3 font-mono text-[0.9375rem]">
          {shown.logs.map((line, i) => (
            <p key={i} className="break-words whitespace-pre-wrap">
              {line}
            </p>
          ))}
          {shown.error && (
            <p className="break-words text-bad">
              {shown.error.line && `Line ${shown.error.line}: `}
              {shown.error.message}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
