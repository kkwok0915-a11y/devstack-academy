import { Check } from 'lucide-react';
import { EXAMS, TIERS, levelName, lessonsOf } from '../data/index.js';
import { lessonLink } from '../lib/router.js';

// One stop on the vertical line of a track.
function Stop({ children, mark, isFirst, isLast, compact }) {
  return (
    <li className={`relative flex gap-4 ${compact ? 'py-1.5' : 'py-2.5'}`}>
      <span
        aria-hidden="true"
        className={`absolute left-[11px] w-2 bg-line ${isFirst ? 'top-5' : 'top-0'} ${isLast ? 'h-5' : 'bottom-0'}`}
      />
      <span className="relative z-1 flex w-[30px] shrink-0 justify-center pt-0.5">{mark}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </li>
  );
}

function LessonMark({ done, current }) {
  if (done) {
    return (
      <span className="flex size-6 items-center justify-center rounded-full border-2 border-ground bg-line text-on-line">
        <Check className="size-4" strokeWidth={3} aria-label="Finished" />
      </span>
    );
  }
  return (
    <span
      className={`mt-0.5 size-5 rounded-full border-4 ${current ? 'border-ink bg-ground' : 'border-line bg-ground'}`}
    />
  );
}

function ExamMark({ passed }) {
  return (
    <span
      className={`flex size-7 items-center justify-center rounded-full border-4 border-ink ${passed ? 'bg-ink text-ground' : 'bg-ground'}`}
    >
      {passed && <Check className="size-4" strokeWidth={3} aria-label="Passed" />}
    </span>
  );
}

// All lessons and checkpoint exams of a track.
// The compact form is for the side of a lesson page.
export default function TrackLine({ track, progress, currentId = null, compact = false }) {
  const lessons = lessonsOf(track.id);

  return TIERS.map((tier, level) => {
    const name = levelName(track, tier);
    const inTier = lessons.filter((lesson) => lesson.tier === tier);
    const exam = EXAMS.find((e) => e.kind === 'checkpoint' && e.trackId === track.id && e.tier === tier);
    const result = progress.exams[exam.id];

    return (
      <section key={tier} className={compact ? 'mt-5 first:mt-0' : 'mt-10 first:mt-0'}>
        <h3 className={compact ? 'mb-1 text-base' : 'mb-2 text-xl'}>{name}</h3>
        {track.stages && !compact && <p className="mb-2">{track.stages[level].summary}</p>}
        <ol>
          {inTier.map((lesson, i) => {
            const current = lesson.id === currentId;
            return (
              <Stop
                key={lesson.id}
                isFirst={i === 0}
                compact={compact}
                mark={<LessonMark done={progress.lessons.includes(lesson.id)} current={current} />}
              >
                {compact ? (
                  <a
                    href={lessonLink(lesson)}
                    aria-current={current ? 'page' : undefined}
                    className={`text-[0.9375rem] leading-snug hover:underline ${current ? 'font-bold' : ''}`}
                  >
                    {lesson.title}
                  </a>
                ) : (
                  <>
                    <div className="flex items-baseline justify-between gap-4">
                      <a href={lessonLink(lesson)} className="text-lg font-semibold hover:underline">
                        {lesson.title}
                      </a>
                      <span className="shrink-0 text-mute">{lesson.minutes} min</span>
                    </div>
                    <p className="max-w-[58ch] text-mute">{lesson.summary}</p>
                  </>
                )}
              </Stop>
            );
          })}
          <Stop isLast compact={compact} mark={<ExamMark passed={Boolean(result?.passedOn)} />}>
            <a
              href={`#exam-${exam.id}`}
              className={`font-semibold hover:underline ${compact ? 'text-[0.9375rem] leading-snug' : 'text-lg'}`}
            >
              {name} checkpoint
            </a>
            {!compact && (
              <p className="text-mute">
                {exam.size} questions in {exam.minutes} minutes.
                {result && ` Your best: ${result.best}%.`}
              </p>
            )}
          </Stop>
        </ol>
      </section>
    );
  });
}
