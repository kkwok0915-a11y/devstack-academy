import { useMemo } from 'react';
import { highlight } from '../lib/highlight.js';

const colours = (isAnswer, isChosen, isOver) => {
  if (isOver && isAnswer) return 'pick-right';
  if (isOver && isChosen) return 'pick-wrong';
  return isChosen ? 'pick-chosen' : '';
};

// Code in which every line is a choice. Without `onChoose`, it shows the result.
export default function LinePicker({ question, chosen, onChoose, name }) {
  const lines = useMemo(() => highlight(question.code, question.lang), [question]);
  const isOver = !onChoose;

  return (
    <div className="code rounded-lg">
      <div className="code-lines">
        {lines.map((tokens, i) => {
          const isEmpty = tokens.every((token) => !token.text.trim());
          const look = `code-line ${colours(i === question.answer, i === chosen, isOver)}`;
          const text = tokens.map((token, j) => (
            <span key={j} className={`tok-${token.type}`}>
              {token.text}
            </span>
          ));
          if (isEmpty || isOver) {
            return (
              <span key={i} className={look}>
                {text}
                {isOver && i === question.answer && <span className="sr-only"> (the right line)</span>}
                {isOver && i === chosen && <span className="sr-only"> (your answer)</span>}
              </span>
            );
          }
          return (
            <label key={i} className={`${look} pick-open`}>
              <input
                type="radio"
                name={name}
                checked={i === chosen}
                onChange={() => onChoose(i)}
                aria-label={`Line ${i + 1}: ${question.code.split('\n')[i].trim()}`}
                className="sr-only"
              />
              {text}
            </label>
          );
        })}
      </div>
    </div>
  );
}
