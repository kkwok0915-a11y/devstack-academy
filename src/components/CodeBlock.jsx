import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { highlight } from '../lib/highlight.js';

export function CopyButton({ text }) {
  const [label, setLabel] = useState('Copy');

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setLabel('Copied');
    } catch {
      setLabel('Select the code to copy it');
    }
    setTimeout(() => setLabel('Copy'), 2000);
  }

  const Icon = label === 'Copied' ? Check : Copy;
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex min-h-9 items-center gap-1.5 rounded px-2 text-sm font-semibold text-code-ink hover:bg-white/10"
    >
      <Icon className="size-4" aria-hidden="true" />
      <span aria-live="polite">{label}</span>
    </button>
  );
}

// `markedText` highlights every line that contains it. `short` hides the line numbers.
// Documents (language "text") have no line numbers either, and their long lines wrap.
export default function CodeBlock({ code, language, markedText = null, short = false }) {
  const lines = useMemo(() => highlight(code, language), [code, language]);
  const plainLines = code.split('\n');
  const isText = language === 'text';

  return (
    <pre
      className={`code ${short ? 'code-short' : ''} ${isText ? 'code-text' : ''}`}
      tabIndex={0}
      aria-label={isText ? 'Example' : 'Code'}
    >
      <code className="code-lines">
        {lines.map((tokens, i) => {
          const isMarked = markedText !== null && plainLines[i].includes(markedText);
          return (
            <span key={i} className={isMarked ? 'code-line code-line-marked' : 'code-line'}>
              {tokens.map((token, j) => (
                <span key={j} className={`tok-${token.type}`}>
                  {token.text}
                </span>
              ))}
            </span>
          );
        })}
      </code>
    </pre>
  );
}
