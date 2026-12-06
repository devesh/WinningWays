import { Link, useLocation } from 'react-router-dom';
import { BookOpen, FlaskConical, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useProgress } from '../context/ProgressContext';
import { CATALOG } from '../data/catalog';
import { InstallAppButton } from './InstallAppButton';

export function Navbar() {
  const { dark, toggleTheme } = useTheme();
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
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-red-600 flex items-center justify-center text-white font-mono text-xs font-bold shadow-sm">
            {'{L|R}'}
          </div>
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

          <InstallAppButton />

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
