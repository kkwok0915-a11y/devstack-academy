import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Clock, Flag, RotateCcw, X } from 'lucide-react';
import { PATHS, lessonsOf, questionById, trackById } from '../data/index.js';
import { gradeAttempt, startAttempt } from '../lib/exam.js';
import { hasAnswer } from '../lib/grading.js';
import { lessonLink } from '../lib/router.js';
import { useProgress } from '../lib/store.js';
import { useSessionState } from '../lib/storage.js';
import Bullet from '../components/Bullet.jsx';
import Dialog from '../components/Dialog.jsx';
import { AnsweredOptions, OpenOptions } from '../components/Question.jsx';
import { Page, PageTitle } from '../components/Shell.jsx';
import Text from '../components/Text.jsx';

const tracksOf = (exam) =>
  (exam.pathId ? PATHS[exam.pathId].tracks : [exam.trackId]).map((id) => trackById[id]);

// ---------------- Before the exam ----------------

function Intro({ exam, onStart }) {
  const { progress } = useProgress();
  const result = progress.exams[exam.id];
  const lessons =
    exam.kind === 'checkpoint' ? lessonsOf(exam.trackId).filter((l) => l.tier === exam.tier) : [];
  const facts = [
    ['Questions', exam.size],
    ['Time', `${exam.minutes} minutes`],
    ['To pass', `${exam.pass}%`],
    ...(result ? [['Your best', `${result.best}%`]] : []),
  ];

  return (
    <Page narrow>
      <div className="mb-4 flex gap-2">
        {tracksOf(exam).map((track) => (
          <Bullet key={track.id} track={track} />
        ))}
      </div>
      <PageTitle>{exam.title}</PageTitle>
      <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4 border-y border-rule py-5">
        {facts.map(([name, value]) => (
          <div key={name}>
            <dt className="text-mute">{name}</dt>
            <dd className="text-2xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6">
        {exam.codeSize} of the {exam.size} questions show code. You choose an answer, type what the code
        does, or click the line with the mistake. Read it in your head, without running it.
      </p>
      <p className="mt-3">
        You can move between questions, change your answers and flag the ones you want to check again. The
        right answers appear when you finish. The clock keeps running if you leave the page.
      </p>

      {lessons.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl">What it covers</h2>
          <ul className="mt-2 space-y-1">
            {lessons.map((lesson) => (
              <li key={lesson.id} className="flex items-center gap-2">
                {progress.lessons.includes(lesson.id) ? (
                  <Check className="size-5 shrink-0 text-good" aria-label="Finished" />
                ) : (
                  <span className="mx-1.5 size-2 shrink-0 rounded-full bg-rule" aria-hidden="true" />
                )}
                <a href={lessonLink(lesson)} className="hover:underline">
                  {lesson.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={onStart} className="btn btn-main">
          Start the exam
        </button>
        {result?.passedOn && exam.kind !== 'checkpoint' && (
          <a href={`#certificate-${exam.id}`} className="btn btn-quiet">
            See your certificate
          </a>
        )}
      </div>
    </Page>
  );
}

// ---------------- During the exam ----------------

function Countdown({ endsAt, onTimeUp }) {
  const [now, setNow] = useState(() => Date.now());
  const seconds = Math.max(0, Math.ceil((endsAt - now) / 1000));

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (seconds === 0) onTimeUp();
  }, [seconds, onTimeUp]);

  const hurry = seconds <= 60;
  return (
    <p role="timer" className={`flex items-center gap-2 text-lg font-bold ${hurry ? 'text-bad' : ''}`}>
      <Clock className="size-5" aria-hidden="true" />
      <span className="sr-only">Time left </span>
      <span className="tabular-nums">
        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
      </span>
      <span className="sr-only" aria-live="polite">
        {seconds <= 60 && seconds > 55 ? 'One minute left' : ''}
      </span>
    </p>
  );
}

function Running({ exam, attempt, setAttempt, onFinish }) {
  const [confirming, setConfirming] = useState(false);
  const { questions, answers, flags, index } = attempt;
  const { id, order } = questions[index];
  const question = questionById[id];
  const open = questions.filter((q) => !hasAnswer(answers[q.id])).length;
  const isLast = index === questions.length - 1;
  const flagged = flags.includes(id);

  const change = (update) => setAttempt((current) => ({ ...current, ...update(current) }));
  const goTo = (next) => change(() => ({ index: next }));
  const answer = (option) => change((a) => ({ answers: { ...a.answers, [id]: option } }));
  const toggleFlag = () =>
    change((a) => ({ flags: flagged ? a.flags.filter((x) => x !== id) : [...a.flags, id] }));

  return (
    <Page narrow>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4">
        <PageTitle className="text-xl">{exam.title}</PageTitle>
        <Countdown endsAt={attempt.endsAt} onTimeUp={onFinish} />
      </div>

      <nav aria-label="Questions" className="mt-4">
        <ol className="flex flex-wrap gap-1.5">
          {questions.map((q, i) => {
            const answered = hasAnswer(answers[q.id]);
            const marked = flags.includes(q.id);
            return (
              <li key={q.id}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={i === index ? 'step' : undefined}
                  aria-label={`Question ${i + 1}, ${answered ? 'answered' : 'open'}${marked ? ', flagged' : ''}`}
                  className={`relative size-10 rounded-md border-2 font-semibold ${
                    answered ? 'border-line bg-line text-on-line' : 'border-rule hover:border-ink'
                  } ${i === index ? 'ring-3 ring-ink ring-offset-2 ring-offset-ground' : ''}`}
                >
                  {i + 1}
                  {marked && (
                    <span className="absolute -top-1.5 -right-1.5 rounded-full border border-rule bg-ground p-0.5 text-ink">
                      <Flag className="size-3 fill-current" aria-hidden="true" />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <fieldset className="mt-8 min-w-0" key={id}>
        <legend className="mb-4 text-xl leading-snug font-bold">
          <span className="text-mute">{index + 1}. </span>
          <Text>{question.question}</Text>
        </legend>
        <OpenOptions
          question={question}
          order={order}
          chosen={answers[id]}
          onChoose={answer}
          name={`question-${id}`}
        />
      </fieldset>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          className="btn btn-quiet"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Back
        </button>
        <button type="button" onClick={toggleFlag} aria-pressed={flagged} className="btn btn-quiet">
          <Flag className={`size-4 ${flagged ? 'fill-current' : ''}`} aria-hidden="true" />
          {flagged ? 'Flagged' : 'Flag'}
        </button>
        <div className="ml-auto flex flex-wrap gap-3">
          {!isLast && (
            <button type="button" onClick={() => goTo(index + 1)} className="btn btn-main">
              Next <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => (open > 0 || flags.length > 0 ? setConfirming(true) : onFinish())}
            className={`btn ${isLast ? 'btn-main' : 'btn-quiet'}`}
          >
            Finish exam
          </button>
        </div>
      </div>

      {confirming && (
        <Dialog title="Finish the exam?" onClose={() => setConfirming(false)}>
          <h2 className="text-xl">Finish the exam?</h2>
          <p className="mt-2">
            {open > 0 && `${open} of ${questions.length} questions have no answer yet, and those count as wrong. `}
            {flags.length > 0 && `You flagged ${flags.length} to check again.`}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={onFinish} className="btn btn-main">
              Finish exam
            </button>
            <button type="button" onClick={() => setConfirming(false)} className="btn btn-quiet">
              Keep going
            </button>
          </div>
        </Dialog>
      )}
    </Page>
  );
}

// ---------------- After the exam ----------------

function Result({ exam, attempt, onRestart }) {
  const { items, correct, total, percent, weakLessons, minutesUsed } = gradeAttempt(attempt);
  const [onlyMistakes, setOnlyMistakes] = useState(true);
  const passed = percent >= exam.pass;
  const shown = onlyMistakes ? items.filter((item) => !item.correct) : items;

  return (
    <Page narrow>
      <div className={`rounded-lg p-6 sm:p-8 ${passed ? 'bg-good-soft' : 'bg-bad-soft'}`}>
        <PageTitle className="text-xl">{exam.title}</PageTitle>
        <p className="mt-3 text-6xl font-bold tabular-nums">{percent}%</p>
        <p className="mt-2 text-lg">
          <strong>{passed ? 'Passed.' : `Not passed yet. You need ${exam.pass}%.`}</strong> {correct} of {total}{' '}
          right in {minutesUsed} {minutesUsed === 1 ? 'minute' : 'minutes'}.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          {passed && exam.kind !== 'checkpoint' && (
            <a href={`#certificate-${exam.id}`} className="btn btn-main">
              Get your certificate
            </a>
          )}
          <button
            type="button"
            onClick={onRestart}
            className={`btn ${passed ? 'btn-quiet' : 'btn-main'}`}
          >
            <RotateCcw className="size-4" aria-hidden="true" /> Take a new version
          </button>
          <a href={exam.trackId ? `#track-${exam.trackId}` : '#'} className="btn btn-quiet">
            {exam.trackId ? `Back to ${trackById[exam.trackId].name}` : 'Back to the map'}
          </a>
        </div>
      </div>

      {weakLessons.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl">Go over these again</h2>
          <ul className="mt-3 divide-y divide-rule border-y border-rule">
            {weakLessons.map((lesson) => (
              <li key={lesson.id}>
                <a href={lessonLink(lesson)} className="flex min-h-12 items-center gap-3 py-2 hover:underline">
                  <Bullet track={trackById[lesson.trackId]} size="small" /> {lesson.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl">Your answers</h2>
          {correct < total && (
            <label className="flex min-h-11 cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={onlyMistakes}
                onChange={(event) => setOnlyMistakes(event.target.checked)}
                className="size-4 accent-[var(--line)]"
              />
              Only my mistakes
            </label>
          )}
        </div>
        {correct === total && onlyMistakes ? (
          <p className="mt-3">
            Every answer was right.{' '}
            <button type="button" onClick={() => setOnlyMistakes(false)} className="link">
              Show them all
            </button>
          </p>
        ) : (
          <ol className="mt-5 space-y-10">
            {shown.map((item) => (
              <li key={item.question.id}>
                <h3 className="mb-3 flex gap-2 text-lg leading-snug">
                  {item.correct ? (
                    <Check className="mt-0.5 size-5 shrink-0 text-good" aria-label="Right" />
                  ) : (
                    <X className="mt-0.5 size-5 shrink-0 text-bad" aria-label="Wrong" />
                  )}
                  <span>
                    <Text>{item.question.question}</Text>
                  </span>
                </h3>
                <AnsweredOptions question={item.question} order={item.order} chosen={item.chosen} />
              </li>
            ))}
          </ol>
        )}
      </section>
    </Page>
  );
}

// An attempt is kept until the tab is closed. Reloading the page changes nothing,
// and you can open a lesson from the results and come back.
export default function Exam({ exam }) {
  const { actions } = useProgress();
  const [saved, setAttempt] = useSessionState(`exam:${exam.id}`, null);
  // Drop a saved attempt when its questions were removed from the course in the meantime.
  const attempt = saved?.questions.every(({ id }) => questionById[id]) ? saved : null;
  const { finishExam } = actions;

  const finish = useCallback(() => {
    if (!attempt || attempt.finishedAt) return;
    const done = { ...attempt, finishedAt: Math.min(Date.now(), attempt.endsAt) };
    setAttempt(done);
    const { percent, missedIds } = gradeAttempt(done);
    finishExam(exam.id, percent, missedIds);
    window.scrollTo(0, 0);
  }, [attempt, setAttempt, exam.id, finishExam]);

  function start() {
    setAttempt(startAttempt(exam));
    window.scrollTo(0, 0);
  }

  const accent = exam.trackId ? { '--line': `var(--t-${exam.trackId})` } : undefined;
  return (
    <div style={accent}>
      {!attempt && <Intro exam={exam} onStart={start} />}
      {attempt && !attempt.finishedAt && (
        <Running
          key={attempt.startedAt}
          exam={exam}
          attempt={attempt}
          setAttempt={setAttempt}
          onFinish={finish}
        />
      )}
      {attempt?.finishedAt && (
        <Result exam={exam} attempt={attempt} onRestart={start} />
      )}
    </div>
  );
}
