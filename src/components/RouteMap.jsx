import { AFTER_PATHS, PATHS, lessonsOf, trackById } from '../data/index.js';
import { trackStats } from '../lib/progress.js';

// The learning paths, drawn like a metro map. Every dot on a line is a lesson. Both paths
// start on the GitHub line, and both lead to the line with the senior skills.
// points: the line itself. from, to: where the lesson dots begin and end. label: the name of
// the track. titleEnd: the title of the next lesson must end before this.
// joins: the pieces that connect the end of each path with the senior skills.

const WIDE = {
  className: 'hidden w-full overflow-visible lg:block',
  viewBox: '27 22 1190 268',
  smallText: 'text-[16.5px]',
  tracks: {
    github: {
      points: [[40, 150], [296, 150]],
      from: [40, 150],
      to: [282, 150],
      label: [30, 118],
      titleEnd: 326,
    },
    react: {
      points: [[296, 150], [366, 80], [604, 80]],
      from: [388, 80],
      to: [588, 80],
      label: [380, 48],
      titleEnd: 832,
    },
    nextjs: {
      points: [[604, 80], [808, 80]],
      from: [624, 80],
      to: [770, 80],
      label: [617, 48],
      titleEnd: 832,
    },
    swift: {
      points: [[296, 150], [366, 220], [604, 220]],
      from: [388, 220],
      to: [588, 220],
      label: [380, 188],
      titleEnd: 832,
    },
    swiftui: {
      points: [[604, 220], [808, 220]],
      from: [624, 220],
      to: [770, 220],
      label: [617, 188],
      titleEnd: 832,
    },
    senior: {
      points: [[878, 150], [1196, 150]],
      from: [903, 150],
      to: [1161, 150],
      label: [894, 118],
      titleEnd: 1210,
    },
  },
  joins: {
    web: [[808, 80], [878, 150]],
    ios: [[808, 220], [878, 150]],
  },
  ends: { web: [808, 80], ios: [808, 220], senior: [1196, 150] },
  stacked: false,
};

const TALL = {
  className: 'w-full max-w-sm overflow-visible lg:hidden',
  viewBox: '0 0 340 640',
  smallText: 'text-[15px]',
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
    senior: {
      points: [[26, 570], [26, 608], [36, 618], [308, 618]],
      from: [50, 618],
      to: [281, 618],
      label: [50, 596],
      oneLine: true, // there is room for the number next to the name
    },
  },
  joins: {
    web: [[26, 526], [26, 570]],
    ios: [[188, 526], [188, 550], [178, 560], [36, 560], [26, 570]],
  },
  ends: { web: [26, 526], ios: [188, 526], senior: [308, 618] },
  stacked: true,
};

// Where the dot of a lesson sits. The dots of a track are spread evenly between from and to.
function spotOf(lesson, { from, to }) {
  const lessons = lessonsOf(lesson.trackId);
  const share = lessons.indexOf(lesson) / (lessons.length - 1);
  return [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share];
}

function Line({ points, ...props }) {
  return (
    <polyline
      points={points.join(' ')}
      fill="none"
      strokeWidth="14"
      strokeLinejoin="round"
      strokeLinecap="round"
      {...props}
    />
  );
}

function TrackSegment({ id, layout, progress, nextId }) {
  const track = trackById[id];
  const shape = layout.tracks[id];
  const stats = trackStats(progress, id);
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
      <Line
        points={shape.points}
        stroke="var(--line)"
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
            r={isNext ? 8 : done ? 4.8 : 2.5}
            fill="var(--ground)"
            stroke={isNext ? 'var(--ink)' : 'none'}
            strokeWidth="4"
          />
        );
      })}
      <text x={labelX} y={labelY} fill="var(--ink)" className="text-[21px] font-bold group-hover:underline">
        {track.name}
        <tspan
          {...(layout.stacked && !shape.oneLine ? { x: labelX, dy: 20 } : { dx: 10 })}
          fill="var(--mute)"
          className={`${layout.smallText} font-normal`}
        >
          {stats.done} of {stats.total}
        </tspan>
      </text>
    </a>
  );
}

// The exam at the end of a line. The text sits above the circle, or next to it.
function LastStop({ examId, name, text, position: [x, y], progress, beside = false }) {
  const passed = Boolean(progress.exams[examId]?.passedOn);
  return (
    <a href={`#exam-${examId}`} className="group" aria-label={name}>
      <circle cx={x} cy={y} r="13" fill={passed ? 'var(--ink)' : 'var(--ground)'} stroke="var(--ink)" strokeWidth="6" />
      <text
        x={beside ? x + 24 : x + 14}
        y={beside ? y + 6 : y - 28}
        textAnchor={beside ? 'start' : 'end'}
        fill="var(--ink)"
        className="text-[17px] font-bold group-hover:underline"
      >
        {text}
      </text>
    </a>
  );
}

// A pulsing ring around the next lesson, with its title when there is room for it.
function NextStop({ lesson, layout }) {
  const shape = layout.tracks[lesson.trackId];
  const [x, y] = spotOf(lesson, shape);
  // Keep the title near its dot, but inside the map and clear of the other lines.
  const titleX = Math.max(30, Math.min(x - 12, shape.titleEnd - lesson.title.length * 8.8));
  return (
    <g pointerEvents="none">
      <circle cx={x} cy={y} r="16" fill="none" stroke="var(--ink)" strokeWidth="3" className="next-stop" />
      {!layout.stacked && (
        <text y={y + 38} fill="var(--ink)" className={layout.smallText}>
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
  const segment = (id) => (
    <TrackSegment key={id} id={id} layout={layout} progress={progress} nextId={next?.id} />
  );

  return (
    <svg viewBox={layout.viewBox} role="group" aria-label="Map of the learning paths" className={layout.className}>
      {segment(AFTER_PATHS)}
      <LastStop
        examId={`${AFTER_PATHS}-final`}
        name="Senior skills final exam"
        text={layout.stacked ? 'Exam' : 'Final exam'}
        position={layout.ends.senior}
        progress={progress}
      />
      {Object.values(PATHS).map((path) => {
        const otherPathChosen = progress.path !== null && progress.path !== path.id;
        return (
          <g key={path.id} opacity={otherPathChosen ? 0.35 : 1}>
            <Line points={layout.joins[path.id]} stroke={`var(--t-${AFTER_PATHS})`} />
            {path.tracks.filter((id) => id !== 'github').map(segment)}
            <LastStop
              examId={path.exam}
              name={`${path.name} certification exam`}
              text={layout.stacked ? 'Certification' : 'Exam'}
              position={layout.ends[path.id]}
              progress={progress}
              beside={layout.stacked}
            />
          </g>
        );
      })}
      {segment('github')}
      {next && layout.tracks[next.trackId] && <NextStop lesson={next} layout={layout} />}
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
