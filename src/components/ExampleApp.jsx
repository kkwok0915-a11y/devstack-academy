import { Download } from 'lucide-react';
import { EXAMPLE_APPS } from '../data/workbooks.js';

// The finished app of a track, as a download. Not every track has one.
export default function ExampleApp({ trackId }) {
  const app = EXAMPLE_APPS[trackId];
  return (
    <>
      <p>{app.about}</p>
      <p>You need {app.needs}. The README shows how to start.</p>
      <a href={`/downloads/${app.zip}`} download className="btn btn-quiet">
        <Download className="size-4" aria-hidden="true" /> Download the app
      </a>
    </>
  );
}
