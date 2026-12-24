import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { FLASHCARDS, lessonById, questionById, trackById } from '../data/index.js';
import { hasAnswer, isRight } from '../lib/grading.js';
import { dueIds, nextDay, today } from '../lib/review.js';
import { lessonLink } from '../lib/router.js';
import { shuffledOrder } from '../lib/shuffle.js';
import { useProgress } from '../lib/store.js';
import Bullet from '../components/Bullet.jsx';
import FlipCard from '../components/FlipCard.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import { AnsweredOptions, OpenOptions } from '../components/Question.jsx';
import { Page, PageTitle } from '../components/Shell.jsx';
import Text from '../components/Text.jsx';

const ROUND = 15; // enough for one sitting

function QuestionReview({ question, onAnswer, onNext }) {
  const [order] = useState(() => shuffledOrder(question.options ?? []));
  const [draft, setDraft] = useState(null);
  const [chosen, setChosen] = useState(null);
  const lesson = lessonById[question.lessonId];
  const track = trackById[question.trackId];

  function check() {
    setChosen(draft);
    onAnswer(isRight(question, draft));
  }

  return (
    <div style={{ '--line': `var(--t-${track.id})` }}>
      <p className="mb-3 flex items-center gap-3">
        <Bullet track={track} size="small" /> {track.name}
      </p>
      {chosen === null ? (
        <>
          <fieldset className="min-w-0">
            <legend className="mb-4 text-xl leading-snug font-bold">
              <Text>{question.question}</Text>
            </legend>
            <OpenOptions question={question} order={order} chosen={draft} onChoose={setDraft} name="review" />
          </fieldset>
          <button type="button" onClick={check} disabled={!hasAnswer(draft)} className="btn btn-main mt-5">
            Check
          </button>
        </>
      ) : (
        <div role="status">
          <h2 className="mb-4 text-xl leading-snug">
            <Text>{question.question}</Text>
          </h2>
          <AnsweredOptions question={question} order={order} chosen={chosen} />
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <button type="button" onClick={onNext} className="btn btn-main">
              Next <ArrowRight className="size-4" aria-hidden="true" />
            </button>
            <a href={lessonLink(lesson)} className="link">
              Read the lesson again
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

function inWords(day) {
  const [year, month, date] = day.split('-').map(Number);
  const days = Math.round((new Date(year, month - 1, date) - new Date().setHours(0, 0, 0, 0)) / 86_400_000);
  if (days <= 1) return 'tomorrow';
  if (days < 7) return `on ${new Date(year, month - 1, date).toLocaleDateString('en', { weekday: 'long' })}`;
  return `in ${days} days`;
}

function Finished({ right, total, waiting, next, onGoOn }) {
  return (
    <div className="mt-6 rounded-lg bg-good-soft p-6 sm:p-8" role="status">
      <h2 className="text-2xl">{total > 0 ? `You knew ${right} of ${total}` : 'Nothing to review today'}</h2>
      <p className="mt-2">
        {total > right && 'What you missed comes back tomorrow. '}
        {next && !waiting && `The next review is ${inWords(next)}. `}
        {!next && !waiting && 'Questions that you miss in a quiz or an exam come back here, and so do the flashcards you know.'}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        {waiting > 0 && (
          <button type="button" onClick={onGoOn} className="btn btn-main">
            Go on with {Math.min(waiting, ROUND)} more
          </button>
        )}
        <a href="#" className={`btn ${waiting ? 'btn-quiet' : 'btn-main'}`}>
          {waiting ? 'That is enough for today' : 'Go on learning'}
        </a>
      </div>
    </div>
  );
}

export default function Review() {
  const { progress, actions } = useProgress();
  const [round, setRound] = useState(() => dueIds(progress.review).slice(0, ROUND));
  const [index, setIndex] = useState(0);
  const [right, setRight] = useState(0);

  const id = round[index];
  const card = FLASHCARDS.find((x) => x.id === id);

  function answer(knewIt) {
    actions.finishReview(id, knewIt);
    if (knewIt) setRight(right + 1);
  }
  const goOn = () => setIndex(index + 1);

  return (
    <Page narrow>
      <PageTitle>Daily review</PageTitle>
      <p className="mt-3 text-lg">
        A few minutes a day keep what you learned. What you know comes back later and later. What you miss
        comes back tomorrow.
      </p>

      {id ? (
        <>
          <div className="my-7 flex items-center gap-4">
            <div className="flex-1">
              <ProgressBar percent={Math.round((index / round.length) * 100)} label="Progress of this review" />
            </div>
            <span>
              {index + 1} of {round.length}
            </span>
          </div>
          {card ? (
            <FlipCard
              key={id}
              card={card}
              onAnswer={(knewIt) => {
                answer(knewIt);
                goOn();
              }}
            />
          ) : (
            <QuestionReview key={id} question={questionById[id]} onAnswer={answer} onNext={goOn} />
          )}
        </>
      ) : (
        <Finished
          right={right}
          total={round.length}
          waiting={dueIds(progress.review).length}
          next={nextDay(progress.review, today())}
          onGoOn={() => {
            setRound(dueIds(progress.review).slice(0, ROUND));
            setIndex(0);
            setRight(0);
          }}
        />
      )}
    </Page>
  );
}
