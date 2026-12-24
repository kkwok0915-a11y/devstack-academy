import { ArrowRight } from 'lucide-react';
import { PROJECTS, examById, lessonById } from '../data/index.js';
import { EXAMPLE_APPS } from '../data/workbooks.js';
import { trackStats } from '../lib/progress.js';
import { lessonLink } from '../lib/router.js';
import { useProgress } from '../lib/store.js';
import Bullet from '../components/Bullet.jsx';
import ExampleApp from '../components/ExampleApp.jsx';
import { PageTitle } from '../components/Shell.jsx';
import TrackLine from '../components/TrackLine.jsx';

const duration = (minutes) =>
  minutes < 90 ? `${Math.ceil(minutes / 5) * 5} minutes` : `${Math.round(minutes / 60)} hours`;

function SideCard({ title, children }) {
  return (
    <section>
      <h2 className="border-b border-rule pb-2 text-xl">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

export default function Track({ track }) {
  const { progress } = useProgress();
  const { done, total, next, minutesLeft } = trackStats(progress, track.id);
  const project = PROJECTS[track.id];
  const exam = examById[`${track.id}-final`];
  const result = progress.exams[exam.id];
  const stepsDone = progress.steps[track.id]?.length ?? 0;

  return (
    <div style={{ '--line': `var(--t-${track.id})` }}>
      <div className="bg-line text-on-line">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <PageTitle className="text-4xl sm:text-5xl">{track.name}</PageTitle>
          <p className="mt-3 max-w-2xl text-xl font-semibold">{track.headline}</p>
          <p className="mt-3 max-w-2xl text-lg">{track.primer}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            {next && (
              <a href={lessonLink(next)} className="btn bg-ground text-ink hover:opacity-90">
                {done === 0 ? 'Start' : 'Continue'}: {next.title}
                <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
              </a>
            )}
            <p className="font-semibold">
              {next
                ? `${done} of ${total} lessons finished, about ${duration(minutesLeft)} left`
                : `All ${total} lessons finished`}
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-12 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="lessons">
          <h2 id="lessons" className="sr-only">
            Lessons
          </h2>
          <div>
            <TrackLine track={track} progress={progress} />
          </div>
        </section>

        <aside className="space-y-10">
          <SideCard title="Before you start">
            <p>{track.needs}</p>
            {track.prepare && (
              <ul className="space-y-1.5">
                {track.prepare.map((id) => (
                  <li key={id}>
                    <a href={lessonLink(lessonById[id])} className="link">
                      {lessonById[id].title}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </SideCard>
          <SideCard title="The big ideas">
            <ul className="space-y-2">
              {track.pillars.map((pillar) => (
                <li key={pillar} className="flex gap-3">
                  <span className="mt-2 size-2.5 shrink-0 rounded-full bg-line" aria-hidden="true" />
                  {pillar}
                </li>
              ))}
            </ul>
          </SideCard>
          <SideCard title="Project">
            <p>
              <strong>{project.title}.</strong> {project.brief}
            </p>
            <a href={`#project-${track.id}`} className="btn btn-quiet w-full">
              {stepsDone > 0 ? `${stepsDone} of ${project.steps.length} steps done` : 'See the steps'}
            </a>
          </SideCard>
          {EXAMPLE_APPS[track.id] && (
            <SideCard title={EXAMPLE_APPS[track.id].name}>
              <ExampleApp trackId={track.id} />
            </SideCard>
          )}
          <SideCard title="Final exam">
            <p>
              {exam.size} questions from the whole track in {exam.minutes} minutes. Pass with {exam.pass}% to
              get your certificate.
              {result && ` Your best so far: ${result.best}%.`}
            </p>
            <a href={`#exam-${exam.id}`} className="btn btn-main w-full">
              {result?.passedOn ? 'Passed. Take it again' : 'Go to the final exam'}
            </a>
          </SideCard>
          <a href={`#cheats-${track.id}`} className="flex items-center gap-3 font-semibold hover:underline">
            <Bullet track={track} size="small" /> {track.name} cheat sheet
          </a>
        </aside>
      </div>
    </div>
  );
}
