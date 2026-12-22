import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  BookOpen,
  Code2,
  Trophy,
  Zap,
  CheckCircle2,
  ChevronRight,
  Copy,
  Check,
  Search,
  Moon,
  Sun,
  RotateCcw,
  Download,
  Upload,
  Layers,
  Sparkles,
  Award,
  ArrowLeft,
  ArrowRight,
  Flame,
  HelpCircle,
  X,
  RefreshCw,
  Lightbulb,
  Compass,
  GraduationCap,
} from 'lucide-react';
import {
  TIERS,
  TIER_COLORS,
  TRACKS,
  LESSONS,
  QUIZ_QUESTIONS,
  FLASHCARDS,
  CHEAT_SHEETS,
} from './data/curriculum';

const STORAGE_KEY = 'devstack_academy_pro_v1';

const DEFAULT_PROGRESS = {
  completedLessons: [],
  quickChecksPassed: [],
  quizScores: {}, // { trackId: bestPercent }
  certBestScore: null,
  masteredCards: [],
  xp: 0,
  darkMode: true,
};

function getLevelInfo(xp) {
  const levels = [
    { level: 1, title: 'Novice', min: 0, max: 250 },
    { level: 2, title: 'Apprentice', min: 250, max: 600 },
    { level: 3, title: 'Developer', min: 600, max: 1100 },
    { level: 4, title: 'Senior Engineer', min: 1100, max: 1800 },
    { level: 5, title: 'Staff Architect', min: 1800, max: 2800 },
  ];
  const current = [...levels].reverse().find((l) => xp >= l.min) || levels[0];
  const pct = Math.min(100, Math.round(((xp - current.min) / (current.max - current.min)) * 100));
  return { ...current, pct };
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 rounded-md border border-slate-300/60 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

export default function DevStackAcademyPro() {
  const [progress, setProgress] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...DEFAULT_PROGRESS, ...JSON.parse(saved) } : DEFAULT_PROGRESS;
    } catch {
      return DEFAULT_PROGRESS;
    }
  });

  const [view, setView] = useState('dashboard'); // dashboard | track | lesson | quiz | flashcards | cheatsheets
  const [activeTrackId, setActiveTrackId] = useState('swiftui');
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [lessonStep, setLessonStep] = useState('theory'); // theory | quiz
  const [tierFilter, setTierFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showResetModal, setShowResetModal] = useState(false);

  // Quick check state inside lesson
  const [checkSelection, setCheckSelection] = useState(null);

  // Quiz state
  const [quizMode, setQuizMode] = useState('track'); // track | cert
  const [quizPhase, setQuizPhase] = useState('briefing'); // briefing | active | finished
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelected, setQuizSelected] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizQuestions, setQuizQuestions] = useState([]);

  // Flashcard state
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota issues
    }
  }, [progress]);

  const levelInfo = useMemo(() => getLevelInfo(progress.xp), [progress.xp]);

  const activeTrack = TRACKS.find((t) => t.id === activeTrackId) || TRACKS[0];
  const activeLesson = LESSONS.find((l) => l.id === activeLessonId) || null;

  const allTrackLessons = useMemo(
    () => LESSONS.filter((l) => l.trackId === activeTrackId),
    [activeTrackId]
  );

  const trackLessons = useMemo(() => {
    return allTrackLessons.filter((l) => tierFilter === 'All' || l.tier === tierFilter);
  }, [allTrackLessons, tierFilter]);

  const nextRecommendedLesson = useMemo(() => {
    return LESSONS.find((l) => !progress.completedLessons.includes(l.id)) || LESSONS[0];
  }, [progress.completedLessons]);

  const nextLessonInTrack = useMemo(() => {
    if (!activeLesson) return null;
    const idx = allTrackLessons.findIndex((l) => l.id === activeLesson.id);
    if (idx === -1 || idx + 1 >= allTrackLessons.length) return null;
    return allTrackLessons[idx + 1];
  }, [activeLesson, allTrackLessons]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return LESSONS.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.summary.toLowerCase().includes(q) ||
        l.tier.toLowerCase().includes(q) ||
        l.trackId.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [searchQuery]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTrack = (trackId) => {
    setActiveTrackId(trackId);
    setTierFilter('All');
    setView('track');
    scrollToTop();
  };

  const openLesson = (lesson) => {
    setActiveTrackId(lesson.trackId);
    setActiveLessonId(lesson.id);
    setLessonStep('theory');
    setCheckSelection(null);
    setSearchQuery('');
    setView('lesson');
    scrollToTop();
  };

  const goToLessonStep = (step) => {
    setLessonStep(step);
    scrollToTop();
  };

  const toggleLessonComplete = (lessonId) => {
    setProgress((prev) => {
      const done = prev.completedLessons.includes(lessonId);
      const completedLessons = done
        ? prev.completedLessons.filter((id) => id !== lessonId)
        : [...prev.completedLessons, lessonId];
      const xp = Math.max(0, prev.xp + (done ? -50 : 50));
      return { ...prev, completedLessons, xp };
    });
  };

  const markLessonCompleteIfNeeded = (lessonId) => {
    setProgress((prev) => {
      if (prev.completedLessons.includes(lessonId)) return prev;
      return {
        ...prev,
        completedLessons: [...prev.completedLessons, lessonId],
        xp: prev.xp + 50,
      };
    });
  };

  const submitQuickCheck = (lesson, idx) => {
    setCheckSelection(idx);
    if (idx === lesson.check.answer && !progress.quickChecksPassed.includes(lesson.id)) {
      setProgress((prev) => ({
        ...prev,
        quickChecksPassed: [...prev.quickChecksPassed, lesson.id],
        xp: prev.xp + 15,
      }));
    }
  };

  const startTrackQuiz = (trackId, tier = 'All') => {
    const pool = QUIZ_QUESTIONS.filter(
      (q) => q.trackId === trackId && (tier === 'All' || q.tier === tier)
    );
    setActiveTrackId(trackId);
    setQuizMode('track');
    setQuizQuestions(pool);
    setQuizIndex(0);
    setQuizSelected(null);
    setQuizScore(0);
    setQuizPhase('briefing');
    setView('quiz');
    scrollToTop();
  };

  const startCertExam = () => {
    const pool = QUIZ_QUESTIONS.filter((q) => q.tier === 'Advanced' || q.tier === 'Pro')
      .slice()
      .sort(() => Math.random() - 0.5)
      .slice(0, 15);
    setQuizMode('cert');
    setQuizQuestions(pool);
    setQuizIndex(0);
    setQuizSelected(null);
    setQuizScore(0);
    setQuizPhase('briefing');
    setView('quiz');
    scrollToTop();
  };

  const handleQuizAnswer = (idx) => {
    if (quizSelected !== null) return;
    setQuizSelected(idx);
    if (idx === quizQuestions[quizIndex].answer) {
      setQuizScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 < quizQuestions.length) {
      setQuizIndex((i) => i + 1);
      setQuizSelected(null);
    } else {
      const finalScore = quizScore;
      const pct = Math.round((finalScore / Math.max(quizQuestions.length, 1)) * 100);
      setQuizPhase('finished');
      setProgress((prev) => {
        if (quizMode === 'cert') {
          return {
            ...prev,
            certBestScore: prev.certBestScore === null ? pct : Math.max(prev.certBestScore, pct),
            xp: prev.xp + (pct >= 80 ? 150 : 50),
          };
        }
        const best = prev.quizScores[activeTrackId] || 0;
        return {
          ...prev,
          quizScores: { ...prev.quizScores, [activeTrackId]: Math.max(best, pct) },
          xp: prev.xp + (pct >= 80 ? 60 : 20),
        };
      });
    }
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'devstack-academy-progress.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        setProgress({ ...DEFAULT_PROGRESS, ...parsed });
      } catch {
        // invalid JSON ignored
      }
    };
    reader.readAsText(file);
  };

  const markCard = (mastered) => {
    const card = FLASHCARDS[cardIndex];
    if (mastered && !progress.masteredCards.includes(card.id)) {
      setProgress((prev) => ({
        ...prev,
        masteredCards: [...prev.masteredCards, card.id],
        xp: prev.xp + 10,
      }));
    }
    setCardFlipped(false);
    setCardIndex((i) => (i + 1) % FLASHCARDS.length);
  };

  const isDark = progress.darkMode;

  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
        {/* TOP NAVIGATION */}
        <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <button onClick={() => setView('dashboard')} className="flex items-center gap-2.5 text-left">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-sm">
                <Code2 className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold leading-tight">DevStack Academy</div>
                <div className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                  Beginner → Pro
                </div>
              </div>
            </button>

            {/* GLOBAL SEARCH */}
            <div className="relative hidden flex-1 max-w-sm md:block">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 40 lessons or tiers…"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100/70 dark:bg-slate-800/70 pl-9 pr-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 shadow-xl">
                  {searchResults.map((l) => (
                    <button
                      key={l.id}
                      onClick={() => openLesson(l)}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <span className="font-medium truncate">{l.title}</span>
                      <span className={`ml-2 shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${TIER_COLORS[l.tier]}`}>
                        {l.tier}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT CONTROLS */}
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-2 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-semibold">
                <Flame className="h-3.5 w-3.5 text-amber-500" />
                <span>Lv.{levelInfo.level}</span>
                <span className="text-slate-400">•</span>
                <span>{progress.xp} XP</span>
              </div>
              <button
                onClick={() => setView('flashcards')}
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                title="Flip Flashcards"
              >
                <Layers className="h-4 w-4" />
              </button>
              <button
                onClick={() => setView('cheatsheets')}
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                title="Cheat Sheets"
              >
                <BookOpen className="h-4 w-4" />
              </button>
              <button
                onClick={() => setProgress((p) => ({ ...p, darkMode: !p.darkMode }))}
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                title="Toggle theme"
              >
                {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </header>

        {/* MAIN CONTENT */}
        <main className="mx-auto max-w-6xl px-4 py-8">
          {/* ---------------- DASHBOARD ---------------- */}
          {view === 'dashboard' && (
            <div className="space-y-8">
              {/* HERO */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-xl">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Theory First → Practice Quiz • 40 Lessons • Beginner to Pro</span>
                    </div>
                    <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                      Learn Programming from Beginner to Pro
                    </h1>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Build real engineering intuition step by step: understand the core theory and mental models first, study production code, then prove your mastery with quizzes and a Pro Certification Exam.
                    </p>
                  </div>
                  <div className="min-w-[230px] rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span>{levelInfo.title}</span>
                      <span className="text-indigo-500">{levelInfo.pct}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all" style={{ width: `${levelInfo.pct}%` }} />
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{progress.completedLessons.length}/40 lessons</span>
                      <span>{progress.xp} XP</span>
                    </div>
                  </div>
                </div>

                {/* HOW IT WORKS: THEORY -> CODE -> QUIZ */}
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                      <BookOpen className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold">1. Learn the Theory</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Clear mental models, key principles, and why each pattern matters.
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
                      <Code2 className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold">2. Study Real Code</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Inspect concise, modern code examples and production insights.
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      <GraduationCap className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold">3. Pass the Quiz</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Test your understanding right after each lesson to earn XP & level up.
                      </p>
                    </div>
                  </div>
                </div>

                {/* QUICK ACTIONS */}
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    onClick={() => openLesson(nextRecommendedLesson)}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:opacity-95 transition"
                  >
                    <Compass className="h-4 w-4" />
                    {progress.completedLessons.length === 0
                      ? 'Start Beginner Lesson 1'
                      : `Continue: ${nextRecommendedLesson.title}`}
                  </button>
                  <button
                    onClick={startCertExam}
                    className="inline-flex items-center gap-2 rounded-xl border border-purple-500/30 bg-purple-500/10 px-4 py-2.5 text-sm font-semibold text-purple-700 dark:text-purple-300 hover:bg-purple-500/15 transition"
                  >
                    <Award className="h-4 w-4" />
                    Pro Certification Exam (15 Qs)
                  </button>
                  <button
                    onClick={() => setView('flashcards')}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                  >
                    <Layers className="h-4 w-4" />
                    Flashcards ({progress.masteredCards.length}/{FLASHCARDS.length})
                  </button>
                  <button
                    onClick={exportBackup}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Download className="h-3.5 w-3.5" /> Export JSON
                  </button>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Upload className="h-3.5 w-3.5" /> Import JSON
                  </button>
                  <input ref={fileInputRef} type="file" accept=".json" onChange={importBackup} className="hidden" />
                  <button
                    onClick={() => setShowResetModal(true)}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/10"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reset
                  </button>
                </div>
              </div>

              {/* TRACK CARDS */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold">Choose a Learning Track</h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Each track: Beginner → Intermediate → Advanced → Pro
                  </span>
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {TRACKS.map((track) => {
                    const Icon = track.icon;
                    const tLessons = LESSONS.filter((l) => l.trackId === track.id);
                    const done = tLessons.filter((l) => progress.completedLessons.includes(l.id)).length;
                    const pct = Math.round((done / tLessons.length) * 100);
                    const bestQuiz = progress.quizScores[track.id];
                    return (
                      <div
                        key={track.id}
                        onClick={() => openTrack(track.id)}
                        className="group cursor-pointer rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:border-indigo-400 dark:hover:border-indigo-500 transition flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-start justify-between">
                            <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${track.color} text-white shadow-sm`}>
                              <Icon className="h-5 w-5" />
                            </div>
                            {bestQuiz !== undefined && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                                <Trophy className="h-3 w-3" /> {bestQuiz}%
                              </span>
                            )}
                          </div>
                          <h3 className="mt-4 text-lg font-bold group-hover:text-indigo-500 transition">
                            {track.name}
                          </h3>
                          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {track.subtitle}
                          </div>
                          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {track.description}
                          </p>
                        </div>

                        <div className="mt-5 space-y-2">
                          <div className="flex justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            <span>{done}/{tLessons.length} lessons completed</span>
                            <span>{pct}%</span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div className={`h-full rounded-full bg-gradient-to-r ${track.color}`} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ---------------- TRACK VIEW ---------------- */}
          {view === 'track' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <button
                  onClick={() => setView('dashboard')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-indigo-500"
                >
                  <ArrowLeft className="h-4 w-4" /> Back to Dashboard
                </button>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      const nextInTrack =
                        allTrackLessons.find((l) => !progress.completedLessons.includes(l.id)) ||
                        allTrackLessons[0];
                      if (nextInTrack) openLesson(nextInTrack);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/15 transition"
                  >
                    <BookOpen className="h-4 w-4" /> Study Next Lesson
                  </button>
                  <button
                    onClick={() => startTrackQuiz(activeTrackId, tierFilter)}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition"
                  >
                    <Zap className="h-4 w-4" /> Take {activeTrack.name} Quiz
                  </button>
                </div>
              </div>

              {/* TRACK THEORY PRIMER */}
              <div className="rounded-2xl border border-indigo-500/20 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      <Lightbulb className="h-3.5 w-3.5" /> Core Theory Primer
                    </div>
                    <h1 className="text-2xl font-extrabold mt-1">
                      {activeTrack.name}: {activeTrack.primer.headline}
                    </h1>
                  </div>
                  <span className="rounded-full border border-slate-200 dark:border-slate-700 px-3 py-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {activeTrack.subtitle}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeTrack.primer.summary}
                </p>
                <div className="grid gap-2.5 sm:grid-cols-3 pt-1">
                  {activeTrack.primer.pillars.map((pillar, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-500 mt-0.5" />
                      <span>{pillar}</span>
                    </div>
                  ))}
                </div>

                {/* TIER FILTER */}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Step 1: Pick a lesson to read theory &rarr; Step 2: Pass its quiz
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {['All', ...TIERS].map((tier) => (
                      <button
                        key={tier}
                        onClick={() => setTierFilter(tier)}
                        className={`rounded-full px-3.5 py-1 text-xs font-semibold border transition ${
                          tierFilter === tier
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {tier}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {trackLessons.map((lesson, idx) => {
                  const done = progress.completedLessons.includes(lesson.id);
                  const passedCheck = progress.quickChecksPassed.includes(lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      onClick={() => openLesson(lesson)}
                      className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-indigo-400 transition flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-slate-400">#{idx + 1}</span>
                          <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${TIER_COLORS[lesson.tier]}`}>
                            {lesson.tier}
                          </span>
                          <span className="text-xs text-slate-400">{lesson.duration}</span>
                          {passedCheck && (
                            <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                              Quiz Passed
                            </span>
                          )}
                        </div>
                        <h3 className="font-bold text-base">{lesson.title}</h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400">{lesson.summary}</p>
                        <div className="pt-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                          Theory &rarr; Quick Quiz
                        </div>
                      </div>
                      <div className="shrink-0 mt-1">
                        {done ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                        ) : (
                          <ChevronRight className="h-5 w-5 text-slate-400" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ---------------- LESSON VIEW (STEP 1: THEORY -> STEP 2: QUIZ) ---------------- */}
          {view === 'lesson' && activeLesson && (
            <div className="mx-auto max-w-3xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => setView('track')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-indigo-500"
                >
                  <ArrowLeft className="h-4 w-4" /> Back to {activeTrack.name}
                </button>
                <span className={`rounded-full border px-3 py-1 text-xs font-bold ${TIER_COLORS[activeLesson.tier]}`}>
                  {activeLesson.tier} • {activeLesson.duration}
                </span>
              </div>

              {/* 2-STEP PROGRESS TABS */}
              <div className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1.5">
                <button
                  onClick={() => goToLessonStep('theory')}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${
                    lessonStep === 'theory'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <BookOpen className="h-4 w-4" />
                  Step 1: Learn Theory
                </button>
                <button
                  onClick={() => goToLessonStep('quiz')}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${
                    lessonStep === 'quiz'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <HelpCircle className="h-4 w-4" />
                  Step 2: Practice Quiz
                </button>
              </div>

              {/* STEP 1: THEORY */}
              {lessonStep === 'theory' && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8 space-y-6">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
                      Step 1 of 2 • Theory & Mental Model
                    </div>
                    <h1 className="text-2xl font-extrabold">{activeLesson.title}</h1>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{activeLesson.summary}</p>
                  </div>

                  {/* CONCEPT OVERVIEW */}
                  <div className="space-y-2">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      How It Works
                    </h2>
                    <p className="text-sm md:text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
                      {activeLesson.theory.overview}
                    </p>
                  </div>

                  {/* KEY PRINCIPLES */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      <Lightbulb className="h-4 w-4" /> Key Principles to Remember
                    </div>
                    <ul className="space-y-2.5">
                      {activeLesson.theory.keyPoints.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* CODE BLOCK */}
                  <div className="space-y-2">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Code Example
                    </h2>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-950 text-slate-100 overflow-hidden">
                      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 bg-slate-900">
                        <span className="text-xs font-mono text-slate-400">{activeTrack.name}</span>
                        <CopyButton text={activeLesson.code} />
                      </div>
                      <pre className="p-4 text-xs md:text-sm font-mono overflow-x-auto leading-relaxed">
                        <code>{activeLesson.code}</code>
                      </pre>
                    </div>
                  </div>

                  {/* PRO INSIGHT + WHEN TO USE */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4">
                      <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
                        Pro Insight / Under the Hood
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{activeLesson.insight}</p>
                    </div>
                    <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-4">
                      <div className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 mb-1">
                        When to Use in Real Projects
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{activeLesson.theory.whenToUse}</p>
                    </div>
                  </div>

                  {/* CAPSTONE FOR PRO LESSONS */}
                  {activeLesson.capstone && (
                    <div className="rounded-xl border border-purple-500/25 bg-purple-500/5 p-4">
                      <div className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 mb-1">
                        Pro Capstone Challenge
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{activeLesson.capstone}</p>
                    </div>
                  )}

                  {/* CTA TO STEP 2 QUIZ */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Finished reading the theory? Put it into practice!
                    </span>
                    <button
                      onClick={() => goToLessonStep('quiz')}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow hover:opacity-95 transition"
                    >
                      Proceed to Lesson Quiz <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: QUIZ */}
              {lessonStep === 'quiz' && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8 space-y-6">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">
                      Step 2 of 2 • Quick Knowledge Check (+15 XP)
                    </div>
                    <h1 className="text-2xl font-extrabold">{activeLesson.title}</h1>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Test what you just learned in the theory section.
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-5 space-y-4">
                    <p className="text-base font-bold">{activeLesson.check.question}</p>
                    <div className="space-y-2.5">
                      {activeLesson.check.options.map((opt, idx) => {
                        const picked = checkSelection === idx;
                        const isCorrect = idx === activeLesson.check.answer;
                        let cls = 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400';
                        if (checkSelection !== null) {
                          if (isCorrect) cls = 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold';
                          else if (picked) cls = 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300';
                        }
                        return (
                          <button
                            key={idx}
                            onClick={() => submitQuickCheck(activeLesson, idx)}
                            className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition ${cls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {checkSelection !== null && (
                      <div
                        className={`rounded-xl p-4 text-sm border ${
                          checkSelection === activeLesson.check.answer
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                            : 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200'
                        }`}
                      >
                        <div className="font-bold mb-1">
                          {checkSelection === activeLesson.check.answer
                            ? 'Correct! Great job!'
                            : 'Not quite — here is the key takeaway:'}
                        </div>
                        <p className="text-xs leading-relaxed opacity-90">{activeLesson.insight}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <button
                      onClick={() => goToLessonStep('theory')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    >
                      <ArrowLeft className="h-4 w-4" /> Review Theory
                    </button>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        onClick={() => toggleLessonComplete(activeLesson.id)}
                        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                          progress.completedLessons.includes(activeLesson.id)
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                            : 'border border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/15'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {progress.completedLessons.includes(activeLesson.id)
                          ? 'Completed (+50 XP)'
                          : 'Mark Complete (+50 XP)'}
                      </button>

                      {nextLessonInTrack ? (
                        <button
                          onClick={() => {
                            markLessonCompleteIfNeeded(activeLesson.id);
                            openLesson(nextLessonInTrack);
                          }}
                          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition"
                        >
                          Next Lesson <ArrowRight className="h-4 w-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            markLessonCompleteIfNeeded(activeLesson.id);
                            startTrackQuiz(activeTrackId, 'All');
                          }}
                          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 transition"
                        >
                          Take {activeTrack.name} Mastery Quiz <Zap className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ---------------- QUIZ VIEW (BRIEFING -> ACTIVE -> FINISHED) ---------------- */}
          {view === 'quiz' && (
            <div className="mx-auto max-w-2xl space-y-6">
              <button
                onClick={() => setView(quizMode === 'track' ? 'track' : 'dashboard')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-indigo-500"
              >
                <ArrowLeft className="h-4 w-4" /> Exit Quiz
              </button>

              {quizPhase === 'briefing' && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8 space-y-6">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      <BookOpen className="h-3.5 w-3.5" />
                      Theory Recap Before Quiz
                    </div>
                    <h2 className="text-2xl font-extrabold">
                      {quizMode === 'cert'
                        ? 'Pro Certification Exam (15 Questions)'
                        : `${activeTrack.name} Mastery Quiz (${quizQuestions.length} Questions)`}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {quizMode === 'cert'
                        ? 'This exam tests Advanced and Pro concepts across SwiftUI, Next.js, Spring Boot, GitHub, and Node.js. Score 80%+ to earn +150 XP and prove your full-stack architecture mastery.'
                        : activeTrack.primer.summary}
                    </p>
                  </div>

                  {quizMode === 'track' && (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4 space-y-2.5">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Key Concepts Tested
                      </div>
                      <ul className="space-y-2">
                        {activeTrack.primer.pillars.map((p, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-500 mt-0.5" />
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    {quizMode === 'track' && (
                      <button
                        onClick={() => openTrack(activeTrackId)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <BookOpen className="h-4 w-4" /> Study Lessons First
                      </button>
                    )}
                    <button
                      onClick={() => setQuizPhase('active')}
                      className="ml-auto inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-2.5 text-sm font-semibold text-white shadow hover:opacity-95 transition"
                    >
                      Start Quiz <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {quizPhase === 'finished' && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-4">
                  <Trophy className="mx-auto h-12 w-12 text-amber-500" />
                  <h2 className="text-2xl font-extrabold">
                    {quizMode === 'cert' ? 'Certification Exam Complete!' : 'Quiz Complete!'}
                  </h2>
                  <p className="text-4xl font-black text-indigo-500">
                    {Math.round((quizScore / Math.max(quizQuestions.length, 1)) * 100)}%
                  </p>
                  <p className="text-sm text-slate-500">
                    You answered {quizScore} out of {quizQuestions.length} correctly.
                  </p>
                  <div className="pt-4 flex justify-center gap-3">
                    <button
                      onClick={() => setView('dashboard')}
                      className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
                    >
                      Back to Dashboard
                    </button>
                  </div>
                </div>
              )}

              {quizPhase === 'active' && quizQuestions[quizIndex] && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8 space-y-5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>
                      Question {quizIndex + 1} of {quizQuestions.length}
                    </span>
                    <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${TIER_COLORS[quizQuestions[quizIndex].tier]}`}>
                      {quizQuestions[quizIndex].tier}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold leading-snug">{quizQuestions[quizIndex].prompt}</h2>
                  <div className="space-y-2.5">
                    {quizQuestions[quizIndex].options.map((opt, idx) => {
                      const isCorrect = idx === quizQuestions[quizIndex].answer;
                      const picked = quizSelected === idx;
                      let cls = 'border-slate-200 dark:border-slate-700 hover:border-indigo-400';
                      if (quizSelected !== null) {
                        if (isCorrect) cls = 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
                        else if (picked) cls = 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300';
                      }
                      return (
                        <button
                          key={idx}
                          onClick={() => handleQuizAnswer(idx)}
                          className={`w-full rounded-xl border p-3.5 text-left text-sm transition ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSelected !== null && (
                    <div className="space-y-4">
                      <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-4 text-xs text-slate-700 dark:text-slate-300">
                        <strong>Explanation:</strong> {quizQuestions[quizIndex].explanation}
                      </div>
                      <button
                        onClick={handleNextQuestion}
                        className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
                      >
                        {quizIndex + 1 < quizQuestions.length ? 'Next Question' : 'View Results'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ---------------- FLASHCARDS ---------------- */}
          {view === 'flashcards' && (
            <div className="mx-auto max-w-xl space-y-6">
              <button
                onClick={() => setView('dashboard')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-indigo-500"
              >
                <ArrowLeft className="h-4 w-4" /> Back to Dashboard
              </button>
              <div
                onClick={() => setCardFlipped((f) => !f)}
                className="cursor-pointer min-h-[260px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 shadow-md flex flex-col items-center justify-center text-center gap-4 select-none transition hover:border-indigo-400"
              >
                <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-bold uppercase text-indigo-500">
                  {FLASHCARDS[cardIndex].trackId} • {cardFlipped ? 'Answer' : 'Question'}
                </span>
                <p className="text-lg font-bold leading-relaxed">
                  {cardFlipped ? FLASHCARDS[cardIndex].back : FLASHCARDS[cardIndex].front}
                </p>
                <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                  <RefreshCw className="h-3.5 w-3.5" /> Tap card to flip
                </span>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => markCard(false)}
                  className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 py-2.5 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Review Again
                </button>
                <button
                  onClick={() => markCard(true)}
                  className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
                >
                  Got It (+10 XP)
                </button>
              </div>
            </div>
          )}

          {/* ---------------- CHEAT SHEETS ---------------- */}
          {view === 'cheatsheets' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setView('dashboard')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-indigo-500"
                >
                  <ArrowLeft className="h-4 w-4" /> Back to Dashboard
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {TRACKS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTrackId(t.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition ${
                      activeTrackId === t.id
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
                  <h2 className="text-lg font-bold">Everyday Essentials</h2>
                  {CHEAT_SHEETS[activeTrackId].essentials.map((item, i) => (
                    <div key={i} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">{item.label}</span>
                        <CopyButton text={item.code} />
                      </div>
                      <pre className="rounded-lg bg-slate-950 text-slate-100 p-3 text-xs font-mono overflow-x-auto">
                        {item.code}
                      </pre>
                    </div>
                  ))}
                </div>
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
                  <h2 className="text-lg font-bold text-purple-600 dark:text-purple-400">Senior / Pro Patterns</h2>
                  {CHEAT_SHEETS[activeTrackId].pro.map((item, i) => (
                    <div key={i} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">{item.label}</span>
                        <CopyButton text={item.code} />
                      </div>
                      <pre className="rounded-lg bg-slate-950 text-slate-100 p-3 text-xs font-mono overflow-x-auto">
                        {item.code}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>

        {/* RESET CONFIRMATION MODAL */}
        {showResetModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">Reset all progress?</h3>
                <button onClick={() => setShowResetModal(false)}>
                  <X className="h-4 w-4 text-slate-400" />
                </button>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                This will clear your XP, completed lessons, quiz scores, and mastered flashcards.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowResetModal(false)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setProgress(DEFAULT_PROGRESS);
                    setShowResetModal(false);
                  }}
                  className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500"
                >
                  Reset Progress
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
