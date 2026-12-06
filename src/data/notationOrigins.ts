import { TutorialStep } from '../types/game';
import { GAME_BY_ID } from './catalog';

export interface NotationOrigin {
  id: string;
  /** The notation as displayed in the UI. */
  notation: string;
  /** Short human-readable name. */
  name: string;
  /** Game whose analysis tutorial first introduces and explains the notation. */
  gameId: string;
  /** Matches the notation wherever it is used. */
  usage: RegExp;
  /** Must match the explanation in the origin game's analysis track. */
  explained: RegExp;
}

/**
 * Every entry is CGT-specific notation that a reader cannot be expected to
 * know. Ordinary arithmetic symbols are intentionally omitted. `usage` must be
 * precise enough not to fire on lookalikes: for example `±n` excludes the
 * ordinary "plus or minus" in `±1/2^k` and the plural `±1s`.
 */
export const NOTATION_ORIGINS: NotationOrigin[] = [
  {
    id: 'game-braces',
    notation: '{ ℒ | ℛ }',
    name: 'game notation',
    gameId: 'hackenbush-br',
    usage: /\{[^{}\n]*\|[^{}\n]*\}/,
    explained: /Left’s options[\s\S]*Right’s options|Left options/,
  },
  {
    id: 'outcome-class',
    notation: 'P/N-position',
    name: 'outcome classes',
    gameId: 'hackenbush-br',
    usage: /\b[PN]-position\b/,
    explained: /P-position[\s\S]*previous-player win|previous-player win[\s\S]*P-position/i,
  },
  {
    id: 'left-right-options',
    notation: 'G^L, G^R',
    name: 'Left and Right options',
    gameId: 'cutcake',
    usage: /\bG\^[LR]\b/,
    explained: /G\^L[^.]{0,120}Left option|Left option[^.]{0,120}G\^L/i,
  },
  {
    id: 'star',
    notation: '*',
    name: 'star',
    gameId: 'toads-and-frogs',
    usage: /(?<![\w*])\*(?![\w*])/,
    explained: /\*\s*=\s*\{0\s*\|\s*0\}/,
  },
  {
    id: 'nimber',
    notation: '*n',
    name: 'nimber (Nim heap)',
    gameId: 'nim',
    usage: /\*\d/,
    explained: /nimber|Nim heap of size/i,
  },
  {
    id: 'nim-sum',
    notation: '⊕',
    name: 'nim-sum',
    gameId: 'nim',
    usage: /⊕/,
    explained: /XOR|exclusive[- ]or/i,
  },
  {
    id: 'mex',
    notation: 'mex',
    name: 'minimum excluded value',
    gameId: 'subtraction-games',
    usage: /\bmex\b/i,
    explained: /minimum excluded/i,
  },
  {
    id: 'grundy-g',
    notation: 'g(n)',
    name: 'Grundy value',
    gameId: 'subtraction-games',
    usage: /\bg\([n0-9]/,
    explained: /Grundy value/i,
  },
  {
    id: 'octal-code',
    notation: '.77',
    name: 'octal code',
    gameId: 'kayles',
    usage: /\B\.\d{2,3}\b/,
    explained: /octal|digit position/i,
  },
  {
    id: 'up',
    notation: '↑',
    name: 'up',
    gameId: 'hackenbush-hotchpotch',
    usage: /↑/,
    explained: /↑\s*=\s*\{0\s*\|\s*\*\}/,
  },
  {
    id: 'down',
    notation: '↓',
    name: 'down',
    gameId: 'hackenbush-hotchpotch',
    usage: /↓/,
    explained: /↓\s*=\s*−↑|−↑/,
  },
  {
    id: 'switch',
    notation: '±n',
    name: 'hot switch',
    gameId: 'domineering',
    usage: /±\d+(?![\d/])(?![a-z])(?!\s+[a-z])/i,
    explained: /±n\s*=\s*\{n\s*\|\s*−n\}/,
  },
  {
    id: 'temperature',
    notation: 't(G)',
    name: 'temperature',
    gameId: 'domineering',
    usage: /\btemperature\b|\bt\(G\)/i,
    explained: /temperature is .*?(bonus|incentive|swing)|first player.*temperature/i,
  },
  {
    id: 'mean',
    notation: 'm(G)',
    name: 'mean value',
    gameId: 'domineering',
    usage: /\bMean\s*[−-]?\d|\bmean value\b|\bm\(G\)/i,
    explained: /mean value is .*?average|average value/i,
  },
  {
    id: 'nim-product',
    notation: '⊗',
    name: 'nim-product',
    gameId: 'acrostic-and-tartans',
    usage: /⊗/,
    explained: /NIM-PRODUCT|Nim-product|nim-multiplication/i,
  },
  {
    id: 'genus',
    notation: 'g^{g₀ g₁ …}',
    name: 'genus',
    gameId: 'misere-nim-lab',
    usage: /\bgenus\b|g\^\{g/i,
    explained: /normal-play Grundy value[\s\S]*(\*2|size 2)/i,
  },
  {
    id: 'atomic-weight',
    notation: 'aw(G)',
    name: 'atomic weight',
    gameId: 'atomic-weights-arena',
    usage: /\baw\(|\bAtomic Weight\b/i,
    explained: /atomic weight/i,
  },
  {
    id: 'tiny',
    notation: '+_x',
    name: 'tiny',
    gameId: 'atomic-weights-arena',
    usage: /\+_[0-9x]/,
    explained: /Tiny/,
  },
  {
    id: 'parallel-edges',
    notation: 'G ∥ H',
    name: 'parallel edges',
    gameId: 'atomic-weights-arena',
    usage: /∥/,
    explained: /parallel/i,
  },
  {
    id: 'fuzzy',
    notation: 'G || H',
    name: 'fuzzy (incomparable)',
    gameId: 'atomic-weights-arena',
    usage: /\|\|/,
    explained: /fuzzy/i,
  },
  {
    id: 'loony-moon',
    notation: '☽',
    name: 'Loony (losing square)',
    gameId: 'baked-alaska',
    usage: /☽/,
    explained: /square|Loony/i,
  },
  {
    id: 'val-v2',
    notation: 'v_2(n)',
    name: '2-adic valuation',
    gameId: 'ruler-game',
    usage: /v₂\(|v_2\(/,
    explained: /highest power of 2|largest power of 2/i,
  },
  {
    id: 'golden-ratio-phi',
    notation: 'φ',
    name: 'golden ratio',
    gameId: 'wythoffs-nim',
    usage: /φ/,
    explained: /φ\s*=\s*\(1\s*\+\s*√5\)\/2|golden ratio/i,
  },
  {
    id: 'golden-weight-sigma',
    notation: 'σ',
    name: 'Conway weight',
    gameId: 'conways-soldiers',
    usage: /σ/,
    explained: /σ\s*=\s*\(√5\s*−\s*1\)\/2|σ²\s*\+\s*σ\s*=\s*1/,
  },
];

/** All prose a tutorial step shows, joined for matching. */
export function tutorialStepText(step: TutorialStep): string {
  const socraticOptions =
    step.socratic && !step.socratic.numeric && !step.socratic.text
      ? step.socratic.options ?? []
      : [];
  const quizOptions = step.quiz && !step.quiz.numeric ? step.quiz.options ?? [] : [];
  return [
    step.title,
    step.body,
    step.mathNote,
    step.socratic?.question,
    ...socraticOptions,
    step.socratic?.correctExplanation,
    step.socratic?.directExplanation,
    step.socratic?.discoveredTakeaway,
    step.socratic?.followUp?.prompt,
    ...(step.socratic?.followUp?.options ?? []),
    step.socratic?.followUp?.correctFeedback,
    step.socratic?.followUp?.wrongFeedback,
    step.quiz?.prompt,
    ...quizOptions,
    step.quiz?.explanation,
  ]
    .filter(Boolean)
    .join('\n');
}

function firstUseIndex(origin: NotationOrigin, steps: TutorialStep[]): number {
  return steps.findIndex((step) => origin.usage.test(tutorialStepText(step)));
}

/**
 * Notation origins that should be linked on `step`: an entry appears only on
 * the FIRST step of the game that uses it, and never in the origin game.
 * When `visibleText` is passed, entries that only appear in hidden explanations
 * are withheld until those explanations become visible.
 */
export function findNotationOrigins(
  step: TutorialStep,
  gameId: string | undefined,
  allSteps: TutorialStep[],
  limit = 2,
  visibleText?: string
): NotationOrigin[] {
  const stepIndex = allSteps.findIndex((s) => s.id === step.id);
  const found: NotationOrigin[] = [];
  for (const origin of NOTATION_ORIGINS) {
    if (origin.gameId === gameId) continue;
    if (!GAME_BY_ID[origin.gameId]) continue;
    const first = firstUseIndex(origin, allSteps);
    const showsLink =
      stepIndex === -1
        ? origin.usage.test(tutorialStepText(step))
        : first === stepIndex;
    if (!showsLink) continue;
    if (visibleText !== undefined && !origin.usage.test(visibleText)) continue;
    found.push(origin);
    if (found.length >= limit) break;
  }
  return found;
}
