import { PATHS, lessonsOf, trackById } from '../data/index.js';
import { trackStats } from '../lib/progress.js';

// The learning paths, drawn like a metro map. Every dot on a line is a lesson. All paths start
// on the GitHub line. The iOS and the backend path meet in "Mobile + backend", and everybody
// arrives at the senior skills.
// points: the line itself. from, to: where the lesson dots begin and end. label: the name of
// the track. title: the title of the next lesson has to stay between these two x positions.
// joins: the pieces that connect the end of a path, or of a track, with what comes after it.

const WIDE = {
  className: 'hidden w-full overflow-visible lg:block',
  viewBox: '27 20 1275 410',
  nameText: 'text-[23px]',
  smallText: 'text-[18px]',
  lineHeight: 22,
  tracks: {
    github: {
      points: [[40, 224], [196, 224]],
      from: [40, 224],
      to: [184, 224],
      label: [30, 180],
      title: [30, 208],
    },
    react: {
      points: [[196, 224], [262, 92], [462, 92]],
      from: [280, 92],
      to: [447, 92],
      label: [271, 48],
      title: [271, 712],
    },
    nextjs: {
      points: [[462, 92], [690, 92]],
      from: [484, 92],
      to: [651, 92],
      label: [475, 48],
      title: [271, 712],
    },
    swift: {
      points: [[196, 224], [462, 224]],
      from: [280, 224],
      to: [447, 224],
      label: [271, 180],
      title: [271, 712],
    },
    swiftui: {
      points: [[462, 224], [690, 224]],
      from: [484, 224],
      to: [651, 224],
      label: [475, 180],
      title: [271, 712],
    },
    nodejs: {
      points: [[196, 224], [262, 356], [462, 356]],
      from: [280, 356],
      to: [447, 356],
      label: [271, 312],
      title: [271, 712],
    },
    springboot: {
      points: [[462, 356], [690, 356]],
      from: [484, 356],
      to: [651, 356],
      label: [475, 312],
      title: [271, 712],
    },
    mobile: {
      points: [[738, 290], [962, 290]],
      from: [760, 290],
      to: [948, 290],
      label: [751, 246],
      title: [751, 1290],
    },
    senior: {
      points: [[1012, 190], [1283, 190]],
      from: [1024, 190],
      to: [1250, 190],
      label: [1015, 146],
      title: [1020, 1296],
    },
  },
  joins: [
    { path: 'web', line: 'senior', points: [[690, 92], [963, 92], [1012, 190]] },
    { path: 'ios', line: 'mobile', points: [[690, 224], [738, 290]] },
    { path: 'backend', line: 'mobile', points: [[690, 356], [738, 290]] },
    { track: 'mobile', line: 'senior', points: [[962, 290], [1012, 190]] },
  ],
  ends: { web: [690, 92], ios: [690, 224], backend: [690, 356], senior: [1283, 190] },
  examText: { web: 'above', ios: 'above', backend: 'below' },
};

const TALL = {
  className: 'mx-auto w-full max-w-sm overflow-visible md:mx-0 lg:hidden',
  viewBox: '0 0 340 800',
  nameText: 'text-[20px]',
  smallText: 'text-[15px]',
  lineHeight: 20,
  isTall: true,
  tracks: {
    github: { points: [[126, 26], [126, 140]], from: [126, 26], to: [126, 128], label: [146, 32] },
    react: {
      points: [[126, 140], [116, 150], [26, 150], [16, 160], [16, 318]],
      from: [16, 180],
      to: [16, 306],
      label: [34, 186],
    },
    nextjs: { points: [[16, 318], [16, 490]], from: [16, 332], to: [16, 458], label: [34, 338] },
    swift: { points: [[126, 140], [126, 318]], from: [126, 180], to: [126, 306], label: [144, 186] },
    swiftui: { points: [[126, 318], [126, 490]], from: [126, 332], to: [126, 458], label: [144, 338] },
    nodejs: {
      points: [[126, 140], [136, 150], [226, 150], [236, 160], [236, 318]],
      from: [236, 180],
      to: [236, 306],
      label: [254, 186],
    },
    springboot: { points: [[236, 318], [236, 490]], from: [236, 332], to: [236, 458], label: [254, 338] },
    mobile: { points: [[126, 552], [126, 706]], from: [126, 560], to: [126, 696], label: [146, 572] },
    senior: {
      points: [[16, 734], [16, 764], [26, 774], [318, 774]],
      from: [44, 774],
      to: [284, 774],
      label: [40, 750],
      oneLine: true, // there is room for the number next to the name
    },
  },
  joins: [
    { path: 'web', line: 'senior', points: [[16, 490], [16, 734]] },
    { path: 'ios', line: 'mobile', points: [[126, 490], [126, 552]] },
    { path: 'backend', line: 'mobile', points: [[236, 490], [236, 526], [226, 536], [136, 536], [126, 546], [126, 552]] },
    { track: 'mobile', line: 'senior', points: [[126, 706], [126, 714], [116, 724], [26, 724], [16, 734]] },
  ],
  ends: { web: [16, 490], ios: [126, 490], backend: [236, 490], senior: [318, 774] },
  examText: { web: 'right', ios: 'right', backend: 'right' },
};

// Where the dot of a lesson sits. The dots of a track are spread evenly between from and to.
function spotOf(lesson, { from, to }) {
  const lessons = lessonsOf(lesson.trackId);
  const share = lessons.indexOf(lesson) / (lessons.length - 1);
  return [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share];
}

// Breaks a text into lines that have at most this many letters.
function wrap(text, letters) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const longer = `${lines.at(-1)} ${word}`.trim();
    if (longer.length <= letters) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

// The parts of the map that are not on your way are pale. The mixed colour covers what lies
// below it, unlike opacity, so no dark spots appear where two pale lines meet.
const lineColor = (trackId, onTheWay) =>
  onTheWay ? `var(--t-${trackId})` : `color-mix(in srgb, var(--t-${trackId}) 32%, var(--ground))`;
const textColor = (onTheWay) => (onTheWay ? 'var(--ink)' : 'var(--mute)');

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

function TrackSegment({ id, layout, progress, next, onTheWay }) {
  const track = trackById[id];
  const shape = layout.tracks[id];
  const stats = trackStats(progress, id);
  const lessons = lessonsOf(id);
  const distance = Math.hypot(shape.to[0] - shape.from[0], shape.to[1] - shape.from[1]) / (lessons.length - 1);
  const [labelX, labelY] = shape.label;
  // Only the narrow map is short of room for a name with two words.
  const name = layout.isTall && !shape.oneLine && labelX > 200 ? track.name.split(' ') : [track.name];
  const left = Math.min(labelX, shape.from[0]) - 10;
  const top = Math.min(labelY - 24, shape.from[1] - 14);
  const right = Math.max(labelX + 80, shape.to[0]) + 10;
  const bottom = Math.max(labelY, shape.to[1]) + 14;

  return (
    <a
      href={`#track-${track.id}`}
      className="group"
      aria-label={`${track.name}: ${stats.done} of ${stats.total} lessons finished`}
    >
      {/* An invisible area around the name and the line makes the track easy to click and tap. */}
      <rect x={left} y={top} width={right - left} height={bottom - top} fill="transparent" />
      <Line
        points={shape.points}
        stroke={lineColor(id, onTheWay)}
        className="transition-[stroke-width] group-hover:[stroke-width:18]"
      />
      {lessons.map((lesson) => {
        const [x, y] = spotOf(lesson, shape);
        const done = progress.lessons.includes(lesson.id);
        const radius = done ? Math.min(4.8, distance / 2 - 0.3) : Math.min(2.5, distance / 4);
        return <circle key={lesson.id} cx={x} cy={y} r={radius} fill="var(--ground)" />;
      })}
      {next?.trackId === id && <NextDot position={spotOf(next, shape)} />}
      <text
        x={labelX}
        y={labelY}
        fill={textColor(onTheWay)}
        className={`${layout.nameText} font-bold group-hover:underline`}
      >
        {name.map((word, i) => (
          <tspan key={word} x={labelX} dy={i === 0 ? 0 : layout.lineHeight}>
            {word}
          </tspan>
        ))}
        <tspan
          {...(shape.oneLine ? { dx: 10 } : { x: labelX, dy: layout.lineHeight })}
          fill="var(--mute)"
          className={`${layout.smallText} font-normal`}
        >
          {stats.done} of {stats.total}
        </tspan>
      </text>
    </a>
  );
}

const NextDot = ({ position: [x, y] }) => (
  <circle cx={x} cy={y} r="8" fill="var(--ground)" stroke="var(--ink)" strokeWidth="4" />
);

// The exam at the end of a line. The text stands above the circle, below it or next to it.
function LastStop({ examId, name, text, position: [x, y], progress, side, onTheWay = true }) {
  const passed = Boolean(progress.exams[examId]?.passedOn);
  const place = {
    above: { x, y: y - 26, textAnchor: 'middle' },
    below: { x, y: y + 38, textAnchor: 'middle' },
    end: { x: x + 14, y: y - 26, textAnchor: 'end' },
    right: { x: x + 20, y: y + 6, textAnchor: 'start' },
  }[side];
  const color = onTheWay ? 'var(--ink)' : 'color-mix(in srgb, var(--ink) 32%, var(--ground))';
  return (
    <a href={`#exam-${examId}`} className="group" aria-label={name}>
      <circle cx={x} cy={y} r="13" fill={passed ? color : 'var(--ground)'} stroke={color} strokeWidth="6" />
      <text {...place} fill={textColor(onTheWay)} className="text-[18px] font-bold group-hover:underline">
        {text}
      </text>
    </a>
  );
}

// A pulsing ring around the next lesson, with its title when there is room for it.
function NextStop({ lesson, layout }) {
  const shape = layout.tracks[lesson.trackId];
  const [x, y] = spotOf(lesson, shape);
  const ring = <circle cx={x} cy={y} r="16" fill="none" stroke="var(--ink)" strokeWidth="3" className="next-stop" />;
  if (layout.isTall) return <g pointerEvents="none">{ring}</g>;

  // Keep the title near its dot, but inside the map and clear of the other lines.
  const letterWidth = 9.4;
  const [start, end] = shape.title;
  const lines = wrap(lesson.title, Math.floor((end - start) / letterWidth));
  const width = Math.max(...lines.map((line) => line.length)) * letterWidth;
  const titleX = Math.max(start, Math.min(x - 12, end - width));
  return (
    <g pointerEvents="none">
      {ring}
      <text y={y + 36} fill="var(--ink)" className={layout.smallText}>
        <tspan x={titleX} fill="var(--mute)">
          Next stop
        </tspan>
        {lines.map((line) => (
          <tspan key={line} x={titleX} dy="20" className="font-bold">
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}

function Drawing({ layout, progress, next }) {
  const path = PATHS[progress.path];
  // Without a choice, everything is part of your way.
  const isOnTheWay = (trackId) => !path || path.tracks.includes(trackId) || path.then.includes(trackId);
  const segment = (id) => (
    <TrackSegment
      key={id}
      id={id}
      layout={layout}
      progress={progress}
      next={next}
      onTheWay={isOnTheWay(id)}
    />
  );

  return (
    <svg viewBox={layout.viewBox} role="group" aria-label="Map of the learning paths" className={layout.className}>
      {layout.joins.map((join) => (
        <Line
          key={join.path ?? join.track}
          points={join.points}
          stroke={lineColor(join.line, join.path ? !path || path.id === join.path : isOnTheWay(join.track))}
        />
      ))}
      {segment('senior')}
      <LastStop
        examId="senior-final"
        name="Senior skills final exam"
        text={layout.isTall ? 'Exam' : 'Final exam'}
        side="end"
        position={layout.ends.senior}
        progress={progress}
      />
      {segment('mobile')}
      {Object.values(PATHS).map(({ id, name, tracks, exam }) => (
        <g key={id}>
          {tracks.filter((trackId) => trackId !== 'github').map(segment)}
          <LastStop
            examId={exam}
            name={`${name} certification exam`}
            text="Exam"
            side={layout.examText[id]}
            position={layout.ends[id]}
            progress={progress}
            onTheWay={!path || path.id === id}
          />
        </g>
      ))}
      {segment('github')}
      {next && <NextStop lesson={next} layout={layout} />}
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
