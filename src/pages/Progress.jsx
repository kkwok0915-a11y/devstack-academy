import { useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { EXAMS, TRACKS } from '../data/index.js';
import { isEmbedded } from '../lib/browser.js';
import { lessonCount, levelOf, readBackup, trackStats, xpOf } from '../lib/progress.js';
import { useProgress } from '../lib/store.js';
import Bullet from '../components/Bullet.jsx';
import Dialog from '../components/Dialog.jsx';
import InstallApp from '../components/InstallApp.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import { Page, PageTitle } from '../components/Shell.jsx';

function Backup() {
  const { progress, actions } = useProgress();
  const [message, setMessage] = useState(null);
  const [asking, setAsking] = useState(false);
  const fileInput = useRef(null);

  function save() {
    const file = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = 'devstack-academy-progress.json';
    link.click();
    URL.revokeObjectURL(link.href);
    setMessage('Backup saved to your downloads.');
  }

  async function restore(event) {
    const [file] = event.target.files;
    event.target.value = ''; // so that the same file can be chosen again
    if (!file) return;
    const restored = readBackup(await file.text());
    if (restored) {
      actions.restore(restored);
      setMessage(`Restored ${restored.lessons.length} finished lessons.`);
    } else {
      setMessage('That file is not a DevStack Academy backup. Nothing was changed.');
    }
  }

  return (
    <section className="mt-14">
      <h2 className="text-2xl">Backup</h2>
      <p className="mt-2 max-w-2xl">
        Your progress is saved in this browser only. Save a backup before you clear your browser data or
        move to another device.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        {!isEmbedded && (
          <button type="button" onClick={save} className="btn btn-quiet">
            <Download className="size-4" aria-hidden="true" /> Save a backup
          </button>
        )}
        <button type="button" onClick={() => fileInput.current.click()} className="btn btn-quiet">
          <Upload className="size-4" aria-hidden="true" /> Restore a backup
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          onChange={restore}
          className="hidden"
          aria-label="Backup file"
        />
        <button type="button" onClick={() => setAsking(true)} className="btn btn-quiet text-bad">
          Delete my progress
        </button>
      </div>
      <p role="status" className="mt-3 font-semibold">
        {message}
      </p>

      {asking && (
        <Dialog title="Delete your progress?" onClose={() => setAsking(false)}>
          <h2 className="text-xl">Delete your progress?</h2>
          <p className="mt-2">
            This removes your finished lessons, exam results, certificates and flashcards from this browser.
            You cannot undo it without a backup.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                actions.reset();
                setAsking(false);
                setMessage('Your progress was deleted.');
              }}
              className="btn bg-bad text-ground"
            >
              Delete my progress
            </button>
            <button type="button" onClick={() => setAsking(false)} className="btn btn-quiet">
              Keep it
            </button>
          </div>
        </Dialog>
      )}
    </section>
  );
}

export default function Progress() {
  const { progress } = useProgress();
  const xp = xpOf(progress);
  const level = levelOf(xp);
  const passed = EXAMS.filter((exam) => progress.exams[exam.id]?.passedOn);
  const certificates = passed.filter((exam) => exam.kind !== 'checkpoint');

  return (
    <Page>
      <PageTitle>My progress</PageTitle>

      <section className="mt-8 grid gap-8 rounded-lg bg-panel p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div className="max-w-md">
          <h2 className="text-3xl">{level.title}</h2>
          <p className="mt-1 mb-3">
            Level {level.number}, {xp} XP
          </p>
          <ProgressBar percent={level.percent} label="Progress to the next level" />
          <p className="mt-2 text-mute">
            {level.next ? `${level.next.xpLeft} XP to ${level.next.title}` : 'This is the highest level.'}
          </p>
        </div>
        <dl className="flex flex-wrap gap-x-10 gap-y-4">
          {[
            ['Lessons finished', `${progress.lessons.length} of ${lessonCount}`],
            ['Exams passed', passed.length],
            ['Cards known', progress.cards.length],
            ['In your review', Object.keys(progress.review).length],
          ].map(([name, value]) => (
            <div key={name}>
              <dt className="text-mute">{name}</dt>
              <dd className="text-2xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl">Tracks</h2>
        <ul className="mt-3 divide-y divide-rule border-y border-rule">
          {TRACKS.map((track) => {
            const { done, total } = trackStats(progress, track.id);
            return (
              <li
                key={track.id}
                style={{ '--line': `var(--t-${track.id})` }}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2 py-3 sm:grid-cols-[13rem_minmax(0,1fr)_5rem]"
              >
                <a href={`#track-${track.id}`} className="flex items-center gap-3 font-semibold hover:underline">
                  <Bullet track={track} size="small" /> {track.name}
                </a>
                <div className="order-last col-span-2 sm:order-none sm:col-span-1">
                  <ProgressBar percent={Math.round((done / total) * 100)} label={`${track.name} progress`} />
                </div>
                <span className="text-right">
                  {done} of {total}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl">Certificates</h2>
        {certificates.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {certificates.map((exam) => (
              <li key={exam.id}>
                <a href={`#certificate-${exam.id}`} className="link">
                  {exam.title}
                </a>{' '}
                with {progress.exams[exam.id].best}%
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 max-w-2xl">
            You get one for each final exam and certification you pass.{' '}
            <a href="#exams" className="link">
              See the exams
            </a>
          </p>
        )}
      </section>

      <InstallApp />
      <Backup />
    </Page>
  );
}
