import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import { shuffledOrder } from '../lib/shuffle.js';
import { Message } from './Message.jsx';

const newOrders = (steps) => steps.map((step) => shuffledOrder(step.choices));
const STRONGEST = 0; // the first choice in the data

function Choice({ choice, isStrongest, tried, revealed, onChoose, resultRef }) {
  if (!revealed) {
    return (
      <button type="button" onClick={onChoose} className="option option-open">
        {choice.text}
      </button>
    );
  }

  const state = isStrongest ? 'option-right' : tried ? 'option-wrong' : '';
  const Icon = isStrongest ? Check : X;
  const label = isStrongest ? 'Strongest choice' : 'Weaker choice';
  return (
    <div ref={resultRef} tabIndex={-1} className={`option ${state}`}>
      <Icon className={`mt-0.5 size-5 shrink-0 ${isStrongest ? 'text-good' : 'text-bad'}`} aria-label={label} />
      <div>
        <p className="font-semibold">{choice.text}</p>
        <p className="mt-1">{choice.result}</p>
      </div>
    </div>
  );
}

// Situations in which you decide what to do, and see what happens next.
// You can try again until you find the strongest choice. Then all results are shown.
export default function Decisions({ lesson, onSolved }) {
  const { steps } = lesson.exercise;
  const [orders, setOrders] = useState(() => newOrders(steps));
  const [index, setIndex] = useState(0);
  const [tried, setTried] = useState([]); // the choices in this situation, in the order you made them
  const [firstTries, setFirstTries] = useState(0);

  const heading = useRef(null);
  const latest = useRef(null);
  const step = steps[index];
  const decided = tried.includes(STRONGEST);
  const isLast = index === steps.length - 1;

  // The button that was pressed is gone, so move the focus to what replaced it.
  useEffect(() => {
    if (tried.length > 0) latest.current?.focus({ preventScroll: true });
  }, [tried]);

  function choose(option) {
    setTried([...tried, option]);
    if (option === STRONGEST && tried.length === 0) setFirstTries(firstTries + 1);
    if (option === STRONGEST && isLast) onSolved();
  }

  function goTo(next) {
    setIndex(next);
    setTried([]);
    heading.current.focus({ preventScroll: true });
    heading.current.scrollIntoView({ block: 'nearest' });
  }

  function restart() {
    setOrders(newOrders(steps));
    setFirstTries(0);
    goTo(0);
  }

  return (
    <div>
      <h2 ref={heading} tabIndex={-1} className="mb-4 max-w-[65ch] text-lg leading-snug outline-none">
        <span className="mb-1 block text-base font-normal text-mute">
          Situation {index + 1} of {steps.length}
        </span>
        {step.situation}
      </h2>

      <ul className="space-y-2">
        {orders[index].map((option) => (
          <li key={`${index}-${option}`}>
            <Choice
              choice={step.choices[option]}
              isStrongest={option === STRONGEST}
              tried={tried.includes(option)}
              revealed={decided || tried.includes(option)}
              onChoose={() => choose(option)}
              resultRef={option === tried.at(-1) ? latest : undefined}
            />
          </li>
        ))}
      </ul>

      {decided && isLast && (
        <Message good>
          You worked through every situation. In {firstTries} of {steps.length}, your first choice was the
          strongest one.
        </Message>
      )}
      <div className="mt-4">
        {decided && !isLast && (
          <button type="button" onClick={() => goTo(index + 1)} className="btn btn-main">
            Next situation <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        )}
        {decided && isLast && (
          <button type="button" onClick={restart} className="btn btn-quiet">
            <RotateCcw className="size-4" aria-hidden="true" /> Do it again
          </button>
        )}
      </div>
    </div>
  );
}
