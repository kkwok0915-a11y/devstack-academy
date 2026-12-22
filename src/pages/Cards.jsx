import { useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { FLASHCARDS, TRACKS, trackById } from '../data/index.js';
import { useProgress } from '../lib/store.js';
import Bullet from '../components/Bullet.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import { Page, PageTitle } from '../components/Shell.jsx';
import TrackTabs from '../components/TrackTabs.jsx';

export default function Cards({ track = null }) {
  const { progress, actions } = useProgress();
  const deck = FLASHCARDS.filter((card) => track === null || card.trackId === track.id);
  const isKnown = (card) => progress.cards.includes(card.id);

  // The cards still to learn. "Not yet" moves a card to the back of this list.
  const [queue, setQueue] = useState(() => deck.filter((card) => !isKnown(card)));
  const [flipped, setFlipped] = useState(false);
  const card = queue[0];
  const known = deck.filter(isKnown).length;

  function answer(knowsIt) {
    if (knowsIt) actions.markCard(card.id, true);
    setQueue(knowsIt ? queue.slice(1) : [...queue.slice(1), card]);
    setFlipped(false);
  }

  function startAgain() {
    actions.forgetCards(deck.map((c) => c.id));
    setQueue(deck);
    setFlipped(false);
  }

  return (
    <Page narrow>
      <PageTitle>Flashcards</PageTitle>
      <p className="mt-3 text-lg">Say the answer in your own words before you turn the card.</p>
      <TrackTabs page="cards" current={track} withAll tracks={TRACKS} />

      <div className="mt-6" style={track ? { '--line': `var(--t-${track.id})` } : undefined}>
        <div className="mb-5 flex items-center gap-4">
          <div className="flex-1">
            <ProgressBar percent={Math.round((known / deck.length) * 100)} label="Cards you know" />
          </div>
          <span>
            {known} of {deck.length} known
          </span>
        </div>

        {card ? (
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
                <button type="button" onClick={() => answer(false)} className="btn btn-quiet">
                  <RotateCcw className="size-4" aria-hidden="true" /> Not yet
                </button>
                <button type="button" onClick={() => answer(true)} className="btn btn-main">
                  <Check className="size-4" aria-hidden="true" /> I knew it
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-lg bg-good-soft p-6 sm:p-8">
            <h2 className="text-2xl">You know every card in this deck</h2>
            <p className="mt-2">Come back in a few days and start again. That is how it sticks.</p>
            <button type="button" onClick={startAgain} className="btn btn-main mt-5">
              <RotateCcw className="size-4" aria-hidden="true" /> Start again
            </button>
          </div>
        )}
      </div>
    </Page>
  );
}
