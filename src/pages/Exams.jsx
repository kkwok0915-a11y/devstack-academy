import { Check } from 'lucide-react';
import { PATHS, TIERS, TRACKS, examById, levelName } from '../data/index.js';
import { useProgress } from '../lib/store.js';
import Bullet from '../components/Bullet.jsx';
import { Page, PageTitle } from '../components/Shell.jsx';

function ExamLink({ exam, label }) {
  const { progress } = useProgress();
  const result = progress.exams[exam.id];
  const passed = Boolean(result?.passedOn);
  return (
    <a
      href={`#exam-${exam.id}`}
      className={`flex min-h-16 flex-col justify-center rounded-md border-2 px-3 py-2 leading-tight ${
        passed ? 'border-line bg-line text-on-line' : 'border-rule hover:border-ink'
      }`}
    >
      <span className="flex items-center gap-1.5 font-semibold">
        {passed && <Check className="size-4 shrink-0" strokeWidth={3} aria-label="Passed" />}
        {label}
      </span>
      <span className={passed ? '' : 'text-mute'}>
        {result ? `Best ${result.best}%` : `${exam.size} questions`}
      </span>
    </a>
  );
}

export default function Exams() {
  return (
    <Page>
      <PageTitle>Exams</PageTitle>
      <p className="mt-3 max-w-2xl text-lg">
        Checkpoints cover one level of a track, and a final exam covers all of it. In most questions you
        read code: say what it does, or find the mistake. Every exam has a time limit, and you see the
        answers at the end. You need 80% to pass, and you can try as often as you
        like.
      </p>

      <h2 className="mt-12 text-2xl">Certifications</h2>
      <p className="mt-1 max-w-2xl">Questions from a whole learning path, Intermediate level and above.</p>
      <ul className="mt-4 grid gap-4 sm:grid-cols-3">
        {Object.values(PATHS).map((path) => (
          <li key={path.id}>
            <ExamLink exam={examById[path.exam]} label={`${path.name} certification`} />
          </li>
        ))}
      </ul>

      <h2 className="mt-12 text-2xl">Tracks</h2>
      <div className="mt-2 divide-y divide-rule">
        {TRACKS.map((track) => (
          <section
            key={track.id}
            style={{ '--line': `var(--t-${track.id})` }}
            className="grid gap-4 py-5 lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-center"
          >
            <h3 className="text-xl">
              <a href={`#track-${track.id}`} className="inline-flex items-center gap-3 hover:underline">
                <Bullet track={track} /> {track.name}
              </a>
            </h3>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {TIERS.map((tier) => (
                <li key={tier}>
                  <ExamLink
                    exam={examById[`${track.id}-${tier.toLowerCase()}`]}
                    label={levelName(track, tier)}
                  />
                </li>
              ))}
              <li className="col-span-2 sm:col-span-1">
                <ExamLink exam={examById[`${track.id}-final`]} label="Final exam" />
              </li>
            </ul>
          </section>
        ))}
      </div>
    </Page>
  );
}
