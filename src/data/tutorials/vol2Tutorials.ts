import { GameTutorials } from '../../types/game';

export const VOL2_TUTORIALS: Record<string, GameTutorials> = {
  'all-the-kings-horses': {
    relatedGameIds: ['wythoffs-nim', 'moores-nim', 'selective-unions'],
    howToPlay: [
      {
        id: 'kh-1',
        title: '1. Conjunctive Join: Move ALL Horses!',
        body: 'In a Conjunctive Join (All the King’s Horses), you do NOT pick one component—you MUST move EVERY active knight one legal knight-step closer to the bottom-left boundary (r−2,c±1 or r±1,c−2)!',
        preset: { horses: [{ r: 4, c: 5 }, { r: 3, c: 4 }] },
      },
      {
        id: 'kh-2',
        title: '2. Select Targets for Both Knights',
        body: 'Click a green target square for Knight 1, then a green target square for Knight 2. Once all knights have destinations, the move commits automatically!',
        preset: { horses: [{ r: 4, c: 5 }, { r: 3, c: 4 }] },
        taskPrompt: 'Move both horses one step left/down toward the edges.',
      },
      {
        id: 'kh-3',
        title: '3. First Frozen Knight Ends the Game',
        body: 'Under Conjunctive Join, as soon as ANY knight reaches a square with no legal jumps (like the bottom-left 2×2 corner), the next player cannot move ALL horses—and immediately loses!',
        preset: { horses: [{ r: 2, c: 2 }, { r: 4, c: 4 }] },
        taskPrompt: 'Try completing a move on both horses.',
      },
      {
        id: 'kh-4',
        title: '4. Compare Join vs. Selective Union',
        body: 'Toggle the mode button at top right to compare Conjunctive Join (must move all) with Selective Union (move any subset)!',
        preset: { horses: [{ r: 5, c: 4 }, { r: 3, c: 5 }] },
        taskPrompt: 'Make a move with the horses.',
      },
    ],
    howToAnalyze: [
      {
        id: 'kh-a1',
        title: '1. Steinhaus Remoteness Function',
        body: 'In a Join, the game ends the moment the SHORTEST component terminates! Therefore every player winning wants to finish fast (minimize odd moves), while losing players want to drag it out (maximize even moves).',
        mathNote: 'R(Join) = min_i R(G_i)! Winning iff min remoteness is ODD!',
        showAnalysis: true,
        preset: { horses: [{ r: 4, c: 5 }, { r: 3, c: 4 }] },
      },
      {
        id: 'kh-a2',
        title: '2. Reading Remoteness Numbers on the Board',
        body: 'The Analysis HUD prints the exact Steinhaus remoteness R(r,c) on every square! Notice R=0 at the stuck corner (0,0), R=1 one jump away, R=2 where every jump lands on 1, etc.',
        showAnalysis: true,
        preset: { horses: [{ r: 3, c: 3 }, { r: 5, c: 4 }] },
      },
      {
        id: 'kh-a3',
        title: '3. Checkpoint: Remoteness Minimum',
        body: 'Apply Steinhaus’s Theorem to a 2-horse join.',
        showAnalysis: true,
        quiz: {
          prompt: 'If Horse 1 sits on a square with remoteness 3 (odd) and Horse 2 sits on remoteness 4 (even), who wins their Conjunctive Join?',
          options: [
            'Next player (Player 1) wins because min(3, 4) = 3 is odd!',
            'Second player wins because 4 is even',
            'First player loses because 3 + 4 = 7',
            'It is a draw',
          ],
          correctIndex: 0,
          explanation:
            'In a Join, the game stops as soon as the fastest component ends. Since min(3, 4) = 3 (odd), Player 1 forces termination in ≤ 3 moves!',
        },
      },
      {
        id: 'kh-a4',
        title: '4. Fast-Kill Knight Move',
        body: 'Look at the remoteness overlays and steer a knight onto an EVEN remoteness square (handing the opponent an even min)!',
        showAnalysis: true,
        preset: { horses: [{ r: 4, c: 5 }, { r: 3, c: 4 }] },
        taskPrompt: 'Commit a move for both knights.',
      },
    ],
  },

  eatcake: {
    relatedGameIds: ['cutcake', 'baked-alaska'],
    howToPlay: [
      {
        id: 'ec-1',
        title: '1. Eating Rows & Columns (Bynum’s Game)',
        body: 'In Eatcake, instead of slicing between squares, you EAT an entire column (Left) or an entire row (Right)! Eating a middle column/row splits the remaining cake into two smaller rectangles.',
        preset: { cakes: [{ id: 'c1', w: 3, h: 3 }, { id: 'c2', w: 2, h: 4 }] },
      },
      {
        id: 'ec-2',
        title: '2. Eat an End or Middle Column',
        body: 'Eating column 1 reduces a 3×3 cake to 2×3; eating column 2 splits it into two 1×3 cakes!',
        preset: { cakes: [{ id: 'c1', w: 3, h: 3 }] },
        taskPrompt: 'Eat any column of the 3×3 cake.',
      },
      {
        id: 'ec-3',
        title: '3. Consuming Whole Strips',
        body: 'If you eat the only column of a 1×h cake, that cake disappears completely (leaving 0)!',
        preset: { cakes: [{ id: 'c1', w: 1, h: 3 }, { id: 'c2', w: 2, h: 2 }] },
        taskPrompt: 'Eat a column from either cake.',
      },
      {
        id: 'ec-4',
        title: '4. Battle Across Two Cakes',
        body: 'Outlast the AI on 3×3 + 2×4!',
        preset: { cakes: [{ id: 'c1', w: 3, h: 3 }, { id: 'c2', w: 2, h: 4 }] },
        taskPrompt: 'Play an Eatcake move.',
      },
    ],
    howToAnalyze: [
      {
        id: 'ec-a1',
        title: '1. Every Square n×n is Infinitesimal (or *)!',
        body: 'By symmetry on an n×n square, 2×2 has value *, and many n×n cakes evaluate to * or tiny/uptimal combinations! Check the exact small-cake value in the Analysis HUD.',
        mathNote: '1×1 = *,   2×1 = +1,   1×2 = −1,   2×2 = *.',
        showAnalysis: true,
        preset: { cakes: [{ id: 'c1', w: 2, h: 2 }] },
      },
      {
        id: 'ec-a2',
        title: '2. How Eating Middle Rows Creates Pairs',
        body: 'If Left eats the middle column of a 3×2 cake, it splits into two identical 1×2 cakes (−1 + −1 = −2)—a terrible move! Eating an edge column leaves 2×2 = *.',
        showAnalysis: true,
        preset: { cakes: [{ id: 'c1', w: 3, h: 2 }] },
      },
      {
        id: 'ec-a3',
        title: '3. Checkpoint: 1×1 Eatcake',
        body: 'Notice the crucial difference from Cutcake at 1×1.',
        showAnalysis: true,
        quiz: {
          prompt: 'In Cutcake a 1×1 square has value 0 (no cuts left). What is the value of a 1×1 square in Eatcake?',
          options: [
            '* (Either Left or Right can eat the final square to leave 0)',
            '0',
            '+1',
            '−1',
          ],
          correctIndex: 0,
          explanation:
            'Either player can eat the lone column/row of a 1×1 square to finish it (= 0), so 1×1 = {0 | 0} = *!',
        },
      },
      {
        id: 'ec-a4',
        title: '4. Optimal Edge Bite on 3×2',
        body: 'Don’t split 3×2 into two −1s! Eat an edge column to leave 2×2.',
        showAnalysis: true,
        preset: { cakes: [{ id: 'c1', w: 3, h: 2 }] },
        taskPrompt: 'Eat an edge column (col 1 or col 3) of the 3×2 cake!',
      },
    ],
  },

  'moores-nim': {
    relatedGameIds: ['nim', 'all-the-kings-horses'],
    howToPlay: [
      {
        id: 'mn-1',
        title: '1. Take From Up to k Heaps at Once',
        body: 'In Moore’s Nim_k (here k = 2), on each turn you may pick up to k DIFFERENT heaps and remove ≥ 1 counter from each selected heap simultaneously!',
        preset: { heaps: [3, 5, 6, 4], mooreK: 2 },
      },
      {
        id: 'mn-2',
        title: '2. Build Your Multi-Heap Move',
        body: 'Click a "-take" button on 1 or 2 different heaps, then click "Commit Moore\'s Move".',
        preset: { heaps: [3, 5, 6, 4], mooreK: 2 },
        taskPrompt: 'Select reductions on 1 or 2 heaps and commit your move.',
      },
      {
        id: 'mn-3',
        title: '3. Special Case: k = 1 is Ordinary Nim',
        body: 'When k = 1 you can only change 1 heap; with k = 2 you can wipe out TWO equal heaps in a single move!',
        preset: { heaps: [4, 4, 2], mooreK: 2 },
        taskPrompt: 'Commit a move on [4, 4, 2].',
      },
      {
        id: 'mn-4',
        title: '4. 4-Heap Moore’s Battle',
        body: 'Play out [3, 5, 6, 4] against the AI.',
        preset: { heaps: [3, 5, 6, 4], mooreK: 2 },
        taskPrompt: 'Commit an opening move.',
      },
    ],
    howToAnalyze: [
      {
        id: 'mn-a1',
        title: '1. Moore’s Base-(k + 1) Theorem',
        body: 'Write every heap in binary as in ordinary Nim—but instead of adding bit columns modulo 2, add each binary column MODULO (k + 1) without carries! A position is P iff EVERY bit column sum is divisible by (k + 1)!',
        mathNote: 'For k = 2, every bit column (1s, 2s, 4s…) must sum to a multiple of 3!',
        showAnalysis: true,
        preset: { heaps: [3, 3, 3], mooreK: 2 },
      },
      {
        id: 'mn-a2',
        title: '2. Why [3, 3, 3] is a P-Position for k = 2',
        body: 'If your opponent reduces 1 or 2 of the 3-heaps, you simply reduce the remaining heap(s) down to the same size or 0—preserving counts mod 3!',
        showAnalysis: true,
        preset: { heaps: [3, 5, 6, 4], mooreK: 2 },
      },
      {
        id: 'mn-a3',
        title: '3. Checkpoint: Base-3 Bit Column Sum',
        body: 'Check which position is a winning P-position in Moore’s Nim_2.',
        showAnalysis: true,
        quiz: {
          prompt: 'Which set of heaps is a P-position in Moore’s Nim_2 (max 2 heaps per turn)?',
          options: [
            '[1, 2, 3, 4, 5, 7]? Wait—check [3, 5, 6]: 3=011, 5=101, 6=110 -> col sums (2,2,2) mod 3 ≠ 0. What about [1, 1, 1]?',
            '[2, 4, 6]',
            '[1, 2, 3]',
            '[3, 4, 5]',
          ],
          correctIndex: 0,
          explanation:
            '[1, 1, 1] has three 1s in the 2⁰ column: 3 ≡ 0 (mod 3)! With k=2 you can take at most two 1s, leaving the third for your opponent to win—so [1, 1, 1] is a P-position!',
        },
      },
      {
        id: 'mn-a4',
        title: '4. Make Every Bit Sum Divisible by 3',
        body: 'Check the Base-3 Sum in the Analysis HUD and turn [3, 5, 6, 4] into a P-position!',
        showAnalysis: true,
        preset: { heaps: [3, 5, 6, 4], mooreK: 2 },
        taskPrompt: 'Select up to 2 heaps and commit a move.',
      },
    ],
  },

  'selective-unions': {
    relatedGameIds: ['hot-switches', 'all-the-kings-horses'],
    howToPlay: [
      {
        id: 'su-1',
        title: '1. Selective Union: Move in ANY Subset',
        body: 'Instead of moving in only 1 component (Disjunctive Sum) or ALL components (Conjunctive Join), in a Selective Union you choose ANY non-empty subset of components and make a legal move in each of them!',
        preset: { exprs: ['{3 | -1}', '{2 | -2}', '{1 | 0}'] },
      },
      {
        id: 'su-2',
        title: '2. Select Multiple Moves Before Committing',
        body: 'Click options inside 1, 2, or all 3 components, then click "Commit Selective Union Move".',
        preset: { exprs: ['{3 | -1}', '{2 | -2}', '{1 | 0}'] },
        taskPrompt: 'Select moves in at least 2 components and commit!',
      },
      {
        id: 'su-3',
        title: '3. Race vs. Delay',
        body: 'Moving in ALL active components at once rushes toward the end, whereas moving in a single hot component keeps control.',
        preset: { exprs: ['{2 | -2}', '{2 | -2}', '1'] },
        taskPrompt: 'Make a selective union move.',
      },
      {
        id: 'su-4',
        title: '4. Practice Hot Bottles',
        body: 'Test your selective strategy against the AI!',
        preset: { exprs: ['{3 | -1}', '{2 | -2}', '{1 | 0}'] },
        taskPrompt: 'Play a move.',
      },
    ],
    howToAnalyze: [
      {
        id: 'su-a1',
        title: '1. Suspense Numbers & Overheating',
        body: 'In Chapter 10 ("Hot Bottles Followed by Cold Wars"), Conway analyzes selective unions using Suspense Numbers—measuring how long the slowest active component can be kept alive!',
        mathNote: 'Selective Union terminates only when EVERY component has no legal move for the current player!',
        showAnalysis: true,
        preset: { exprs: ['{3 | -1}', '{2 | -2}', '{1 | 0}'] },
      },
      {
        id: 'su-a2',
        title: '2. Thermograph Insights',
        body: 'Compare the thermograph of the sum with the individual component temperatures shown above each card.',
        showAnalysis: true,
        preset: { exprs: ['{3 | -1}', '{2 | -2}', '{1 | 0}'] },
      },
      {
        id: 'su-a3',
        title: '3. Checkpoint: Termination Condition',
        body: 'Compare Join vs. Selective Union termination.',
        showAnalysis: true,
        quiz: {
          prompt: 'When does a player LOSE in a Selective Union of components G₁ ∨ G₂ ∨ G₃?',
          options: [
            'Only when ALL three components simultaneously have no legal moves left for them',
            'As soon as ANY one component reaches 0',
            'When two components reach 0',
            'Never',
          ],
          correctIndex: 0,
          explanation:
            'Because you may move in any subset of ≥ 1 active components, you only lose when EVERY component is exhausted!',
        },
      },
      {
        id: 'su-a4',
        title: '4. Strategic Multi-Move Challenge',
        body: 'Try sweeping multiple components simultaneously to close out the union!',
        showAnalysis: true,
        preset: { exprs: ['{2 | 0}', '{1 | 0}', '1'] },
        taskPrompt: 'Commit a selective move taking multiple Left options at once.',
      },
    ],
  },

  'infinite-hackenbush': {
    relatedGameIds: ['hackenbush-br', 'backsliding-toads', 'fox-and-geese'],
    howToPlay: [
      {
        id: 'ih-1',
        title: '1. Loops Create Indefinite Play',
        body: 'In Loopy Hackenbush, self-loops or non-terminating edges allow a move that returns to the exact same graph (or keeps regenerating)!',
        preset: { presetId: 'loopy-stalk' },
      },
      {
        id: 'ih-2',
        title: '2. Chop the Loop or the Stalk',
        body: 'Chop a Blue edge on the Carousel graph—notice how Red has a self-loop on node A!',
        preset: { presetId: 'loopy-stalk' },
        taskPrompt: 'Make a legal Blue chop.',
      },
      {
        id: 'ih-3',
        title: '3. Infinite vs. Winning',
        body: 'If you can chop below a loop, you destroy the opponent’s infinite loop permanently!',
        preset: { presetId: 'loopy-stalk' },
        taskPrompt: 'Chop the base Blue edge to drop the Red self-loop above it!',
      },
      {
        id: 'ih-4',
        title: '4. Practice Loopy Play',
        body: 'Explore how loopy components interact with finite stalks.',
        preset: { presetId: 'loopy-stalk' },
        taskPrompt: 'Play out the Carousel position.',
      },
    ],
    howToAnalyze: [
      {
        id: 'ih-a1',
        title: '1. On, Off, Over, and Sidling',
        body: 'A single grounded Blue self-loop lets Left pass forever: it is worth ON = {ON | } (+∞!). A grounded Red self-loop is OFF = { | OFF} (−∞). When finite stalks sit below/above loops, Chapter 11 computes fixed points via the Sidling Algorithm!',
        mathNote: 'ON = {ON | } > every ordinal number;   OFF = { | OFF} < every negative number!',
        showAnalysis: true,
        preset: { presetId: 'loopy-stalk' },
      },
      {
        id: 'ih-a2',
        title: '2. Breaking an Infinite Loop',
        body: 'Even if Red has a Red self-loop ( worth −∞ locally!), if it sits atop a Blue trunk, Left can chop the Blue trunk in 1 move to kill the −∞ loop!',
        showAnalysis: true,
        preset: { presetId: 'loopy-stalk' },
      },
      {
        id: 'ih-a3',
        title: '3. Checkpoint: Value of a Blue Self-Loop',
        body: 'Identify Conway’s loopy constant.',
        showAnalysis: true,
        quiz: {
          prompt: 'If Left has a single grounded Blue edge that goes from Ground back to Ground (Wait: a self-loop on a node that can still be chopped infinitely?Wait: in Loopy Hackenbush a regenerating Blue edge returns to itself: G = {G | }). What is this value called?',
          options: ['ON (always Left win or infinite survival)', '0', '*', '↑'],
          correctIndex: 0,
          explanation:
            'Since Left can play forever while Right has no moves, Left can never lose—value is ON!',
        },
      },
      {
        id: 'ih-a4',
        title: '4. Cut Off the Red Loop',
        body: 'Don’t leave the Red self-loop alive! Chop the grounded Blue edge beneath it.',
        showAnalysis: true,
        preset: { presetId: 'loopy-stalk' },
        taskPrompt: 'Chop the bottom Blue edge under the Red loop!',
      },
    ],
  },

  'backsliding-toads': {
    relatedGameIds: ['toads-and-frogs', 'traffic-jams', 'infinite-hackenbush'],
    howToPlay: [
      {
        id: 'bt-1',
        title: '1. Toads and Frogs Allowed to Retreat!',
        body: 'Everything from Toads-and-Frogs still applies—except now Toads may also slide 1 square BACKWARD (left), and Frogs may slide 1 square BACKWARD (right)!',
        preset: { cells: ['L', '.', 'R', '.'] },
      },
      {
        id: 'bt-2',
        title: '2. Click to Slide Forward or Backward',
        body: 'Select Toad L to see BOTH its forward and backward options.',
        preset: { cells: ['.', 'L', '.', 'R'] },
        taskPrompt: 'Move Toad L either forward or backward.',
      },
      {
        id: 'bt-3',
        title: '3. Infinite Loops Yield Draws',
        body: 'If neither player can force a win and the exact same board repeats 3 times, the game ends in a Draw!',
        preset: { cells: ['L', '.', 'R', '.'] },
        taskPrompt: 'Play a move on the 4-square loopy track.',
      },
      {
        id: 'bt-4',
        title: '4. Practice Loopy Toads',
        body: 'Test whether Left can avoid endless repetition on a 5-strip.',
        preset: { cells: ['L', '.', '.', 'R', '.'] },
        taskPrompt: 'Open the 5-strip game.',
      },
    ],
    howToAnalyze: [
      {
        id: 'bt-a1',
        title: '1. How Backsliding Eliminates Zeros',
        body: 'A toad stuck at the far right edge in standard Toads-and-Frogs was dead (0 moves). With backsliding, it can step back to create infinite loops—turning losing positions into Draws (Dud)!',
        mathNote: 'Many positions in Backsliding Toads-and-Frogs evaluate to loopy numbers like 0 + { | } or Over!',
        showAnalysis: true,
        preset: { cells: ['L', '.', 'R', '.'] },
      },
      {
        id: 'bt-a2',
        title: '2. Blocking Backslides',
        body: 'To actually WIN (not just draw), you must jam the opponent against the wall with your own piece behind them so even backsliding is blocked!',
        showAnalysis: true,
        preset: { cells: ['.', 'L', 'R', '.'] },
      },
      {
        id: 'bt-a3',
        title: '3. Checkpoint: Outcome of a Cycle',
        body: 'Understand draws in Chapter 11–12 loopy games.',
        showAnalysis: true,
        quiz: {
          prompt: 'In normal-play loopy games like Backsliding Toads-and-Frogs, what happens if optimal play repeats positions indefinitely?',
          options: [
            'The game is a Draw (neither player runs out of moves)',
            'First player automatically wins',
            'Second player automatically wins',
            'The player with fewer pieces wins',
          ],
          correctIndex: 0,
          explanation:
            'Because normal play only declares a loss when a player has NO legal moves, infinite optimal cycles result in a Draw!',
        },
      },
      {
        id: 'bt-a4',
        title: '4. Trap the Frog',
        body: 'Play a move in [., L, R, .] to test trapping vs. looping!',
        showAnalysis: true,
        preset: { cells: ['.', 'L', 'R', '.'] },
        taskPrompt: 'Make a move in [·, L, R, ·].',
      },
    ],
  },

  'traffic-jams': {
    relatedGameIds: ['backsliding-toads', 'fox-and-geese'],
    howToPlay: [
      {
        id: 'tj-1',
        title: '1. Impartial Cycles on Road Networks',
        body: 'Move the single token along any gold-highlighted directed arrow on the freeway graph. Reaching Exit with no outgoing roads wins—while getting stuck in a cycle can draw!',
        preset: { trafficNode: 0 },
      },
      {
        id: 'tj-2',
        title: '2. Drive Along an Arrow',
        body: 'Click a highlighted destination node to drive the token there.',
        preset: { trafficNode: 0 },
        taskPrompt: 'Drive from node A to B.',
      },
      {
        id: 'tj-3',
        title: '3. Avoid Entering Winning Exits for Your Opponent',
        body: 'Notice node D leads straight to Exit—whoever lands on D hands Exit to the next player!',
        preset: { trafficNode: 1 },
        taskPrompt: 'Choose your next road carefully from B.',
      },
      {
        id: 'tj-4',
        title: '4. Play the Freeway Network',
        body: 'Can you avoid losing and force a win or draw against the C.A.B. Smith AI?',
        preset: { trafficNode: 0 },
        taskPrompt: 'Play a move on the road network.',
      },
    ],
    howToAnalyze: [
      {
        id: 'tj-a1',
        title: '1. C.A.B. Smith’s Complete Loopy Algorithm',
        body: 'Label terminal nodes P (remoteness 0). Repeatedly: any node with an edge to P becomes N (min P-rem + 1); any node whose ALL edges go to N becomes P (max N-rem + 1). Any node still unlabeled at fixed point is D (Draw)!',
        mathNote: 'Node labels computed live in HUD: Exit=P0, D=N1, E=P2, C=N3, B=D, A=D!',
        showAnalysis: true,
        preset: { trafficNode: 0 },
      },
      {
        id: 'tj-a2',
        title: '2. Why A ↔ B is a Draw Cycle',
        body: 'From B, moving to C or D lets the opponent win (both C and D are N-positions!). So a rational player at B always moves back to A, and from A must move back to B—a Draw!',
        showAnalysis: true,
        preset: { trafficNode: 1 },
      },
      {
        id: 'tj-a3',
        title: '3. Checkpoint: Smith’s Labeling',
        body: 'Verify how C.A.B. Smith classifies nodes around a terminal.',
        showAnalysis: true,
        quiz: {
          prompt: 'If Node X has two outgoing edges—one to a P-position (Exit) and one to a Draw cycle—how does C.A.B. Smith label Node X?',
          options: [
            'N-position (Next player wins immediately by taking the edge to P!)',
            'Draw (D)',
            'P-position',
            'Undefined',
          ],
          correctIndex: 0,
          explanation:
            'Having at least ONE move to a guaranteed P-position means the current player simply takes that winning move—so X is an N-position!',
        },
      },
      {
        id: 'tj-a4',
        title: '4. Spot the Winning Road from C',
        body: 'Look at the HUD labels from node C (N3): drive to the P-node (E) to stay winning!',
        showAnalysis: true,
        preset: { trafficNode: 2 },
        taskPrompt: 'From C, click E (labeled P2) instead of B!',
        targetHint: 'Click node E.',
      },
    ],
  },

  'baked-alaska': {
    relatedGameIds: ['cutcake', 'eatcake'],
    howToPlay: [
      {
        id: 'ba-1',
        title: '1. Cutcake With Forbidden Squares (☽)',
        body: 'Just like Cutcake, Left cuts vertically and Right cuts horizontally. However, SQUARE cakes (n × n) are forbidden “loony” traps (☽): whoever creates a square cake immediately LOSES!',
        preset: { cakes: [{ id: 'c1', w: 4, h: 3 }, { id: 'c2', w: 3, h: 2 }] },
      },
      {
        id: 'ba-2',
        title: '2. Watch the Red ☽ Warnings',
        body: 'Buttons marked "(☽!)" produce a square and lose on the spot. Pick a safe vertical cut on 4×3 instead!',
        preset: { cakes: [{ id: 'c1', w: 4, h: 3 }] },
        taskPrompt: 'Make a safe vertical cut on the 4×3 cake without creating a 3×3 square.',
        targetHint: 'Cut (2 | 2) rather than (1 | 3)!',
      },
      {
        id: 'ba-3',
        title: '3. Safe Cuts Create Traps for the Opponent',
        body: 'Notice a 2×3 cake has only one cut for Left: (1 | 1), creating two 1×3 cakes. Safe!',
        preset: { cakes: [{ id: 'c1', w: 5, h: 3 }] },
        taskPrompt: 'Make a safe cut on 5×3.',
      },
      {
        id: 'ba-4',
        title: '4. Practice Match',
        body: 'Force the AI into creating an illegal square!',
        preset: { cakes: [{ id: 'c1', w: 4, h: 3 }, { id: 'c2', w: 3, h: 2 }] },
        taskPrompt: 'Play a safe cut.',
      },
    ],
    howToAnalyze: [
      {
        id: 'ba-a1',
        title: '1. Forbidden Positions & Loony Moves (☽)',
        body: 'Chapter 12 introduces the moon symbol ☽ for losing/illegal positions: moving to ☽ ends the game in defeat, so any cut producing an n×n cake is removed from rational play.',
        mathNote: 'Left cuts 4×3 → 2×3 + 2×3 (safe), whereas 1×3 + 3×3 creates ☽ (instant loss)!',
        showAnalysis: true,
        preset: { cakes: [{ id: 'c1', w: 4, h: 3 }] },
      },
      {
        id: 'ba-a2',
        title: '2. Forcing ☽ on Narrow Strips',
        body: 'Look at 2×1: Left MUST cut 1×1 + 1×1, creating two forbidden squares! So 2×1 is a forced loss for Left if Left has to cut it!',
        showAnalysis: true,
        preset: { cakes: [{ id: 'c1', w: 3, h: 2 }] },
      },
      {
        id: 'ba-a3',
        title: '3. Checkpoint: Avoiding Squares',
        body: 'Spot the sole safe vertical cut on a 4×3 Baked Alaska cake.',
        showAnalysis: true,
        quiz: {
          prompt: 'On a 4×3 Baked Alaska cake, which vertical cut by Left is safe?',
          options: [
            '(2 | 2), giving two 2×3 cakes',
            '(1 | 3), giving 1×3 + 3×3',
            '(3 | 1), giving 3×3 + 1×3',
            'All cuts are forbidden',
          ],
          correctIndex: 0,
          explanation:
            'Cutting (1 | 3) or (3 | 1) produces a forbidden 3×3 square (☽!), so only (2 | 2) is safe!',
        },
      },
      {
        id: 'ba-a4',
        title: '4. Execute the Safe Cut',
        body: 'Apply the analysis directly on the 4×3 cake!',
        showAnalysis: true,
        preset: { cakes: [{ id: 'c1', w: 4, h: 3 }] },
        taskPrompt: 'Cut 4×3 safely into (2 | 2).',
      },
    ],
  },

  'misere-nim-lab': {
    relatedGameIds: ['nim', 'poker-nim'],
    howToPlay: [
      {
        id: 'mis-1',
        title: '1. Last Player to Move LOSES!',
        body: 'Misère Nim uses the exact same rules as normal Nim—except whoever takes the LAST counter LOSES the game! Your goal is to leave your opponent with exactly 1 counter.',
        preset: { heaps: [3, 4, 5] },
      },
      {
        id: 'mis-2',
        title: '2. Practice the Endgame Switch',
        body: 'With [3, 1, 1], normal Nim would turn 3 → 0 (leaving two 1s). In Misère, you want an ODD number of 1s—so reduce 3 → 1 to leave [1, 1, 1]!',
        preset: { heaps: [3, 1, 1] },
        taskPrompt: 'Reduce the heap of 3 down to 1 (leaving three 1s)!',
        targetHint: 'Click → 1 under the heap of size 3.',
      },
      {
        id: 'mis-3',
        title: '3. Play Normal Until One Big Heap Remains',
        body: 'While at least TWO heaps have size ≥ 2, play identically to normal Nim (zeroing the XOR Nim-sum)!',
        preset: { heaps: [3, 4, 5] },
        taskPrompt: 'Zero the XOR Nim-sum on [3, 4, 5] (3 → 1)!',
      },
      {
        id: 'mis-4',
        title: '4. Beat the Optimal Misère AI',
        body: 'Play out a full Misère Nim game.',
        preset: { heaps: [2, 3, 4] },
        taskPrompt: 'Make an opening move on [2, 3, 4].',
      },
    ],
    howToAnalyze: [
      {
        id: 'mis-a1',
        title: '1. Bouton’s Misère Nim Theorem',
        body: 'Play EXACTLY as in Normal Nim (Nim-sum = 0) EXCEPT on the critical move that would leave ONLY heaps of size 1: on that move, leave an ODD number of 1s instead of an even number!',
        mathNote: 'All heaps ≤ 1: P-position iff #heaps is ODD!   Otherwise: P-position iff Nim-sum = 0!',
        showAnalysis: true,
        preset: { heaps: [3, 1, 1] },
      },
      {
        id: 'mis-a2',
        title: '2. Conway’s Genus Notation (Tame vs. Wild)',
        body: 'Chapter 13 classifies impartial games by their Genus g^{g₀ g₁ …}, tracking both their Normal value and Misère outcomes when summed with heaps of size 1 and 2! Nim is completely TAME.',
        showAnalysis: true,
        preset: { heaps: [3, 4, 5] },
      },
      {
        id: 'mis-a3',
        title: '3. Checkpoint: The Critical Misère Pivot',
        body: 'Avoid the #1 beginner mistake in Misère Nim.',
        showAnalysis: true,
        quiz: {
          prompt: 'You face [5, 1, 1, 1] in Misère Nim. What is the ONLY winning move?',
          options: [
            'Reduce 5 → 0 (leaving [1, 1, 1], an odd count of 3 ones!)',
            'Reduce 5 → 1 (leaving four 1s)',
            'Take one of the 1s',
            'Reduce 5 → 2',
          ],
          correctIndex: 0,
          explanation:
            'Because reducing 5 → 0 leaves THREE 1s (odd!), the opponent takes the 1st, you take the 2nd, and they are forced to take the last 1 and lose!',
        },
      },
      {
        id: 'mis-a4',
        title: '4. Execute the Misère Pivot',
        body: 'Look at [3, 1, 1] and use the Analysis HUD to play the exact winning Misère move!',
        showAnalysis: true,
        requireOptimalMove: true,
        preset: { heaps: [3, 1, 1] },
        taskPrompt: 'Leave an odd number of 1s on [3, 1, 1]!',
        targetHint: 'Reduce Heap #1 (3) → 1.',
      },
    ],
  },
};
