import { ArrowRight, Check } from 'lucide-react';
import { PATHS, TIERS, examById, lessonsOf, trackById } from '../data/index.js';
import { allLessonsDone, lessonCount, nextLesson, trackStats } from '../lib/progress.js';
import { dueIds } from '../lib/review.js';
import { lessonLink } from '../lib/router.js';
import { useProgress } from '../lib/store.js';
import Bullet from '../components/Bullet.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import RouteMap from '../components/RouteMap.jsx';
import { PageTitle } from '../components/Shell.jsx';

function PathChoice() {
  const { progress, actions } = useProgress();
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">What do you want to build?</legend>
      <div className="flex flex-wrap gap-3">
        {Object.values(PATHS).map((path) => {
          const chosen = progress.path === path.id;
          return (
            <button
              key={path.id}
              type="button"
              aria-pressed={chosen}
              onClick={() => actions.choosePath(chosen ? null : path.id)}
              className={`btn ${chosen ? 'btn-main' : 'btn-quiet'}`}
            >
              {chosen && <Check className="size-4" aria-hidden="true" />}
              {path.goal}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function Continue({ next }) {
  const { progress } = useProgress();
  const path = PATHS[progress.path ?? 'web'];
  const isPassed = (examId) => Boolean(progress.exams[examId]?.passedOn);

  if (!next) {
    const examId = [path.exam, ...path.then.map((id) => `${id}-final`)].find((id) => !isPassed(id));
    return (
      <div>
        <p className="mb-2">
          You finished every lesson here{examId ? '. There is still an exam to pass.' : ', and passed the exams.'}
        </p>
        <a href={examId ? `#exam-${examId}` : '#progress'} className="btn btn-main">
          {examId ? examById[examId].title : 'See your certificates'}
          <ArrowRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    );
  }

  const examIsOpen =
    progress.path && !isPassed(path.exam) && path.tracks.every((id) => allLessonsDone(progress, id));
  const isNew = progress.lessons.length === 0 && !progress.last;
  return (
    <div>
      <p className="mb-2 font-semibold">{isNew ? 'Your first lesson' : 'Your next lesson'}</p>
      <a
        href={lessonLink(next)}
        className="flex max-w-md items-center gap-4 rounded-md bg-ink py-3 pr-5 pl-4 text-ground hover:opacity-90"
      >
        <Bullet track={trackById[next.trackId]} />
        <span className="min-w-0 flex-1">
          <span className="block font-bold">{next.title}</span>
          <span className="block text-[0.9375rem] opacity-80">About {next.minutes} minutes</span>
        </span>
        <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
      </a>
      {examIsOpen && (
        <p className="mt-3">
          You finished the lessons of the {path.name}.{' '}
          <a href={`#exam-${path.exam}`} className="link">
            Take the certification exam
          </a>
        </p>
      )}
    </div>
  );
}

function ReviewLink() {
  const { progress } = useProgress();
  const count = dueIds(progress.review).length;
  if (count === 0) return null;
  return (
    <p>
      <span className="font-semibold">Your review for today:</span>{' '}
      <a href="#review" className="link">
        {count === 1 ? '1 question or card' : `${count} questions and cards`}
      </a>
    </p>
  );
}

function TrackRow({ track }) {
  const { progress } = useProgress();
  const { done, total } = trackStats(progress, track.id);
  return (
    <li className="relative flex gap-4 pb-8" style={{ '--line': `var(--t-${track.id})` }}>
      <span aria-hidden="true" className="absolute top-5 bottom-0 left-4 w-2 bg-line" />
      <span className="relative">
        <Bullet track={track} />
      </span>
      <div className="min-w-0 flex-1 pt-1">
        <h3 className="text-xl">
          <a href={`#track-${track.id}`} className="hover:underline">
            {track.name}
          </a>
        </h3>
        <p className="mt-1 text-mute">{track.description}</p>
        <div className="mt-3 flex items-center gap-4">
          <div className="w-40">
            <ProgressBar percent={Math.round((done / total) * 100)} label={`${track.name} progress`} />
          </div>
          <span className="text-[0.9375rem]">
            {done} of {total} lessons
          </span>
        </div>
      </div>
    </li>
  );
}

function PathColumn({ path }) {
  const { progress } = useProgress();
  const exam = examById[path.exam];
  const result = progress.exams[exam.id];
  return (
    <section>
      <h2 className="text-2xl">{path.name}</h2>
      <p className="mt-1 mb-6 text-lg">{path.summary}</p>
      <ol>
        {path.tracks.map((id) => (
          <TrackRow key={id} track={trackById[id]} />
        ))}
        <li className="flex gap-4">
          <span
            className={`size-10 shrink-0 rounded-full border-[6px] border-ink ${result?.passedOn ? 'bg-ink' : 'bg-ground'}`}
            aria-hidden="true"
          />
          <div className="pt-1">
            <h3 className="text-xl">
              <a href={`#exam-${exam.id}`} className="hover:underline">
                Certification exam
              </a>
            </h3>
            <p className="mt-1 text-mute">
              {exam.size} questions from the whole path, in {exam.minutes} minutes.
              {result && ` Your best: ${result.best}%.`}
            </p>
          </div>
        </li>
      </ol>
    </section>
  );
}

// A track that comes after the paths, with the lessons of each of its four stages.
function Stages({ track, title, children }) {
  const { progress } = useProgress();
  const lessons = lessonsOf(track.id);
  return (
    <section className="border-t border-rule" style={{ '--line': `var(--t-${track.id})` }}>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl">{title}</h2>
        <p className="mt-2 max-w-3xl text-lg">{children}</p>
        <ol className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {track.stages.map((stage, level) => (
            <li key={stage.name} className="border-t-8 border-line pt-3">
              <h3 className="text-xl">{stage.name}</h3>
              <p className="mt-1 text-mute">{stage.summary}</p>
              <ul className="mt-4 space-y-2">
                {lessons
                  .filter((lesson) => lesson.tier === TIERS[level])
                  .map((lesson) => (
                    <li key={lesson.id} className="flex gap-2">
                      {progress.lessons.includes(lesson.id) ? (
                        <Check className="mt-1 size-4 shrink-0" strokeWidth={3} aria-label="Finished" />
                      ) : (
                        <span className="mx-1 mt-[0.6em] size-2 shrink-0 rounded-full bg-line" aria-hidden="true" />
                      )}
                      <a href={lessonLink(lesson)} className="hover:underline">
                        {lesson.title}
                      </a>
                    </li>
                  ))}
              </ul>
            </li>
          ))}
        </ol>
        <a href={`#track-${track.id}`} className="btn btn-main mt-10">
          See the whole track <ArrowRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

const STEPS = [
  ['Read', 'The idea in plain words, and the mistake most people make with it.'],
  ['Code', 'A working example, explained line by line. You can edit and run many of them on the page.'],
  ['Practise', 'Fill in missing code, use Git in a practice terminal, write functions and React components that are tested for you, or decide what to do in a real situation.'],
  ['Quiz', 'Three questions, with the reason behind each answer. Get two right to finish the lesson.'],
];

export default function Home() {
  const { progress } = useProgress();
  const next = nextLesson(progress);

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-12 sm:px-6 md:grid md:grid-cols-2 md:gap-x-10 lg:gap-x-16 lg:pt-14">
        <div>
          <PageTitle className="text-4xl sm:text-5xl md:text-4xl lg:text-5xl">
            Learn to build websites, iPhone apps and servers, from zero to pro
          </PageTitle>
          <p className="mt-4 max-w-2xl text-lg">
            {lessonCount} short lessons on GitHub, React, Next.js, Swift, SwiftUI, Node.js and Spring Boot,
            on how apps and servers work together, and on the skills that make a senior developer. You
            read, study real examples, practise and take a quiz. Exams tell you when you are ready to
            move on.
          </p>
        </div>
        <div className="mt-8 flex flex-col gap-7 md:row-start-2 lg:row-start-auto lg:mt-0 lg:justify-end">
          <Continue next={next} />
          <ReviewLink />
          <PathChoice />
        </div>
        <div className="mt-10 md:row-span-2 md:mt-0 lg:col-span-2 lg:row-span-1 lg:mt-14">
          <RouteMap progress={progress} next={next} />
        </div>
      </section>

      <section className="bg-panel">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <h2 className="text-2xl">How a lesson works</h2>
          <ol className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([name, text], i) => (
              <li key={name}>
                <h3 className="flex items-center gap-3 text-lg">
                  <span className="flex size-8 items-center justify-center rounded-full bg-ink text-base text-ground">
                    {i + 1}
                  </span>
                  {name}
                </h3>
                <p className="mt-2">{text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 max-w-3xl">
            Each level ends with a timed checkpoint. Each track also has a final exam and a project that
            you build on your own computer.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-x-12 gap-y-14 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-3">
        {Object.values(PATHS).map((path) => (
          <PathColumn key={path.id} path={path} />
        ))}
      </div>

      <Stages track={trackById.mobile} title="Mobile + backend: where the app and the server meet">
        The iOS path and the backend path come together here. In {lessonsOf('mobile').length} lessons, you
        follow one iPhone app and its server from the first request to the release. The server is written
        twice, in Node.js and in Spring Boot, so that you can compare them.
      </Stages>

      <Stages track={trackById.senior} title="After your path: what makes a senior developer">
        Knowing a framework is only one part of a senior role. All paths lead to these{' '}
        {lessonsOf('senior').length} lessons about the rest: design, databases, security, running software
        and working with people.
      </Stages>
    </>
  );
}
