import { useEffect, useMemo, useState } from 'react';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Header from './components/Header.jsx';
import { createActions, loadProgress, saveProgress } from './lib/progress.js';
import { parseRoute, useHash } from './lib/router.js';
import { ProgressContext } from './lib/store.js';
import { useIsDark } from './lib/theme.js';
import Cards from './pages/Cards.jsx';
import Certificate from './pages/Certificate.jsx';
import CheatSheets from './pages/CheatSheets.jsx';
import Exam from './pages/Exam.jsx';
import Exams from './pages/Exams.jsx';
import Home from './pages/Home.jsx';
import Lesson from './pages/Lesson.jsx';
import Missing from './pages/Missing.jsx';
import Progress from './pages/Progress.jsx';
import Project from './pages/Project.jsx';
import Review from './pages/Review.jsx';
import Track from './pages/Track.jsx';

const PAGES = {
  home: Home,
  track: Track,
  lesson: Lesson,
  exams: Exams,
  exam: Exam,
  certificate: Certificate,
  cards: Cards,
  cheats: CheatSheets,
  project: Project,
  progress: Progress,
  review: Review,
  missing: Missing,
};

function titleOf({ page, lesson, exam, track }) {
  const name =
    lesson?.title ??
    exam?.title ??
    (page === 'cheats' ? 'Cheat sheets' : page === 'cards' ? 'Flashcards' : track?.name) ??
    { exams: 'Exams', progress: 'My progress', review: 'Daily review', missing: 'Page not found' }[page];
  return name ? `${name} | DevStack Academy` : 'DevStack Academy';
}

export default function App() {
  const [progress, setProgress] = useState(loadProgress);
  const actions = useMemo(() => createActions(setProgress), []);
  const store = useMemo(() => ({ progress, actions }), [progress, actions]);
  const isDark = useIsDark(progress.theme);

  const hash = useHash();
  const { page, ...props } = parseRoute(hash);
  const CurrentPage = PAGES[page];
  const title = titleOf({ page, ...props });

  useEffect(() => saveProgress(progress), [progress]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    document.title = title;
    window.scrollTo(0, 0);
  }, [hash, title]);

  return (
    <ProgressContext value={store}>
      <Header page={page} isDark={isDark} />
      <main>
        {/* The key gives every new address a fresh start, also after an error. */}
        <ErrorBoundary key={hash}>
          <CurrentPage {...props} />
        </ErrorBoundary>
      </main>
      <footer className="no-print border-t border-rule">
        <p className="mx-auto max-w-6xl px-4 py-8 text-mute sm:px-6">
          Your progress is saved in this browser.{' '}
          <a href="#progress" className="link">
            See it, back it up, or put the site on your phone
          </a>
        </p>
      </footer>
    </ProgressContext>
  );
}
