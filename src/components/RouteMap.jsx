import { PATHS, lessonsOf, trackById } from '../data/index.js';
import { trackStats } from '../lib/progress.js';

// The two learning paths, drawn like a metro map. Every dot on a line is a lesson.
// points: the line itself. from, to: where the lesson dots begin and end.
// label: the name of the track. titleEnd: the title of the next lesson must end before this.

const WIDE = {
  className: 'hidden w-full overflow-visible lg:block',
  viewBox: '27 22 1035 268',
  tracks: {
    github: {
      points: [[40, 150], [330, 150]],
      from: [40, 150],
      to: [316, 150],
      label: [30, 118],
      titleEnd: 338,
    },
    react: {
      points: [[330, 150], [400, 80], [730, 80]],
      from: [424, 80],
      to: [706, 80],
      label: [414, 48],
      titleEnd: 1050,
    },
    nextjs: {
      points: [[730, 80], [1040, 80]],
      from: [754, 80],
      to: [990, 80],
      label: [744, 48],
      titleEnd: 1050,
    },
    swift: {
      points: [[330, 150], [400, 220], [730, 220]],
      from: [424, 220],
      to: [706, 220],
      label: [414, 188],
      titleEnd: 1050,
    },
    swiftui: {
      points: [[730, 220], [1040, 220]],
      from: [754, 220],
      to: [990, 220],
      label: [744, 188],
      titleEnd: 1050,
    },
  },
  ends: { web: [1046, 80], ios: [1046, 220] },
  stacked: false,
};

const TALL = {
  className: 'w-full max-w-sm overflow-visible lg:hidden',
  viewBox: '0 0 340 560',
  tracks: {
    github: { points: [[26, 26], [26, 186]], from: [26, 26], to: [26, 172], label: [50, 32] },
    react: { points: [[26, 186], [26, 370]], from: [26, 226], to: [26, 356], label: [50, 232] },
    nextjs: { points: [[26, 370], [26, 520]], from: [26, 384], to: [26, 486], label: [50, 390] },
    swift: {
      points: [[26, 186], [36, 196], [178, 196], [188, 206], [188, 370]],
      from: [188, 226],
      to: [188, 356],
      label: [212, 232],
    },
    swiftui: { points: [[188, 370], [188, 520]], from: [188, 384], to: [188, 486], label: [212, 390] },
  },
  ends: { web: [26, 526], ios: [188, 526] },
  stacked: true,
};

// Where the dot of a lesson sits. The dots of a track are spread evenly between from and to.
function spotOf(lesson, { from, to }) {
  const lessons = lessonsOf(lesson.trackId);
  const share = lessons.indexOf(lesson) / (lessons.length - 1);
  return [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share];
}

function TrackSegment({ track, shape, stats, progress, nextId, stacked }) {
  const [labelX, labelY] = shape.label;
  const left = Math.min(labelX, shape.from[0]) - 10;
  const top = Math.min(labelY - 24, shape.from[1] - 20);
  const right = Math.max(labelX + 120, shape.to[0]) + 10;
  const bottom = Math.max(labelY, shape.to[1]) + 28;

  return (
    <a
      href={`#track-${track.id}`}
      style={{ '--line': `var(--t-${track.id})` }}
      className="group"
      aria-label={`${track.name}: ${stats.done} of ${stats.total} lessons finished`}
    >
      {/* An invisible area around the name and the line makes the track easy to click and tap. */}
      <rect x={left} y={top} width={right - left} height={bottom - top} fill="transparent" />
      <polyline
        points={shape.points.join(' ')}
        fill="none"
        stroke="var(--line)"
        strokeWidth="14"
        strokeLinejoin="round"
        strokeLinecap="round"
        className="transition-[stroke-width] group-hover:[stroke-width:18]"
      />
      {lessonsOf(track.id).map((lesson) => {
        const [x, y] = spotOf(lesson, shape);
        const isNext = lesson.id === nextId;
        const done = progress.lessons.includes(lesson.id);
        return (
          <circle
            key={lesson.id}
            cx={x}
            cy={y}
            r={isNext ? 8 : done ? 5.5 : 2.5}
            fill="var(--ground)"
            stroke={isNext ? 'var(--ink)' : 'none'}
            strokeWidth="4"
          />
        );
      })}
      <text x={labelX} y={labelY} fill="var(--ink)" className="text-[21px] font-bold group-hover:underline">
        {track.name}
        <tspan
          {...(stacked ? { x: labelX, dy: 20 } : { dx: 10 })}
          fill="var(--mute)"
          className="text-[15px] font-normal"
        >
          {stats.done} of {stats.total}
        </tspan>
      </text>
    </a>
  );
}

function Certification({ path, position: [x, y], passed, stacked }) {
  return (
    <a href={`#exam-${path.exam}`} className="group" aria-label={`${path.name} certification exam`}>
      <circle cx={x} cy={y} r="13" fill={passed ? 'var(--ink)' : 'var(--ground)'} stroke="var(--ink)" strokeWidth="6" />
      <text
        x={stacked ? x + 24 : x + 14}
        y={stacked ? y + 6 : y - 30}
        textAnchor={stacked ? 'start' : 'end'}
        fill="var(--ink)"
        className="text-[17px] font-bold group-hover:underline"
      >
        {stacked ? 'Certification' : 'Certification exam'}
      </text>
    </a>
  );
}

// A pulsing ring around the next lesson, with its title when there is room for it.
function NextStop({ lesson, shape, withTitle }) {
  const [x, y] = spotOf(lesson, shape);
  // Keep the title near its dot, but inside the map and clear of the other lines.
  const titleX = Math.max(30, Math.min(x - 12, shape.titleEnd - lesson.title.length * 8));
  return (
    <g pointerEvents="none">
      <circle cx={x} cy={y} r="16" fill="none" stroke="var(--ink)" strokeWidth="3" className="next-stop" />
      {withTitle && (
        <text y={y + 38} fill="var(--ink)" className="text-[15px]">
          <tspan x={titleX} fill="var(--mute)">
            Next stop
          </tspan>
          <tspan x={titleX} dy="19" className="font-bold">
            {lesson.title}
          </tspan>
        </text>
      )}
    </g>
  );
}

function Drawing({ layout, progress, next }) {
  const { stacked } = layout;

  return (
    <svg viewBox={layout.viewBox} role="group" aria-label="Map of the learning paths" className={layout.className}>
      {Object.values(PATHS).map((path) => {
        const otherPathChosen = progress.path !== null && progress.path !== path.id;
        return (
          <g key={path.id} opacity={otherPathChosen ? 0.35 : 1}>
            {path.tracks
              .filter((id) => id !== 'github')
              .map((id) => (
                <TrackSegment
                  key={id}
                  track={trackById[id]}
                  shape={layout.tracks[id]}
                  stats={trackStats(progress, id)}
                  progress={progress}
                  nextId={next?.id}
                  stacked={stacked}
                />
              ))}
            <Certification
              path={path}
              position={layout.ends[path.id]}
              passed={Boolean(progress.exams[path.exam]?.passedOn)}
              stacked={stacked}
            />
          </g>
        );
      })}
      <TrackSegment
        track={trackById.github}
        shape={layout.tracks.github}
        stats={trackStats(progress, 'github')}
        progress={progress}
        nextId={next?.id}
        stacked={stacked}
      />
      {next && layout.tracks[next.trackId] && (
        <NextStop lesson={next} shape={layout.tracks[next.trackId]} withTitle={!stacked} />
      )}
    </svg>
  );
}

export default function RouteMap({ progress, next }) {
  return (
    <>
      <Drawing layout={WIDE} progress={progress} next={next} />
      <Drawing layout={TALL} progress={progress} next={next} />
    </>
  );
}
