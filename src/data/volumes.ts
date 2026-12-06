import { ChapterMeta, VolumeMeta } from '../types/game';

export const VOLUMES: VolumeMeta[] = [
  {
    id: 1,
    title: 'Volume 1: Spade-Work',
    subtitle: 'Partizan Games, Surreal Numbers, Nimbers & Thermography',
    partLabel: 'Chapters 1–8',
    description:
      'Builds the core foundation of Combinatorial Game Theory from Blue-Red Hackenbush and Toads-and-Frogs up through Conway’s Simplicity Rule, Sprague-Grundy theory, Temperature, and Atomic Weights.',
    accentColor: '#2563eb',
  },
  {
    id: 2,
    title: 'Volume 2: A Change of Heart',
    subtitle: 'Joins, Selective Unions, Loopy Graphs & Misère Play',
    partLabel: 'Chapters 9–13',
    description:
      'Bends the normal-play disjunctive sum rules: players move in every component (joins), any subset (unions), allow cycles (loopy games), or strive to make the last move lose (misère genus theory).',
    accentColor: '#7c3aed',
  },
  {
    id: 3,
    title: 'Volume 3: Games in Clubs',
    subtitle: 'Coin-Turning, Chips & Strips, Pencil-and-Paper & Board Classics',
    partLabel: 'Chapters 14–22',
    description:
      'Applies CGT to classic recreational, coin, strip, and parlor games—from Turning Turtles and Welter’s Game to Dots-and-Boxes, Sprouts, Sylver Coinage, Fox & Geese, and Phutball.',
    accentColor: '#059669',
  },
  {
    id: 4,
    title: 'Volume 4: A Diamond of a Find',
    subtitle: 'Solitaire, Mechanical Puzzles & Conway’s Game of Life',
    partLabel: 'Chapters 23–25',
    description:
      'Turns mathematical elegance onto one-player challenges and cellular automata: Peg Solitaire Pagoda invariants, Conway’s Soldiers, the 15-Puzzle, Rubik’s Cube commutators, Soma Cube, and Life.',
    accentColor: '#d97706',
  },
];

export const CHAPTERS: ChapterMeta[] = [
  {
    number: 1,
    volumeId: 1,
    title: 'Whose Game?',
    summary:
      'Introduces Left vs. Right options, normal-play outcomes, Tweedledum-Tweedledee pairing, and fractional moves.',
    keyIdeas: ['{L | R} notation', 'Outcome classes L, R, N, P', 'Half & quarter moves'],
  },
  {
    number: 2,
    volumeId: 1,
    title: 'Finding the Correct Number is Simplicity Itself',
    summary:
      'Conway’s Simplicity Rule identifies dyadic rationals inside games, alongside switches, stars, and map-coloring games.',
    keyIdeas: ['Simplicity Rule', 'Dyadic rationals', 'Star (*) & Switches'],
  },
  {
    number: 3,
    volumeId: 1,
    title: 'Some Harder Games and How to Make Them Easier',
    summary:
      'Proves every short game has a unique canonical form via deleting dominated options and bypassing reversible moves.',
    keyIdeas: ['Dominated options', 'Reversible moves', 'Canonical form theorem'],
  },
  {
    number: 4,
    volumeId: 1,
    title: 'Taking and Breaking',
    summary:
      'Classifies impartial heap-splitting games using Guy-Smith octal notation and computes periodic nim-sequences.',
    keyIdeas: ['Octal notation', 'Mex & Sprague-Grundy', 'Periodicity'],
  },
  {
    number: 5,
    volumeId: 1,
    title: 'Numbers, Nimbers and Numberless Wonders',
    summary:
      'Unifies Green Hackenbush cycles (Fusion), trees (Colon), Hotchpotch, and Queen-move Wythoff sequences.',
    keyIdeas: ['Colon Principle', 'Fusion Principle', 'Golden ratio Beatty pairs'],
  },
  {
    number: 6,
    volumeId: 1,
    title: 'The Heat of Battle',
    summary:
      'Measures urgency with thermographs, mean values, cooling operators, and thermostatic strategy.',
    keyIdeas: ['Thermographs', 'Mean & Temperature', 'Cooling & Heating'],
  },
  {
    number: 7,
    volumeId: 1,
    title: 'Hackenbush',
    summary:
      'Analyzes flower gardens, jungles, and mixed-color Hackenbush structures yielding subtle combinations of numbers and infinitesimals.',
    keyIdeas: ['Flower Gardens', 'Ordinal sums', 'Redwood beds'],
  },
  {
    number: 8,
    volumeId: 1,
    title: "It's a Small Small Small Small World",
    summary:
      'Explores all-small games (ups, downs, stars, tinies, minies) through Atomic Weight Theory.',
    keyIdeas: ['↑ and ↓', 'Tiny +_x & Miny -_x', 'Atomic weights'],
  },
  {
    number: 9,
    volumeId: 2,
    title: "If You Can't Beat 'Em, Join 'Em!",
    summary:
      'Solves conjunctive sums ("joins"), where players must move in every active component simultaneously, using Steinhaus remoteness.',
    keyIdeas: ['Conjunctive join', 'Remoteness function', 'Moore’s Nim_k'],
  },
  {
    number: 10,
    volumeId: 2,
    title: 'Hot Battles Followed by Cold Wars',
    summary:
      'Covers selective unions ("move in any non-empty subset"), suspense numbers, and deep thermographic interactions.',
    keyIdeas: ['Selective union', 'Suspense numbers', 'Overheating'],
  },
  {
    number: 11,
    volumeId: 2,
    title: 'Games Infinite and Indefinite',
    summary:
      'Studies loopy partizan games with draws/cycles, introducing sidling, on, off, over, under, and infinite Hackenbush.',
    keyIdeas: ['Loopy values', 'On / Off / Dud', 'Sidling algorithm'],
  },
  {
    number: 12,
    volumeId: 2,
    title: 'Games Eternal — Games Entailed',
    summary:
      'Applies C.A.B. Smith’s impartial loopy theory (remoteness + draws) and explores entailing / loopy traps.',
    keyIdeas: ['C.A.B. Smith theory', 'Cycle detection', 'Moon / loopy losses'],
  },
  {
    number: 13,
    volumeId: 2,
    title: 'Survival in the Lost World',
    summary:
      'Demystifies misère impartial games using tame vs. wild classification, genus exponents, and the Noah’s Ark theorem.',
    keyIdeas: ['Misère Nim', 'Tame vs Wild', 'Genus notation'],
  },
  {
    number: 14,
    volumeId: 3,
    title: 'Turn and Turn About',
    summary:
      'Connects coin-turning games to binary error-correcting codes (Hamming, Golay M24) and Conway’s Nim-multiplication field.',
    keyIdeas: ['Mock Turtle Theorem', 'Golay Code M24', 'Nim-multiplication ⊗'],
  },
  {
    number: 15,
    volumeId: 3,
    title: 'Chips and Strips',
    summary:
      'Transforms coin-sliding games on strips into Nim, Welter’s mating rule, and divisor/coprime take-away rules.',
    keyIdeas: ['Welter’s function', 'Bogus Nim heaps', 'Staircase & Divisor Nim'],
  },
  {
    number: 16,
    volumeId: 3,
    title: 'Dots-and-Boxes',
    summary:
      'Reveals why master Dots-and-Boxes hinges on double-dealing sacrifices, chain parity, and the Long-Chain Rule.',
    keyIdeas: ['Long-Chain Rule', 'Double-dealing', 'Nimstring duality'],
  },
  {
    number: 17,
    volumeId: 3,
    title: 'Spots and Sprouts',
    summary:
      'Analyzes topological planar curve games using spot lives, pharisees, and Euler’s planar graph formula.',
    keyIdeas: ['Lives 3n - m', 'Planar boundaries', 'Brussels Sprouts 5n - 2'],
  },
  {
    number: 18,
    volumeId: 3,
    title: 'The Emperor and His Money',
    summary:
      'Explores Sylver Coinage and Chicken McNugget / Frobenius semigroups, where almost all numbers rapidly vanish.',
    keyIdeas: ['Frobenius numbers', 'Sylver openings', 'Finite endgame trees'],
  },
  {
    number: 19,
    volumeId: 3,
    title: 'The King and the Consumer',
    summary:
      'Studies board-eating pursuit games—Quadraphage, Chessgo, and Conway’s Angel & Devil problem.',
    keyIdeas: ['Quadraphage trapping', 'Angel power k', 'Boundary escape strategies'],
  },
  {
    number: 20,
    volumeId: 3,
    title: 'Fox and Geese',
    summary:
      'Evaluates the asymmetric hunt on a checkerboard using loopy partizan values and Fox-value numbers.',
    keyIdeas: ['Fox values', 'Defensive wall parity', 'Loopy escape'],
  },
  {
    number: 21,
    volumeId: 3,
    title: 'Hare and Hounds',
    summary:
      'Solves the classic 3-against-1 French Military Game via opposition numbers and board symmetry.',
    keyIdeas: ['Opposition parity', 'Corner traps', 'Complete 11-node solution'],
  },
  {
    number: 22,
    volumeId: 3,
    title: 'Lines and Squares',
    summary:
      'Covers alignment and connection games using pairing strategies, strategy-stealing proofs, and Shannon switching.',
    keyIdeas: ['Strategy stealing', 'Pairing strategies', 'Phutball & Hex'],
  },
  {
    number: 23,
    volumeId: 4,
    title: 'Purging Pegs Properly',
    summary:
      'Proves solvability limits in Peg Solitaire and Conway’s Soldiers using Reiss classes and Golden Ratio Pagoda weights.',
    keyIdeas: ['Reiss 3-color classes', 'Pagoda functions', 'Golden ratio σ = (√5-1)/2'],
  },
  {
    number: 24,
    volumeId: 4,
    title: 'Pursuing Puzzles Purposefully',
    summary:
      'Applies group commutators, permutation parity, corner coloring, and Gray codes to classic mechanical puzzles.',
    keyIdeas: ['15-Puzzle parity', 'Cube commutators', 'Gray codes & SOMAP'],
  },
  {
    number: 25,
    volumeId: 4,
    title: 'What Is Life?',
    summary:
      'Explores Conway’s cellular automaton, gliders, methuselahs, Gosper’s Glider Gun, and universal Turing computation.',
    keyIdeas: ['B3/S23 rules', 'Glider streams', 'Logic gates & universality'],
  },
];
