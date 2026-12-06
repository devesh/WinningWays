import { Link } from 'react-router-dom';
import { BookOpen, Calculator, CheckCircle2, Play } from 'lucide-react';
import { GameMeta } from '../types/game';
import { useProgress } from '../context/ProgressContext';

const classLabels: Record<GameMeta['gameClass'], { label: string; cls: string }> = {
  partizan: {
    label: 'Partizan',
    cls: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
  },
  impartial: {
    label: 'Impartial',
    cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
  },
  loopy: {
    label: 'Loopy',
    cls: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300',
  },
  board: {
    label: 'Board',
    cls: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
  },
  solitaire: {
    label: 'Solitaire',
    cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  },
  automaton: {
    label: 'Automaton',
    cls: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300',
  },
};

export function GameCard({ game }: { game: GameMeta }) {
  const { progress } = useProgress();
  const gp = progress.games[game.id];
  const badge = classLabels[game.gameClass];

  return (
    <div className="panel-card p-4 flex flex-col justify-between gap-3 hover:border-[var(--left)] transition-colors">
      <div>
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface-alt)] text-[var(--ink-muted)]">
              Vol {game.volumeId} · Ch {game.chapter}
            </span>
            <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${badge.cls}`}>
              {badge.label}
            </span>
          </div>
          {gp && (gp.won || gp.learnDone || gp.analyzeDone) && (
            <CheckCircle2
              className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
              aria-label="Progress recorded"
            />
          )}
        </div>

        <Link to={`/game/${game.id}`} className="block group">
          <h3 className="font-serif-title font-bold text-lg text-[var(--ink)] group-hover:text-[var(--left)] transition-colors leading-snug">
            {game.title}
          </h3>
        </Link>
        <p className="text-xs text-[var(--ink-muted)] mt-1 leading-relaxed">{game.tagline}</p>

        <div className="flex flex-wrap gap-1 mt-2.5">
          {game.cgtConcepts.slice(0, 3).map((c) => (
            <span
              key={c}
              className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface-alt)] border border-[var(--border)] text-[var(--ink-muted)]"
            >
              {c}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-1.5 pt-2 border-t border-[var(--border)]">
        <Link
          to={`/game/${game.id}?tab=play`}
          className="flex-1 inline-flex items-center justify-center gap-1 text-xs font-medium py-1.5 px-2 rounded bg-[var(--left)] text-white hover:opacity-90"
        >
          <Play className="w-3 h-3" /> Play
        </Link>
        <Link
          to={`/game/${game.id}?tab=learn`}
          className="inline-flex items-center justify-center gap-1 text-xs font-medium py-1.5 px-2.5 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--ink)] hover:opacity-85"
          title="Guided How to Play"
        >
          <BookOpen className="w-3 h-3" /> Learn
        </Link>
        <Link
          to={`/game/${game.id}?tab=analyze`}
          className="inline-flex items-center justify-center gap-1 text-xs font-medium py-1.5 px-2.5 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--ink)] hover:opacity-85"
          title="Guided How to Analyze"
        >
          <Calculator className="w-3 h-3" /> Analyze
        </Link>
      </div>
    </div>
  );
}
