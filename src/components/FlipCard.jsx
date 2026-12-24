import { useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { trackById } from '../data/index.js';
import Bullet from './Bullet.jsx';

// A flashcard. After turning it, people say whether they knew the answer.
export default function FlipCard({ card, onAnswer }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div style={{ '--line': `var(--t-${card.trackId})` }}>
      <button
        type="button"
        onClick={() => setFlipped(!flipped)}
        className={`flex min-h-72 w-full flex-col rounded-lg p-6 text-left sm:p-8 ${
          flipped ? 'bg-line text-on-line' : 'bg-panel'
        }`}
      >
        <span className="flex items-center gap-3">
          {!flipped && <Bullet track={trackById[card.trackId]} size="small" />}
          {flipped ? 'Answer' : 'Question'}
        </span>
        <span
          aria-live="polite"
          className={`my-auto block py-6 text-2xl leading-snug ${flipped ? '' : 'font-bold'}`}
        >
          {flipped ? card.back : card.front}
        </span>
        <span>{flipped ? 'Turn back' : 'Turn the card'}</span>
      </button>
      {flipped && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button type="button" onClick={() => onAnswer(false)} className="btn btn-quiet">
            <RotateCcw className="size-4" aria-hidden="true" /> Not yet
          </button>
          <button type="button" onClick={() => onAnswer(true)} className="btn btn-main">
            <Check className="size-4" aria-hidden="true" /> I knew it
          </button>
        </div>
      )}
    </div>
  );
}
