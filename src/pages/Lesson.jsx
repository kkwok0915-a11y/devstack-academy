import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { EXAMS, levelName, lessonsOf, trackById } from '../data/index.js';
import { lessonAfter, nextIn, preparesFor } from '../lib/progress.js';
import { lessonLink } from '../lib/router.js';
import { useProgress } from '../lib/store.js';
import Bullet from '../components/Bullet.jsx';
import CodeStudy from '../components/CodeStudy.jsx';
import Flow from '../components/Flow.jsx';
import Practice from '../components/Practice.jsx';
import Quiz from '../components/Quiz.jsx';
import { PageTitle } from '../components/Shell.jsx';
import Text from '../components/Text.jsx';
import TrackLine from '../components/TrackLine.jsx';

const STEP_NAMES = { read: 'Read', code: 'Code', practice: 'Practise', quiz: 'Quiz' };
const stepName = (step, lesson) =>
  step === 'code' && lesson.lang === 'text' ? 'Example' : STEP_NAMES[step];

// The steps of the lesson, drawn as four stops on a line.
function Steps({ lesson, steps, current, isDone }) {
  const position = steps.indexOf(current);
  return (
    <nav aria-label="Steps of this lesson" className="relative my-8">
      <span
        aria-hidden="true"
        className="absolute top-[11px] h-1.5 bg-rule"
        style={{ left: `${50 / steps.length}%`, right: `${50 / steps.length}%` }}
      />
      <span
        aria-hidden="true"
        className="absolute top-[11px] h-1.5 bg-line transition-[width]"
        style={{ left: `${50 / steps.length}%`, width: `${(position * 100) / steps.length}%` }}
      />
      <ol className="relative flex">
        {steps.map((step) => {
          const active = step === current;
          const done = isDone(step);
          return (
            <li key={step} className="flex-1">
              <a
                href={lessonLink(lesson, step)}
                aria-current={active ? 'step' : undefined}
                className="flex flex-col items-center gap-1.5 rounded-md pb-1 hover:underline"
              >
                <span
                  className={`flex size-7 items-center justify-center rounded-full border-4 border-line ${
                    done ? 'bg-line text-on-line' : 'bg-ground'
                  } ${active ? 'ring-3 ring-ink ring-offset-2 ring-offset-ground' : ''}`}
                >
                  {done && <Check className="size-4" strokeWidth={3} aria-label="Done" />}
                </span>
                <span className={active ? 'font-bold' : ''}>{stepName(step, lesson)}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function Reading({ lesson }) {
  return (
    <div className="max-w-[68ch] text-lg leading-relaxed">
      {lesson.read.map((block) =>
        typeof block === 'string' ? (
          <p key={block}>
            <Text>{block}</Text>
          </p>
        ) : (
          <section key={block.h} className="mt-7">
            <h2 className="mb-2 text-2xl">{block.h}</h2>
            <p>
              <Text>{block.p}</Text>
            </p>
          </section>
        )
      )}

      {lesson.flow && <Flow flow={lesson.flow} />}

      <section className="mt-10 rounded-lg bg-panel p-5 sm:p-6">
        <h2 className="text-xl">Remember</h2>
        <ul className="mt-3 space-y-2.5">
          {lesson.keyPoints.map((point) => (
            <li key={point} className="flex gap-3">
              <span className="mt-[0.6em] size-2.5 shrink-0 rounded-full bg-line" aria-hidden="true" />
              <span>
                <Text>{point}</Text>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {lesson.mistake && (
        <section className="mt-8">
          <h2 className="mb-2 text-xl">A common mistake</h2>
          <p>
            <Text>{lesson.mistake}</Text>
          </p>
        </section>
      )}
      {lesson.insight && (
        <section className="mt-8">
          <h2 className="mb-2 text-xl">Good to know</h2>
          <p>
            <Text>{lesson.insight}</Text>
          </p>
        </section>
      )}
    </div>
  );
}

function Challenge({ title, children }) {
  return (
    <section className="mt-12 border-t-4 border-line pt-5">
      <h2 className="text-xl">{title}</h2>
      <p className="mt-2 max-w-[65ch]">
        <Text>{children}</Text>
      </p>
    </section>
  );
}

// What comes after the quiz: the next lesson, the checkpoint at the end of a level,
// or the final exam at the end of the track.
function whatIsNext(lesson, progress) {
  // If this lesson only prepares you for another track, go on there.
  const target = preparesFor(progress, lesson);
  const prepared = target && nextIn({ ...progress, lessons: [...progress.lessons, lesson.id] }, target);
  if (prepared) return { href: lessonLink(prepared), label: `Next: ${prepared.title}` };

  const after = lessonAfter(lesson);
  if (after?.tier === lesson.tier) return { href: lessonLink(after), label: `Next: ${after.title}` };

  const checkpoint = EXAMS.find(
    (exam) => exam.kind === 'checkpoint' && exam.trackId === lesson.trackId && exam.tier === lesson.tier
  );
  if (!progress.exams[checkpoint.id]?.passedOn) {
    const level = levelName(trackById[lesson.trackId], lesson.tier);
    return { href: `#exam-${checkpoint.id}`, label: `${level} checkpoint` };
  }
  return after
    ? { href: lessonLink(after), label: `Next: ${after.title}` }
    : { href: `#exam-${lesson.trackId}-final`, label: 'Go to the final exam' };
}

export default function Lesson({ lesson, step: requestedStep }) {
  const { progress, actions } = useProgress();
  const track = trackById[lesson.trackId];
  const lessons = lessonsOf(track.id);

  const steps = ['read', 'code', ...(lesson.exercise ? ['practice'] : []), 'quiz'];
  const step = steps.includes(requestedStep) ? requestedStep : 'quiz';
  const position = steps.indexOf(step);
  const finished = progress.lessons.includes(lesson.id);

  const { openLesson } = actions;
  useEffect(() => {
    openLesson(lesson.id);
  }, [lesson.id, openLesson]);

  const isDone = (name) =>
    name === 'quiz'
      ? finished
      : name === 'practice'
        ? progress.practice.includes(lesson.id)
        : finished || steps.indexOf(name) < position;

  return (
    <div
      style={{ '--line': `var(--t-${track.id})` }}
      className="mx-auto grid max-w-6xl gap-x-14 px-4 py-8 sm:px-6 lg:grid-cols-[17rem_minmax(0,1fr)]"
    >
      <aside className="hidden border-r border-rule pr-6 lg:block">
        <TrackLine track={track} progress={progress} currentId={lesson.id} compact />
      </aside>

      <article className="min-w-0">
        <p className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1">
          <a href={`#track-${track.id}`} className="flex items-center gap-3 font-semibold hover:underline">
            <Bullet track={track} size="small" /> {track.name}
          </a>
          <span className="text-mute">
            Lesson {lessons.indexOf(lesson) + 1} of {lessons.length}, {levelName(track, lesson.tier)}
          </span>
        </p>
        <PageTitle>{lesson.title}</PageTitle>
        <p className="mt-3 max-w-[65ch] text-lg text-mute">{lesson.summary}</p>

        <Steps lesson={lesson} steps={steps} current={step} isDone={isDone} />

        {step === 'read' && <Reading lesson={lesson} />}
        {step === 'code' && <CodeStudy lesson={lesson} track={track} />}
        {step === 'practice' && (
          <Practice
            lesson={lesson}
            onSolved={() => actions.solvePractice(lesson.id)}
            onBuilt={() => actions.solveBuild(lesson.id)}
          />
        )}
        {step === 'quiz' && (
          <>
            <Quiz
              lesson={lesson}
              onFinish={(right, missedIds) => actions.finishQuiz(lesson.id, right, missedIds)}
              next={whatIsNext(lesson, progress)}
            />
            {lesson.challenge && (
              <Challenge title={track.challengeTitle ?? 'Build it yourself'}>{lesson.challenge}</Challenge>
            )}
          </>
        )}

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-6">
          {position > 0 ? (
            <a href={lessonLink(lesson, steps[position - 1])} className="btn btn-quiet">
              <ArrowLeft className="size-4" aria-hidden="true" /> Back
            </a>
          ) : (
            <span />
          )}
          {step === 'quiz' ? (
            <button type="button" onClick={() => actions.toggleLesson(lesson.id)} className="btn btn-quiet">
              {finished ? 'Mark as not finished' : 'Mark as finished'}
            </button>
          ) : (
            <a href={lessonLink(lesson, steps[position + 1])} className="btn btn-main">
              Next: {stepName(steps[position + 1], lesson)} <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </article>
    </div>
  );
}
