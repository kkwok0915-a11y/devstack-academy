import { useEffect, useState } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { levelOf, xpOf } from '../lib/progress.js';
import { dueIds } from '../lib/review.js';
import { useProgress } from '../lib/store.js';
import SearchDialog from './SearchDialog.jsx';

const LINKS = [
  { href: '#', label: 'Learn', pages: ['home', 'track', 'lesson', 'project'] },
  { href: '#exams', label: 'Exams', pages: ['exams', 'exam', 'certificate'] },
  { href: '#review', label: 'Review', pages: ['review'] },
  { href: '#cards', label: 'Flashcards', pages: ['cards'] },
  { href: '#cheats', label: 'Cheat sheets', pages: ['cheats'] },
];

function Logo() {
  return (
    <svg viewBox="0 0 40 40" className="size-9" aria-hidden="true">
      <g fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 20 L22 11 H35" stroke="var(--t-react)" />
        <path d="M13 20 L22 29 H35" stroke="var(--t-swift)" />
        <circle cx="10" cy="20" r="6" fill="var(--ground)" stroke="var(--ink)" strokeWidth="5" />
      </g>
    </svg>
  );
}

function IconButton({ icon: Icon, label, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="inline-flex size-11 items-center justify-center rounded-md hover:bg-panel"
      {...props}
    >
      <Icon className="size-5" aria-hidden="true" />
    </button>
  );
}

export default function Header({ page, isDark }) {
  const { progress, actions } = useProgress();
  const [searching, setSearching] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const xp = xpOf(progress);
  const due = dueIds(progress.review).length;

  const ThemeIcon = isDark ? Sun : Moon;
  const themeLabel = isDark ? 'Use light mode' : 'Use dark mode';
  const switchTheme = () => actions.setTheme(isDark ? 'light' : 'dark');

  // Press / anywhere to search, except while typing.
  useEffect(() => {
    function handleKey(event) {
      const typing = event.target.closest?.('input, textarea, select');
      if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        setSearching(true);
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const links = LINKS.map(({ href, label, pages }) => (
    <a
      key={href}
      href={href}
      onClick={() => setMenuOpen(false)}
      aria-current={pages.includes(page) ? 'page' : undefined}
      className="inline-flex min-h-11 items-center border-b-4 border-transparent px-1 font-semibold hover:border-rule aria-[current=page]:border-ink"
    >
      {label}
      {href === '#review' && due > 0 && (
        <span className="ml-1.5 rounded-full bg-ink px-2 text-sm leading-6 text-ground">
          {due}
          <span className="sr-only"> waiting today</span>
        </span>
      )}
    </a>
  ));

  return (
    <header className="no-print border-b border-rule">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 sm:px-6">
        <a href="#" className="mr-auto flex items-center gap-2.5 text-lg font-bold whitespace-nowrap lg:mr-8">
          <Logo />
          DevStack Academy
        </a>
        <nav aria-label="Main" className="mr-auto hidden gap-5 lg:flex">
          {links}
        </nav>
        <a
          href="#progress"
          className="hidden min-h-11 items-center rounded-md px-3 font-semibold hover:bg-panel sm:inline-flex"
        >
          Level {levelOf(xp).number}
          <span className="ml-2 font-normal text-mute">{xp} XP</span>
        </a>
        <IconButton icon={Search} label="Search lessons" onClick={() => setSearching(true)} />
        <div className="hidden sm:block">
          <IconButton icon={ThemeIcon} label={themeLabel} onClick={switchTheme} />
        </div>
        <div className="lg:hidden">
          <IconButton
            icon={menuOpen ? X : Menu}
            label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          />
        </div>
      </div>
      {menuOpen && (
        <nav aria-label="Main" className="flex flex-col items-start gap-1 px-4 pb-4 sm:px-6 lg:hidden">
          {links}
          <a
            href="#progress"
            onClick={() => setMenuOpen(false)}
            className="inline-flex min-h-11 items-center px-1 font-semibold"
          >
            My progress
            <span className="ml-2 font-normal text-mute">{xp} XP</span>
          </a>
          <button
            type="button"
            onClick={switchTheme}
            className="inline-flex min-h-11 items-center gap-2 px-1 font-semibold sm:hidden"
          >
            <ThemeIcon className="size-5" aria-hidden="true" /> {themeLabel}
          </button>
        </nav>
      )}
      {searching && <SearchDialog onClose={() => setSearching(false)} />}
    </header>
  );
}
