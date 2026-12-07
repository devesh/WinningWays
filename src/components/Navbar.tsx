import { Link, useLocation } from 'react-router-dom';
import { BookOpen, FlaskConical, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useSound } from '../context/SoundContext';
import { useProgress } from '../context/ProgressContext';
import { CATALOG } from '../data/catalog';
import { InstallAppButton } from './InstallAppButton';
import { ReportProblemButton } from './ReportProblemButton';
import { SyncProgressButton } from './SyncProgressButton';

export function Navbar() {
  const { dark, toggleTheme } = useTheme();
  const { muted, toggleMuted } = useSound();
  const { progress } = useProgress();
  const location = useLocation();

  const masteredCount = CATALOG.filter((g) => {
    const p = progress.games[g.id];
    return p && (p.won || p.analyzeDone);
  }).length;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 group">
          <svg
            viewBox="0 0 64 64"
            className="w-8 h-8 shrink-0 rounded-lg shadow-sm"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="navBrandGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#dc2626" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="14" fill="url(#navBrandGrad)" />
            <rect
              x="3.5"
              y="3.5"
              width="57"
              height="57"
              rx="11"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.22"
              strokeWidth="1.5"
            />
            <text
              x="32"
              y="32"
              textAnchor="middle"
              dominantBaseline="central"
              fill="#ffffff"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
              fontWeight="700"
              fontSize="17"
              letterSpacing="-0.5"
            >
              {'{L|R}'}
            </text>
          </svg>
          <div>
            <span className="font-serif-title font-bold text-lg tracking-tight text-[var(--ink)] group-hover:text-[var(--left)] transition-colors">
              Winning Ways
            </span>
            <span className="hidden md:inline-block ml-2 text-xs text-[var(--ink-muted)]">
              Interactive Mathematical Plays
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              location.pathname === '/'
                ? 'bg-[var(--surface-alt)] text-[var(--ink)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Atlas ({CATALOG.length})</span>
          </Link>

          <Link
            to="/lab"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              location.pathname === '/lab'
                ? 'bg-[var(--surface-alt)] text-[var(--ink)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            <FlaskConical className="w-4 h-4" />
            <span>CGT Lab</span>
          </Link>

          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono bg-[var(--surface-alt)] border border-[var(--border)] text-[var(--ink-muted)]">
            {masteredCount}/{CATALOG.length} mastered
          </span>

          <SyncProgressButton />

          <InstallAppButton />

          <ReportProblemButton />

          <button
            type="button"
            onClick={toggleMuted}
            className="p-2 rounded-md border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--ink)] hover:opacity-85 transition-opacity"
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            aria-pressed={!muted}
            title={muted ? 'Sound effects off (click to unmute)' : 'Sound effects on (click to mute)'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-md border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--ink)] hover:opacity-85 transition-opacity"
            aria-label="Toggle dark mode"
            title={dark ? 'Switch to Archival Paper mode' : 'Switch to Chalkboard Dark mode'}
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </nav>
      </div>
    </header>
  );
}
