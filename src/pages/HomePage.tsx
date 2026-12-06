import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, FlaskConical, Search, Sparkles } from 'lucide-react';
import { CATALOG } from '../data/catalog';
import { CHAPTERS, VOLUMES } from '../data/volumes';
import { GameClass, VolumeId } from '../types/game';
import { GameCard } from '../components/GameCard';
import { useProgress } from '../context/ProgressContext';

const CLASS_FILTERS: Array<{ id: 'all' | GameClass; label: string }> = [
  { id: 'all', label: 'All Games' },
  { id: 'partizan', label: 'Partizan' },
  { id: 'impartial', label: 'Impartial' },
  { id: 'loopy', label: 'Loopy' },
  { id: 'board', label: 'Board & Club' },
  { id: 'solitaire', label: 'Solitaire & Puzzles' },
  { id: 'automaton', label: 'Cellular Automaton' },
];

export function HomePage() {
  const [selectedVol, setSelectedVol] = useState<'all' | VolumeId>('all');
  const [classFilter, setClassFilter] = useState<'all' | GameClass>('all');
  const [query, setQuery] = useState('');
  const { progress } = useProgress();

  const stats = useMemo(() => {
    let learn = 0;
    let analyze = 0;
    let won = 0;
    for (const g of CATALOG) {
      const p = progress.games[g.id];
      if (!p) continue;
      if (p.learnDone) learn++;
      if (p.analyzeDone) analyze++;
      if (p.won) won++;
    }
    return { learn, analyze, won };
  }, [progress]);

  const filteredGames = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG.filter((g) => {
      if (selectedVol !== 'all' && g.volumeId !== selectedVol) return false;
      if (classFilter !== 'all' && g.gameClass !== classFilter) return false;
      if (!q) return true;
      const ch = CHAPTERS.find((c) => c.number === g.chapter);
      return (
        g.title.toLowerCase().includes(q) ||
        g.tagline.toLowerCase().includes(q) ||
        g.cgtConcepts.some((c) => c.toLowerCase().includes(q)) ||
        `chapter ${g.chapter}`.includes(q) ||
        (ch?.title.toLowerCase().includes(q) ?? false)
      );
    });
  }, [selectedVol, classFilter, query]);

  const featuredGames = useMemo(() => CATALOG.filter((g) => g.featured), []);

  const visibleChapters = useMemo(() => {
    return CHAPTERS.filter((ch) => selectedVol === 'all' || ch.volumeId === selectedVol);
  }, [selectedVol]);

  const showGroupedByChapter = query.trim() === '' && classFilter === 'all';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Hero Banner */}
      <section className="panel-card p-6 sm:p-8 bg-gradient-to-br from-[var(--surface)] via-[var(--surface)] to-[var(--surface-alt)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-[var(--surface-alt)] border border-[var(--border)] text-[var(--ink-muted)]">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Berlekamp · Conway · Guy — Complete 4-Volume Interactive Edition</span>
            </div>
            <h1 className="font-serif-title font-bold text-3xl sm:text-4xl lg:text-5xl text-[var(--ink)] tracking-tight leading-tight">
              Winning Ways for Your Mathematical Plays
            </h1>
            <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
              Play every game across all <strong>4 volumes</strong> and <strong>25 chapters</strong> ({CATALOG.length}{' '}
              playable games &amp; puzzles), master the rules through step-by-step{' '}
              <strong>How to Play</strong> walkthroughs, and learn exact Combinatorial Game Theory in{' '}
              <strong>How to Analyze</strong> tutorials with live nimbers, surreal values, thermographs, and Pagoda proofs.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/game/hackenbush-br?tab=learn"
                className="btn-primary px-4 py-2 text-sm inline-flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4" /> Start Chapter 1: Hackenbush
              </Link>
              <Link
                to="/lab"
                className="btn-secondary px-4 py-2 text-sm inline-flex items-center gap-2"
              >
                <FlaskConical className="w-4 h-4" /> Open CGT Workbench Lab
              </Link>
            </div>
          </div>

          <div className="panel-subtle p-4 sm:p-5 min-w-[240px] space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Your Mathematical Atlas
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="panel-card p-2.5">
                <div className="font-mono text-lg font-bold text-[var(--left)]">{stats.learn}</div>
                <div className="text-[11px] text-[var(--ink-muted)]">Learned</div>
              </div>
              <div className="panel-card p-2.5">
                <div className="font-mono text-lg font-bold text-amber-600 dark:text-amber-400">
                  {stats.analyze}
                </div>
                <div className="text-[11px] text-[var(--ink-muted)]">Analyzed</div>
              </div>
              <div className="panel-card p-2.5">
                <div className="font-mono text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  {stats.won}
                </div>
                <div className="text-[11px] text-[var(--ink-muted)]">Won</div>
              </div>
            </div>
            <div className="text-[11px] text-[var(--ink-muted)] text-center">
              Progress saves automatically in your browser.
            </div>
          </div>
        </div>
      </section>

      {/* Featured Classics */}
      {selectedVol === 'all' && !query && classFilter === 'all' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-title font-bold text-2xl text-[var(--ink)]">
              Landmark Games from the Books
            </h2>
            <span className="text-xs text-[var(--ink-muted)]">
              Each includes Play + How to Play + How to Analyze
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {featuredGames.map((g) => (
              <GameCard key={g.id} game={g} />
            ))}
          </div>
        </section>
      )}

      {/* Search & Volume Tabs */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedVol('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                selectedVol === 'all'
                  ? 'bg-[var(--ink)] text-[var(--bg)] border-transparent'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink)] hover:border-[var(--left)]'
              }`}
            >
              All 4 Volumes ({CATALOG.length})
            </button>
            {VOLUMES.map((v) => {
              const count = CATALOG.filter((g) => g.volumeId === v.id).length;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVol(v.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    selectedVol === v.id
                      ? 'bg-[var(--left)] text-white border-transparent'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink)] hover:border-[var(--left)]'
                  }`}
                >
                  Vol {v.id} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative min-w-[260px]">
            <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search games, chapters, or CGT concepts..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:border-[var(--left)]"
            />
          </div>
        </div>

        {/* Class filter chips */}
        <div className="flex flex-wrap gap-1.5">
          {CLASS_FILTERS.map((cf) => (
            <button
              key={cf.id}
              type="button"
              onClick={() => setClassFilter(cf.id)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                classFilter === cf.id
                  ? 'bg-[var(--surface-alt)] border-[var(--left)] text-[var(--left)]'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {cf.label}
            </button>
          ))}
        </div>

        {/* Volume overview header when filtered to a single volume */}
        {selectedVol !== 'all' && (
          <div className="panel-subtle p-4">
            {(() => {
              const vol = VOLUMES.find((v) => v.id === selectedVol)!;
              return (
                <div>
                  <div className="text-xs font-mono text-[var(--ink-muted)]">{vol.partLabel}</div>
                  <h2 className="font-serif-title font-bold text-xl text-[var(--ink)]">
                    {vol.title} — {vol.subtitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
                    {vol.description}
                  </p>
                </div>
              );
            })()}
          </div>
        )}

        {/* Chapter-by-Chapter Atlas OR Filtered Grid */}
        {showGroupedByChapter ? (
          <div className="space-y-8 pt-2">
            {visibleChapters.map((ch) => {
              const chGames = filteredGames.filter((g) => g.chapter === ch.number);
              if (chGames.length === 0) return null;
              return (
                <div key={ch.number} className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-2 border-b border-[var(--border)]">
                    <div>
                      <span className="text-xs font-mono uppercase tracking-wider text-[var(--left)] font-semibold">
                        Volume {ch.volumeId} · Chapter {ch.number}
                      </span>
                      <h3 className="font-serif-title font-bold text-xl text-[var(--ink)]">
                        {ch.title}
                      </h3>
                      <p className="text-xs text-[var(--ink-muted)] mt-0.5">{ch.summary}</p>
                    </div>
                    <div className="flex flex-wrap gap-1 shrink-0">
                      {ch.keyIdeas.map((idea) => (
                        <span
                          key={idea}
                          className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--surface-alt)] border border-[var(--border)] text-[var(--ink-muted)]"
                        >
                          {idea}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {chGames.map((g) => (
                      <GameCard key={g.id} game={g} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3 pt-2">
            <div className="text-xs text-[var(--ink-muted)]">
              Showing {filteredGames.length} matching game{filteredGames.length === 1 ? '' : 's'}
            </div>
            {filteredGames.length === 0 ? (
              <div className="panel-card p-8 text-center text-sm text-[var(--ink-muted)]">
                No games match your search. Try clearing the search box or switching volume tabs.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredGames.map((g) => (
                  <GameCard key={g.id} game={g} />
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
