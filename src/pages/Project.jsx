import { PROJECTS } from '../data/index.js';
import { EXAMPLE_APPS } from '../data/workbooks.js';
import { useProgress } from '../lib/store.js';
import Bullet from '../components/Bullet.jsx';
import ExampleApp from '../components/ExampleApp.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import { Page, PageTitle } from '../components/Shell.jsx';
import Text from '../components/Text.jsx';

export default function Project({ track }) {
  const { progress, actions } = useProgress();
  const project = PROJECTS[track.id];
  const done = progress.steps[track.id] ?? [];

  return (
    <Page narrow>
      <div style={{ '--line': `var(--t-${track.id})` }}>
        <a href={`#track-${track.id}`} className="mb-4 inline-flex items-center gap-3 font-semibold hover:underline">
          <Bullet track={track} size="small" /> {track.name} project
        </a>
        <PageTitle>{project.title}</PageTitle>
        <p className="mt-3 text-lg">{project.brief}</p>

        <div className="mt-8 mb-2 flex items-center gap-4">
          <div className="flex-1">
            <ProgressBar percent={Math.round((done.length / project.steps.length) * 100)} label="Project progress" />
          </div>
          <span>
            {done.length} of {project.steps.length} steps
          </span>
        </div>

        <ol className="divide-y divide-rule border-y border-rule">
          {project.steps.map((step, i) => (
            <li key={step}>
              <label className="flex cursor-pointer gap-4 py-4 text-lg">
                <input
                  type="checkbox"
                  checked={done.includes(i)}
                  onChange={() => actions.toggleStep(track.id, i)}
                  className="mt-1 size-5 shrink-0 accent-[var(--line)]"
                />
                <span className={done.includes(i) ? 'text-mute line-through' : ''}>
                  <Text>{step}</Text>
                </span>
              </label>
            </li>
          ))}
        </ol>

        <section className="mt-8 rounded-lg bg-panel p-5 sm:p-6">
          <h2 className="text-xl">Want more?</h2>
          <p className="mt-2">{project.stretch}</p>
        </section>

        {EXAMPLE_APPS[track.id] && (
          <section className="mt-6 space-y-3 rounded-lg border-2 border-rule p-5 sm:p-6">
            <h2 className="text-xl">Compare it with ours</h2>
            <p>Build your own first. Where you get stuck, look at how this one does it.</p>
            <ExampleApp trackId={track.id} />
          </section>
        )}
      </div>
    </Page>
  );
}
