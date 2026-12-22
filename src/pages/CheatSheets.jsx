import { CHEAT_SHEETS, TRACKS } from '../data/index.js';
import CodeBlock, { CopyButton } from '../components/CodeBlock.jsx';
import { Page, PageTitle } from '../components/Shell.jsx';
import TrackTabs from '../components/TrackTabs.jsx';

function languageOf(track, { label, code, lang }) {
  if (lang) return lang;
  if (label.includes('CSS')) return 'css';
  if (/^(npx|npm|node|git|gh|docker|curl|java|\.\/mvnw) /.test(code)) return 'bash';
  if (/^(spring|server)\.|^permissions:/.test(code)) return 'yaml';
  return track.lang;
}

function Sheet({ title, entries, track }) {
  return (
    <section className="min-w-0">
      <h2 className="text-2xl">{title}</h2>
      <ul className="mt-4 space-y-4">
        {entries.map((entry) => (
          <li key={entry.label} className="overflow-hidden rounded-lg bg-code-ground text-code-ink">
            <div className="flex items-center justify-between gap-4 border-b border-white/15 py-1 pr-2 pl-[1.2rem]">
              <h3 className="text-base">{entry.label}</h3>
              <CopyButton text={entry.code} />
            </div>
            <CodeBlock code={entry.code} language={languageOf(track, entry)} short />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function CheatSheets({ track = TRACKS[0] }) {
  const { essentials, pro } = CHEAT_SHEETS[track.id];
  return (
    <Page>
      <PageTitle>Cheat sheets</PageTitle>
      <p className="mt-3 max-w-2xl text-lg">Short pieces of code and text to copy while you work.</p>
      <TrackTabs page="cheats" tracks={TRACKS} current={track} />
      <div className="mt-10 grid gap-x-10 gap-y-12 lg:grid-cols-2">
        <Sheet title="Every day" entries={essentials} track={track} />
        <Sheet title="Going further" entries={pro} track={track} />
      </div>
    </Page>
  );
}
