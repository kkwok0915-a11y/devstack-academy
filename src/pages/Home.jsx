import { ArrowRight, Check } from 'lucide-react';
import { PATHS, TRACKS, examById, trackById } from '../data/index.js';
import { lessonCount, nextLesson, trackStats } from '../lib/progress.js';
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
  if (!next) {
    const path = PATHS[progress.path ?? 'web'];
    return (
      <div>
        <p className="mb-2">You finished every lesson here. One thing is left.</p>
        <a href={`#exam-${path.exam}`} className="btn btn-main">
          Take the {path.name} certification <ArrowRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    );
  }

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
    </div>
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

const STEPS = [
  ['Read', 'The idea in plain words, and the mistake most people make with it.'],
  ['Code', 'A working example, explained line by line. You can edit and run the HTML, CSS and JavaScript basics.'],
  ['Practise', 'Fill in missing code, use Git in a practice terminal, or write a function that is tested for you.'],
  ['Quiz', 'Three questions, with the reason behind each answer. Get two right to finish the lesson.'],
];

export default function Home() {
  const { progress } = useProgress();
  const next = nextLesson(progress);

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-12 sm:px-6 md:grid md:grid-cols-2 md:gap-x-10 lg:gap-x-16 lg:pt-14">
        <div>
          <PageTitle className="text-4xl sm:text-5xl">
            Learn to build websites and iPhone apps, from zero to pro
          </PageTitle>
          <p className="mt-4 max-w-2xl text-lg">
            {lessonCount} short lessons on GitHub, React, Next.js, Swift and SwiftUI. You read, study real
            code, practise it yourself and take a quiz. Exams tell you when you are ready to move on.
          </p>
        </div>
        <div className="mt-8 flex flex-col gap-7 md:row-start-2 lg:row-start-auto lg:mt-0 lg:justify-end">
          <Continue next={next} />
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
            Each level ends with a timed checkpoint. Each main track also has a final exam and a project
            that you build on your own computer.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-14 px-4 py-14 sm:px-6 md:grid-cols-2">
        {Object.values(PATHS).map((path) => (
          <PathColumn key={path.id} path={path} />
        ))}
      </div>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <h2 className="text-2xl">Optional: backend tracks</h2>
        <ul className="mt-6 grid gap-x-16 gap-y-6 md:grid-cols-2">
          {TRACKS.filter((track) => track.extra).map((track) => (
            <li key={track.id} className="flex gap-4">
              <Bullet track={track} />
              <div className="pt-1">
                <h3 className="text-xl">
                  <a href={`#track-${track.id}`} className="hover:underline">
                    {track.name}
                  </a>
                </h3>
                <p className="mt-1 text-mute">{track.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
