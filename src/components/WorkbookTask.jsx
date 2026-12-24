import { Download } from 'lucide-react';
import { WORKBOOKS } from '../data/workbooks.js';
import { useProgress } from '../lib/store.js';
import Text from './Text.jsx';

// An exercise that people do on their own computer. The tests run there, so they say
// themselves when it is finished.
export default function WorkbookTask({ lesson }) {
  const { progress, actions } = useProgress();
  const workbook = WORKBOOKS[lesson.trackId];
  const file = workbook.files[lesson.id];
  const isFolder = !file.includes('.');

  return (
    <div className="max-w-[65ch]">
      <p className="text-lg">
        <Text>
          {`The ${workbook.name} is a small project for your own computer. For this lesson, do the exercise in the ${
            isFolder ? 'folder' : 'file'
          } \`${file}\`.`}
        </Text>
      </p>
      <ol className="mt-4 list-decimal space-y-1.5 pl-6">
        <li>Download the workbook once, and unpack it. You need {workbook.needs}.</li>
        <li>
          <Text>{workbook.open}</Text>
        </li>
        <li>
          <Text>{`The task stands at the top of the file, in \`${workbook.folder}\`. All solutions are in a folder of their own.`}</Text>
        </li>
      </ol>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <a href={`/downloads/${workbook.zip}`} download className="btn btn-main">
          <Download className="size-4" aria-hidden="true" /> Download the workbook
        </a>
        <label className="flex min-h-11 items-center gap-3 font-semibold">
          <input
            type="checkbox"
            checked={progress.builds.includes(lesson.id)}
            onChange={() => actions.toggleBuild(lesson.id)}
            className="size-5 accent-[var(--line)]"
          />
          My tests for this exercise pass
        </label>
      </div>
    </div>
  );
}
