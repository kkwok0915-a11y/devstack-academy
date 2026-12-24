// The page of a learner, and below it messages and problems. See lib/practiceFrame.js.
export default function Preview({ frame }) {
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
