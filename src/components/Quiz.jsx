import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { passMark } from '../lib/progress.js';
import { shuffledOrder } from '../lib/shuffle.js';
import { AnsweredOptions } from './Question.jsx';
import Text from './Text.jsx';

const newOrders = (lesson) => lesson.questions.map((question) => shuffledOrder(question.options));

// The short quiz at the end of a lesson. You see the reason right after each answer.
export default function Quiz({ lesson, onFinish, next }) {
  const { questions } = lesson;
  const [orders, setOrders] = useState(() => newOrders(lesson));
  const [chosen, setChosen] = useState(() => questions.map(() => null));

  const countRight = (picks) => picks.filter((pick, i) => pick === questions[i].answer).length;
  const finished = chosen.every((pick) => pick !== null);
  const right = countRight(chosen);
  const passed = right >= passMark(lesson);

  const missed = (picks) => questions.flatMap((q, i) => (picks[i] === q.answer ? [] : [`${lesson.id}:${i}`]));

  function choose(index, option) {
    const picks = chosen.map((pick, i) => (i === index ? option : pick));
    setChosen(picks);
    if (picks.every((pick) => pick !== null)) onFinish(countRight(picks), missed(picks));
  }

  function restart() {
    setOrders(newOrders(lesson));
    setChosen(questions.map(() => null));
  }

  return (
    <div>
      <ol className="space-y-10">
        {questions.map((question, i) => (
          <li key={question.question}>
            <h2 className="mb-3 text-lg leading-snug">
              <span className="text-mute">{i + 1}. </span>
              <Text>{question.question}</Text>
            </h2>
            {chosen[i] === null ? (
              <ul className="space-y-2">
                {orders[i].map((option) => (
                  <li key={option}>
                    <button
                      type="button"
                      onClick={() => choose(i, option)}
                      className="option option-open"
                    >
                      {question.options[option]}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div role="status">
                <AnsweredOptions question={question} order={orders[i]} chosen={chosen[i]} />
              </div>
            )}
          </li>
        ))}
      </ol>

      {finished && (
        <section
          role="status"
          className={`mt-10 rounded-lg p-5 sm:p-6 ${passed ? 'bg-good-soft' : 'bg-bad-soft'}`}
        >
          <h2 className="text-2xl">
            {passed ? 'Lesson finished' : 'Not there yet'}: {right} of {questions.length} right
          </h2>
          <p className="mt-2">
            {passed
              ? right === questions.length
                ? 'A perfect score.'
                : 'Read the explanation of the one you missed. It comes back tomorrow in your daily review.'
              : `You need ${passMark(lesson)} to finish this lesson. Read the explanations, then try again.`}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {passed && next && (
              <a href={next.href} className="btn btn-main">
                {next.label} <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            )}
            {right < questions.length && (
              <button type="button" onClick={restart} className="btn btn-quiet">
                <RotateCcw className="size-4" aria-hidden="true" /> Try again
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
