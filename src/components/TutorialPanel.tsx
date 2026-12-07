import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Wand2,
  Youtube,
  X,
} from 'lucide-react';
import { SocraticFollowUp, TutorialMoveEvent, TutorialStep } from '../types/game';
import { GAME_BY_ID } from '../data/catalog';
import { findTheoremOrigins } from '../data/theoremOrigins';
import { findNotationOrigins, tutorialStepText } from '../data/notationOrigins';
import { glossaryTermsForStep } from '../data/glossary';
import { VIDEO_LINKS, videoUrl } from '../data/videoLinks';
import { NumericEntry } from './NumericEntry';
import { TextEntry } from './TextEntry';
import { TutorialCheck } from './TutorialCheck';
import { MathText } from './MathText';
import { playSound } from '../audio/soundEngine';

type SocraticPhase = 'inquiry' | 'followup' | 'retry' | 'solved' | 'explained' | 'consolidated';

interface TutorialPanelProps {
  mode: 'learn' | 'analyze';
  gameId?: string;
  allGameSteps?: TutorialStep[];
  steps: TutorialStep[];
  currentStepIdx: number;
  onStepChange: (idx: number) => void;
  lastMoveEvent: TutorialMoveEvent | null;
  onDemonstrateMove: () => void;
  onResetStepBoard?: () => void;
  onStepResolved?: (resolved: boolean) => void;
  onPresetOverride?: (preset: Record<string, unknown> | null) => void;
  onCompleteTrack: () => void;
  relatedGameIds: string[];
}

export function TutorialPanel({
  mode,
  gameId,
  allGameSteps = [],
  steps,
  currentStepIdx,
  onStepChange,
  lastMoveEvent,
  onDemonstrateMove,
  onResetStepBoard,
  onStepResolved,
  onPresetOverride,
  onCompleteTrack,
  relatedGameIds,
}: TutorialPanelProps) {
  const step = steps[currentStepIdx];
  const [showHint, setShowHint] = useState(false);
  const [selectedQuizIdx, setSelectedQuizIdx] = useState<number | null>(null);
  const [taskPassed, setTaskPassed] = useState(false);

  const [phase, setPhase] = useState<SocraticPhase>('inquiry');
  const [eliminatedOptions, setEliminatedOptions] = useState<number[]>([]);
  const [activeFollowUp, setActiveFollowUp] = useState<SocraticFollowUp | null>(null);
  const [followUpPicked, setFollowUpPicked] = useState<number | null>(null);
  const [followUpBridge, setFollowUpBridge] = useState<string | null>(null);
  const [wrongMoveNote, setWrongMoveNote] = useState<string | null>(null);
  const [typedAttempts, setTypedAttempts] = useState<Array<{ value: string; correct: boolean }>>([]);
  const [consolidationNote, setConsolidationNote] = useState('');
  const [quizNumericSolved, setQuizNumericSolved] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(() => new Set());
  const [trackFinished, setTrackFinished] = useState(false);

  const phaseRef = useRef<SocraticPhase>(phase);
  phaseRef.current = phase;
  const stepRef = useRef(step);
  stepRef.current = step;
  const resetBoardRef = useRef(onResetStepBoard);
  resetBoardRef.current = onResetStepBoard;
  const completedTrackRef = useRef<string | null>(null);

  useEffect(() => {
    setCompletedSteps(new Set());
    setTrackFinished(false);
    completedTrackRef.current = null;
  }, [gameId, mode]);

  useEffect(() => {
    setShowHint(false);
    setSelectedQuizIdx(null);
    setTaskPassed(false);
    setPhase('inquiry');
    setEliminatedOptions([]);
    setActiveFollowUp(null);
    setFollowUpPicked(null);
    setFollowUpBridge(null);
    setWrongMoveNote(null);
    setTypedAttempts([]);
    setConsolidationNote('');
    setQuizNumericSolved(false);
    onStepResolved?.(false);
  }, [currentStepIdx, mode, step?.id, onStepResolved]);

  useEffect(() => {
    const curStep = stepRef.current;
    if (!curStep?.taskPrompt || !lastMoveEvent || !lastMoveEvent.valid) return;
    if (curStep.socratic) {
      const acceptable = !curStep.requireOptimalMove || Boolean(lastMoveEvent.isOptimal);
      if (acceptable) {
        playSound('correct', { delayMs: 110 });
        setTaskPassed(true);
        setWrongMoveNote(null);
        if (!curStep.socratic.options && !curStep.socratic.numeric && !curStep.socratic.text) {
          setPhase('solved');
        }
      } else if (curStep.requireOptimalMove) {
        playSound('wrong', { delayMs: 110 });
        setWrongMoveNote(lastMoveEvent.summary ?? lastMoveEvent.action);
        if (phaseRef.current === 'inquiry') {
          setActiveFollowUp(curStep.socratic.followUp);
          setFollowUpPicked(null);
          setFollowUpBridge(null);
          setPhase('followup');
        } else if (phaseRef.current === 'retry') {
          setPhase('explained');
        }
      }
      return;
    }

    if (curStep.requireOptimalMove) {
      if (lastMoveEvent.isOptimal) setTaskPassed(true);
    } else if (curStep.acceptAnyValidMove !== false) {
      setTaskPassed(true);
    }
  }, [lastMoveEvent]);

  const isLast = currentStepIdx === steps.length - 1;
  const socratic = step?.socratic;
  const socraticDone = socratic ? phase === 'solved' || phase === 'consolidated' : true;
  const resolved = socratic
    ? phase === 'consolidated' || (phase === 'solved' && (!step?.taskPrompt || taskPassed))
    : false;
  const quizSolved = step?.quiz
    ? step.quiz.numeric
      ? quizNumericSolved
      : selectedQuizIdx === step.quiz.correctIndex
    : true;
  const stepComplete = step
    ? socratic
      ? socraticDone && (!step.taskPrompt || taskPassed || phase === 'consolidated')
      : (!step.taskPrompt || taskPassed) && quizSolved
    : false;

  useEffect(() => {
    onStepResolved?.(resolved);
  }, [resolved, onStepResolved]);

  const presetOverride: Record<string, unknown> | null = socratic
    ? phase === 'followup' && activeFollowUp?.preset
      ? activeFollowUp.preset
      : (phase === 'solved' || phase === 'explained' || phase === 'consolidated') &&
          socratic.explainedPreset
        ? socratic.explainedPreset
        : null
    : null;

  useEffect(() => {
    onPresetOverride?.(presetOverride);
  }, [presetOverride, onPresetOverride]);

  useEffect(() => {
    if (!stepComplete) return;
    setCompletedSteps((prev) => {
      if (prev.has(currentStepIdx)) return prev;
      const next = new Set(prev);
      next.add(currentStepIdx);
      return next;
    });
  }, [stepComplete, currentStepIdx]);

  useEffect(() => {
    const trackKey = `${gameId ?? ''}:${mode}`;
    if (isLast && stepComplete && completedTrackRef.current !== trackKey) {
      completedTrackRef.current = trackKey;
      setTrackFinished(true);
      onCompleteTrack();
    }
  }, [isLast, stepComplete, onCompleteTrack, gameId, mode]);

  if (!step) return null;

  const canAnswerMainOption = phase === 'inquiry' || phase === 'retry';
  const showConceptTakeaway =
    !socratic || phase === 'solved' || phase === 'explained' || phase === 'consolidated';
  const takeawayText = socratic?.discoveredTakeaway ?? step.mathNote;
  const canDemonstrate =
    !socratic || phase === 'solved' || phase === 'explained' || phase === 'consolidated';

  const tutorialVideos =
    mode === 'analyze' && currentStepIdx === 0 && gameId ? (VIDEO_LINKS[gameId] ?? []) : [];

  const handleMainOptionPick = (idx: number) => {
    if (!socratic || !canAnswerMainOption || eliminatedOptions.includes(idx)) return;
    if (idx === socratic.correctIndex) {
      playSound('correct');
      setPhase('solved');
      return;
    }
    playSound('wrong');
    setEliminatedOptions((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
    if (phase === 'inquiry') {
      const fu = socratic.followUpsByOption?.[idx] ?? socratic.followUp;
      setActiveFollowUp(fu);
      setFollowUpPicked(null);
      setFollowUpBridge(null);
      setPhase('followup');
    } else {
      setPhase('explained');
    }
  };

  const handleTypedResult = (correct: boolean, submitted?: string) => {
    if (!socratic) return;
    const trimmed = submitted?.trim();
    if (trimmed) {
      setTypedAttempts((prev) => [...prev, { value: trimmed, correct }]);
    }
    if (correct) {
      playSound('correct');
      setPhase('solved');
      return;
    }
    playSound('wrong');
    if (phase === 'inquiry') {
      setActiveFollowUp(socratic.followUp);
      setFollowUpPicked(null);
      setFollowUpBridge(null);
      setPhase('followup');
    } else if (phase === 'retry') {
      setPhase('explained');
    }
  };

  const handleFollowUpPick = (idx: number) => {
    if (!socratic || !activeFollowUp || followUpPicked !== null) return;
    setFollowUpPicked(idx);
    if (idx === activeFollowUp.correctIndex) {
      playSound('correct');
      setFollowUpBridge(activeFollowUp.correctFeedback);
      setPhase('retry');
      if (step.taskPrompt && !socratic.options && !socratic.numeric && !socratic.text) {
        resetBoardRef.current?.();
      }
    } else {
      playSound('wrong');
      setPhase('explained');
    }
  };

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
                  : completedSteps.has(idx)
                    ? 'w-2 bg-emerald-500'
                    : 'w-2 bg-[var(--border)]'
              }`}
              aria-label={`Jump to step ${idx + 1}`}
            />
          ))}
        </div>
      </div>

      <div className="space-y-3 flex-1">
        <h3 className="font-serif-title font-bold text-xl text-[var(--ink)]"><MathText text={step.title} /></h3>
        <p className="text-sm text-[var(--ink)] leading-relaxed whitespace-pre-line"><MathText text={step.body} /></p>

        {(() => {
          const visibleText =
            !socratic || phase === 'solved' || phase === 'explained' || phase === 'consolidated'
              ? tutorialStepText(step)
              : [
                  step.title,
                  step.body,
                  step.taskPrompt,
                  socratic.question,
                  ...(!socratic.numeric && !socratic.text ? socratic.options ?? [] : []),
                  phase === 'followup' ? activeFollowUp?.prompt : followUpBridge,
                  ...(phase === 'followup' ? activeFollowUp?.options ?? [] : []),
                ]
                  .filter(Boolean)
                  .join('\n');
          const theoremOrigins = findTheoremOrigins(visibleText, gameId);
          const notationOrigins = findNotationOrigins(step, gameId, allGameSteps, 2, visibleText);
          const glossaryTerms =
            mode === 'analyze' ? glossaryTermsForStep(step, steps, visibleText) : [];
          if (
            theoremOrigins.length === 0 &&
            notationOrigins.length === 0 &&
            glossaryTerms.length === 0
          )
            return null;
          return (
            <>
              {theoremOrigins.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-[var(--ink-muted)]">First learned in:</span>
                  {theoremOrigins.map((origin) => {
                    const game = GAME_BY_ID[origin.gameId];
                    return (
                      <Link
                        key={`${origin.gameId}-${origin.theorem}`}
                        to={`/game/${origin.gameId}?tab=analyze`}
                        title={`${origin.theorem} is introduced in the ${game?.title ?? origin.gameId} analysis tutorial`}
                        className="px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--surface-alt)] hover:border-[var(--left)] hover:text-[var(--left)] transition-colors"
                      >
                        {game?.title ?? origin.gameId} · {origin.theorem}
                      </Link>
                    );
                  })}
                </div>
              )}

              {notationOrigins.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-[var(--ink-muted)]">Notation first used in:</span>
                  {notationOrigins.map((origin) => {
                    const game = GAME_BY_ID[origin.gameId];
                    return (
                      <Link
                        key={origin.id}
                        to={`/game/${origin.gameId}?tab=analyze`}
                        title={`${origin.name} (${origin.notation}) is introduced in the ${game?.title ?? origin.gameId} analysis tutorial`}
                        className="px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--surface-alt)] hover:border-[var(--left)] hover:text-[var(--left)] transition-colors font-mono"
                      >
                        <MathText text={origin.notation} /> · {game?.title ?? origin.gameId}
                      </Link>
                    );
                  })}
                </div>
              )}

              {glossaryTerms.length > 0 && (
                <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] p-2.5 text-[11px] space-y-1.5">
                  <div className="font-semibold text-[var(--ink)] flex items-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Terms explained here</span>
                  </div>
                  {glossaryTerms.map((term) => (
                    <div key={term.id} className="leading-relaxed">
                      <span className="font-semibold font-mono">{term.term}</span>
                      <span> — {term.definition}</span>
                      {gameId && term.gameId !== gameId && GAME_BY_ID[term.gameId] && (
                        <Link
                          to={`/game/${term.gameId}?tab=analyze`}
                          className="ml-1 underline decoration-dotted hover:text-[var(--left)]"
                        >
                          First explained in {GAME_BY_ID[term.gameId].title}.
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          );
        })()}

        {tutorialVideos.length > 0 && (
          <div className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/20 p-2.5 text-[11px] space-y-1.5">
            <div className="font-semibold text-red-800 dark:text-red-300 flex items-center gap-1.5">
              <Youtube className="w-3.5 h-3.5" />
              <span>Watch a video explainer</span>
            </div>
            {tutorialVideos.map((video) => (
              <a
                key={video.videoId}
                href={videoUrl(video)}
                target="_blank"
                rel="noopener noreferrer"
                className="block leading-relaxed hover:text-[var(--left)] hover:underline"
              >
                <span className="font-medium">{video.title}</span>
                <span className="text-[var(--ink-muted)]"> · {video.channel}</span>
              </a>
            ))}
          </div>
        )}

        {takeawayText && showConceptTakeaway && (
          <div className="panel-subtle p-3 border-l-4 border-l-amber-500">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{socratic ? 'Winning Ways Discovery Unlocked' : 'Winning Ways Key Theorem'}</span>
            </div>
            <p className="text-xs font-mono text-[var(--ink)] leading-relaxed whitespace-pre-line">
              <MathText text={takeawayText} />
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
            <p className="leading-relaxed"><MathText text={step.taskPrompt} /></p>
            {lastMoveEvent && lastMoveEvent.valid && !taskPassed && step.requireOptimalMove && (
              <p className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
                Legal move played ({lastMoveEvent.summary ?? lastMoveEvent.action}), but it is not optimal yet!
                {socratic ? ' Work through the question below or reset the board to try again.' : ' Check the Analysis HUD for a winning move.'}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {onResetStepBoard && socratic && (
                <button
                  type="button"
                  onClick={onResetStepBoard}
                  className="btn-secondary text-xs px-2.5 py-1 inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Reset Board
                </button>
              )}
              {canDemonstrate && (
                <button
                  type="button"
                  onClick={onDemonstrateMove}
                  className="btn-secondary text-xs px-2.5 py-1 inline-flex items-center gap-1"
                >
                  <Wand2 className="w-3 h-3" /> Demonstrate Move
                </button>
              )}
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
                Hint: <MathText text={step.targetHint} />
              </p>
            )}
          </div>
        )}

        {socratic && (
          <div className="panel-subtle p-3.5 space-y-3 border border-[var(--border)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)]">
                <HelpCircle className="w-4 h-4 text-[var(--left)]" />
                <span>Socratic Inquiry</span>
              </div>
              {(phase === 'followup' || phase === 'retry') && (
                <button
                  type="button"
                  onClick={() => setPhase('explained')}
                  className="text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink)] underline cursor-pointer"
                >
                  Still stuck? Explain directly
                </button>
              )}
            </div>

            {socratic.question && (
              <p className="text-xs font-medium text-[var(--ink)] leading-relaxed"><MathText text={socratic.question} /></p>
            )}

            {typedAttempts.length > 0 && (
              <div className="space-y-1">
                {typedAttempts.map((attempt, idx) => (
                  <div
                    key={`${idx}-${attempt.value}`}
                    className={`rounded-md px-2.5 py-1.5 border text-xs flex items-center gap-1.5 ${
                      attempt.correct
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-900 dark:bg-emerald-950/60 dark:border-emerald-700 dark:text-emerald-200 font-semibold'
                        : 'bg-red-50 border-red-300 text-red-900 dark:bg-red-950/50 dark:border-red-800 dark:text-red-200'
                    }`}
                  >
                    {attempt.correct ? (
                      <Check className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <X className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>
                      {attempt.correct ? 'Your answer: ' : 'Your previous answer: '}
                      <code className="font-mono">{attempt.value}</code>
                    </span>
                  </div>
                ))}
              </div>
            )}

            {followUpBridge && phase === 'retry' && (
              <div className="rounded-md p-2.5 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-300 dark:border-indigo-800 text-xs text-indigo-950 dark:text-indigo-200 leading-relaxed space-y-1">
                <div>
                  <strong>Insight:</strong> <MathText text={followUpBridge} />{' '}
                  {socratic.options || socratic.numeric || socratic.text
                    ? 'Now try the main question again!'
                    : 'Use this on the freshly reset board above!'}
                </div>
                {socratic.text?.hint && (
                  <div className="text-[11px] opacity-90">
                    Hint: <MathText text={socratic.text.hint} />
                  </div>
                )}
              </div>
            )}

            {socratic.numeric && (phase === 'inquiry' || phase === 'retry') && (
              <NumericEntry
                key={`${step.id}-${phase}`}
                numeric={socratic.numeric}
                onResult={handleTypedResult}
              />
            )}

            {socratic.text && (phase === 'inquiry' || phase === 'retry') && (
              <TextEntry
                key={`${step.id}-${phase}`}
                text={socratic.text}
                onResult={handleTypedResult}
              />
            )}

            {!socratic.numeric && !socratic.text && socratic.options && socratic.options.length > 0 && (
              <div className="space-y-1.5">
                {socratic.options.map((opt, idx) => {
                  const isCorrect = idx === socratic.correctIndex;
                  const wasMissed = eliminatedOptions.includes(idx);
                  let cls = 'w-full text-left text-xs px-3 py-2 rounded-md border transition-colors ';
                  if (phase === 'solved' || phase === 'explained' || phase === 'consolidated') {
                    if (isCorrect) {
                      cls +=
                        'bg-emerald-50 border-emerald-400 text-emerald-900 dark:bg-emerald-950/60 dark:border-emerald-700 dark:text-emerald-200 font-semibold';
                    } else if (wasMissed) {
                      cls +=
                        'bg-red-50 border-red-300 text-red-900 dark:bg-red-950/50 dark:border-red-800 dark:text-red-200 opacity-75';
                    } else {
                      cls += 'bg-[var(--surface)] border-[var(--border)] opacity-55';
                    }
                  } else if (wasMissed) {
                    cls +=
                      'bg-red-50 border-red-300 text-red-900 dark:bg-red-950/50 dark:border-red-800 dark:text-red-200 opacity-70 cursor-not-allowed';
                  } else if (phase === 'followup') {
                    cls += 'bg-[var(--surface)] border-[var(--border)] opacity-60 cursor-not-allowed';
                  } else {
                    cls +=
                      'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--left)] cursor-pointer';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={!canAnswerMainOption || wasMissed}
                      onClick={() => handleMainOptionPick(idx)}
                      className={cls}
                    >
                      <MathText text={opt} />
                    </button>
                  );
                })}
              </div>
            )}

            {phase === 'followup' && activeFollowUp && (
              <div className="rounded-lg p-3 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-300 dark:border-indigo-700 space-y-2.5">
                <div className="text-xs font-semibold text-indigo-900 dark:text-indigo-200">
                  {wrongMoveNote
                    ? `Notice what "${wrongMoveNote}" left behind — let's test a simpler question first:`
                    : "Not quite — let's check a simpler question first:"}
                </div>
                <p className="text-xs text-[var(--ink)] font-medium leading-relaxed">
                  <MathText text={activeFollowUp.prompt} />
                </p>
                <div className="space-y-1.5">
                  {activeFollowUp.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleFollowUpPick(idx)}
                      className="w-full text-left text-xs px-3 py-2 rounded-md border border-indigo-200 dark:border-indigo-700 bg-[var(--surface)] hover:border-indigo-500 transition-colors cursor-pointer"
                    >
                      <MathText text={opt} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {phase === 'solved' && (
              <div className="rounded-lg p-3 bg-emerald-50 border border-emerald-300 text-emerald-950 dark:bg-emerald-950/50 dark:border-emerald-700 dark:text-emerald-200 text-xs leading-relaxed space-y-1">
                <div className="font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Spot on! Why this works:</span>
                </div>
                <p><MathText text={socratic.correctExplanation} /></p>
              </div>
            )}

            {(phase === 'explained' || phase === 'consolidated') && (
              <div className="rounded-lg p-3 bg-amber-50 border border-amber-300 text-amber-950 dark:bg-amber-950/50 dark:border-amber-700 dark:text-amber-200 text-xs leading-relaxed space-y-1">
                {followUpPicked !== null &&
                  activeFollowUp &&
                  followUpPicked !== activeFollowUp.correctIndex && (
                    <div className="space-y-1">
                      <p className="font-medium text-red-900 dark:text-red-200">
                        Your follow-up answer:{' '}
                        <MathText text={activeFollowUp.options[followUpPicked]} />
                      </p>
                      {activeFollowUp.wrongFeedback && (
                        <p className="italic opacity-90">
                          <MathText text={activeFollowUp.wrongFeedback} />
                        </p>
                      )}
                    </div>
                  )}
                <div className="font-semibold">Direct Explanation:</div>
                <p><MathText text={socratic.directExplanation} /></p>
                {phase === 'explained' && (
                  <div className="pt-2 mt-1 border-t border-amber-300/60 dark:border-amber-700/60 space-y-2">
                    <div className="font-semibold">Lock it in:</div>
                    {socratic.postCheck ? (
                      <>
                        <p><MathText text={socratic.postCheck.prompt} /></p>
                        <TutorialCheck
                          check={socratic.postCheck}
                          onSolved={() => setPhase('consolidated')}
                        />
                      </>
                    ) : (
                      <>
                        <p>Explain in your own words why the correct answer works.</p>
                        <textarea
                          value={consolidationNote}
                          onChange={(e) => setConsolidationNote(e.target.value)}
                          rows={2}
                          placeholder="The key idea is…"
                          className="w-full px-2.5 py-1.5 rounded-md border border-amber-300 dark:border-amber-700 bg-[var(--surface)] text-xs"
                        />
                        <button
                          type="button"
                          disabled={consolidationNote.trim().length < 12}
                          onClick={() => setPhase('consolidated')}
                          className="btn-primary text-xs px-3 py-1.5 disabled:opacity-50"
                        >
                          Save my explanation
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            {phase === 'consolidated' && (
              <div className="rounded-lg p-3 bg-emerald-50 border border-emerald-300 text-emerald-950 dark:bg-emerald-950/50 dark:border-emerald-700 dark:text-emerald-200 text-xs leading-relaxed flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  <strong>Locked in.</strong> You&rsquo;ve closed the loop on this step &mdash; continue
                  when you&rsquo;re ready.
                </span>
              </div>
            )}
          </div>
        )}

        {!socratic && step.quiz && (
          <div className="panel-subtle p-3 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)]">
              <HelpCircle className="w-4 h-4 text-[var(--left)]" />
              <span>Analysis Checkpoint</span>
            </div>
            <p className="text-xs font-medium text-[var(--ink)]"><MathText text={step.quiz.prompt} /></p>
            {step.quiz.numeric ? (
              <NumericEntry
                key={`${step.id}-quiz`}
                numeric={step.quiz.numeric}
                onResult={(ok) => {
                  playSound(ok ? 'correct' : 'wrong');
                  if (ok) setQuizNumericSolved(true);
                }}
              />
            ) : (
              <div className="space-y-1.5">
                {(step.quiz.options ?? []).map((opt, idx) => {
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
                      onClick={() => {
                        playSound(idx === step.quiz!.correctIndex ? 'correct' : 'wrong');
                        setSelectedQuizIdx(idx);
                      }}
                      className={cls}
                    >
                      <MathText text={opt} />
                    </button>
                  );
                })}
              </div>
            )}
            {(selectedQuizIdx !== null || quizNumericSolved) && (
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed pt-1 border-t border-[var(--border)]">
                <MathText text={step.quiz.explanation} />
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

      {isLast && completedSteps.size < steps.length && (
        <p className="text-[11px] text-[var(--ink-muted)] text-right">
          {completedSteps.size}/{steps.length} steps completed &mdash; you can still finish or revisit earlier steps.
        </p>
      )}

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
            onClick={() => {
              completedTrackRef.current = `${gameId ?? ''}:${mode}`;
              setTrackFinished(true);
              onCompleteTrack();
            }}
            className={`px-3.5 py-1.5 text-xs rounded-md font-medium inline-flex items-center gap-1 transition-colors ${
              trackFinished
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-700'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> {trackFinished ? 'Guide Completed ✓' : 'Finish Guide'}
          </button>
        )}
      </div>
    </aside>
  );
}
