import { Printer } from 'lucide-react';
import { PATHS, TIERS, levelName, trackById } from '../data/index.js';
import { isEmbedded } from '../lib/browser.js';
import { useProgress } from '../lib/store.js';
import Bullet from '../components/Bullet.jsx';
import { Page, PageTitle } from '../components/Shell.jsx';

const asDate = (iso) =>
  new Date(iso).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });

// The route that led here: the levels of a track, or the tracks of a path.
function Route({ exam, tracks }) {
  const stops = exam.pathId
    ? tracks.map((track) => ({ name: track.name, track }))
    : TIERS.map((tier) => ({ name: levelName(tracks[0], tier), track: tracks[0] }));
  return (
    <ol className="flex">
      {stops.map(({ name, track }) => (
        <li key={name} className="flex-1" style={{ '--line': `var(--t-${track.id})` }}>
          <span className="flex h-7 items-center" aria-hidden="true">
            <span className="flex h-3.5 w-full items-center bg-line pl-1">
              <span className="size-2 rounded-full bg-ground" />
            </span>
          </span>
          <span className="mt-1 hidden font-semibold sm:block">{name}</span>
        </li>
      ))}
      <li className="shrink-0">
        <span className="block size-7 rounded-full border-[6px] border-ink bg-ground" aria-hidden="true" />
        <span className="sr-only">{exam.kind === 'path' ? 'Certification' : 'Final exam'}</span>
      </li>
    </ol>
  );
}

export default function Certificate({ exam }) {
  const { progress, actions } = useProgress();
  const result = progress.exams[exam.id];
  const tracks = (exam.pathId ? PATHS[exam.pathId].tracks : [exam.trackId]).map((id) => trackById[id]);

  if (!result?.passedOn) {
    return (
      <Page narrow>
        <PageTitle>No certificate yet</PageTitle>
        <p className="mt-3 text-lg">
          Pass the {exam.title} with {exam.pass}% or more, and your certificate appears here.
        </p>
        <a href={`#exam-${exam.id}`} className="btn btn-main mt-6">
          Go to the exam
        </a>
      </Page>
    );
  }

  return (
    <Page>
      <div className="no-print mb-8 flex flex-wrap items-end gap-4">
        <div className="w-full max-w-sm">
          <label htmlFor="name" className="mb-1 block font-semibold">
            Name on the certificate
          </label>
          <input
            id="name"
            value={progress.name}
            maxLength={60}
            autoComplete="name"
            onChange={(event) => actions.setName(event.target.value)}
            className="field"
          />
        </div>
        {!isEmbedded && (
          <button type="button" onClick={() => window.print()} className="btn btn-main">
            <Printer className="size-4" aria-hidden="true" /> Print or save as PDF
          </button>
        )}
      </div>

      <article className="border-2 border-ink p-6 [print-color-adjust:exact] sm:p-12">
        <div className="flex items-center gap-2">
          {tracks.map((track) => (
            <Bullet key={track.id} track={track} size="large" />
          ))}
        </div>
        <p className="mt-10 text-lg">DevStack Academy certifies that</p>
        <p className="mt-2 border-b-2 border-rule pb-2 text-4xl font-bold sm:text-5xl">
          {progress.name.trim() || 'Your name'}
        </p>
        <p className="mt-6 text-lg">passed the</p>
        <PageTitle className="mt-1 text-2xl sm:text-3xl">{exam.title}</PageTitle>
        <p className="mt-2 text-lg">
          on {asDate(result.passedOn)}, with a best score of {result.best}%.
        </p>
        <div className="mt-12">
          <Route exam={exam} tracks={tracks} />
        </div>
        <p className="mt-6 text-[0.9375rem] text-mute">
          A record of independent study. It is not an accredited qualification.
        </p>
      </article>
    </Page>
  );
}
