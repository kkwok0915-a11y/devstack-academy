import { useMemo, useRef } from 'react';
import { highlight } from '../lib/highlight.js';

// Types text at the cursor, in a way that Undo still understands.
function insert(textarea, text) {
  if (!document.execCommand('insertText', false, text)) {
    textarea.setRangeText(text, textarea.selectionStart, textarea.selectionEnd, 'end');
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

export default function Editor({ value, onChange, language, label }) {
  const lines = useMemo(() => highlight(value, language), [value, language]);
  // Tab writes two spaces. After Escape it moves on to the next control as usual.
  const tabMovesOn = useRef(false);

  function handleKeyDown(event) {
    const { key, shiftKey, target } = event;
    if (key === 'Escape') {
      tabMovesOn.current = true;
    } else if (key === 'Tab' && !shiftKey && !tabMovesOn.current) {
      event.preventDefault();
      insert(target, '  ');
    } else if (key === 'Enter') {
      const before = target.value.slice(0, target.selectionStart);
      const [indent] = /^ */.exec(before.slice(before.lastIndexOf('\n') + 1));
      const deeper = /[{([]$/.test(before) ? '  ' : '';
      if (indent || deeper) {
        event.preventDefault();
        insert(target, `\n${indent}${deeper}`);
      }
    }
  }

  return (
    <div className="editor-frame code">
      <div className="editor">
        <pre aria-hidden="true" className="code-lines">
          {lines.map((tokens, i) => (
            <span key={i} className="code-line">
              {tokens.map((token, j) => (
                <span key={j} className={`tok-${token.type}`}>
                  {token.text}
                </span>
              ))}
            </span>
          ))}
        </pre>
        <textarea
          aria-label={`${label}. Tab indents. Press Escape first to leave with Tab.`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            tabMovesOn.current = false;
          }}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          wrap="off"
        />
      </div>
    </div>
  );
}
