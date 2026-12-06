import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, Calculator, Eye, EyeOff, Play } from 'lucide-react';
import { GameMeta, GameTutorials, TutorialMoveEvent } from '../types/game';
import { CHAPTERS } from '../data/volumes';
import { useProgress } from '../context/ProgressContext';
import { TutorialPanel } from './TutorialPanel';
import { EngineRouter } from '../engines/EngineRouter';
import { useReportContext } from '../report/reportIssue';

export function GameStudio({
  game,
  tutorials,
  initialMode = 'play',
}: {
  game: GameMeta;
  tutorials: GameTutorials;
  initialMode?: 'play' | 'learn' | 'analyze';
}) {
  const [mode, setMode] = useState<'play' | 'learn' | 'analyze'>(initialMode);
  const [stepIdx, setStepIdx] = useState(0);
  const [hudOverride, setHudOverride] = useState<boolean | null>(null);
  const [, setSearchParams] = useSearchParams();
  const [lastMoveEvent, setLastMoveEvent] = useState<TutorialMoveEvent | null>(null);
  const [demoTrigger, setDemoTrigger] = useState(0);
  const [socraticResolved, setSocraticResolved] = useState(false);
  const [presetOverride, setPresetOverride] = useState<Record<string, unknown> | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);
  const { markLearnDone, markAnalyzeDone, markPlayed } = useProgress();

  const switchMode = useCallback(
    (next: 'play' | 'learn' | 'analyze') => {
      setMode(next);
      setSearchParams(
        (prev) => {
          const p = new URLSearchParams(prev);
          if (next === 'play') p.delete('tab');
          else p.set('tab', next);
          return p;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const chapterMeta = CHAPTERS.find((c) => c.number === game.chapter);
  const activeSteps =
    mode === 'learn' ? tutorials.howToPlay : mode === 'analyze' ? tutorials.howToAnalyze : [];
  const activeStep = activeSteps[stepIdx];
  const allGameSteps = useMemo(
    () => [...tutorials.howToPlay, ...tutorials.howToAnalyze],
    [tutorials]
  );
  const isSocraticStep = mode === 'analyze' && Boolean(activeStep?.socratic);

  useReportContext(
    `Game: ${game.title} (${game.id}) · ${
      mode === 'play'
        ? 'Play mode'
        : `${mode === 'learn' ? 'How to Play' : 'How to Analyze'} tutorial${
            activeStep
              ? ` · Step ${stepIdx + 1}/${activeSteps.length}: ${activeStep.title}`
              : ''
          }`
    }`
  );

  useEffect(() => {
    setMode(initialMode);
    setStepIdx(0);
    setHudOverride(null);
    setLastMoveEvent(null);
    setSocraticResolved(false);
    setPresetOverride(null);
    setRetryNonce(0);
  }, [game.id, initialMode]);

  useEffect(() => {
    setStepIdx(0);
    setHudOverride(null);
    setLastMoveEvent(null);
    setSocraticResolved(false);
    setPresetOverride(null);
    setRetryNonce(0);
  }, [mode, tutorials.howToAnalyze]);

  useEffect(() => {
    setHudOverride(null);
    setSocraticResolved(false);
    setPresetOverride(null);
    setRetryNonce(0);
  }, [stepIdx]);

  const defaultShowAnalysis = isSocraticStep
    ? socraticResolved || activeStep?.showAnalysis === true
    : mode === 'analyze'
      ? activeStep?.showAnalysis ?? true
      : mode === 'learn'
        ? activeStep?.showAnalysis ?? false
        : false;
  const effectiveShowAnalysis = hudOverride ?? defaultShowAnalysis;

  const activePreset = presetOverride ?? activeStep?.preset;
  const effectivePreset = useMemo(
    () => (activePreset ? { ...activePreset, _retry: retryNonce } : undefined),
    [activePreset, retryNonce]
  );

  const handleResetStepBoard = useCallback(() => {
    setRetryNonce((n) => n + 1);
    setLastMoveEvent(null);
  }, []);

  const handleMoveMade = useCallback(
    (ev: TutorialMoveEvent) => {
      setLastMoveEvent(ev);
      if (ev.valid) {
        markPlayed(game.id, ev.action === 'win');
      }
    },
    [game.id, markPlayed]
  );

  const handleCompleteTrack = useCallback(() => {
    if (mode === 'learn') markLearnDone(game.id);
    if (mode === 'analyze') markAnalyzeDone(game.id);
  }, [game.id, mode, markAnalyzeDone, markLearnDone]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Header & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)] mb-1">
            <Link to="/" className="hover:text-[var(--left)]">
              Atlas
            </Link>
            <span>›</span>
            <span>Volume {game.volumeId}</span>
            <span>›</span>
            <span>
              Chapter {game.chapter}: {chapterMeta?.title}
            </span>
          </div>
          <h1 className="font-serif-title font-bold text-2xl sm:text-3xl text-[var(--ink)]">
            {game.title}
          </h1>
          <p className="text-sm text-[var(--ink-muted)] mt-1">{game.tagline}</p>
        </div>

        {/* Mode Switcher & Analysis Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg p-1 bg-[var(--surface-alt)] border border-[var(--border)]">
            <button
              type="button"
              onClick={() => switchMode('play')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                mode === 'play'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Play className="w-3.5 h-3.5" /> Play
            </button>
            <button
              type="button"
              onClick={() => switchMode('learn')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                mode === 'learn'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" /> How to Play
            </button>
            <button
              type="button"
              onClick={() => switchMode('analyze')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                mode === 'analyze'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" /> How to Analyze
            </button>
          </div>

          <button
            type="button"
            onClick={() => setHudOverride(!effectiveShowAnalysis)}
            title={
              isSocraticStep && !socraticResolved && !effectiveShowAnalysis
                ? 'Hidden during Socratic inquiry — unlocks when solved, or click to peek'
                : 'Toggle live CGT Analysis HUD'
            }
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
              effectiveShowAnalysis
                ? 'bg-amber-100 border-amber-300 text-amber-900 dark:bg-amber-950/60 dark:border-amber-700 dark:text-amber-300'
                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {effectiveShowAnalysis ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>CGT Analysis HUD</span>
          </button>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div
        className={`grid gap-5 items-start ${
          mode === 'play' ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
        }`}
      >
        <div className={mode === 'play' ? '' : 'lg:col-span-7 xl:col-span-8'}>
          <EngineRouter
            game={game}
            mode={mode}
            tutorialPreset={effectivePreset}
            showAnalysis={effectiveShowAnalysis}
            onMoveMade={handleMoveMade}
            demoTrigger={demoTrigger}
          />
        </div>

        {mode !== 'play' && (
          <div className="lg:col-span-5 xl:col-span-4">
            <TutorialPanel
              mode={mode}
              gameId={game.id}
              allGameSteps={allGameSteps}
              steps={activeSteps}
              currentStepIdx={stepIdx}
              onStepChange={(idx) => {
                setStepIdx(idx);
                setLastMoveEvent(null);
              }}
              lastMoveEvent={lastMoveEvent}
              onDemonstrateMove={() => setDemoTrigger((c) => c + 1)}
              onResetStepBoard={handleResetStepBoard}
              onStepResolved={setSocraticResolved}
              onPresetOverride={setPresetOverride}
              onCompleteTrack={handleCompleteTrack}
              relatedGameIds={tutorials.relatedGameIds}
            />
          </div>
        )}
      </div>
    </div>
  );
}
