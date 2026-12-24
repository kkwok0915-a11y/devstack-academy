import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { FLASHCARDS, TRACKS } from '../data/index.js';
import { useProgress } from '../lib/store.js';
import FlipCard from '../components/FlipCard.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import { Page, PageTitle } from '../components/Shell.jsx';
import TrackTabs from '../components/TrackTabs.jsx';

export default function Cards({ track = null }) {
  const { progress, actions } = useProgress();
  const deck = FLASHCARDS.filter((card) => track === null || card.trackId === track.id);
  const isKnown = (card) => progress.cards.includes(card.id);

  // The cards still to learn. "Not yet" moves a card to the back of this list.
  const [queue, setQueue] = useState(() => deck.filter((card) => !isKnown(card)));
  const [turn, setTurn] = useState(0); // gives every card a fresh start, also the same one
  const card = queue[0];
  const known = deck.filter(isKnown).length;

  function answer(knowsIt) {
    if (knowsIt) actions.learnCard(card.id);
    setQueue(knowsIt ? queue.slice(1) : [...queue.slice(1), card]);
    setTurn(turn + 1);
  }

  function startAgain() {
    actions.forgetCards(deck.map((c) => c.id));
    setQueue(deck);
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
          <FlipCard key={turn} card={card} onAnswer={answer} />
        ) : (
          <div className="rounded-lg bg-good-soft p-6 sm:p-8">
            <h2 className="text-2xl">You know every card in this deck</h2>
            <p className="mt-2">
              They come back in your{' '}
              <a href="#review" className="link">
                daily review
              </a>
              , each time after a longer pause. That is how they stick.
            </p>
            <button type="button" onClick={startAgain} className="btn btn-main mt-5">
              <RotateCcw className="size-4" aria-hidden="true" /> Start again
            </button>
          </div>
        )}
      </div>
    </Page>
  );
}
