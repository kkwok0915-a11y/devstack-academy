// Links that show the same page for another track.
export default function TrackTabs({ page, tracks, current, withAll = false }) {
  const tabs = [
    ...(withAll ? [{ id: null, name: 'All', href: `#${page}` }] : []),
    ...tracks.map((track) => ({ id: track.id, name: track.name, href: `#${page}-${track.id}` })),
  ];
  return (
    <nav aria-label="Tracks" className="mt-6 flex flex-wrap gap-2">
      {tabs.map(({ id, name, href }) => {
        const active = id === (current?.id ?? null);
        return (
          <a
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            style={id ? { '--line': `var(--t-${id})` } : undefined}
            className={`inline-flex min-h-11 items-center rounded-md border-2 px-4 font-semibold ${
              active ? 'border-line bg-line text-on-line' : 'border-rule hover:border-ink'
            }`}
          >
            {name}
          </a>
        );
      })}
    </nav>
  );
}
