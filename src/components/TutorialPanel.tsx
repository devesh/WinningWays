import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { TutorialMoveEvent, TutorialStep } from '../types/game';
import { GAME_BY_ID } from '../data/catalog';

interface TutorialPanelProps {
  mode: 'learn' | 'analyze';
  steps: TutorialStep[];
  currentStepIdx: number;
  onStepChange: (idx: number) => void;
  lastMoveEvent: TutorialMoveEvent | null;
  onDemonstrateMove: () => void;
  onCompleteTrack: () => void;
  relatedGameIds: string[];
}

export function TutorialPanel({
  mode,
  steps,
  currentStepIdx,
  onStepChange,
  lastMoveEvent,
  onDemonstrateMove,
  onCompleteTrack,
  relatedGameIds,
}: TutorialPanelProps) {
  const step = steps[currentStepIdx];
  const [showHint, setShowHint] = useState(false);
  const [selectedQuizIdx, setSelectedQuizIdx] = useState<number | null>(null);
  const [taskPassed, setTaskPassed] = useState(false);

  useEffect(() => {
    setShowHint(false);
    setSelectedQuizIdx(null);
    setTaskPassed(false);
  }, [currentStepIdx, mode, step?.id]);

  useEffect(() => {
    if (!step?.taskPrompt || !lastMoveEvent || !lastMoveEvent.valid) return;
    if (step.requireOptimalMove) {
      if (lastMoveEvent.isOptimal) setTaskPassed(true);
    } else if (step.acceptAnyValidMove !== false) {
      setTaskPassed(true);
    }
  }, [lastMoveEvent, step]);

  if (!step) return null;

  const isLast = currentStepIdx === steps.length - 1;
  const quizSolved = step.quiz ? selectedQuizIdx === step.quiz.correctIndex : true;
  const stepComplete =
    (!step.taskPrompt || taskPassed) && (!step.quiz || quizSolved);

  useEffect(() => {
    if (isLast && stepComplete) {
      onCompleteTrack();
    }
  }, [isLast, stepComplete, onCompleteTrack]);

  return (
    <aside className="panel-card p-4 sm:p-5 flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide ${
              mode === 'learn'
                ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
            }`}
          >
            {mode === 'learn' ? 'How to Play' : 'How to Analyze'}
          </span>
          <span className="text-xs font-mono text-[var(--ink-muted)]">
            Step {currentStepIdx + 1} / {steps.length}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {steps.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onStepChange(idx)}
              className={`h-2 rounded-full transition-all ${
                idx === currentStepIdx
                  ? 'w-5 bg-[var(--left)]'
                  : idx < currentStepIdx
                    ? 'w-2 bg-emerald-500'
                    : 'w-2 bg-[var(--border)]'
              }`}
              aria-label={`Jump to step ${idx + 1}`}
            />
          ))}
        </div>
      </div>

      <div className="space-y-3 flex-1">
        <h3 className="font-serif-title font-bold text-xl text-[var(--ink)]">{step.title}</h3>
        <p className="text-sm text-[var(--ink)] leading-relaxed whitespace-pre-line">{step.body}</p>

        {step.mathNote && (
          <div className="panel-subtle p-3 border-l-4 border-l-amber-500">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Winning Ways Key Theorem</span>
            </div>
            <p className="text-xs font-mono text-[var(--ink)] leading-relaxed whitespace-pre-line">
              {step.mathNote}
            </p>
          </div>
        )}

        {step.taskPrompt && (
          <div
            className={`rounded-lg p-3 border text-xs space-y-2 ${
              taskPassed
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-200'
                : 'bg-blue-50 border-blue-200 text-blue-950 dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold flex items-center gap-1.5">
                {taskPassed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Wand2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                )}
                <span>{taskPassed ? 'Challenge Completed!' : 'Try It on the Live Board'}</span>
              </span>
            </div>
            <p className="leading-relaxed">{step.taskPrompt}</p>
            {lastMoveEvent && lastMoveEvent.valid && !taskPassed && step.requireOptimalMove && (
              <p className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
                Legal move played ({lastMoveEvent.summary ?? lastMoveEvent.action}), but check the Analysis HUD for an optimal winning move!
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={onDemonstrateMove}
                className="btn-secondary text-xs px-2.5 py-1 inline-flex items-center gap-1"
              >
                <Wand2 className="w-3 h-3" /> Demonstrate Move
              </button>
              {step.targetHint && (
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="btn-secondary text-xs px-2.5 py-1 inline-flex items-center gap-1"
                >
                  <Lightbulb className="w-3 h-3" /> {showHint ? 'Hide Hint' : 'Show Hint'}
                </button>
              )}
            </div>
            {showHint && step.targetHint && (
              <p className="text-xs italic opacity-90 pt-1 border-t border-current/20">
                Hint: {step.targetHint}
              </p>
            )}
          </div>
        )}

        {step.quiz && (
          <div className="panel-subtle p-3 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)]">
              <HelpCircle className="w-4 h-4 text-[var(--left)]" />
              <span>Analysis Checkpoint</span>
            </div>
            <p className="text-xs font-medium text-[var(--ink)]">{step.quiz.prompt}</p>
            <div className="space-y-1.5">
              {step.quiz.options.map((opt, idx) => {
                const picked = selectedQuizIdx === idx;
                const correct = idx === step.quiz!.correctIndex;
                let cls =
                  'w-full text-left text-xs px-3 py-2 rounded-md border transition-colors ';
                if (selectedQuizIdx === null) {
                  cls += 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--left)]';
                } else if (correct) {
                  cls +=
                    'bg-emerald-50 border-emerald-400 text-emerald-900 dark:bg-emerald-950/60 dark:border-emerald-700 dark:text-emerald-200';
                } else if (picked) {
                  cls +=
                    'bg-red-50 border-red-400 text-red-900 dark:bg-red-950/60 dark:border-red-700 dark:text-red-200';
                } else {
                  cls += 'bg-[var(--surface)] border-[var(--border)] opacity-60';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedQuizIdx(idx)}
                    className={cls}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {selectedQuizIdx !== null && (
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed pt-1 border-t border-[var(--border)]">
                {step.quiz.explanation}
              </p>
            )}
          </div>
        )}

        {isLast && relatedGameIds.length > 0 && (
          <div className="pt-2 border-t border-[var(--border)]">
            <p className="text-xs font-semibold text-[var(--ink-muted)] mb-1.5">
              Explore Related Games:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {relatedGameIds.map((id) => {
                const rel = GAME_BY_ID[id];
                if (!rel) return null;
                return (
                  <Link
                    key={id}
                    to={`/game/${id}`}
                    className="text-xs px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--surface-alt)] hover:border-[var(--left)] text-[var(--ink)]"
                  >
                    {rel.title}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border)]">
        <button
          type="button"
          onClick={() => onStepChange(Math.max(0, currentStepIdx - 1))}
          disabled={currentStepIdx === 0}
          className="btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Back
        </button>

        {!isLast ? (
          <button
            type="button"
            onClick={() => onStepChange(currentStepIdx + 1)}
            className="btn-primary px-3.5 py-1.5 text-xs inline-flex items-center gap-1"
          >
            Next Step <ChevronRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onCompleteTrack()}
            className="px-3.5 py-1.5 text-xs rounded-md bg-emerald-600 text-white font-medium hover:bg-emerald-700 inline-flex items-center gap-1"
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> Finish Guide
          </button>
        )}
      </div>
    </aside>
  );
}
