import { GameTutorials } from '../../types/game';

export const VOL4_TUTORIALS: Record<string, GameTutorials> = {
  'peg-solitaire': {
    relatedGameIds: ['conways-soldiers', 'fifteen-puzzle'],
    howToPlay: [
      {
        id: 'peg-1',
        title: '1. Jumping Pegs on the English Cross',
        body: 'Click any peg, then click a green empty hole 2 spaces away orthogonally (horizontally or vertically) to jump over the adjacent peg and remove it! Traditional Central Solitaire starts with all 33 holes full except the center (3,3).',
        preset: { presetId: 'plus' },
      },
      {
        id: 'peg-2',
        title: '2. Jump a Peg',
        body: 'Start with the classic 5-peg Plus puzzle! Click a peg and jump it over the center peg.',
        preset: { presetId: 'plus' },
        taskPrompt: 'Make any orthogonal jump on the Plus board.',
      },
      {
        id: 'peg-3',
        title: '3. Try Fool’s Solitaire (6-Move End)',
        body: 'In Fool’s Solitaire, you try to get STUCK with as many pegs as possible—or here, clear the remaining 6 pegs down to 1!',
        preset: { presetId: 'fools' },
        taskPrompt: 'Jump a peg in Fool’s Solitaire.',
      },
      {
        id: 'peg-4',
        title: '4. Solve the Full 32-Peg Central Board',
        body: 'Try solving Central Solitaire leaving the final peg at the center (3,3)! Toggle English vs. European boards anytime.',
        preset: { presetId: 'central' },
        taskPrompt: 'Make your opening jump into the center (3,3).',
      },
    ],
    howToAnalyze: [
      {
        id: 'peg-a1',
        title: '1. Reiss 3-Color Position Classes (Mod 3 Invariant)',
        body: 'Color diagonals (r + c) mod 3 and (r − c) mod 3 with three colors! Every jump deletes 1 peg of two colors and adds 1 peg of the third—flipping ALL THREE color parities simultaneously! Thus the parity vector F(f₀f₁f₂) can ONLY finish at specific target squares!',
        mathNote: 'Every jump toggles all 3 classes mod 2 → only ONE Reiss class can reach the center (3,3)!',
        showAnalysis: true,
        preset: { presetId: 'plus' },
      },
      {
        id: 'peg-a2',
        title: '2. Pagoda Functions (Inequality Proofs)',
        body: 'Even if Reiss parity passes, some targets are STILL impossible! Assign weights w(r,c) printed on each cell so w(A) + w(B) ≥ w(C) for every jump A over B to C. Then the total Pagoda sum can NEVER INCREASE!',
        showAnalysis: true,
        preset: { presetId: 'central' },
      },
      {
        id: 'peg-a3',
        title: '3. Checkpoint: Why Central Solitaire Cannot End Anywhere',
        body: 'Apply Reiss’s 3-color invariant to single-peg endings.',
        showAnalysis: true,
        quiz: {
          prompt: 'If you start Central Solitaire (32 pegs, missing ONLY center (3,3)) and finish with 1 peg left, which holes CAN that final peg occupy?',
          options: [
            'Only the center (3,3) or the 4 edge-centers (0,3), (6,3), (3,0), (3,6) sharing the same Reiss class!',
            'Any of the 33 holes on the board',
            'Only the 4 extreme corners',
            'None—Central Solitaire is unsolvable',
          ],
          correctIndex: 0,
          explanation:
            'Reiss’s class invariant restricts a 1-peg ending from Central Solitaire strictly to the 5 holes congruent to (3,3) modulo 3 along both diagonals!',
        },
      },
      {
        id: 'peg-a4',
        title: '4. Solve the 5-Peg Plus Leaving Center Pagoda = 4',
        body: 'Watch the Pagoda sum in the HUD as you clear the Plus puzzle down to 1 peg!',
        showAnalysis: true,
        preset: { presetId: 'plus' },
        taskPrompt: 'Jump the pegs of the Plus down to reduce peg count.',
      },
    ],
  },

  'conways-soldiers': {
    relatedGameIds: ['peg-solitaire', 'fifteen-puzzle'],
    howToPlay: [
      {
        id: 'cs-1',
        title: '1. Crossing the Frontier Line',
        body: 'Soldiers start at or below the red Frontier Line (Rows 0, −1, −2…). Jump orthogonally over an adjacent soldier into an empty square, removing the jumped soldier! How high above the line can a soldier climb?',
        preset: {
          targetRow: 2,
          soldiers: ['0,0', '-1,0', '0,-1', '-1,-1'],
        },
      },
      {
        id: 'cs-2',
        title: '2. Reach Row 2 With 4 Soldiers',
        body: 'Jump (0,-1) right or (-1,0) up over (0,0) to climb onto Row +1, then clear the path to Row +2!',
        preset: {
          targetRow: 2,
          soldiers: ['0,0', '-1,0', '0,-1', '-1,-1'],
        },
        taskPrompt: 'Jump a soldier up onto Row +1!',
      },
      {
        id: 'cs-3',
        title: '3. Try Reaching Row 4 (20 Soldiers)',
        body: 'Select the Row 4 preset—Conway proved you need AT LEAST 20 soldiers to reach Row 4!',
        preset: {
          targetRow: 4,
          soldiers: [
            '0,-2', '0,-1', '0,0', '0,1', '0,2',
            '-1,-2', '-1,-1', '-1,0', '-1,1', '-1,2',
            '-2,-2', '-2,-1', '-2,0', '-2,1', '-2,2',
            '-3,-1', '-3,0', '-3,1',
            '-4,0', '-4,-1',
          ],
        },
        taskPrompt: 'Make a forward jump in the 20-soldier Row 4 formation.',
      },
      {
        id: 'cs-4',
        title: '4. Can Anyone Reach Row 5?',
        body: 'Test the "Attempt Row 5" preset or place your own custom army below the line!',
        preset: {
          targetRow: 5,
          soldiers: [
            '0,-3', '0,-2', '0,-1', '0,0', '0,1', '0,2', '0,3',
            '-1,-3', '-1,-2', '-1,-1', '-1,0', '-1,1', '-1,2', '-1,3',
            '-2,-2', '-2,-1', '-2,0', '-2,1', '-2,2',
            '-3,-1', '-3,0', '-3,1', '-4,0',
          ],
        },
        taskPrompt: 'Make a jump toward Row 5 and watch the Pagoda sum!',
      },
    ],
    howToAnalyze: [
      {
        id: 'cs-a1',
        title: '1. Conway’s Golden Ratio Pagoda Proof',
        body: 'Assign target cell (5, 0) weight 1, and every cell at Manhattan distance d weight σ^d, where σ = (√5 − 1)/2 ≈ 0.618034 satisfies σ² + σ = 1! Whenever a soldier jumps closer (σ^d + σ^{d−1} → σ^{d−2}), total weight stays EQUAL; sideways or backward jumps STRICTLY DECREASE weight!',
        mathNote: 'σ² + σ = 1   ⟹   σ^d + σ^{d−1} = σ^{d−2} (Forward jump preserves Pagoda sum!).',
        showAnalysis: true,
        preset: {
          targetRow: 5,
          soldiers: [
            '0,-3', '0,-2', '0,-1', '0,0', '0,1', '0,2', '0,3',
            '-1,-3', '-1,-2', '-1,-1', '-1,0', '-1,1', '-1,2', '-1,3',
            '-2,-2', '-2,-1', '-2,0', '-2,1', '-2,2',
            '-3,-1', '-3,0', '-3,1', '-4,0',
          ],
        },
      },
      {
        id: 'cs-a2',
        title: '2. Why Even an INFINITE Army Cannot Reach Row 5!',
        body: 'Sum σ^d over EVERY cell of the entire infinite lower half-plane below Row 5: Σ = σ⁵/(1 − σ) × (1 + 2σ/(1 − σ)) = 1.0000 EXACTLY! Since ANY finite number of moves uses only a finite subset of soldiers, the starting Pagoda total is STRICTLY LESS THAN 1—so reaching weight 1 at Row 5 is impossible!',
        showAnalysis: true,
        preset: {
          targetRow: 5,
          soldiers: [
            '0,-3', '0,-2', '0,-1', '0,0', '0,1', '0,2', '0,3',
            '-1,-3', '-1,-2', '-1,-1', '-1,0', '-1,1', '-1,2', '-1,3',
          ],
        },
      },
      {
        id: 'cs-a3',
        title: '3. Checkpoint: The Golden Ratio Equation',
        body: 'Verify why Conway chose σ = (√5 − 1)/2.',
        showAnalysis: true,
        quiz: {
          prompt: 'What equation must σ satisfy so that jumping two adjacent squares (weights σ^{k+2} and σ^{k+1}) onto σ^k never increases the Pagoda sum?',
          options: ['σ² + σ = 1', 'σ² = 2', 'σ + 1 = 0', 'σ³ = 1/2'],
          correctIndex: 0,
          explanation:
            'Factoring out σ^k gives σ² + σ = 1, whose positive root is σ = (√5 − 1)/2 ≈ 0.618!',
        },
      },
      {
        id: 'cs-a4',
        title: '4. Climb to Row 2 Keeping Pagoda ≥ 1',
        body: 'Notice in the HUD for Row 2 that our 4 soldiers sum to > 1.00! Jump them onto Row 2!',
        showAnalysis: true,
        preset: {
          targetRow: 2,
          soldiers: ['0,0', '-1,0', '0,-1', '-1,-1'],
        },
        taskPrompt: 'Jump (-1,0) over (0,0) onto Row +1!',
      },
    ],
  },

  'fifteen-puzzle': {
    relatedGameIds: ['rubiks-cube', 'peg-solitaire', 'hanoi-and-rings'],
    howToPlay: [
      {
        id: 'fp-1',
        title: '1. Sliding Tiles Into Numerical Order',
        body: 'Click any tile adjacent to the empty space to slide it into the gap. Arrange tiles 1 through 15 from top-left to bottom-right with the empty hole at the bottom-right corner!',
        preset: { size: 4, tiles: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 0, 15] },
      },
      {
        id: 'fp-2',
        title: '2. Finish a 1-Slide Win',
        body: 'Click tile 15 to slide it into place and solve the board!',
        preset: { size: 4, tiles: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 0, 15] },
        taskPrompt: 'Click tile 15 to slide it left.',
      },
      {
        id: 'fp-3',
        title: '3. Try the 3×3 Eight-Puzzle',
        body: 'Practice sliding pieces into place on a scrambled 3×3 board.',
        preset: { size: 3, tiles: [1, 2, 3, 4, 5, 6, 0, 7, 8] },
        taskPrompt: 'Slide tile 7 and then tile 8 to solve the 3×3 board.',
      },
      {
        id: 'fp-4',
        title: '4. Meet Sam Loyd’s Infamous 14–15 Swap',
        body: 'Click "Sam Loyd 14–15 (Unsolvable!)" above the board and try solving it—why does it seem impossible?',
        preset: { size: 4, tiles: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14, 0] },
        taskPrompt: 'Slide tile 12 or 14 to start testing Sam Loyd’s puzzle.',
      },
    ],
    howToAnalyze: [
      {
        id: 'fp-a1',
        title: '1. Permutation Parity & Taxicab Color Invariant',
        body: 'Color the 4×4 board like a checkerboard! Every slide changes BOTH the permutation parity (1 transposition) AND the blank’s checkerboard color! Therefore when the blank returns to the bottom-right corner, ONLY EVEN PERMUTATIONS (the Alternating Group A₁₅) are reachable!',
        mathNote: 'Solvable on 4×4 iff (Inversions + BlankRowFromBottom) is ODD!',
        showAnalysis: true,
        preset: { size: 4, tiles: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14, 0] },
      },
      {
        id: 'fp-a2',
        title: '2. Live Inversion Counter in the HUD',
        body: 'Look at Sam Loyd’s 14–15 swap in the HUD: Inversions = 1 (odd!), Blank row from bottom = 1 → 1 + 1 = 2 (EVEN) → MATHEMATICALLY UNSOLVABLE!',
        showAnalysis: true,
        preset: { size: 4, tiles: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14, 0] },
      },
      {
        id: 'fp-a3',
        title: '3. Checkpoint: Alternating Group A₁₅',
        body: 'Verify why swapping 14 and 15 breaks solvability.',
        showAnalysis: true,
        quiz: {
          prompt: 'How many of the 16! ÷ 16 (= 15!) arrangements keeping the hole in the bottom-right corner are actually reachable by sliding?',
          options: [
            'Exactly half (15! / 2, the even permutations A₁₅)',
            'All 15! arrangements',
            'Only 1 arrangement',
            'One-fourth (15! / 4)',
          ],
          correctIndex: 0,
          explanation:
            'Every round-trip of the blank takes an even number of slides, which composes an even number of transpositions—so only the Alternating Group A₁₅ (half of all 15! states) can ever be reached!',
        },
      },
      {
        id: 'fp-a4',
        title: '4. Slide & Verify Invariant Preservation',
        body: 'Slide tile 15 on the solvable 1-move puzzle and watch the HUD confirm even parity!',
        showAnalysis: true,
        preset: { size: 4, tiles: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 0, 15] },
        taskPrompt: 'Slide tile 15 into the bottom-right corner!',
      },
    ],
  },

  'rubiks-cube': {
    relatedGameIds: ['fifteen-puzzle', 'soma-cube', 'hanoi-and-rings'],
    howToPlay: [
      {
        id: 'rc-1',
        title: '1. Face Turns on the Unfolded Cube Net',
        body: 'Click U, D, L, R, F, B (clockwise) or their inverses U′, D′, L′, R′, F′, B′ (counter-clockwise) to rotate faces on the 3×3×3 Rubik’s Cube net!',
        preset: {},
      },
      {
        id: 'rc-2',
        title: '2. Turn a Face and Undo It',
        body: 'Click R, then click R′ to restore the solved cube.',
        preset: {},
        taskPrompt: 'Click any face rotation button (e.g., R or U).',
      },
      {
        id: 'rc-3',
        title: '3. Try a Commutator Macro',
        body: 'Click "Commutator [R, U] (R U R′ U′)" below the face controls—watch how it barely disturbs most of the cube!',
        preset: {},
        taskPrompt: 'Click the Commutator [R, U] macro button.',
      },
      {
        id: 'rc-4',
        title: '4. Scramble and Explore',
        body: 'Click Scramble and use face turns or macros to inspect cube symmetry.',
        preset: { seq: "R U F'" },
        taskPrompt: 'Rotate any face on the scrambled cube.',
      },
    ],
    howToAnalyze: [
      {
        id: 'rc-a1',
        title: '1. Group Commutators [A, B] = A B A⁻¹ B⁻¹',
        body: 'Chapter 24 solves Rubik’s Cube using Group Theory! Notice that if sequences A and B overlap on only 1 or 2 cubies, their commutator [A, B] = A B A⁻¹ B⁻¹ leaves EVERYTHING ELSE on the cube untouched—giving surgical 3-cycles!',
        mathNote: '[A, B] = A B A⁻¹ B⁻¹!   Example: Repeating [R, U] six times returns to solved!',
        showAnalysis: true,
        preset: {},
      },
      {
        id: 'rc-a2',
        title: '2. The Three Fundamental Cube Invariants',
        body: 'Just like Sam Loyd’s 15-puzzle, random reassembly fails 11/12 of the time because legal turns ALWAYS satisfy 3 conservation laws:\n• Total Corner Twists ≡ 0 (mod 3)\n• Total Edge Flips ≡ 0 (mod 2)\n• Corner Permutation Parity = Edge Permutation Parity!',
        showAnalysis: true,
        preset: {},
      },
      {
        id: 'rc-a3',
        title: '3. Checkpoint: Impossible Single Corner Twist',
        body: 'Apply the mod-3 corner twist invariant.',
        showAnalysis: true,
        quiz: {
          prompt: 'If you pop out ONE corner cubie of a solved Rubik’s Cube and twist it 120° in place, what happens?',
          options: [
            'It becomes mathematically impossible to solve by legal turns (corner twist sum = 1 ≢ 0 mod 3!)',
            'It can be solved using [R, U]',
            'It only swaps two edges',
            'It flips an edge to compensate',
          ],
          correctIndex: 0,
          explanation:
            'Every quarter-turn preserves total corner orientation mod 3! Twisting a single corner leaves sum 1 mod 3—so you can never solve it without twisting a second corner opposite!',
        },
      },
      {
        id: 'rc-a4',
        title: '4. Trigger a Surgical 3-Edge Cycle',
        body: 'Click the "3-Edge Cycle" macro button and verify in the 2D net that ONLY 3 edges moved while all 8 corners stayed fixed!',
        showAnalysis: true,
        preset: {},
        taskPrompt: 'Click the "3-Edge Cycle" macro button.',
      },
    ],
  },

  'soma-cube': {
    relatedGameIds: ['rubiks-cube', 'fifteen-puzzle'],
    howToPlay: [
      {
        id: 'sm-1',
        title: '1. Seven Non-Convex Polycubes → 3×3×3 Cube',
        body: 'Piet Hein’s Soma Cube uses all 7 non-convex shapes built from ≤ 4 unit cubes (one 3-cube V, plus six 4-cubes: L, T, Z, A, B, P totaling 3 + 6×4 = 27!).',
        preset: {},
      },
      {
        id: 'sm-2',
        title: '2. Rotate & Place Your First Piece',
        body: 'Pick a piece above, use Rot X / Rot Y / Rot Z to orient it in 3D, and click a "+" cell inside Layer z=1, z=2, or z=3 to drop it in!',
        preset: {},
        taskPrompt: 'Place any Soma piece into the 3×3×3 layers (click a placed cell to remove it).',
      },
      {
        id: 'sm-3',
        title: '3. Watch Piece Overlap Across Layers',
        body: 'Pieces like A, B, and P stick up into layer z+1! Always check "+" previews on your target layer.',
        preset: {},
        taskPrompt: 'Place a second piece (like L or T) into the cube.',
      },
      {
        id: 'sm-4',
        title: '4. Assemble All 7 Pieces',
        body: 'Can you discover one of the 240 distinct Soma Cube solutions?',
        preset: {},
        taskPrompt: 'Continue assembling the 3×3×3 cube.',
      },
    ],
    howToAnalyze: [
      {
        id: 'sm-a1',
        title: '1. Conway’s Corner Parity & SOMAP!',
        body: 'Berlekamp, Conway & Guy discovered the SOMAP—organizing all 240 Soma Cube solutions into an intuitive map using "Corner Parity" of the T-piece!',
        mathNote: 'A 3×3×3 cube has 8 corners. Checkerboard-color its 27 cells (14 black, 13 white)!',
        showAnalysis: true,
        preset: {},
      },
      {
        id: 'sm-a2',
        title: '2. Why the T-Piece Has Extreme Color Imbalance',
        body: 'The T-piece has 3 cubes of ONE checkerboard color and only 1 of the other! Because the 8 corners of the 3×3×3 cube are ALL the majority color (black), counting black cells forces the T-piece’s flat bar onto the outer corners!',
        showAnalysis: true,
        preset: {},
      },
      {
        id: 'sm-a3',
        title: '3. Checkpoint: Counting Cube Cells',
        body: 'Verify the total volume and checkerboard colors of the 3×3×3 cube.',
        showAnalysis: true,
        quiz: {
          prompt: 'How many corner cells (degree 3 on outside) does a 3×3×3 cube have, and how many corners can the 4-cube T-piece cover at once?',
          options: [
            '8 corners total; the T-piece MUST cover either 0 or 2 corners (always an EVEN number!)',
            '6 corners; T-piece covers 3',
            '12 corners; T-piece covers 1',
            '8 corners; T-piece covers 1',
          ],
          correctIndex: 0,
          explanation:
            'Because the 8 corners of a 3×3×3 cube lie at distance 2 from one another along edges, the 3-long flat bar of T either lies along an edge hitting BOTH corners (2) or avoids corners completely (0)!',
        },
      },
      {
        id: 'sm-a4',
        title: '4. Place the T-Piece Along a Cube Edge',
        body: 'Select piece T (4) above, orient it flat along Layer 1, and place its crossbar spanning two corners!',
        showAnalysis: true,
        preset: {},
        taskPrompt: 'Place any piece (especially T!) into the 3×3×3 cube.',
      },
    ],
  },

  'hanoi-and-rings': {
    relatedGameIds: ['fifteen-puzzle', 'rubiks-cube'],
    howToPlay: [
      {
        id: 'hr-1',
        title: '1. Tower of Hanoi & Chinese Rings',
        body: 'Switch between Tower of Hanoi (move all 4 disks to Peg 3, never placing a larger disk onto a smaller one) and Chinese Rings (take all 5 rings OFF)!',
        preset: { hanoiMode: 'hanoi', pegs: [[4, 3, 2, 1], [], []] },
      },
      {
        id: 'hr-2',
        title: '2. Move Disks Between Pegs',
        body: 'Click Peg 1 to pick up the top disk, then click Peg 2 or Peg 3 to drop it.',
        preset: { hanoiMode: 'hanoi', pegs: [[4, 3, 2, 1], [], []] },
        taskPrompt: 'Move Disk 1 onto Peg 2 or Peg 3.',
      },
      {
        id: 'hr-3',
        title: '3. Switch to Chinese Rings (Baguenaudier)',
        body: 'Switch to "Chinese Rings" at top right and turn the dials! Dial 1 turns anytime; dial k > 1 can ONLY turn when dial k−1 is vertical and dials 1..k−2 are horizontal!',
        preset: { hanoiMode: 'rings', rings: [true, true, true, true, true] },
        taskPrompt: 'Turn a highlighted green dial.',
      },
      {
        id: 'hr-4',
        title: '4. Clear the Puzzle',
        body: 'Notice only 1 or 2 dials are ever free at any moment—making it impossible to get lost if you never undo your last move!',
        preset: { hanoiMode: 'rings', rings: [true, true, true, false, false] },
        taskPrompt: 'Take the remaining rings off.',
      },
    ],
    howToAnalyze: [
      {
        id: 'hr-a1',
        title: '1. Reflected Binary Gray Codes!',
        body: 'Every state of Chinese Rings (ON=1, OFF=0) corresponds directly to a Reflected Binary Gray Code! Converting the Gray code to standard binary tells you the EXACT number of moves remaining to clear all rings!',
        mathNote: 'Tower of Hanoi (n disks): 2^n − 1 moves.   Chinese Rings (5 rings): ⌊2^6 / 3⌋ = 21 moves!',
        showAnalysis: true,
        preset: { hanoiMode: 'rings', rings: [true, true, true, true, true] },
      },
      {
        id: 'hr-a2',
        title: '2. Watch the Live Gray Code Decoder',
        body: 'Check the Analysis HUD in Chinese Rings mode: every legal move either increments or decrements the decoded integer by EXACTLY 1!',
        showAnalysis: true,
        preset: { hanoiMode: 'rings', rings: [true, true, true, true, true] },
      },
      {
        id: 'hr-a3',
        title: '3. Checkpoint: Tower of Hanoi Recurrence',
        body: 'Check the optimal move count formula.',
        showAnalysis: true,
        quiz: {
          prompt: 'How many moves does it take to transfer n = 4 disks in Tower of Hanoi from Peg 1 to Peg 3?',
          options: ['15 moves (2⁴ − 1)', '16 moves', '8 moves', '31 moves'],
          correctIndex: 0,
          explanation:
            'To move n disks: move n−1 off (H(n−1)), move bottom disk (1), move n−1 back (H(n−1)) → H(n) = 2H(n−1) + 1 = 2^n − 1 = 15!',
        },
      },
      {
        id: 'hr-a4',
        title: '4. Step Through the Gray Code',
        body: 'Turn the free dial that REDUCES the Gray-Code counter by 1 in the HUD!',
        showAnalysis: true,
        preset: { hanoiMode: 'rings', rings: [true, true, true, true, true] },
        taskPrompt: 'Turn Dial 1 or Dial 2 and watch the Gray Code remaining steps change by ±1!',
      },
    ],
  },

  'game-of-life': {
    relatedGameIds: ['conways-soldiers', 'soma-cube'],
    howToPlay: [
      {
        id: 'gl-1',
        title: '1. Conway’s Zero-Player Universe (B3/S23)',
        body: 'Every cell on the grid is alive or dead. On each tick:\n• Any dead cell with EXACTLY 3 live neighbors is BORN.\n• Any live cell with 2 or 3 live neighbors SURVIVES.\n• All other cells die of loneliness or overcrowding!',
        preset: { patternId: 'glider' },
      },
      {
        id: 'gl-2',
        title: '2. Click Cells & Step Generation by Generation',
        body: 'Click directly on the canvas to toggle cells alive/dead, then click "Step" or "Run" to watch the Glider crawl diagonally!',
        preset: { patternId: 'glider' },
        taskPrompt: 'Click "Step" (or click a cell on the grid) to advance Conway’s Life.',
      },
      {
        id: 'gl-3',
        title: '3. Oscillators & Methuselahs',
        body: 'Load the Pulsar (period-3 oscillator) or the tiny 5-cell R-Pentomino (which explodes chaotically for 1,103 generations!).',
        preset: { patternId: 'r-pentomino' },
        taskPrompt: 'Step or Run the R-Pentomino!',
      },
      {
        id: 'gl-4',
        title: '4. Gosper’s Glider Gun',
        body: 'Conway originally conjectured no finite pattern could grow forever—until Bill Gosper discovered the Glider Gun shooting an infinite stream of gliders every 30 generations!',
        preset: { patternId: 'gun' },
        taskPrompt: 'Run the Gosper Glider Gun and watch new gliders launch!',
      },
    ],
    howToAnalyze: [
      {
        id: 'gl-a1',
        title: '1. From Gliders to Turing Completeness!',
        body: 'In Chapter 25 ("What Is Life?"), Berlekamp, Conway & Guy prove Life is UNIVERSAL: by colliding streams of gliders with Eaters and reflectors, you can construct NOT, AND, and OR logic gates, memory registers, and an entire Turing Machine!',
        mathNote: 'Glider Gun + Eater + Glider Collision = Universal Boolean Logic & Counters!',
        showAnalysis: true,
        preset: { patternId: 'eater' },
      },
      {
        id: 'gl-a2',
        title: '2. Observe a Glider Annihilating Into an Eater',
        body: 'Load "Eater-1 + Glider" and click Step/Run: notice how the 7-cell Eater-1 cleanly swallows the incoming Glider (acting as a signal sink!) and repairs itself in 4 generations!',
        showAnalysis: true,
        preset: { patternId: 'eater' },
      },
      {
        id: 'gl-a3',
        title: '3. Checkpoint: Building a NOT Gate',
        body: 'See how glider collisions implement digital logic.',
        showAnalysis: true,
        quiz: {
          prompt: 'How do two crossing glider streams implement a NOT gate (inverting signal A) in Conway’s Life?',
          options: [
            'A continuous clock stream from a Glider Gun represents TRUE; when input stream A has a glider, it collides and annihilates the clock glider (creating a gap = FALSE)!',
            'Each cell flips color automatically',
            'A Blinker toggles between 0 and 1 every generation',
            'Logic gates require 3D grids',
          ],
          correctIndex: 0,
          explanation:
            'Because two gliders meeting at 90° can completely annihilate each other leaving empty space, crashing an input stream into a steady Glider Gun stream turns 1s into 0s and 0s into 1s!',
        },
      },
      {
        id: 'gl-a4',
        title: '4. Verify the Eater-1 Self-Repair',
        body: 'Step the "Eater-1 + Glider" preset and watch the glider vanish harmlessly into the Eater!',
        showAnalysis: true,
        preset: { patternId: 'eater' },
        taskPrompt: 'Click "Step" or "Run" to watch Eater-1 consume the incoming glider!',
      },
    ],
  },
};
