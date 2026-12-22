import { Check, X } from 'lucide-react';
import Text from './Text.jsx';

// One option after the answer is known.
function RevealedOption({ text, isAnswer, isChosen }) {
  const state = isAnswer ? 'option-right' : isChosen ? 'option-wrong' : 'text-mute';
  return (
    <li className={`option ${state}`}>
      <span className="mt-0.5 size-5 shrink-0">
        {isAnswer && <Check className="size-5 text-good" aria-label="Right answer" />}
        {isChosen && !isAnswer && <X className="size-5 text-bad" aria-label="Your answer, wrong" />}
      </span>
      <span>
        {text}
        {isChosen && isAnswer && <span className="sr-only"> (your answer)</span>}
      </span>
    </li>
  );
}

// The result of a question: right and wrong options, and the reason.
export function AnsweredOptions({ question, order, chosen }) {
  return (
    <>
      <ul className="space-y-2">
        {order.map((option) => (
          <RevealedOption
            key={option}
            text={question.options[option]}
            isAnswer={option === question.answer}
            isChosen={option === chosen}
          />
        ))}
      </ul>
      <p className="mt-3">
        <strong>
          {chosen === null ? 'Not answered. ' : chosen === question.answer ? 'Right. ' : 'Not quite. '}
        </strong>
        <Text>{question.why}</Text>
      </p>
    </>
  );
}

// Options that you can still change. Used in exams.
export function OpenOptions({ question, order, chosen, onChoose, name }) {
  return (
    <div className="space-y-2">
      {order.map((option) => (
        <label
          key={option}
          className={`option option-open cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-[var(--focus)] ${
            option === chosen ? 'option-chosen' : ''
          }`}
        >
          <input
            type="radio"
            name={name}
            checked={option === chosen}
            onChange={() => onChoose(option)}
            className="mt-1 size-4 shrink-0 accent-[var(--line)] outline-none"
          />
          <span>{question.options[option]}</span>
        </label>
      ))}
    </div>
  );
}
