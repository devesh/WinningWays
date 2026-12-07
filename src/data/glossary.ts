import { TutorialStep } from '../types/game';
import { tutorialStepText } from './notationOrigins';

export interface GlossaryEntry {
  id: string;
  /** Term as shown to the reader. */
  term: string;
  /** Plain-language definition, aimed at a middle-school reader. */
  definition: string;
  /** Matches the term in tutorial prose. */
  pattern: RegExp;
  /** Game whose analysis tutorial first uses the term. */
  gameId: string;
}

/**
 * Advanced terminology used by the analysis tutorials. Each entry is shown
 * automatically the first time it appears in a game's analysis track: with its
 * definition, plus a link back to the game that introduced it when that game
 * is different. Keep definitions free of unexplained jargon.
 */
export const GLOSSARY: GlossaryEntry[] = [
  {
    id: 'p-position',
    term: 'P-position',
    pattern: /\bP-position\b/,
    gameId: 'hackenbush-br',
    definition:
      'A position where the player whose turn it is loses with best play. “P” stands for previous-player win.',
  },
  {
    id: 'n-position',
    term: 'N-position',
    pattern: /\bN-position\b/,
    gameId: 'seating-boys-girls',
    definition:
      'A position where the player whose turn it is can force a win. “N” stands for next-player win.',
  },
  {
    id: 'manhattan-distance',
    term: 'Manhattan distance',
    pattern: /Manhattan distance/i,
    gameId: 'conways-soldiers',
    definition:
      'Grid distance measured by walking only horizontally and vertically: columns apart plus rows apart. It is not straight-line distance.',
  },
  {
    id: 'nim-sum',
    term: 'nim-sum',
    pattern: /\bnim-sum\b/i,
    gameId: 'nim',
    definition:
      'The result of XORing heap sizes, written ⊕. Equal heaps cancel (k ⊕ k = 0), and a Nim position is losing exactly when its nim-sum is 0.',
  },
  {
    id: 'nimber',
    term: 'nimber',
    pattern: /\bnimber\b/i,
    gameId: 'nim',
    definition:
      'The value of a Nim heap of size n, written *n. *0 = 0, and nimbers add by nim-sum.',
  },
  {
    id: 'nim-product',
    term: 'nim-product',
    pattern: /\bnim-product\b/i,
    gameId: 'acrostic-and-tartans',
    definition:
      'A multiplication of nimbers, written ⊗, used for two-dimensional coin-turning games. It distributes over nim-sum.',
  },
  {
    id: 'grundy-value',
    term: 'Grundy value',
    pattern: /\bGrundy\b/,
    gameId: 'subtraction-games',
    definition:
      'The number g(position) = mex of the Grundy values of all positions reachable in one move. It says which Nim heap the position is equivalent to.',
  },
  {
    id: 'mex',
    term: 'mex',
    pattern: /\bmex\b/i,
    gameId: 'subtraction-games',
    definition:
      'Minimum excluded value: the smallest nonnegative integer that is not in a set. For example, mex{1, 2, 3} = 0.',
  },
  {
    id: 'xor',
    term: 'XOR',
    pattern: /\bXOR\b/,
    gameId: 'nim',
    definition:
      'Bitwise exclusive-or: write the numbers in binary, then add each column without carrying (1 ⊕ 1 = 0, 1 ⊕ 0 = 1).',
  },
  {
    id: 'popcount',
    term: 'popcount',
    pattern: /\bpopcount\b|\bpop count\b/i,
    gameId: 'mock-turtles',
    definition:
      'The number of 1 bits in a binary number. For example, 13 is 1101, so its popcount is 3.',
  },
  {
    id: 'surreal-number',
    term: 'surreal number',
    pattern: /\bsurreal\b/i,
    gameId: 'hackenbush-br',
    definition:
      'Conway’s number system built from {Left options | Right options}, including 0, 1/2, 2, and −3. Every surreal number is a game, but not every game is a number.',
  },
  {
    id: 'dyadic-rational',
    term: 'dyadic rational',
    pattern: /\bdyadic\b/i,
    gameId: 'hackenbush-br',
    definition:
      'A fraction whose bottom number is a power of 2, such as 1/2, 3/4, or −5/8. Blue-Red Hackenbush stalks always have these values.',
  },
  {
    id: 'infinitesimal',
    term: 'infinitesimal',
    pattern: /\binfinitesimal\b/i,
    gameId: 'hackenbush-hotchpotch',
    definition:
      'A game that is positive but smaller than every positive ordinary number. ↑ is infinitesimal, and so is 1/1000 in a different way.',
  },
  {
    id: 'canonical-form',
    term: 'canonical form',
    pattern: /\bcanonical\b/i,
    gameId: 'domineering',
    definition:
      'The unique simplest version of a game, after removing options that are never useful and bypassing moves whose reply undoes the move.',
  },
  {
    id: 'thermograph',
    term: 'thermograph',
    pattern: /\bthermograph\b/i,
    gameId: 'snort',
    definition:
      'A picture of how a game cools: the Left and Right values at each temperature, meeting at the mean value.',
  },
  {
    id: 'temperature',
    term: 'temperature',
    pattern: /\btemperature\b/i,
    gameId: 'domineering',
    definition:
      'A measure of how urgent a component is: half the gap between its two options. A “hot” game has a large temperature.',
  },
  {
    id: 'mean-value',
    term: 'mean value',
    pattern: /\bmean value\b|\bMean\s*[−-]?\d|\bm\(G\)/,
    gameId: 'domineering',
    definition:
      'The average value left after a component cools: for a switch {a | b} it is (a + b)/2.',
  },
  {
    id: 'mast',
    term: 'mast',
    pattern: /\bmast\b/i,
    gameId: 'hot-switches',
    definition:
      'The vertical part of a thermograph where the Left and Right cooled values meet. Its height is the temperature and its position is the mean.',
  },
  {
    id: 'genus',
    term: 'genus',
    pattern: /\bgenus\b/i,
    gameId: 'misere-nim-lab',
    definition:
      'A misère-play summary written g^{g₀ g₁ …}: the base is the normal-play Grundy value, and the exponents record values after adding 0, 1, … extra heaps of size 1.',
  },
  {
    id: 'tame-wild',
    term: 'tame / wild',
    pattern: /\btame\b|\bwild\b/i,
    gameId: 'misere-nim-lab',
    definition:
      'A misère game is tame if its genus pattern repeats simply, and wild if it needs a more complicated description of its misère behavior.',
  },
  {
    id: 'invariant',
    term: 'invariant',
    pattern: /\binvariant\b/i,
    gameId: 'cram',
    definition:
      'A quantity that cannot change under the allowed moves. If two positions differ in an invariant, no sequence of moves can turn one into the other.',
  },
  {
    id: 'isomorphic',
    term: 'isomorphic',
    pattern: /isomorph/i,
    gameId: 'dawsons-chess',
    definition:
      'Having exactly the same structure, possibly with different names or drawings. Isomorphic games have equal values.',
  },
  {
    id: 'hamiltonian',
    term: 'Hamiltonian path',
    pattern: /Hamiltonian/,
    gameId: 'hanoi-and-rings',
    definition: 'A path through a graph that visits every vertex exactly once.',
  },
  {
    id: 'euler-formula',
    term: 'Euler’s formula',
    pattern: /\bEuler\b/,
    gameId: 'brussels-sprouts',
    definition:
      'For a connected planar drawing, V − E + F = 2, where V counts vertices, E counts edges, and F counts regions including the outside.',
  },
  {
    id: 'planar-graph',
    term: 'planar graph',
    pattern: /\bplanar\b/i,
    gameId: 'rims-and-rayles',
    definition: 'A graph that can be drawn on a flat page without edges crossing.',
  },
  {
    id: 'fibonacci',
    term: 'Fibonacci numbers',
    pattern: /Fibonacci/,
    gameId: 'peg-solitaire',
    definition:
      'The sequence 1, 1, 2, 3, 5, 8, … where each number is the sum of the previous two.',
  },
  {
    id: 'golden-ratio',
    term: 'golden ratio',
    pattern: /golden ratio/i,
    gameId: 'wythoffs-nim',
    definition:
      'The number φ = (1 + √5)/2 ≈ 1.618, which satisfies φ² = φ + 1. Its reciprocal 1/φ ≈ 0.618 often appears in game values.',
  },
  {
    id: 'misere',
    term: 'misère',
    pattern: /\bmisère\b/i,
    gameId: 'misere-nim-lab',
    definition:
      'A play convention where the player who makes the last move loses, instead of winning as in normal play.',
  },
  {
    id: 'normal-play',
    term: 'normal play',
    pattern: /normal[- ]play/i,
    gameId: 'poker-nim',
    definition:
      'The usual convention: the player who makes the last move wins, and a player with no legal move loses.',
  },
  {
    id: 'coprime',
    term: 'coprime',
    pattern: /coprime|relatively prime/i,
    gameId: 'dim-and-prim',
    definition:
      'Two whole numbers are coprime when their only common positive divisor is 1, like 8 and 9.',
  },
  {
    id: 'recursion',
    term: 'recursion',
    pattern: /\brecursi/i,
    gameId: 'wythoffs-nim',
    definition:
      'Defining something in terms of smaller versions of itself, with a stopping case for the smallest version.',
  },
  {
    id: 'congruent',
    term: 'congruent',
    pattern: /congruen/i,
    gameId: 'welters-game',
    definition:
      'a ≡ b (mod n) means a and b leave the same remainder when divided by n. Congruent numbers differ by a multiple of n.',
  },
  {
    id: 'ultimately-periodic',
    term: 'ultimately periodic',
    pattern: /\bperiodic\b/i,
    gameId: 'subtraction-games',
    definition:
      'Eventually repeating the same block forever. Many subtraction games have Grundy sequences that become periodic.',
  },
  {
    id: 'strategy-stealing',
    term: 'strategy stealing',
    pattern: /strategy[- ]stealing/i,
    gameId: 'tic-tac-toe-mnk',
    definition:
      'A proof that the first player wins: suppose the second player had a winning strategy, then the first player makes any move and pretends to be the second player. An extra move never hurts in these games, so this is a contradiction.',
  },
  {
    id: 'zugzwang',
    term: 'zugzwang',
    pattern: /zugzwang/i,
    gameId: 'hex-and-bridgit',
    definition:
      'A situation where every move makes your position worse, but you are forced to move.',
  },
  {
    id: 'dominated-option',
    term: 'dominated option',
    pattern: /\bdominated\b/i,
    gameId: 'seating-couples',
    definition:
      'An option that is never better than another option available to the same player, so it can be removed without changing the game.',
  },
  {
    id: 'reversible-option',
    term: 'reversible option',
    pattern: /\breversible\b/i,
    gameId: 'seating-couples',
    definition:
      'An option where the opponent’s best reply leads to a position at least as good as the original game. It can be replaced by the options of that reply.',
  },
  {
    id: 'fuzzy',
    term: 'fuzzy',
    pattern: /\bfuzzy\b/i,
    gameId: 'toads-and-frogs',
    definition:
      'Two games are fuzzy, written G || H, when neither is at least as good as the other. Then the first player wins G − H.',
  },
  {
    id: 'tempo',
    term: 'tempo',
    pattern: /\btempo\b/i,
    gameId: 'ski-jumps',
    definition:
      'A move that changes whose turn it is without changing the strategic situation, like a free pass.',
  },
  {
    id: 'frobenius-number',
    term: 'Frobenius number',
    pattern: /Frobenius/,
    gameId: 'sylver-coinage',
    definition:
      'For a collection of coin values, the largest amount that cannot be made exactly. In Sylver Coinage, choosing 1 ends the game.',
  },
  {
    id: 'gray-code',
    term: 'Gray code',
    pattern: /Gray code/i,
    gameId: 'hanoi-and-rings',
    definition:
      'An ordering of binary numbers where consecutive numbers differ in exactly one bit. The Tower of Hanoi disk moves follow it.',
  },
  {
    id: 'commutator',
    term: 'commutator',
    pattern: /commutator/i,
    gameId: 'rubiks-cube',
    definition:
      'A move sequence such as A B A⁻¹ B⁻¹ that measures how two moves fail to commute. Cube solvers use them to move a few pieces while restoring the rest.',
  },
  {
    id: 'permutation-parity',
    term: 'permutation parity',
    pattern: /\bpermutation/i,
    gameId: 'fifteen-puzzle',
    definition:
      'Whether a rearrangement needs an even or odd number of swaps. One swap flips the parity, which is why some 15-puzzle positions are impossible.',
  },
  {
    id: 'inversion',
    term: 'inversion',
    pattern: /\binversions?\b/i,
    gameId: 'cram',
    definition:
      'A pair of entries that are out of order in a sequence. The 15-puzzle’s solvability check counts them.',
  },
  {
    id: 'orthogonal',
    term: 'orthogonal',
    pattern: /\borthogonal\b/i,
    gameId: 'quadraphage',
    definition:
      'At right angles: horizontal versus vertical. An orthogonal move changes one coordinate and leaves the other alone.',
  },
  {
    id: 'convex',
    term: 'convex',
    pattern: /\bconvex\b/i,
    gameId: 'soma-cube',
    definition:
      'A shape with no dents: the straight line between any two of its points stays inside it.',
  },
  {
    id: 'np-hard',
    term: 'NP-hard',
    pattern: /NP[-\s](?:hard|complete)/i,
    gameId: 'phutball',
    definition:
      'At least as hard as every problem whose answer can be checked quickly. No fast (polynomial-time) algorithm is known for such problems.',
  },
  {
    id: 'pspace',
    term: 'PSPACE',
    pattern: /PSPACE/,
    gameId: 'phutball',
    definition:
      'Problems solvable using an amount of memory that grows like a polynomial in the input size, possibly with enormous running time. Many games are complete for this class.',
  },
  {
    id: 'turing-complete',
    term: 'Turing-complete',
    pattern: /Turing[- ]complete/i,
    gameId: 'game-of-life',
    definition:
      'Powerful enough to simulate any computer program. Conway’s Game of Life is Turing-complete.',
  },
  {
    id: 'proof-by-induction',
    term: 'proof by induction',
    pattern: /\binduction\b/i,
    gameId: 'dim-and-prim',
    definition:
      'A proof method: prove the first case, then prove that whenever a case is true the next case is also true.',
  },
  {
    id: 'proof-by-contradiction',
    term: 'proof by contradiction',
    pattern: /\bcontradiction\b/i,
    gameId: 'wythoffs-nim',
    definition:
      'Assume the opposite of what you want to prove, derive an impossible consequence, and conclude that the assumption was false.',
  },
  {
    id: 'lemma',
    term: 'lemma',
    pattern: /\blemma\b/i,
    gameId: 'sylver-coinage',
    definition: 'A small theorem proved as a stepping stone to a larger result.',
  },
  {
    id: 'fixed-point',
    term: 'fixed point',
    pattern: /fixed point/i,
    gameId: 'infinite-hackenbush',
    definition:
      'A value that does not change when an operation is applied: G is a fixed point of G = {0 | G}.',
  },
  {
    id: 'geometric-series',
    term: 'geometric series',
    pattern: /geometric (?:series|sum)/i,
    gameId: 'conways-soldiers',
    definition:
      'A sum whose terms are multiplied by the same factor each time: a + ar + ar² + … = a/(1 − r) when |r| < 1.',
  },
  {
    id: 'misere-quotient',
    term: 'misère quotient',
    pattern: /quotient/i,
    gameId: 'misere-nim-lab',
    definition:
      'A smaller summary of a misère game formed by grouping positions that behave identically when added to any other position.',
  },
  {
    id: 'finite-field',
    term: 'finite field',
    pattern: /finite field/i,
    gameId: 'acrostic-and-tartans',
    definition:
      'A number system with finitely many elements where you can add, subtract, multiply, and divide (except by 0). Nimbers below 2^(2^k) form one.',
  },
  {
    id: 'fermat-2-power',
    term: 'Fermat 2-power',
    pattern: /Fermat/,
    gameId: 'acrostic-and-tartans',
    definition:
      'A number of the form 2^(2^k), such as 2, 4, 16, or 256. Nim-multiplication is easiest to build starting from these.',
  },
  {
    id: 'sprague-grundy-theorem',
    term: 'Sprague–Grundy Theorem',
    pattern: /Sprague/,
    gameId: 'subtraction-games',
    definition:
      'Every impartial game is equivalent to a Nim heap *n, where n is its Grundy value. Sums of games then combine by nim-sum.',
  },
  {
    id: 'boutons-theorem',
    term: 'Bouton’s Theorem',
    pattern: /Bouton/,
    gameId: 'nim',
    definition: 'A Nim position is losing exactly when the nim-sum of its heap sizes is 0.',
  },
  {
    id: 'simplicity-rule',
    term: 'Conway’s Simplicity Rule',
    pattern: /Simplicity Rule/,
    gameId: 'hackenbush-br',
    definition:
      'The value of {L | R} is the simplest number strictly greater than every Left option and strictly smaller than every Right option.',
  },
  {
    id: 'berlekamps-rule',
    term: 'Berlekamp’s Rule',
    pattern: /Berlekamp/,
    gameId: 'hackenbush-br',
    definition:
      'For Blue-Red Hackenbush, the base edge is worth ±1; after the first color change, the k-th edge above it is worth ±1/2^k.',
  },
  {
    id: 'bitwise',
    term: 'bitwise',
    pattern: /\bbitwise\b/i,
    gameId: 'nim',
    definition:
      'Working on the individual binary digits of numbers at the same time, as XOR does.',
  },
  {
    id: 'thermostrat',
    term: 'thermostrat',
    pattern: /thermostrat/i,
    gameId: 'hot-switches',
    definition:
      'The strategy of always moving in a component with the highest temperature.',
  },
  {
    id: 'pharisee',
    term: 'pharisee',
    pattern: /pharisee/i,
    gameId: 'sprouts',
    definition:
      'In Sprouts, a spot with exactly one remaining life that is cut off from the other spots. It cannot be used to make a self-loop.',
  },
  {
    id: 'loony',
    term: 'loony',
    pattern: /\bloony\b/i,
    gameId: 'baked-alaska',
    definition:
      'A move that wins immediately, or a position where one player has such a move. In misère play, taking the whole heap can be loony.',
  },
  {
    id: 'iff',
    term: 'iff',
    pattern: /\biff\b/,
    gameId: 'all-the-kings-horses',
    definition:
      'Short for “if and only if”. A iff B means A and B are either both true or both false.',
  },
  {
    id: 'monotone',
    term: 'monotone',
    pattern: /monoton/i,
    gameId: 'northcotts-game',
    definition:
      'Always moving in one direction as you go along a sequence: never decreasing, or never increasing.',
  },
  {
    id: 'topology',
    term: 'topology',
    pattern: /topolog/i,
    gameId: 'rims-and-rayles',
    definition:
      'The study of properties that survive stretching and bending without cutting or gluing. Only how things connect matters.',
  },
  {
    id: 'orientation',
    term: 'orientation',
    pattern: /\borientation\b/i,
    gameId: 'cram',
    definition:
      'The direction in which a shape is placed or points: horizontal versus vertical for a domino, or the direction of an arrow on an edge.',
  },
  {
    id: 'dual-graph',
    term: 'dual graph',
    pattern: /dual graph/i,
    gameId: 'dots-and-boxes',
    definition:
      'A graph built from a drawing: each region becomes a vertex, and two regions that share a border become connected by an edge.',
  },
  {
    id: 'bipartite',
    term: 'bipartite',
    pattern: /\bbipartite\b/i,
    gameId: 'fifteen-puzzle',
    definition:
      'A graph whose vertices can be split into two groups so every edge joins one group to the other. A checkerboard is bipartite.',
  },
  {
    id: 'spanning-tree',
    term: 'spanning tree',
    pattern: /spanning tree/i,
    gameId: 'hex-and-bridgit',
    definition:
      'A tree made from a connected graph’s edges that still reaches every vertex, with no loops.',
  },
  {
    id: 'adjacency',
    term: 'adjacency',
    pattern: /\badjacency\b/i,
    gameId: 'seating-boys-girls',
    definition: 'Being next to each other. Adjacent vertices in a graph are joined by an edge.',
  },
  {
    id: 'degree',
    term: 'degree',
    pattern: /\bdegree\b/i,
    gameId: 'col',
    definition: 'For a vertex of a graph, the number of edges that touch it.',
  },
  {
    id: 'gcd',
    term: 'gcd',
    pattern: /\bgcd\b/i,
    gameId: 'dim-and-prim',
    definition:
      'Greatest common divisor: the largest whole number that divides both numbers. gcd(12, 18) = 6.',
  },
  {
    id: 'floor-ceiling',
    term: 'floor / ceiling',
    pattern: /⌊|⌈|floor function|ceiling function/i,
    gameId: 'cutcake',
    definition:
      '⌊x⌋ (floor) rounds down to a whole number and ⌈x⌉ (ceiling) rounds up. For example, ⌊3.7⌋ = 3 and ⌈3.7⌉ = 4.',
  },
  {
    id: 'quadratic',
    term: 'quadratic',
    pattern: /\bquadratic\b/i,
    gameId: 'wythoffs-nim',
    definition:
      'An expression or equation with a squared term, like ax² + bx + c = 0. Its solutions come from the quadratic formula.',
  },
  {
    id: 'recurrence',
    term: 'recurrence',
    pattern: /\brecurrence\b/i,
    gameId: 'hanoi-and-rings',
    definition:
      'A formula that defines each term of a sequence using earlier terms, like T(n) = 2T(n−1) + 1.',
  },
  {
    id: 'cyclic-shift',
    term: 'cyclic shift',
    pattern: /cyclic shift/i,
    gameId: 'fifteen-puzzle',
    definition:
      'Moving every entry of a list around a circle by the same amount, so entries that fall off the end wrap to the front.',
  },
];

/**
 * Glossary terms whose FIRST appearance in this analysis track is `step`.
 * `currentText` is what the reader can see right now, so a term hidden inside
 * a not-yet-revealed explanation is not spoiled early.
 */
export function glossaryTermsForStep(
  step: TutorialStep,
  steps: TutorialStep[],
  currentText: string = tutorialStepText(step)
): GlossaryEntry[] {
  const stepIdx = steps.findIndex((s) => s.id === step.id);
  if (stepIdx === -1) return [];
  const out: GlossaryEntry[] = [];
  for (const entry of GLOSSARY) {
    if (!entry.pattern.test(currentText)) continue;
    const firstIdx = steps.findIndex((s) => entry.pattern.test(tutorialStepText(s)));
    if (firstIdx === stepIdx) out.push(entry);
  }
  return out;
}
