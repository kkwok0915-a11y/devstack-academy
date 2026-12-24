import { Smartphone } from 'lucide-react';
import { isEmbedded } from '../lib/browser.js';
import { install, isApple, isInstalled, useInstallOffer } from '../lib/install.js';

// How to put the site on the home screen. The way depends on the device.
export default function InstallApp() {
  const offer = useInstallOffer();
  if (isInstalled || isEmbedded) return null;

  return (
    <section className="mt-14" id="install">
      <h2 className="text-2xl">On your phone, and offline</h2>
      <p className="mt-2 max-w-2xl">
        After your first visit, the lessons also open without a connection. Put the site on your home
        screen, and it opens like an app.
      </p>
      {isApple ? (
        <>
          <ol className="mt-3 max-w-2xl list-decimal space-y-1.5 pl-6">
            <li>If you have learned here before, save a backup below. The app starts with its own, empty progress.</li>
            <li>Tap the share button of Safari, then “Add to Home Screen”.</li>
            <li>Open the app, and restore the backup on this page.</li>
          </ol>
          <p className="mt-3 max-w-2xl text-mute">
            It is worth it: Safari can delete the data of a website that you have not used for a week, but it
            keeps the data of an app on your home screen.
          </p>
        </>
      ) : offer ? (
        <button type="button" onClick={install} className="btn btn-main mt-4">
          <Smartphone className="size-4" aria-hidden="true" /> Install the app
        </button>
      ) : (
        <p className="mt-3 max-w-2xl">
          On an iPhone, use the share button and “Add to Home Screen”. On Android, open the menu of Chrome and
          choose “Install app” or “Add to Home screen”.
        </p>
      )}
    </section>
  );
}
