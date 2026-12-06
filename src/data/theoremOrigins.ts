import { GAME_BY_ID } from './catalog';

export interface TheoremOrigin {
  /** Human-readable theorem or concept name. */
  theorem: string;
  /** Game where the theorem is first introduced and analyzed. */
  gameId: string;
  /** Pattern matched against tutorial prose. */
  pattern: RegExp;
}

/**
 * Registry of theorems and the game whose analysis tutorial introduces them.
 * When a later tutorial mentions one of these theorems, TutorialPanel links
 * back to that game so readers can revisit the original explanation.
 *
 * Only distinctive theorem names belong here: generic words like "Nim" or
 * "mex" appear in too many unrelated contexts and would create false links.
 */
export const THEOREM_ORIGINS: TheoremOrigin[] = [
  {
    theorem: 'The Sprague–Grundy Theorem',
    gameId: 'subtraction-games',
    pattern: /Sprague\s*[–-]\s*Grundy/i,
  },
  {
    theorem: "Bouton's Theorem",
    gameId: 'nim',
    pattern: /Bouton(?:'|’)s\s+(?:Nim\s+)?Theorem/i,
  },
  {
    theorem: 'Conway’s Simplicity Rule',
    gameId: 'hackenbush-br',
    pattern: /Simplicity Rule/i,
  },
  {
    theorem: 'The Tweedledum–Tweedledee strategy',
    gameId: 'hackenbush-br',
    pattern: /Tweedledum/i,
  },
  {
    theorem: 'The Colon Principle',
    gameId: 'green-hackenbush',
    pattern: /Colon Principle/i,
  },
  {
    theorem: 'The Fusion Principle',
    gameId: 'green-hackenbush',
    pattern: /Fusion Principle/i,
  },
  {
    theorem: 'The Col Theorem',
    gameId: 'col',
    pattern: /Col Theorem/i,
  },
  {
    theorem: 'The Atomic Weight Theorem',
    gameId: 'atomic-weights-arena',
    pattern: /Atomic Weight (?:Theorem|function|calculus)/i,
  },
  {
    theorem: 'The Jordan Curve Theorem',
    gameId: 'rims-and-rayles',
    pattern: /Jordan Curve/i,
  },
  {
    theorem: "Beatty's Theorem",
    gameId: 'wythoffs-nim',
    pattern: /Beatty/i,
  },
  {
    theorem: "Welter's function",
    gameId: 'welters-game',
    pattern: /Welter(?:'|’)s\s+(?:Function|Theorem|mating|game)/i,
  },
  {
    theorem: "Lasker's Nim theorem",
    gameId: 'laskers-nim',
    pattern: /Lasker(?:'|’)s\s+(?:Theorem|Nim|swap)/i,
  },
  {
    theorem: 'Moore’s Nim_k rule',
    gameId: 'moores-nim',
    pattern: /Moore(?:'|’)s\s+Nim/i,
  },
  {
    theorem: 'Genus theory for misère play',
    gameId: 'misere-nim-lab',
    pattern: /\bgenus\b/i,
  },
  {
    theorem: 'Thermograph theory',
    gameId: 'hot-switches',
    pattern: /thermograph/i,
  },
  {
    theorem: 'Reiss’s 3-colour invariant',
    gameId: 'peg-solitaire',
    pattern: /Reiss/i,
  },
  {
    theorem: 'The strategy-stealing argument',
    gameId: 'hex-and-bridgit',
    pattern: /strategy[- ]stealing/i,
  },
  {
    theorem: 'Conway’s Pagoda function',
    gameId: 'peg-solitaire',
    pattern: /Pagoda/i,
  },
  {
    theorem: 'Sylvester’s Frobenius number',
    gameId: 'sylver-coinage',
    pattern: /Frobenius/i,
  },
];

/**
 * Returns at most `limit` theorem origins mentioned in `text`, skipping the
 * game the reader is already on (there is no point linking to the same page).
 */
export function findTheoremOrigins(
  text: string,
  currentGameId?: string,
  limit = 2
): TheoremOrigin[] {
  const found: TheoremOrigin[] = [];
  for (const origin of THEOREM_ORIGINS) {
    if (origin.gameId === currentGameId) continue;
    if (!GAME_BY_ID[origin.gameId]) continue;
    if (!origin.pattern.test(text)) continue;
    found.push(origin);
    if (found.length >= limit) break;
  }
  return found;
}
