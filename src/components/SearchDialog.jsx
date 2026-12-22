import { useDeferredValue, useRef, useState } from 'react';
import { LESSONS, TRACKS, filesOf, levelName, trackById } from '../data/index.js';
import { lessonLink } from '../lib/router.js';
import Bullet from './Bullet.jsx';
import Dialog from './Dialog.jsx';

const ENTRIES = [
  ...TRACKS.map((track) => ({
    href: `#track-${track.id}`,
    title: `${track.name} track`,
    detail: track.description,
    track,
    text: `${track.name} ${track.description}`.toLowerCase(),
  })),
  ...LESSONS.map((lesson) => ({
    href: lessonLink(lesson),
    title: lesson.title,
    detail: lesson.summary,
    track: trackById[lesson.trackId],
    text: [
      lesson.title,
      lesson.summary,
      trackById[lesson.trackId].name,
      levelName(trackById[lesson.trackId], lesson.tier),
      ...lesson.read.map((block) => (typeof block === 'string' ? block : `${block.h} ${block.p}`)),
      ...lesson.keyPoints,
      ...filesOf(lesson).map((file) => file.code),
    ]
      .join(' ')
      .toLowerCase(),
  })),
];

function search(query) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  const inTitle = (entry) => terms.every((term) => entry.title.toLowerCase().includes(term));
  return ENTRIES.filter((entry) => terms.every((term) => entry.text.includes(term)))
    .sort((a, b) => inTitle(b) - inTitle(a))
    .slice(0, 8);
}

export default function SearchDialog({ onClose }) {
  const [query, setQuery] = useState('');
  const results = search(useDeferredValue(query));
  const list = useRef(null);
  const input = useRef(null);

  // The arrow keys move between the box and the results.
  function handleKeyDown(event) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const stops = [input.current, ...(list.current?.querySelectorAll('a') ?? [])];
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const index = stops.indexOf(document.activeElement) + step;
    stops[(index + stops.length) % stops.length].focus();
  }

  function openFirst(event) {
    event.preventDefault();
    if (results.length > 0) {
      window.location.hash = results[0].href;
      onClose();
    }
  }

  return (
    <Dialog title="Search" onClose={onClose} className="mt-[8vh]">
      <div onKeyDown={handleKeyDown}>
        <form onSubmit={openFirst} role="search">
          <label htmlFor="search" className="mb-2 block text-lg font-bold">
            Search lessons
          </label>
          <input
            ref={input}
            id="search"
            type="text"
            enterKeyHint="search"
            autoFocus
            autoComplete="off"
            placeholder="optionals, useState, merge conflict"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="field"
          />
        </form>
        <p role="status" className="sr-only">
          {query && `${results.length} ${results.length === 1 ? 'result' : 'results'}`}
        </p>
        {results.length > 0 && (
          <ul ref={list} className="mt-4 max-h-[55vh] divide-y divide-rule overflow-y-auto">
            {results.map((entry) => (
              <li key={entry.href}>
                <a href={entry.href} onClick={onClose} className="flex gap-3 rounded px-2 py-3 hover:bg-panel">
                  <Bullet track={entry.track} size="small" />
                  <span className="min-w-0">
                    <span className="block font-semibold">{entry.title}</span>
                    <span className="block text-[0.9375rem] text-mute">{entry.detail}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
        {query.trim() !== '' && results.length === 0 && (
          <p className="mt-4 text-mute">
            Nothing found for “{query}”. Try a single word, such as the name of a function.
          </p>
        )}
      </div>
    </Dialog>
  );
}
