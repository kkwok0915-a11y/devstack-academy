import { Check, X } from 'lucide-react';
import { isRight } from '../lib/grading.js';
import CodeBlock from './CodeBlock.jsx';
import LinePicker from './LinePicker.jsx';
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

// The code that a question is about. In a "line" question, the code itself is the answer.
function QuestionCode({ question }) {
  if (!question.code || question.kind === 'line') return null;
  return (
    <div className="mb-4 overflow-hidden rounded-lg">
      <CodeBlock code={question.code} language={question.lang} />
    </div>
  );
}

function Result({ question, order, chosen }) {
  if (question.kind === 'line') return <LinePicker question={question} chosen={chosen} />;
  if (question.kind === 'typed') {
    const isGood = isRight(question, chosen);
    return (
      <dl className="grid gap-2 sm:grid-cols-2">
        {chosen !== null && (
          <div className={`option flex-col gap-1! ${isGood ? 'option-right' : 'option-wrong'}`}>
            <dt className="font-semibold">Your answer</dt>
            <dd className="font-mono whitespace-pre-wrap">{chosen}</dd>
          </div>
        )}
        {!isGood && (
          <div className="option option-right flex-col gap-1!">
            <dt className="font-semibold">Right answer</dt>
            <dd className="font-mono whitespace-pre-wrap">{question.accepted[0]}</dd>
          </div>
        )}
      </dl>
    );
  }
  return (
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
  );
}

// The result of a question: what was right and wrong, and the reason.
export function AnsweredOptions({ question, order, chosen }) {
  return (
    <>
      <QuestionCode question={question} />
      <Result question={question} order={order} chosen={chosen} />
      <p className="mt-3">
        <strong>
          {chosen === null ? 'Not answered. ' : isRight(question, chosen) ? 'Right. ' : 'Not quite. '}
        </strong>
        <Text>{question.why}</Text>
      </p>
    </>
  );
}

// An answer that you can still change
export function OpenOptions({ question, order, chosen, onChoose, name }) {
  if (question.kind === 'line') {
    return (
      <>
        <p className="mb-2 text-mute">Select one line of the code.</p>
        <LinePicker question={question} chosen={chosen} onChoose={onChoose} name={name} />
      </>
    );
  }
  if (question.kind === 'typed') {
    return (
      <>
        <QuestionCode question={question} />
        <label className="block">
          <span className="font-semibold">Your answer</span>
          <textarea
            rows={question.prints ? 3 : 1}
            value={chosen ?? ''}
            onChange={(event) => onChoose(event.target.value)}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className="answer-field"
          />
        </label>
      </>
    );
  }
  return (
    <>
      <QuestionCode question={question} />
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
    </>
  );
}
