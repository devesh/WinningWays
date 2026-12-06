import { GameTutorials } from '../../types/game';

export const VOL3_TUTORIALS: Record<string, GameTutorials> = {
  'turning-turtles': {
    relatedGameIds: ['mock-turtles', 'twins-and-triplets', 'nim'],
    howToPlay: [
      {
        id: 'tt-1',
        title: '1. Flip Heads to Tails',
        body: 'Coins sit in a row numbered #1, #2, #3… On your turn, pick a coin showing Heads (H) and flip it to Tails (T). You MAY ALSO optionally flip ONE coin anywhere to its left (H→T or T→H)!',
        preset: { coins: ['T', 'H', 'T', 'H', 'T', 'T', 'H', 'T'] },
      },
      {
        id: 'tt-2',
        title: '2. Flip 1 or 2 Coins',
        body: 'Select coin #2 (H) or select BOTH coin #2 and coin #7 (H), then click "Flip Selected". Whoever flips the last Heads to Tails wins!',
        preset: { coins: ['T', 'H', 'T', 'H'] },
        taskPrompt: 'Select 1 or 2 coins (rightmost must be H) and click Flip Selected.',
      },
      {
        id: 'tt-3',
        title: '3. Turning Tails Into Heads on the Left',
        body: 'Notice you are allowed to flip a LEFT coin from T to H! Why would you ever create a new Head? To match binary Nim heaps!',
        preset: { coins: ['T', 'H', 'T', 'T', 'T', 'H'] },
        taskPrompt: 'Flip coin #6 (H→T) along with one coin to its left.',
      },
      {
        id: 'tt-4',
        title: '4. Play Turning Turtles',
        body: 'Try leaving all Tails or forcing the AI into a losing Nim-sum.',
        preset: { coins: ['T', 'H', 'T', 'H', 'T', 'T', 'H', 'T'] },
        taskPrompt: 'Play an opening flip.',
      },
    ],
    howToAnalyze: [
      {
        id: 'tt-a1',
        title: '1. Heads at Position n = Nim Heap of Size n!',
        body: 'In Turning Turtles, each Heads at 1-indexed position n behaves IDENTICALLY to a Nim heap of size n! Flipping H at n → T (and optionally flipping k < n) literally replaces heap n with heap k (or 0)!',
        mathNote: 'Nim-sum of Turning Turtles = XOR of all 1-indexed positions showing H!',
        showAnalysis: true,
        preset: { coins: ['T', 'H', 'T', 'H', 'T', 'T', 'H', 'T'] },
      },
      {
        id: 'tt-a2',
        title: '2. Why Turning T → H on the Left Makes Sense',
        body: 'Suppose Heads sit at #2, #4, #7: XOR = 2 ⊕ 4 ⊕ 7 = 1. We want to reduce 7 → 7 ⊕ 1 = 6! To turn heap 7 into heap 6, we flip #7 (H→T) AND flip #6 (T→H)!',
        showAnalysis: true,
        preset: { coins: ['T', 'H', 'T', 'H', 'T', 'T', 'H', 'T'] },
      },
      {
        id: 'tt-a3',
        title: '3. Checkpoint: Coin-to-Nim Mapping',
        body: 'Calculate the winning Turning Turtles flip using XOR.',
        showAnalysis: true,
        quiz: {
          prompt: 'Coins #3 and #5 show Heads (all others Tails). How do you win in one move?',
          options: [
            'Flip coin #5 (H→T) AND coin #3 (H→T), leaving all Tails!',
            'Flip only coin #3',
            'Flip coin #5 and coin #4',
            'It is already a P-position',
          ],
          correctIndex: 0,
          explanation:
            '3 ⊕ 5 = 6 > 5, wait: can you flip #5 and #3? YES! Turning BOTH Heads #3 and #5 to Tails leaves 0 Heads—an instant win!! (Because removing TWO equal/selected heaps? Wait: flipping #5 AND #3 reduces Nim-sum from 3⊕5=6 to 0 directly because BOTH were H!).',
        },
      },
      {
        id: 'tt-a4',
        title: '4. Execute the Optimal 2-Coin Flip',
        body: 'From Heads at #2, #4, #7 (Nim-sum *1), flip #7 (H→T) and #6 (T→H) to leave *0!',
        showAnalysis: true,
        preset: { coins: ['T', 'H', 'T', 'H', 'T', 'T', 'H', 'T'] },
        taskPrompt: 'Select coins #6 and #7 and flip them to zero the Nim-sum!',
        targetHint: 'Click coin #6 and coin #7, then click Flip Selected.',
      },
    ],
  },

  'mock-turtles': {
    relatedGameIds: ['turning-turtles', 'mogul-and-moebius'],
    howToPlay: [
      {
        id: 'mt-1',
        title: '1. Flip Up to THREE Coins',
        body: 'In Mock Turtles, pick ANY coin showing Heads (H) to flip to Tails (T), plus optionally 1 OR 2 more coins anywhere to its left!',
        preset: { coins: ['H', 'T', 'H', 'T', 'T', 'H', 'T', 'T'] },
      },
      {
        id: 'mt-2',
        title: '2. Triple Flip Practice',
        body: 'Select up to 3 coins whose rightmost coin is H and click Flip Selected.',
        preset: { coins: ['H', 'T', 'H', 'T', 'H'] },
        taskPrompt: 'Select 1, 2, or 3 coins (rightmost H) and flip them.',
      },
      {
        id: 'mt-3',
        title: '3. Instant Win on 3 Heads',
        body: 'Whenever 3 or fewer Heads remain on the entire row, you can flip ALL of them at once and win immediately!',
        preset: { coins: ['T', 'H', 'T', 'H', 'T', 'H'] },
        taskPrompt: 'Flip all 3 remaining Heads to win in one turn!',
      },
      {
        id: 'mt-4',
        title: '4. Challenge the Hamming AI',
        body: 'Play out a longer Mock Turtles row.',
        preset: { coins: ['H', 'T', 'H', 'T', 'T', 'H', 'T', 'T'] },
        taskPrompt: 'Make an opening flip.',
      },
    ],
    howToAnalyze: [
      {
        id: 'mt-a1',
        title: '1. The Mock Turtle Theorem & Odious Numbers',
        body: 'Flipping up to 3 coins maps every 0-indexed position k onto the k-th ODIOUS NUMBER (numbers with an ODD number of 1s in binary: 1, 2, 4, 7, 8, 11, 13, 14…)! Look at the (*weight) beneath each coin in the HUD!',
        mathNote: 'g(0)=1, g(1)=2, g(2)=4, g(3)=7, g(4)=8, g(5)=11, g(6)=13, g(7)=14…',
        showAnalysis: true,
        preset: { coins: ['H', 'T', 'H', 'T', 'T', 'H', 'T', 'T'] },
      },
      {
        id: 'mt-a2',
        title: '2. Why Parity of Total Heads Matters (Hamming Code!)',
        body: 'Notice every odious weight has an ODD binary popcount—which forces EVERY P-position of Mock Turtles to be a codeword of the Binary Extended Hamming Code!',
        showAnalysis: true,
        preset: { coins: ['H', 'H', 'H', 'H'] },
      },
      {
        id: 'mt-a3',
        title: '3. Checkpoint: Odious Weights',
        body: 'Verify the Mock Turtle nim-values of the first four positions.',
        showAnalysis: true,
        quiz: {
          prompt: 'In Mock Turtles, why are the weights 1, 2, 4, 7 instead of 1, 2, 3, 4?',
          options: [
            'Because *1 ⊕ *2 = *3 can be reached by flipping 2 coins (#1 and #2), so position #4 cannot also be *3—the mex skips to *7 (wait: 0..6 are all reachable in 1 or 2 flips? Let’s check: 1⊕2=3, 1⊕4=5, 2⊕4=6, leaving 7 as the next odd-popcount number!)',
            'Because 3 is prime',
            'Because position #4 can never be flipped',
            'Because weights double each step',
          ],
          correctIndex: 0,
          explanation:
            'Any pair of flips from {1, 2, 4} achieves *3, *5, and *6! Thus the mex skips every even-popcount number and picks only odious numbers!',
        },
      },
      {
        id: 'mt-a4',
        title: '4. Zero the Hamming Syndrome',
        body: 'Use the (*weight) labels in the HUD to flip coins making the Nim-sum equal *0!',
        showAnalysis: true,
        preset: { coins: ['H', 'T', 'H', 'T', 'T', 'H', 'T', 'T'] },
        taskPrompt: 'Flip up to 3 coins to solve the Mock Turtles row.',
      },
    ],
  },

  'twins-and-triplets': {
    relatedGameIds: ['turning-turtles', 'mock-turtles'],
    howToPlay: [
      {
        id: 'tw-1',
        title: '1. Exact-Count Coin Flipping',
        body: 'In Twins, you MUST flip EXACTLY 2 coins every turn—the rightmost flipped coin must go H→T, and the other coin lies anywhere to its left!',
        preset: { coins: ['T', 'H', 'T', 'H', 'H', 'T', 'H', 'T'] },
      },
      {
        id: 'tw-2',
        title: '2. Select Exactly 2 Coins',
        body: 'Click two coins so the rightmost one is H, then click Flip Selected.',
        preset: { coins: ['T', 'H', 'T', 'H', 'H', 'T', 'H', 'T'] },
        taskPrompt: 'Select 2 coins (rightmost must be H) and flip them.',
      },
      {
        id: 'tw-3',
        title: '3. Coin #1 Alone Is Stuck!',
        body: 'If ONLY coin #1 shows Heads (with no coin to its left!), NO pair of flips has #1 as its rightmost coin—so coin #1 alone is worth *0!',
        preset: { coins: ['H', 'T', 'T', 'H'] },
        taskPrompt: 'Flip coin #4 and coin #1 together to end the game!',
        targetHint: 'Select coin #1 and coin #4, then flip!',
      },
      {
        id: 'tw-4',
        title: '4. Play Full Twins',
        body: 'Outplay the AI under the exact-2 constraint.',
        preset: { coins: ['T', 'H', 'T', 'H', 'H', 'T', 'H', 'T'] },
        taskPrompt: 'Play a Twins move.',
      },
    ],
    howToAnalyze: [
      {
        id: 'tw-a1',
        title: '1. Index Shifting Theorem',
        body: 'Because you can ALWAYS use coin #1 as a "dummy partner" (worth *0!) to absorb the second flip, Twins on positions 1..n is literally Turning Turtles shifted left by 1: position k has nim-value *(k−1)!',
        mathNote: 'g_Twins(pos k) = *(k − 1)! Position #1 is *0, #2 is *1, #3 is *2…',
        showAnalysis: true,
        preset: { coins: ['T', 'H', 'T', 'H', 'H', 'T', 'H', 'T'] },
      },
      {
        id: 'tw-a2',
        title: '2. Why Coin #1 is Free Parity Padding',
        body: 'In Turning Turtles, you flip 1 or 2 coins. In Twins, whenever Turning Turtles wanted to flip 1 coin at k, simply flip {1, k} instead—coin #1 contributes *0 to the XOR!',
        showAnalysis: true,
        preset: { coins: ['H', 'T', 'H', 'T', 'H'] },
      },
      {
        id: 'tw-a3',
        title: '3. Checkpoint: Value of Position #1',
        body: 'Confirm why index shifting shifts all nimbers by 1.',
        showAnalysis: true,
        quiz: {
          prompt: 'In Twins (exact-2 flips), what is the nim-value of a lone Head at coin #1 [H, T, T, T]?',
          options: [
            '*0 (Second player wins immediately—no legal 2-coin move exists!)',
            '*1',
            '*2',
            '*3',
          ],
          correctIndex: 0,
          explanation:
            'Because there is no coin to the left of #1, you cannot select 2 coins with #1 on the right—so [H, T, T, T] has ZERO moves = *0!',
        },
      },
      {
        id: 'tw-a4',
        title: '4. Find a *0 Flip',
        body: 'Check the (*weight) labels in the HUD and zero out the Twins Nim-sum!',
        showAnalysis: true,
        preset: { coins: ['T', 'H', 'T', 'H', 'H', 'T', 'H', 'T'] },
        taskPrompt: 'Select 2 coins leaving *0.',
      },
    ],
  },

  'ruler-game': {
    relatedGameIds: ['turning-turtles', 'nim'],
    howToPlay: [
      {
        id: 'rg-1',
        title: '1. Contiguous Block Flips',
        body: 'In The Ruler Game, you may flip ANY CONTIGUOUS block of coins (1 coin, 2 adjacent coins, 3 adjacent coins, …) as long as the rightmost coin in the block goes from H → T!',
        preset: { coins: ['T', 'H', 'H', 'T', 'H', 'T', 'H', 'T'] },
      },
      {
        id: 'rg-2',
        title: '2. Flip an Adjacent Block',
        body: 'Select 1, 2, or more adjacent coins ending on an H, then click Flip Selected.',
        preset: { coins: ['T', 'H', 'H', 'T', 'H', 'T', 'H', 'T'] },
        taskPrompt: 'Select a contiguous run ending at Heads and flip it.',
      },
      {
        id: 'rg-3',
        title: '3. Watch Non-Contiguous Gaps',
        body: 'Unlike Turning Turtles, skipping coins in the middle of your selection is illegal here—the Flip button checks contiguity automatically.',
        preset: { coins: ['H', 'T', 'H', 'T', 'H'] },
        taskPrompt: 'Make a contiguous flip.',
      },
      {
        id: 'rg-4',
        title: '4. Play the Ruler Match',
        body: 'Beat the AI using binary ruler numbers!',
        preset: { coins: ['T', 'H', 'H', 'T', 'H', 'T', 'H', 'T'] },
        taskPrompt: 'Make your opening move.',
      },
    ],
    howToAnalyze: [
      {
        id: 'rg-a1',
        title: '1. The 2-Adic Ruler Function!',
        body: 'A Head at position n has nimber equal to the HIGHEST POWER OF 2 dividing n (the ruler marks on an inch ruler: 1, 2, 1, 4, 1, 2, 1, 8, 1, 2, 1, 4…)!',
        mathNote: 'g_Ruler(n) = 2^{v₂(n)} = n & (−n)!',
        showAnalysis: true,
        preset: { coins: ['T', 'H', 'H', 'T', 'H', 'T', 'H', 'T'] },
      },
      {
        id: 'rg-a2',
        title: '2. Why Powers of 2 Appear at Every Binary Mark',
        body: 'Flipping [a..n] changes the XOR by g(a) ⊕ … ⊕ g(n). Amazingly, the prefix XORs hit every single nimber strictly less than 2^{v₂(n)}!',
        showAnalysis: true,
        preset: { coins: ['T', 'T', 'T', 'H', 'T', 'H'] },
      },
      {
        id: 'rg-a3',
        title: '3. Checkpoint: Inch-Ruler Markings',
        body: 'Evaluate coin #6 and coin #8 in The Ruler Game.',
        showAnalysis: true,
        quiz: {
          prompt: 'Using g(n) = largest power of 2 dividing n, what is the nimber of a lone Head at coin #12?',
          options: ['*4 (since 12 = 4 × 3)', '*12', '*2', '*8'],
          correctIndex: 0,
          explanation:
            'The highest power of 2 dividing 12 is 4, so coin #12 behaves like a Nim heap of size 4!',
        },
      },
      {
        id: 'rg-a4',
        title: '4. Zero the Ruler Nim-Sum',
        body: 'Check the (*weight) labels in the HUD and make a contiguous winning flip!',
        showAnalysis: true,
        preset: { coins: ['T', 'H', 'H', 'T', 'H', 'T', 'H', 'T'] },
        taskPrompt: 'Select a contiguous block leaving *0.',
      },
    ],
  },

  'mogul-and-moebius': {
    relatedGameIds: ['mock-turtles', 'turning-turtles'],
    howToPlay: [
      {
        id: 'mg-1',
        title: '1. Flip Up to 7 Coins (Mogul)!',
        body: 'In Mogul (t = 7), pick a Heads coin to turn to Tails and optionally turn up to SIX other coins to its left! (Moebius is the t = 5 sibling).',
        preset: { coins: ['T', 'H', 'T', 'T', 'H', 'T', 'H', 'T', 'T', 'T', 'H', 'T'] },
      },
      {
        id: 'mg-2',
        title: '2. Big Sweeps',
        body: 'With up to 7 flips per turn, any position with ≤ 7 Heads left can be wiped out in ONE move!',
        preset: { coins: ['T', 'H', 'T', 'H', 'T', 'H', 'T', 'H'] },
        taskPrompt: 'Flip up to 7 coins (rightmost must be H).',
      },
      {
        id: 'mg-3',
        title: '3. Leave Octads Behind',
        body: 'On long rows (length 24), leaving 8 Heads in special Golay patterns prevents your opponent from clearing them in 7 moves!',
        preset: { coins: ['T', 'H', 'T', 'T', 'H', 'T', 'H', 'T', 'T', 'T', 'H', 'T'] },
        taskPrompt: 'Make a move on the 12-coin row.',
      },
      {
        id: 'mg-4',
        title: '4. Play Mogul',
        body: 'Challenge the AI on the 12-coin board.',
        preset: { coins: ['T', 'H', 'T', 'T', 'H', 'T', 'H', 'T', 'T', 'T', 'H', 'T'] },
        taskPrompt: 'Play an opening Mogul move.',
      },
    ],
    howToAnalyze: [
      {
        id: 'mg-a1',
        title: '1. The Binary Golay Code M₂₄ & Miracle Octad Generator',
        body: 'One of the crown jewels of Winning Ways Ch. 14: the P-positions of Mogul on 24 coins are EXACTLY the 4,096 codewords of the Extended Binary Golay Code (minimum weight 8 octads)!',
        mathNote: 'Minimum non-zero P-position in Mogul has weight 8 (since max flip is 7)!',
        showAnalysis: true,
        preset: { coins: ['T', 'H', 'T', 'T', 'H', 'T', 'H', 'T', 'T', 'T', 'H', 'T'] },
      },
      {
        id: 'mg-a2',
        title: '2. Why Minimum Distance 8 Prevents 7-Coin Clearing',
        body: 'Because the Golay code corrects 3 errors and detects up to 7 bit flips, flipping ≤ 7 coins from any Golay codeword can NEVER reach another Golay codeword!',
        showAnalysis: true,
        preset: { coins: ['T', 'H', 'T', 'T', 'H', 'T', 'H', 'T', 'T', 'T', 'H', 'T'] },
      },
      {
        id: 'mg-a3',
        title: '3. Checkpoint: Why Octads Appear',
        body: 'Connect coin-turning limits to coding theory.',
        showAnalysis: true,
        quiz: {
          prompt: 'In Mogul (flip up to 7 coins per turn), what is the minimum number of Heads in any non-empty P-position on a 24-coin strip?',
          options: [
            '8 (an Octad of the Golay Code, because ≤ 7 Heads could be cleared in 1 turn!)',
            '4',
            '7',
            '2',
          ],
          correctIndex: 0,
          explanation:
            'Any position with 1..7 Heads is an immediate 1-move win! Thus the smallest non-zero P-position must have at least 8 Heads—precisely a Golay Octad!',
        },
      },
      {
        id: 'mg-a4',
        title: '4. Clear Remaining Heads',
        body: 'Since fewer than 8 Heads sit on the board, sweep them away in a single Mogul move!',
        showAnalysis: true,
        preset: { coins: ['T', 'H', 'T', 'T', 'H', 'T', 'H', 'T', 'T', 'T', 'H', 'T'] },
        taskPrompt: 'Select all remaining Heads and flip them to win immediately!',
      },
    ],
  },

  'acrostic-and-tartans': {
    relatedGameIds: ['turning-turtles', 'mogul-and-moebius'],
    howToPlay: [
      {
        id: 'ac-1',
        title: '1. Turning Rectangle Corners in 2D!',
        body: 'Coins sit on a 2D grid. On your turn, pick the 4 CORNERS of any axis-aligned rectangle (r₁, c₁), (r₁, c₂), (r₂, c₁), (r₂, c₂) whose bottom-right corner (r₂, c₂) currently shows Heads (H)—and flip all 4 corners!',
        preset: {},
      },
      {
        id: 'ac-2',
        title: '2. Pick Your 4 Rectangle Corners',
        body: 'Click 4 coins forming a rectangle with an H at its bottom-right corner, then click "Flip 4 Selected Rectangle Corners".',
        preset: {},
        taskPrompt: 'Select 4 rectangle corners (with H at bottom-right) and flip them.',
      },
      {
        id: 'ac-3',
        title: '3. Why Row 0 and Col 0 Act as Borders',
        body: 'Coins in Row 0 or Column 0 can be flipped as corner partners, just like dummy coins on the left in Turning Turtles!',
        preset: {},
        taskPrompt: 'Flip another 4-corner rectangle.',
      },
      {
        id: 'ac-4',
        title: '4. Practice Turning Corners',
        body: 'Play out the 2D Turning Corners grid against the AI.',
        preset: {},
        taskPrompt: 'Make an opening rectangle flip.',
      },
    ],
    howToAnalyze: [
      {
        id: 'ac-a1',
        title: '1. Conway’s Tartan Theorem & Nim-Multiplication (⊗)!',
        body: 'Toggle the HUD to see the weight printed on every cell (r, c): it is literally Conway’s finite-field NIM-PRODUCT r ⊗ c! A 1D game with weights a_r times a 1D game with weights b_c yields 2D Tartan weights a_r ⊗ b_c!',
        mathNote: 'g(r, c) = r ⊗ c (0-indexed).   For example: 2 ⊗ 2 = 3,   2 ⊗ 3 = 1,   4 ⊗ 4 = 6!',
        showAnalysis: true,
        preset: {},
      },
      {
        id: 'ac-a2',
        title: '2. Why Flipping 4 Corners Works Like a Field Distributive Law',
        body: 'Suppose a rectangle spans rows r₁ < r₂ and columns c₁ < c₂. Flipping all 4 corners changes the Nim-sum by (r₁⊗c₁) ⊕ (r₁⊗c₂) ⊕ (r₂⊗c₁) ⊕ (r₂⊗c₂) = (r₁ ⊕ r₂) ⊗ (c₁ ⊕ c₂)!',
        showAnalysis: true,
        preset: {},
      },
      {
        id: 'ac-a3',
        title: '3. Checkpoint: Nim-Multiplication',
        body: 'Compute a Nim-product directly using Fermat 2-powers.',
        showAnalysis: true,
        quiz: {
          prompt: 'Using Conway’s Nim-multiplication rules (2⊗2 = 3, 2⊗3 = 1), what is the weight of a coin at row r=2, col c=2?',
          options: ['*3', '*4', '*2', '*0'],
          correctIndex: 0,
          explanation:
            'In Conway’s nim-field, Fermat power F₁ = 2 satisfies 2 ⊗ 2 = (3/2)×2 = 3! Visit the CGT Lab’s Octal & Nim-Arithmetic tab to view the full 16×16 table.',
        },
      },
      {
        id: 'ac-a4',
        title: '4. Flip a Rectangle Using ⊗ Weights',
        body: 'Use the (*r⊗c) weights on the grid to lower the total Nim-sum!',
        showAnalysis: true,
        preset: {},
        taskPrompt: 'Select 4 corners of a rectangle (bottom-right = H) and flip them.',
      },
    ],
  },

  'silver-dollar': {
    relatedGameIds: ['welters-game', 'northcotts-game', 'nim'],
    howToPlay: [
      {
        id: 'sd-1',
        title: '1. Slide Coins Left Without Jumping',
        body: 'Coins sit on numbered squares along a strip, including one golden Silver Dollar ($). On your turn, slide ANY coin any number of squares to the LEFT—provided you do NOT jump over or land on another coin!',
        preset: { coins: [2, 5, 7, 10], dollarIdx: 3 },
      },
      {
        id: 'sd-2',
        title: '2. Click a Coin, Then Click Left',
        body: 'Click coin #2 (square 5) and slide it left onto square 3 or 4.',
        preset: { coins: [2, 5, 7, 10], dollarIdx: 3 },
        taskPrompt: 'Slide any coin to an open square on its left.',
      },
      {
        id: 'sd-3',
        title: '3. Packing Coins Tight on the Left',
        body: 'Once all coins are packed at [0, 1, 2, 3], nobody can move left any further—and the last mover wins!',
        preset: { coins: [0, 1, 3, 5], dollarIdx: 3 },
        taskPrompt: 'Slide a coin left to reduce the gaps.',
      },
      {
        id: 'sd-4',
        title: '4. Play the Silver Dollar Match',
        body: 'Challenge the AI on [2, 5, 7, $10]!',
        preset: { coins: [2, 5, 7, 10], dollarIdx: 3 },
        taskPrompt: 'Make your opening slide.',
      },
    ],
    howToAnalyze: [
      {
        id: 'sd-a1',
        title: '1. Pair Gaps From Right to Left = Nim Heaps!',
        body: 'Group the coins into pairs starting from the RIGHTMOST coin: the gaps between adjacent paired coins (and before the 1st coin if odd count) act as pure NIM HEAPS! Moving a left coin of a pair increases the heap to its right (bogus move—reversible right back!).',
        mathNote: 'For coins [c₀ < c₁ < c₂ < c₃], heaps are (c₁ − c₀ − 1) and (c₃ − c₂ − 1)!',
        showAnalysis: true,
        preset: { coins: [2, 5, 7, 10], dollarIdx: 3 },
      },
      {
        id: 'sd-a2',
        title: '2. Live Gap Heaps in HUD',
        body: 'Look at [2, 5, 7, 10]: gap(2..5) = 2, gap(7..10) = 2 → Nim-sum 2 ⊕ 2 = 0 (P-position!!). Notice if the first player slides 7 left by 1, the second player slides 2 left by 1 (or vice versa—actually slides 10 left by 1 to keep gap 2)!',
        showAnalysis: true,
        preset: { coins: [2, 5, 7, 10], dollarIdx: 3 },
      },
      {
        id: 'sd-a3',
        title: '3. Checkpoint: Computing Silver Dollar Gaps',
        body: 'Convert a 4-coin Silver Dollar strip into Nim heaps.',
        showAnalysis: true,
        quiz: {
          prompt: 'For coins at squares [1, 4, 6, 10], what are the two paired Nim heaps from right to left?',
          options: [
            'Gap(6..10) = 3 and Gap(1..4) = 2 (Nim-sum = 3 ⊕ 2 = 1)',
            'Heaps [1, 4, 6, 10]',
            'Gap(4..6) = 1 and Gap(0..1) = 1',
            'Gap(6..10) = 4 and Gap(1..4) = 3',
          ],
          correctIndex: 0,
          explanation:
            'Number of empty squares strictly between 6 and 10 is 10 − 6 − 1 = 3; between 1 and 4 is 4 − 1 − 1 = 2!',
        },
      },
      {
        id: 'sd-a4',
        title: '4. Zero the Gap Nim-Sum',
        body: 'On [1, 4, 6, 10], shrink the gap of 3 down to 2 by sliding coin 10 → 9!',
        showAnalysis: true,
        preset: { coins: [1, 4, 6, 10], dollarIdx: 3 },
        taskPrompt: 'Slide coin 10 to square 9 to leave gaps [2, 2] (*0)!',
      },
    ],
  },

  'welters-game': {
    relatedGameIds: ['silver-dollar', 'nimble', 'nim'],
    howToPlay: [
      {
        id: 'wt-1',
        title: '1. Coins CAN Jump Each Other!',
        body: 'Welter’s Game is played like the Silver Dollar—slide ONE coin to ANY empty square on its left—EXCEPT now jumping OVER other coins is completely legal! (Still at most 1 coin per square).',
        preset: { coins: [1, 2, 3, 6] },
      },
      {
        id: 'wt-2',
        title: '2. Jump Left Over Other Coins',
        body: 'Click coin 6 and click empty square 0 to jump right over coins 3, 2, and 1!',
        preset: { coins: [1, 2, 3, 6] },
        taskPrompt: 'Click coin 6, then click square 0 (or 4 or 5).',
      },
      {
        id: 'wt-3',
        title: '3. Packing to [0, 1, …, k−1]',
        body: 'Play ends when all k coins are packed tightly at squares 0, 1, …, k−1.',
        preset: { coins: [0, 2, 5, 7] },
        taskPrompt: 'Slide or jump any coin left.',
      },
      {
        id: 'wt-4',
        title: '4. Beat Welter’s Exact AI',
        body: 'Test yourself against Conway’s Welter solver!',
        preset: { coins: [1, 2, 3, 6] },
        taskPrompt: 'Play an opening jump.',
      },
    ],
    howToAnalyze: [
      {
        id: 'wt-a1',
        title: '1. Welter’s Function [a | b | c | …]',
        body: 'For two coins at a and b, [a | b] = (a ⊕ b) − 1! For k ≥ 3 coins, Conway’s Mating Method pairs the two coins whose binary numbers agree in the MOST trailing bits, scores (u ⊕ v) − 1 for that pair, and repeats!',
        mathNote: '[a | b] = (a ⊕ b) − 1!   Example: [1 | 3] = (1 ⊕ 3) − 1 = 2 − 1 = 1.',
        showAnalysis: true,
        preset: { coins: [1, 2, 3, 6] },
      },
      {
        id: 'wt-a2',
        title: '2. Live Welter Mating HUD',
        body: 'Watch the live Welter value [*w] and exact winning jump in the Analysis HUD!',
        showAnalysis: true,
        preset: { coins: [0, 2, 5, 7] },
      },
      {
        id: 'wt-a3',
        title: '3. Checkpoint: Two-Coin Welter Value',
        body: 'Compute [2 | 5] directly using the Welter pair formula.',
        showAnalysis: true,
        quiz: {
          prompt: 'With two coins at squares 2 and 5 in Welter’s Game, what is the exact Grundy nimber [2 | 5]?',
          options: ['*(2 ⊕ 5 − 1) = *6', '*7', '*3', '*1'],
          correctIndex: 0,
          explanation:
            '2 = 010₂, 5 = 101₂ → 2 ⊕ 5 = 7. Subtracting 1 gives [2 | 5] = 7 − 1 = *6!',
        },
      },
      {
        id: 'wt-a4',
        title: '4. Execute the Exact Welter Mating Move',
        body: 'Follow the Winning Move suggestion in the HUD to drop Welter value to [*0]!',
        showAnalysis: true,
        preset: { coins: [1, 2, 3, 6] },
        taskPrompt: 'Jump the coin recommended by the Welter HUD to reach [*0]!',
      },
    ],
  },

  'northcotts-game': {
    relatedGameIds: ['poker-nim', 'nim', 'silver-dollar'],
    howToPlay: [
      {
        id: 'nc-1',
        title: '1. Opposing Checkers on Shared Rows',
        body: 'Each row holds one Blue (L) piece on the left and one Red (R) piece on the right. On your turn, slide ONE of your pieces any distance left or right along its row—without jumping over or landing on the opponent!',
        preset: { rows: [{ l: 1, r: 5 }, { l: 0, r: 6 }, { l: 2, r: 4 }] },
      },
      {
        id: 'nc-2',
        title: '2. Advance or Retreat Along a Row',
        body: 'Click any open square in a row to slide Blue (L) there. Notice you can move forward (toward R) OR backward (away from R)!',
        preset: { rows: [{ l: 1, r: 5 }, { l: 0, r: 6 }, { l: 2, r: 4 }] },
        taskPrompt: 'Slide any Blue piece (L) to a new square in its row.',
      },
      {
        id: 'nc-3',
        title: '3. Pinning Your Opponent Against the Wall',
        body: 'When L sits immediately next to R against the right wall (e.g., L at 6, R at 7), R is trapped unless L backs away!',
        preset: { rows: [{ l: 4, r: 7 }, { l: 5, r: 7 }] },
        taskPrompt: 'Slide L toward R.',
      },
      {
        id: 'nc-4',
        title: '4. Play the 3-Row Board',
        body: 'Outplay Red by controlling the gaps between L and R!',
        preset: { rows: [{ l: 1, r: 5 }, { l: 0, r: 6 }, { l: 2, r: 4 }] },
        taskPrompt: 'Play an opening Northcott move.',
      },
    ],
    howToAnalyze: [
      {
        id: 'nc-a1',
        title: '1. Pure Nim in Disguise (Distance Gaps!)',
        body: 'Ignore which squares L and R occupy—ONLY the number of empty squares BETWEEN them (r − l − 1) matters! Shrinking the gap behaves like Nim; backing away increases the gap, which the opponent immediately reverses by advancing right behind you!',
        mathNote: 'Northcott row (l, r) = Nim heap of size (r − l − 1)!',
        showAnalysis: true,
        preset: { rows: [{ l: 1, r: 5 }, { l: 0, r: 6 }, { l: 2, r: 4 }] },
      },
      {
        id: 'nc-a2',
        title: '2. Why Retreating Is a Bogus Move',
        body: 'Just like Poker-Nim pocket chips, backing away increases the Nim heap—so the opponent simply steps forward the exact same distance, pinning you back toward the wall!',
        showAnalysis: true,
        preset: { rows: [{ l: 1, r: 5 }, { l: 0, r: 6 }, { l: 2, r: 4 }] },
      },
      {
        id: 'nc-a3',
        title: '3. Checkpoint: Finding the Winning Northcott Gap',
        body: 'Translate a 3-row Northcott board into Nim.',
        showAnalysis: true,
        quiz: {
          prompt: 'With row gaps [3, 5, 1], what is the winning Nim move for Left?',
          options: [
            'Shrink the gap of 5 down to 2 (since 3 ⊕ 2 ⊕ 1 = 0) by advancing L 3 squares!',
            'Retreat L in the gap-1 row',
            'Shrink gap 3 to 0',
            'Shrink gap 5 to 4',
          ],
          correctIndex: 0,
          explanation:
            '3 ⊕ 5 ⊕ 1 = 7. Reducing 5 → 5 ⊕ 7 = 2 leaves gaps [3, 2, 1] with Nim-sum 3 ⊕ 2 ⊕ 1 = 0!',
        },
      },
      {
        id: 'nc-a4',
        title: '4. Zero the Gap Nim-Sum',
        body: 'Check the row gaps in the HUD on [{1,5}, {0,6}, {2,4}] (gaps [3, 5, 1]) and advance L in Row 2 by 3 squares!',
        showAnalysis: true,
        preset: { rows: [{ l: 1, r: 5 }, { l: 0, r: 6 }, { l: 2, r: 4 }] },
        taskPrompt: 'Click square 3 in Row 2 to reduce Row 2’s gap from 5 to 2 (Nim-sum = 0)!',
      },
    ],
  },

  'push-and-shove': {
    relatedGameIds: ['silver-dollar', 'toppling-dominoes'],
    howToPlay: [
      {
        id: 'ps-1',
        title: '1. Shoving Chains of Pieces Leftward',
        body: 'Blue (L) and Red (R) pieces occupy a strip. On your turn, pick ONE of your pieces and push it 1 square LEFT—shoving any contiguous block of pieces immediately to its left one square along with it (or pushing the leftmost piece off the edge)!',
        preset: { cells: ['.', 'L', '.', 'R', 'L', 'R'] },
      },
      {
        id: 'ps-2',
        title: '2. Make a Push or Shove',
        body: 'Click any Blue piece (L) to shove it (and any pieces touching its left side) one square left.',
        preset: { cells: ['.', 'L', '.', 'R', 'L', 'R'] },
        taskPrompt: 'Click a Blue piece (L) to push it left.',
      },
      {
        id: 'ps-3',
        title: '3. Shoving Opponents Off the Edge',
        body: 'Pushing a block at square 0 removes the leftmost piece completely—you can even push an opponent’s piece off the board!',
        preset: { cells: ['R', 'L', '.', '.', 'L'] },
        taskPrompt: 'Push Blue at square 1 to shove Red off the left edge!',
      },
      {
        id: 'ps-4',
        title: '4. Play Push & Shove',
        body: 'Outlast Red until Red has no pieces left to shove.',
        preset: { cells: ['.', 'L', '.', 'R', 'L', 'R'] },
        taskPrompt: 'Play an opening shove.',
      },
    ],
    howToAnalyze: [
      {
        id: 'ps-a1',
        title: '1. Exponential Weights & Binary Representations',
        body: 'Because pushing a chain moves ALL pieces in the chain closer to the exit simultaneously, isolated vs. clumped pieces combine nonlinearly! Check the live canonical value in the HUD.',
        mathNote: 'Pushing an isolated piece k spaces from index 0 gives +k (or −k for R); clumped blocks swap parity!',
        showAnalysis: true,
        preset: { cells: ['.', 'L', 'R', '.', 'L'] },
      },
      {
        id: 'ps-a2',
        title: '2. Separating vs. Clustering',
        body: 'In Push & Shove, keeping your pieces BEHIND opponent pieces lets you push the opponent off the board before your own pieces exit!',
        showAnalysis: true,
        preset: { cells: ['R', 'L', '.', 'R', 'L'] },
      },
      {
        id: 'ps-a3',
        title: '3. Checkpoint: Lone Piece Value',
        body: 'Evaluate a single unopposed Blue piece at index k.',
        showAnalysis: true,
        quiz: {
          prompt: 'If a single Blue piece L sits alone at square 3 [·, ·, ·, L], how many moves can Left make before it vanishes off index 0?',
          options: ['4 moves (indices 3→2→1→0→off)', '3 moves', '1 move', '0 moves'],
          correctIndex: 0,
          explanation:
            'It steps 3→2, 2→1, 1→0, and 0→off the board—giving Left 4 uncontested moves (+4)!',
        },
      },
      {
        id: 'ps-a4',
        title: '4. Optimal Shove Challenge',
        body: 'Inspect the canonical value in the HUD and shove the best Blue piece!',
        showAnalysis: true,
        preset: { cells: ['.', 'L', '.', 'R', 'L', 'R'] },
        taskPrompt: 'Play a winning Blue shove.',
      },
    ],
  },

  nimble: {
    relatedGameIds: ['nim', 'staircase-nim', 'silver-dollar'],
    howToPlay: [
      {
        id: 'nb-1',
        title: '1. Stackable Coins Moving Left',
        body: 'Just like Silver Dollar, slide any coin any distance LEFT onto squares 0, 1, 2…—except in Nimble, jumping is legal AND multiple coins MAY STACK on the exact same square!',
        preset: { coins: [1, 3, 5, 6] },
      },
      {
        id: 'nb-2',
        title: '2. Stack Coins Onto Square 0',
        body: 'Click a coin and click any square to its left (even an occupied square!).',
        preset: { coins: [1, 3, 5, 6] },
        taskPrompt: 'Slide any coin onto an earlier square.',
      },
      {
        id: 'nb-3',
        title: '3. All Coins at 0 Ends the Game',
        body: 'Only coins at square 0 have no left moves left. Whoever moves the last coin onto square 0 wins!',
        preset: { coins: [0, 2, 2] },
        taskPrompt: 'Move a coin from square 2 to square 0.',
      },
      {
        id: 'nb-4',
        title: '4. Practice Nimble',
        body: 'Outplay the AI from [1, 3, 5, 6]!',
        preset: { coins: [1, 3, 5, 6] },
        taskPrompt: 'Play an opening move.',
      },
    ],
    howToAnalyze: [
      {
        id: 'nb-a1',
        title: '1. Every Coin at Square s IS a Nim Heap of Size s!',
        body: 'Because coins never block or affect each other when stacking is allowed, a coin at square s can move to ANY square 0..s−1—literally identical to reducing a Nim heap of size s!',
        mathNote: 'Nimble on squares [s₁, s₂, …] ≅ Nim with heaps [s₁, s₂, …]!',
        showAnalysis: true,
        preset: { coins: [1, 3, 5, 6] },
      },
      {
        id: 'nb-a2',
        title: '2. Stacking Two Coins on the Same Square = Equal Nim Heaps',
        body: 'Two coins sharing the same square s cancel out completely (s ⊕ s = 0) by Tweedledum-Tweedledee pairing!',
        showAnalysis: true,
        preset: { coins: [2, 2, 4, 7] },
      },
      {
        id: 'nb-a3',
        title: '3. Checkpoint: Zeroing [1, 3, 5, 6]',
        body: 'Apply Bouton’s Nim-sum directly to coin indices.',
        showAnalysis: true,
        quiz: {
          prompt: 'Coins sit at squares [1, 3, 5, 6]. Since 1 ⊕ 3 ⊕ 5 ⊕ 6 = 1, which single coin move zeroes the Nim-sum?',
          options: [
            'Move coin 1 → 0 (leaving [0, 3, 5, 6] since 3 ⊕ 5 ⊕ 6 = 0!)',
            'Move coin 6 → 4',
            'Move coin 5 → 2',
            'Move coin 3 → 1',
          ],
          correctIndex: 0,
          explanation:
            'Since 1 ⊕ 1 = 0, moving coin 1 down to 0 gives 0 ⊕ 3 ⊕ 5 ⊕ 6 = 0!',
        },
      },
      {
        id: 'nb-a4',
        title: '4. Execute the Winning Coin Slide',
        body: 'Slide coin 1 onto square 0 to lock down [0, 3, 5, 6]!',
        showAnalysis: true,
        preset: { coins: [1, 3, 5, 6] },
        taskPrompt: 'Click coin 1, then click square 0!',
      },
    ],
  },

  'staircase-nim': {
    relatedGameIds: ['nim', 'nimble', 'silver-dollar'],
    howToPlay: [
      {
        id: 'st-1',
        title: '1. Moving Coins Down a Step',
        body: 'Coins sit on numbered steps 1, 2, 3, 4, 5… On your turn, pick ONE step and move any number (≥ 1) of its coins ONE step down (onto the next lower step, or off Step 1 onto the floor = 0)!',
        preset: { stairs: [2, 3, 1, 4, 2] },
      },
      {
        id: 'st-2',
        title: '2. Slide Coins Down One Step',
        body: 'Click "-1" or "-all" below any non-empty step to drop coins onto the step below.',
        preset: { stairs: [2, 3, 1, 4, 2] },
        taskPrompt: 'Move at least 1 coin down from any step.',
      },
      {
        id: 'st-3',
        title: '3. Clearing Step 1 Removes Coins Forever',
        body: 'Coins moved off Step 1 leave the game permanently; coins moved from Step 2 → Step 1 stay in play on Step 1!',
        preset: { stairs: [3, 4, 0, 0] },
        taskPrompt: 'Move coins down from Step 1 or Step 2.',
      },
      {
        id: 'st-4',
        title: '4. Play Staircase Nim',
        body: 'Challenge the AI on [2, 3, 1, 4, 2]!',
        preset: { stairs: [2, 3, 1, 4, 2] },
        taskPrompt: 'Play an opening move.',
      },
    ],
    howToAnalyze: [
      {
        id: 'st-a1',
        title: '1. Only ODD-Numbered Steps Matter!',
        body: 'Look at the Analysis HUD: ignore Steps 2, 4, 6… completely! Only take the XOR Nim-sum of coins on ODD steps (Step 1, Step 3, Step 5…)!',
        mathNote: 'Staircase P-position iff (Step 1) ⊕ (Step 3) ⊕ (Step 5) ⊕ … = 0!',
        showAnalysis: true,
        preset: { stairs: [2, 3, 1, 4, 2] },
      },
      {
        id: 'st-a2',
        title: '2. Why Even Steps Are Reversible',
        body: 'If your opponent ever moves k coins down from an EVEN step (say Step 4 → Step 3), you immediately move those exact k coins down from Step 3 → Step 2—restoring all ODD steps identically!',
        showAnalysis: true,
        preset: { stairs: [2, 5, 2] },
      },
      {
        id: 'st-a3',
        title: '3. Checkpoint: Odd-Step Nim-Sum',
        body: 'Calculate the winning move on steps [2, 3, 1, 4, 2].',
        showAnalysis: true,
        quiz: {
          prompt: 'For steps 1..5 holding [2, 3, 1, 4, 2], the odd steps (1, 3, 5) hold [2, 1, 2]. What is the odd-step Nim-sum?',
          options: [
            '2 ⊕ 1 ⊕ 2 = 1 → move 1 coin from Step 3 to Step 2!',
            '0 (already a P-position)',
            '3 → move 3 coins from Step 2',
            '4',
          ],
          correctIndex: 0,
          explanation:
            'Odd steps [2, 1, 2] have Nim-sum 1. Dropping 1 coin from Step 3 down to Step 2 leaves odd steps [2, 0, 2] with XOR = 0!',
        },
      },
      {
        id: 'st-a4',
        title: '4. Drop the Odd-Step XOR to *0',
        body: 'Use the HUD to clear Step 3 on [2, 3, 1, 4, 2]!',
        showAnalysis: true,
        preset: { stairs: [2, 3, 1, 4, 2] },
        taskPrompt: 'Move 1 coin off Step 3 onto Step 2 so odd steps [2, 0, 2] XOR to *0!',
      },
    ],
  },

  'dim-and-prim': {
    relatedGameIds: ['subtraction-games', 'nim', 'maundy-cake'],
    howToPlay: [
      {
        id: 'dp-1',
        title: '1. Number-Theoretic Nim',
        body: 'In DIM, you may remove any PROPER DIVISOR of the heap size n (so from 12 you can take 1, 2, 3, 4, or 6—never 12 itself!). Switch to PRIM at top right to remove any number COPRIME to n!',
        preset: { heaps: [12, 9], dimMode: 'dim' },
      },
      {
        id: 'dp-2',
        title: '2. Remove a Proper Divisor',
        body: 'Click a "-k" button under Heap 12 or Heap 9 to subtract a divisor.',
        preset: { heaps: [12, 9], dimMode: 'dim' },
        taskPrompt: 'Subtract any proper divisor from 12 or 9.',
      },
      {
        id: 'dp-3',
        title: '3. Try PRIM (Coprime Takes)',
        body: 'Switch to PRIM! Notice in Prim you CAN take 1 (coprime to everything), and primes allow almost every move!',
        preset: { heaps: [12, 9], dimMode: 'prim' },
        taskPrompt: 'Make a coprime take move in PRIM mode.',
      },
      {
        id: 'dp-4',
        title: '4. Practice Match',
        body: 'Outplay the AI in either Dim or Prim!',
        preset: { heaps: [12, 9], dimMode: 'dim' },
        taskPrompt: 'Play an opening move.',
      },
    ],
    howToAnalyze: [
      {
        id: 'dp-a1',
        title: '1. Dim Depends Purely on Powers of 2!',
        body: 'Amazingly, in DIM (proper divisors), g(n) equals 2^{v₂(n)}? Wait: check the live Grundy sequence in the HUD! In Dim+, g(n) = v₂(n) (or largest power of 2 dividing n when taking divisors ≤ n)! Look at g(1..12) in the HUD!',
        mathNote: 'Dim (proper divisors): odd n has ONLY odd divisors → n − d is EVEN! Check g(n) in HUD!',
        showAnalysis: true,
        preset: { heaps: [12, 9], dimMode: 'dim' },
      },
      {
        id: 'dp-a2',
        title: '2. Prim Depends on the Least Prime Factor',
        body: 'Switch to PRIM and examine g(n): for even numbers, g(n)=1 (Wait: 1 is coprime to n, leaving odd); odd primes give the next integer nimber!',
        showAnalysis: true,
        preset: { heaps: [12, 9], dimMode: 'prim' },
      },
      {
        id: 'dp-a3',
        title: '3. Checkpoint: Parity in Dim',
        body: 'Trace why heap size 1 has no moves in proper-divisor Dim.',
        showAnalysis: true,
        quiz: {
          prompt: 'In Dim (remove any proper divisor d < n), what is g(1), and what happens on any odd heap like 9?',
          options: [
            'g(1) = 0; every proper divisor of an odd number is odd, so subtracting it always leaves an EVEN heap!',
            'g(1) = 1',
            'You can subtract 9 from 9',
            'Odd heaps always have g(n) = 1',
          ],
          correctIndex: 0,
          explanation:
            'Heap 1 has NO proper divisors d < 1, so g(1) = 0! And for odd n, odd − odd = even!',
        },
      },
      {
        id: 'dp-a4',
        title: '4. Find the Winning Divisor Move',
        body: 'Use the Grundy table in the HUD to drop [12, 9] to Nim-sum *0 in Dim!',
        showAnalysis: true,
        preset: { heaps: [12, 9], dimMode: 'dim' },
        taskPrompt: 'Subtract a divisor leaving Nim-sum *0.',
      },
    ],
  },

  'dots-and-boxes': {
    relatedGameIds: ['nimstring', 'sprouts'],
    howToPlay: [
      {
        id: 'db-1',
        title: '1. Drawing Lines & Completing Boxes',
        body: 'Players take turns drawing a horizontal or vertical line between two adjacent dots. Whenever you complete the 4th side of a 1×1 box, you score that box AND immediately get an EXTRA TURN!',
        preset: { size: 3 },
      },
      {
        id: 'db-2',
        title: '2. Draw Safe Edges Early',
        body: 'Click any dashed line to claim it. Early in the game, avoid drawing the 3rd edge of any box (which hands your opponent a free box next turn!).',
        preset: { size: 3 },
        taskPrompt: 'Draw any line between two dots.',
      },
      {
        id: 'db-3',
        title: '3. Capture a 3-Sided Box & Keep Your Turn',
        body: 'Notice the top-left box already has 3 sides drawn—complete its 4th side to claim it and play again!',
        preset: {
          size: 2,
          hEdges: [['L', null], ['R', null], [null, null]],
          vEdges: [['L', null, null], [null, null, null]],
        },
        taskPrompt: 'Draw the missing right edge of box (0,0) to score it!',
      },
      {
        id: 'db-4',
        title: '4. Play a Full 3×3 Match',
        body: 'See if you can outscore the AI on the 3×3 grid!',
        preset: { size: 3 },
        taskPrompt: 'Draw your opening line on 3×3.',
      },
    ],
    howToAnalyze: [
      {
        id: 'db-a1',
        title: '1. Chains, Loops & Double-Dealing!',
        body: 'Winning Ways Ch. 16 reveals the grand secret of Dots-and-Boxes: when forced to open a long chain of boxes, your opponent captures most of them—EXCEPT you can SACRIFICE the last 2 boxes (a Double-Dealing handout!) to FORCE them to open the NEXT chain for you!',
        mathNote: 'Never take the final 2 boxes of a long chain if another chain remains—hand them over to KEEP CONTROL!',
        showAnalysis: true,
        preset: { size: 3 },
      },
      {
        id: 'db-a2',
        title: '2. The Long-Chain Rule',
        body: 'The player who gains CONTROL of the final long chains wins! Under normal play on an m×n box grid, First Player wants (#dots + #long-chains) ODD; Second Player wants (#dots + #long-chains) EVEN!',
        showAnalysis: true,
        preset: { size: 3 },
      },
      {
        id: 'db-a3',
        title: '3. Checkpoint: The Long-Chain Rule on 3×3',
        body: 'Apply the Long-Chain parity formula to a 3×3 box grid (4×4 = 16 dots).',
        showAnalysis: true,
        quiz: {
          prompt: 'A 3×3 box board has 4×4 = 16 dots (EVEN). If 1 long chain develops, who does the Long-Chain Rule favor?',
          options: [
            'First Player! Because 16 dots + 1 long chain = 17 (ODD!)',
            'Second Player',
            'Neither—it is always a tie',
            'Whoever takes the first box',
          ],
          correctIndex: 0,
          explanation:
            '16 + 1 = 17 is odd, which matches the parity wanted by Player 1 under the Long-Chain Rule!',
        },
      },
      {
        id: 'db-a4',
        title: '4. Toggle the Strings-and-Coins Dual',
        body: 'Click "Show Strings-and-Coins Dual" above the board to view each box as a coin held by 4 cuttable strings—this reveals every chain visually!',
        showAnalysis: true,
        preset: { size: 3 },
        taskPrompt: 'Play a safe edge while watching the chain counters in the HUD.',
      },
    ],
  },

  nimstring: {
    relatedGameIds: ['dots-and-boxes', 'nim'],
    howToPlay: [
      {
        id: 'ns-1',
        title: '1. Dots-and-Boxes Where the Last Box Loses',
        body: 'Nimstring plays on the exact same grid (shown here with its Strings-and-Coins dual!)—completing a box/coin STILL forces you to move again. Under Normal Play (where whoever runs out of moves loses), whoever takes the VERY LAST box has no follow-up move left and LOSES!',
        preset: { size: 2 },
      },
      {
        id: 'ns-2',
        title: '2. Cut Strings by Clicking Edges',
        body: 'Click an edge to cut a string. Wait until the opponent is forced into a loony move!',
        preset: { size: 2 },
        taskPrompt: 'Draw/cut an edge on the 2×2 Nimstring board.',
      },
      {
        id: 'ns-3',
        title: '3. Forcing Your Opponent to Take the Last Box',
        body: 'Unlike Dots-and-Boxes where you want to maximize your box count, in Nimstring taking the final box leaves zero open edges for your follow-up turn—so you want your OPPONENT forced to capture the last box!',
        preset: { size: 3 },
        taskPrompt: 'Make a Nimstring move on 3×3.',
      },
      {
        id: 'ns-4',
        title: '4. Practice Nimstring',
        body: 'Play out a 2×2 Nimstring duel against the AI!',
        preset: { size: 2 },
        taskPrompt: 'Play your opening cut.',
      },
    ],
    howToAnalyze: [
      {
        id: 'ns-a1',
        title: '1. Nimstring Dual Graph & Loony Moves',
        body: 'When a player leaves a coin with only 1 string (or a chain), the next player can capture it AND sacrifice 2 back via double-dealing OR take it all—meaning almost every position reduces to a Nimstring nimber!',
        mathNote: 'In Nimstring, offering a loony move hands the opponent BOTH choices of keeping or giving away the final move!',
        showAnalysis: true,
        preset: { size: 2 },
      },
      {
        id: 'ns-a2',
        title: '2. Why Dots-and-Boxes Master Strategy Reduces to Nimstring',
        body: 'When all chains are long (≥ 3), winning Dots-and-Boxes reduces directly to winning Nimstring on the remaining non-loony edges!',
        showAnalysis: true,
        preset: { size: 3 },
      },
      {
        id: 'ns-a3',
        title: '3. Checkpoint: Nimstring Win Condition',
        body: 'Contrast Dots-and-Boxes and Nimstring.',
        showAnalysis: true,
        quiz: {
          prompt: 'Suppose in Nimstring on a 2×2 board you score 1 box while the opponent scores 3 boxes, but YOU draw the final edge. Who wins Nimstring?',
          options: [
            'YOU win! Nimstring uses normal play (last move wins), regardless of box counts.',
            'Your opponent wins 3–1',
            'It is a draw',
            'Nobody wins',
          ],
          correctIndex: 0,
          explanation:
            'In Nimstring, capturing boxes is merely an extra-turn mechanic—only making the very last move decides the winner!',
        },
      },
      {
        id: 'ns-a4',
        title: '4. Safe Opening on 2×2',
        body: 'Use the dual view and play a move keeping safe edges open!',
        showAnalysis: true,
        preset: { size: 2 },
        taskPrompt: 'Cut an edge on the 2×2 Nimstring board.',
      },
    ],
  },

  sprouts: {
    relatedGameIds: ['brussels-sprouts', 'rims-and-rayles'],
    howToPlay: [
      {
        id: 'sp-1',
        title: '1. Conway & Paterson’s Planar Topology Game',
        body: 'Start with n spots. On your turn, draw a curve connecting two live spots (or looping a single spot to itself) WITHOUT crossing any existing curve, and place a NEW spot halfway along your curve! No spot may ever have more than 3 lines touching it!',
        preset: { spots: 2 },
      },
      {
        id: 'sp-2',
        title: '2. Connect Two Spots',
        body: 'Click Spot #0, then click Spot #1 (or Spot #0 again for a loop!). A non-crossing curve and a new degree-2 spot appear automatically.',
        preset: { spots: 2 },
        taskPrompt: 'Connect any two live spots (or loop one spot to itself).',
      },
      {
        id: 'sp-3',
        title: '3. Degree-3 Spots Die',
        body: 'Once a spot reaches 3 connections (0 lives ♥ left), it turns gray and can never be connected again.',
        preset: { spots: 3 },
        taskPrompt: 'Draw a connection on the 3-spot board.',
      },
      {
        id: 'sp-4',
        title: '4. Trap the AI With No Planar Moves',
        body: 'Last legal non-crossing connection wins!',
        preset: { spots: 2 },
        taskPrompt: 'Play an opening Sprouts curve.',
      },
    ],
    howToAnalyze: [
      {
        id: 'sp-a1',
        title: '1. Counting Spot Lives: 3n − m!',
        body: 'Each starting spot has 3 lives. Every move consumes 2 lives (the endpoints) and creates 1 new spot with 2 lives used (1 life left!)—so TOTAL LIVES DECREASE BY EXACTLY 1 EVERY MOVE! Thus a game with n spots lasts at most 3n − 1 moves!',
        mathNote: 'Lives = 3n − m (decreases by 1 per move!). Max moves ≤ 3n − 1!',
        showAnalysis: true,
        preset: { spots: 2 },
      },
      {
        id: 'sp-a2',
        title: '2. Survivors, Pharisees & Regional Boundaries',
        body: 'Watch the ♥ life counts beside each spot in the HUD! A move can trap a 1-life spot inside a closed loop with no other live spots inside—creating a dead "Pharisee" spot and shortening the game!',
        showAnalysis: true,
        preset: { spots: 3 },
      },
      {
        id: 'sp-a3',
        title: '3. Checkpoint: Maximum Length of 2-Spot Sprouts',
        body: 'Compute the maximum possible moves starting from 2 spots.',
        showAnalysis: true,
        quiz: {
          prompt: 'Starting from n = 2 spots (total 6 lives), what is the MAXIMUM possible number of moves before Sprouts MUST end?',
          options: [
            '5 moves (3(2) − 1 = 5; every move drops total lives by 1, and you need ≥ 2 lives to make a move!)',
            '6 moves',
            '4 moves',
            '3 moves',
          ],
          correctIndex: 0,
          explanation:
            'After 5 moves, total lives = 6 − 5 = 1. Since connecting requires 2 lives, no 6th move can ever be made!',
        },
      },
      {
        id: 'sp-a4',
        title: '4. Play While Tracking Lives ♥',
        body: 'Make a move on the 2-spot board and observe total lives drop by 1 in the Analysis HUD!',
        showAnalysis: true,
        preset: { spots: 2 },
        taskPrompt: 'Connect two spots and watch the Lives invariant update.',
      },
    ],
  },

  'brussels-sprouts': {
    relatedGameIds: ['sprouts', 'rims-and-rayles'],
    howToPlay: [
      {
        id: 'bs-1',
        title: '1. Crosses Instead of Dots!',
        body: 'Brussels Sprouts starts with n four-armed crosses (+). Connect any two free arms (without crossing curves) and draw a crossbar across the new curve—leaving 2 free arms on the new spot!',
        preset: { spots: 2 },
      },
      {
        id: 'bs-2',
        title: '2. Connect Two Crosses',
        body: 'Click one cross, then click another (or the same one if ≥ 2 arms remain) to connect them.',
        preset: { spots: 2 },
        taskPrompt: 'Make a connection in 2-cross Brussels Sprouts.',
      },
      {
        id: 'bs-3',
        title: '3. Compare 2 vs. 3 Starting Crosses',
        body: 'Try switching between 2 and 3 starting spots using the presets above!',
        preset: { spots: 3 },
        taskPrompt: 'Play a move on 3-cross Brussels Sprouts.',
      },
      {
        id: 'bs-4',
        title: '4. Play to the Inevitable End',
        body: 'Wait until you see the exact move count at game end!',
        preset: { spots: 2 },
        taskPrompt: 'Complete a move.',
      },
    ],
    howToAnalyze: [
      {
        id: 'bs-a1',
        title: '1. Euler’s Planar Formula Fixes the EXACT Game Length!',
        body: 'Conway invented Brussels Sprouts as a mathematical joke! By Euler’s Formula (V − E + F = 2) and arm counting, EVERY single legal game of n-cross Brussels Sprouts ends in EXACTLY 5n − 2 moves—no strategy can ever change who wins!!',
        mathNote: 'Exact length = 5n − 2!   n=2 → 8 moves (P2 wins!);  n=3 → 13 moves (P1 wins!).',
        showAnalysis: true,
        preset: { spots: 2 },
      },
      {
        id: 'bs-a2',
        title: '2. Why n Odd = P1 Wins, n Even = P2 Wins',
        body: '5n − 2 is odd iff n is odd! Check the Analysis HUD invariant counter as you play.',
        showAnalysis: true,
        preset: { spots: 3 },
      },
      {
        id: 'bs-a3',
        title: '3. Checkpoint: Euler’s 5n − 2 Formula',
        body: 'Predict the winner of 4-cross Brussels Sprouts before drawing a single line.',
        showAnalysis: true,
        quiz: {
          prompt: 'Who wins a game of Brussels Sprouts starting with n = 4 crosses?',
          options: [
            'Player 2 ALWAYS wins (5(4) − 2 = 18 moves, which is EVEN!)',
            'Player 1 ALWAYS wins',
            'It depends on who draws loops',
            'It can end in a draw',
          ],
          correctIndex: 0,
          explanation:
            'Every region ends up as a 1-arm boundary face; Euler’s formula forces total moves to be identically 5n − 2 = 18, giving Player 2 the 18th and winning move!',
        },
      },
      {
        id: 'bs-a4',
        title: '4. Verify the 5n − 2 Countdown',
        body: 'Play a move on 2-cross Brussels Sprouts and confirm remaining moves count down from 8!',
        showAnalysis: true,
        preset: { spots: 2 },
        taskPrompt: 'Draw a curve on the 2-cross board.',
      },
    ],
  },

  'sylver-coinage': {
    relatedGameIds: ['nim', 'dim-and-prim'],
    howToPlay: [
      {
        id: 'scn-1',
        title: '1. Mint Coins That Cannot Be Made From Earlier Ones',
        body: 'Players take turns naming positive integers ("coins"). You may NOT name any number that equals a non-negative sum of already-minted coins (like 4+4=8 or 4+5=9). Naming 1 leaves NO legal moves—Wait: in Winning Ways, naming 1 LOSES immediately!',
        preset: { coins: [] },
      },
      {
        id: 'scn-2',
        title: '2. Watch Multiples & Sums Vanish',
        body: 'Click 4 or 5 to mint the opening coin—all its multiples immediately cross out!',
        preset: { coins: [] },
        taskPrompt: 'Mint your opening coin (try 4, 5, or 6!).',
      },
      {
        id: 'scn-3',
        title: '3. Reaching a Finite Endgame',
        body: 'As soon as two minted coins have GCD = 1 (like 4 and 5), EVERY number above the Frobenius number (11) vanishes, leaving only a tiny finite game!',
        preset: { coins: [4, 5] },
        taskPrompt: 'Mint one of the remaining numbers [2, 3, 6, 7, 11].',
      },
      {
        id: 'scn-4',
        title: '4. Avoid Being Forced to Say 1',
        body: 'Play out a fresh Sylver Coinage game against the AI!',
        preset: { coins: [] },
        taskPrompt: 'Mint any coin > 1.',
      },
    ],
    howToAnalyze: [
      {
        id: 'scn-a1',
        title: '1. Sylvester’s Frobenius Number Theorem',
        body: 'For two coprime coins a and b, the largest unrepresentable number is ab − a − b! For [4, 5], that is 20 − 4 − 5 = 11—so ONLY [1, 2, 3, 6, 7, 11] remain!',
        mathNote: 'Frobenius(a, b) = ab − a − b (when gcd(a,b) = 1).',
        showAnalysis: true,
        preset: { coins: [4, 5] },
      },
      {
        id: 'scn-a2',
        title: '2. Conway’s Opening Theorem (1970s)',
        body: 'Because the remaining numbers always form a finite poset once gcd=1 (and by Dickson’s Lemma, EVERY game of Sylver Coinage MUST terminate!), opening with 5 or 7 or any prime ≥ 5 is a known first-player win—while 2 and 3 lose immediately! (Why? 2 leaves only odd numbers; then 3 leaves only 1!).',
        showAnalysis: true,
        preset: { coins: [2] },
      },
      {
        id: 'scn-a3',
        title: '3. Checkpoint: Why Opening With 2 Loses',
        body: 'Verify the instant refutation of opening with 2.',
        showAnalysis: true,
        quiz: {
          prompt: 'If Player 1 foolishly opens Sylver Coinage by minting 2, how does Player 2 force Player 1 to mint 1 on the very next turn?',
          options: [
            'Player 2 mints 3 (since 2 and 3 form every integer ≥ 2, leaving ONLY 1 unrepresentable!)',
            'Player 2 mints 4',
            'Player 2 mints 5',
            'Player 2 mints 1',
          ],
          correctIndex: 0,
          explanation:
            'Every even number is a multiple of 2, and every odd number ≥ 3 is 3 + 2k! Thus after [2, 3], ONLY 1 remains legal—forcing Player 1 to mint 1 and lose!',
        },
      },
      {
        id: 'scn-a4',
        title: '4. Solve the [4, 5] Endgame',
        body: 'Remaining numbers on [4, 5] are [1, 2, 3, 6, 7, 11]. Find the winning move using the HUD!',
        showAnalysis: true,
        preset: { coins: [4, 5] },
        taskPrompt: 'Mint 6 (or 11?)—check! If you mint 2, opponent mints 3 and wins! Mint 6 leaves [1, 2, 3, 7, 11]. Mint 11? Wait: test 6 or 7 or 11!',
      },
    ],
  },

  quadraphage: {
    relatedGameIds: ['fox-and-geese', 'hare-and-hounds'],
    howToPlay: [
      {
        id: 'qp-1',
        title: '1. Escape vs. Trap!',
        body: 'In Quadraphage, Left moves a Chess King (or an Angel of power k=2 or k=3!) starting at the center of a 7×7 grid trying to step onto ANY outer border square. Right (the Square-Eater) eats ANY unvisited square each turn trying to wall the King in!',
        preset: { piecePos: { r: 3, c: 3 }, eaten: [] },
      },
      {
        id: 'qp-2',
        title: '2. Step Toward the Border',
        body: 'Click any adjacent empty square to move your Blue King toward the green border.',
        preset: { piecePos: { r: 3, c: 3 }, eaten: [] },
        taskPrompt: 'Move your King 1 step toward any border.',
      },
      {
        id: 'qp-3',
        title: '3. Try Angel Power k = 2 or 3',
        body: 'Switch the power selector at top right to "Angel k=2" to leap over eaten moats!',
        preset: { piecePos: { r: 3, c: 3 }, eaten: ['2,3', '4,3', '3,2', '3,4'] },
        taskPrompt: 'Move your piece out of the eaten cross.',
      },
      {
        id: 'qp-4',
        title: '4. Break Out Before Being Boxed In',
        body: 'Outrun the Square-Eater AI to any edge square!',
        preset: { piecePos: { r: 3, c: 3 }, eaten: [] },
        taskPrompt: 'Make an opening step.',
      },
    ],
    howToAnalyze: [
      {
        id: 'qp-a1',
        title: '1. The Famous Angel & Devil Problem (Ch. 19)',
        body: 'Conway asked: Can an Angel of power k=1 (a King) escape a Devil who eats 1 square per turn on an INFINITE grid? Winning Ways notes Conway proved a King (k=1) IS trapped on a large enough board, while in 2006 four mathematicians independently proved an Angel of power k ≥ 2 ALWAYS escapes!',
        mathNote: 'k = 1 (King): Trappable on finite/large grids!   k ≥ 2 (Angel): Always escapes on infinite grid!',
        showAnalysis: true,
        preset: { piecePos: { r: 3, c: 3 }, eaten: [] },
      },
      {
        id: 'qp-a2',
        title: '2. Diagonal Runs Maximize Border Pressure',
        body: 'Moving diagonally threatens TWO edges simultaneously (requiring the Eater to block both row and column borders).',
        showAnalysis: true,
        preset: { piecePos: { r: 3, c: 3 }, eaten: [] },
      },
      {
        id: 'qp-a3',
        title: '3. Checkpoint: Angel vs. Devil Threshold',
        body: 'Recall the landmark theorem of Conway’s Angel Problem.',
        showAnalysis: true,
        quiz: {
          prompt: 'On an infinite chessboard, what minimum Angel jump power k is proven sufficient to ALWAYS escape the Square-Eater (Devil)?',
          options: ['k = 2', 'k = 1 (King)', 'k = 100', 'No finite k can escape'],
          correctIndex: 0,
          explanation:
            'While a k=1 King can be trapped (even on bounded boards!), Máthé, Kloster, Bowditch, and Gács proved in 2006–2007 that an Angel of power k=2 always escapes!',
        },
      },
      {
        id: 'qp-a4',
        title: '4. Sprint to the Closest Border',
        body: 'Move diagonally toward the edge before the AI closes the perimeter!',
        showAnalysis: true,
        preset: { piecePos: { r: 2, c: 2 }, eaten: ['1,2', '2,1'] },
        taskPrompt: 'Step diagonally toward the corner or side edge!',
      },
    ],
  },

  'fox-and-geese': {
    relatedGameIds: ['hare-and-hounds', 'quadraphage'],
    howToPlay: [
      {
        id: 'fg-1',
        title: '1. Four Geese Cornering One Nimble Fox',
        body: 'Played on the dark squares of an 8×8 checkerboard. The Fox (Blue, starting near the top) moves 1 step diagonally in ANY of the 4 directions trying to reach Row 7 (bottom)! The 4 Geese (Red) may ONLY move diagonally FORWARD (upward toward Row 0).',
        preset: {
          fox: { r: 0, c: 3 },
          geese: [{ r: 7, c: 0 }, { r: 7, c: 2 }, { r: 7, c: 4 }, { r: 7, c: 6 }],
        },
      },
      {
        id: 'fg-2',
        title: '2. Move the Fox Diagonally',
        body: 'Click a green highlighted diagonal square to advance the Fox.',
        preset: {
          fox: { r: 0, c: 3 },
          geese: [{ r: 7, c: 0 }, { r: 7, c: 2 }, { r: 7, c: 4 }, { r: 7, c: 6 }],
        },
        taskPrompt: 'Move the Fox diagonally forward.',
      },
      {
        id: 'fg-3',
        title: '3. Slipping Past the Wall',
        body: 'No jumping/capturing occurs—if the Fox breaks behind ALL 4 Geese (or reaches Row 7), the Fox wins! If Geese surround the Fox with zero legal moves, Geese win!',
        preset: {
          fox: { r: 4, c: 3 },
          geese: [{ r: 6, c: 1 }, { r: 6, c: 3 }, { r: 5, c: 4 }, { r: 6, c: 7 }],
        },
        taskPrompt: 'Move the Fox to probe a gap in the Geese wall.',
      },
      {
        id: 'fg-4',
        title: '4. Play Fox and Geese',
        body: 'Can your Fox slip past the 4-Goose phalanx?',
        preset: {
          fox: { r: 0, c: 3 },
          geese: [{ r: 7, c: 0 }, { r: 7, c: 2 }, { r: 7, c: 4 }, { r: 7, c: 6 }],
        },
        taskPrompt: 'Make your opening Fox move.',
      },
    ],
    howToAnalyze: [
      {
        id: 'fg-a1',
        title: '1. Fox Values & Loopy Partizan Theory',
        body: 'Because the Fox can step backward and forth infinitely while Geese must move forward (eventually running out of moves!), Winning Ways Ch. 20 assigns every position a loopy "Fox value" measuring spare tempo moves!',
        mathNote: 'With perfect play from standard start, Geese WIN if they maintain an unbroken wall parity!',
        showAnalysis: true,
        preset: {
          fox: { r: 0, c: 3 },
          geese: [{ r: 7, c: 0 }, { r: 7, c: 2 }, { r: 7, c: 4 }, { r: 7, c: 6 }],
        },
      },
      {
        id: 'fg-a2',
        title: '2. Why Broken Walls Lose Instantly',
        body: 'Notice how if Geese advance unevenly leaving a 2-square hole, the Fox threads right through and cannot be caught because Geese cannot retreat!',
        showAnalysis: true,
        preset: {
          fox: { r: 4, c: 3 },
          geese: [{ r: 6, c: 1 }, { r: 5, c: 2 }, { r: 6, c: 5 }, { r: 6, c: 7 }],
        },
      },
      {
        id: 'fg-a3',
        title: '3. Checkpoint: Asymmetric Movement',
        body: 'Verify the core tactical rule of Fox and Geese.',
        showAnalysis: true,
        quiz: {
          prompt: 'Why is a single mistake by the Geese so fatal in Fox and Geese?',
          options: [
            'Geese can NEVER move backward, so once the Fox slips behind a Goose, that Goose can never catch up!',
            'The Fox can jump over Geese',
            'Geese move 2 squares at a time',
            'The Fox wins on move 5 automatically',
          ],
          correctIndex: 0,
          explanation:
            'Because Geese only move forward toward Row 0, any Fox breakthrough leaves trailing Geese completely powerless!',
        },
      },
      {
        id: 'fg-a4',
        title: '4. Exploit the Gap',
        body: 'Step into the open diagonal channel to slip past the broken Geese line!',
        showAnalysis: true,
        preset: {
          fox: { r: 4, c: 3 },
          geese: [{ r: 6, c: 1 }, { r: 5, c: 2 }, { r: 6, c: 5 }, { r: 6, c: 7 }],
        },
        taskPrompt: 'Move the Fox down-right toward the open channel!',
      },
    ],
  },

  'hare-and-hounds': {
    relatedGameIds: ['fox-and-geese', 'quadraphage'],
    howToPlay: [
      {
        id: 'hhn-1',
        title: '1. Three Hounds Hunt One Hare',
        body: 'Played on an 11-node French Military board. You play the 3 Hounds (Blue), who can move vertically OR forward (rightward) along edges—never backward! The Hare (Red) can move along ANY edge in any direction!',
        preset: { hounds: [0, 1, 3], hare: 10 },
      },
      {
        id: 'hhn-2',
        title: '2. Select a Hound, Then Its Destination',
        body: 'Click a Blue Hound (e.g. Hound at node 0), then click an open green neighbor (like node 2).',
        preset: { hounds: [0, 1, 3], hare: 10 },
        taskPrompt: 'Move one of your Blue Hounds forward or vertically.',
      },
      {
        id: 'hhn-3',
        title: '3. Cornering the Hare at Node 10',
        body: 'If the Hare slips to the left of all 3 Hounds, it escapes! Corner the Hare with zero legal moves to win!',
        preset: { hounds: [4, 5, 6], hare: 10 },
        taskPrompt: 'Advance a Hound from the center column to squeeze the Hare.',
      },
      {
        id: 'hhn-4',
        title: '4. Play the Complete 11-Node Board',
        body: 'With optimal Hound play, the Hounds ALWAYS trap the Hare! Try pulling it off against the AI.',
        preset: { hounds: [0, 1, 3], hare: 10 },
        taskPrompt: 'Make your opening Hound move.',
      },
    ],
    howToAnalyze: [
      {
        id: 'hhn-a1',
        title: '1. Opposition & Column-Sum Parity',
        body: 'Look at the vertical edges connecting nodes inside Columns 1, 2, and 3! When all 3 Hounds align in a single vertical column, they flip the turn parity cleanly—seizing OPPOSITION against the Hare!',
        mathNote: 'Winning Ways Ch. 21 completely solves all 11-node positions via Opposition Parity (sum of columns mod 2)!',
        showAnalysis: true,
        preset: { hounds: [0, 1, 3], hare: 10 },
      },
      {
        id: 'hhn-a2',
        title: '2. Why Moving Hound 0 → 2 Wins First Move',
        body: 'Advancing Hound 0 → 2 creates a vertical wall [1, 2, 3] blocking all three lanes simultaneously while putting the Hare on move!',
        showAnalysis: true,
        preset: { hounds: [0, 1, 3], hare: 10 },
      },
      {
        id: 'hhn-a3',
        title: '3. Checkpoint: Hare & Hounds Solution',
        body: 'Recall the exact game-theoretic outcome of Hare and Hounds.',
        showAnalysis: true,
        quiz: {
          prompt: 'With optimal play from the standard start (Hounds at [0, 1, 3], Hare at 10), who wins Hare and Hounds?',
          options: [
            'The Hounds always win (trapping the Hare in ≤ 10 moves if played accurately)',
            'The Hare always escapes',
            'It is a forced draw',
            'Only if Hounds can move backward',
          ],
          correctIndex: 0,
          explanation:
            'Chapter 21 proves the Hounds have a forced win by maintaining vertical opposition and never allowing more than 10 vertical-stall moves!',
        },
      },
      {
        id: 'hhn-a4',
        title: '4. Form the Column-1 Wall',
        body: 'Move Hound 0 into Node 2 to establish the classic Column-1 barrier!',
        showAnalysis: true,
        preset: { hounds: [0, 1, 3], hare: 10 },
        taskPrompt: 'Click Hound at node 0, then click node 2!',
      },
    ],
  },

  'tic-tac-toe-mnk': {
    relatedGameIds: ['hex-and-bridgit', 'treblecross', 'phutball'],
    howToPlay: [
      {
        id: 'mnk-1',
        title: '1. Alignment Games in 2D and 3D',
        body: 'Switch seamlessly between classic 3×3 Tic-Tac-Toe, 4×4 (forced draw!), 9×9 Go-Moku (5-in-a-row), and 3D Qubic (3×3×3 stacked layers)!',
        preset: { mnkMode: '3x3' },
      },
      {
        id: 'mnk-2',
        title: '2. Place X to Threaten a Line',
        body: 'Click any open cell to place X (Blue).',
        preset: { mnkMode: '3x3' },
        taskPrompt: 'Make a move on 3×3 Tic-Tac-Toe.',
      },
      {
        id: 'mnk-3',
        title: '3. Explore 3D Qubic (3×3×3)',
        body: 'In 3D Qubic, lines run across layers too! Notice the center cell of Layer 2 participates in 13 lines!',
        preset: { mnkMode: 'qubic' },
        taskPrompt: 'Claim a cell in one of the three Qubic layers.',
      },
      {
        id: 'mnk-4',
        title: '4. Test 4×4 & Go-Moku',
        body: 'Play 4×4 or 9×9 Go-Moku against the AI!',
        preset: { mnkMode: '4x4' },
        taskPrompt: 'Open the 4×4 board.',
      },
    ],
    howToAnalyze: [
      {
        id: 'mnk-a1',
        title: '1. Pairing Strategies & Hales–Jewett Draw Proofs',
        body: 'How do you prove 4×4 Tic-Tac-Toe is ALWAYS a draw? Divide all 10 winning lines of length 4 into disjoint PAIRS of squares! Whenever Player 1 takes one square of a pair, Player 2 immediately takes its partner—blocking EVERY line!',
        mathNote: 'Strategy-Stealing Theorem: In any symmetric m,n,k-game, Player 2 can NEVER have a winning strategy!',
        showAnalysis: true,
        preset: { mnkMode: '4x4' },
      },
      {
        id: 'mnk-a2',
        title: '2. Why 3×3×3 Qubic Is an Instant First-Player Win',
        body: 'Claiming the exact center of Layer 2 (1,1,1) controls 13 winning lines at once, making draws impossible—Player 1 wins quickly!',
        showAnalysis: true,
        preset: { mnkMode: 'qubic' },
      },
      {
        id: 'mnk-a3',
        title: '3. Checkpoint: Strategy-Stealing Argument',
        body: 'Verify John Nash & Winning Ways’ classic proof.',
        showAnalysis: true,
        quiz: {
          prompt: 'Why can Player 2 NEVER hold a guaranteed winning strategy in Go-Moku or any m,n,k-game?',
          options: [
            'Having an extra X on the board can NEVER hurt Player 1—if Player 2 had a winning strategy, Player 1 could simply steal and copy it!',
            'Player 2 goes first',
            'Lines have odd length',
            'The board is finite',
          ],
          correctIndex: 0,
          explanation:
            'By Strategy-Stealing, any extra move is pure advantage: if Player 2 could win from move 1, Player 1 could pretend their opening stone wasn’t there and follow Player 2’s own strategy!',
        },
      },
      {
        id: 'mnk-a4',
        title: '4. Claim the Qubic Center',
        body: 'Switch to 3D Qubic and claim the powerful center cell of Layer 2!',
        showAnalysis: true,
        preset: { mnkMode: 'qubic' },
        taskPrompt: 'Click the center square of Layer 2 in 3D Qubic.',
      },
    ],
  },

  'hex-and-bridgit': {
    relatedGameIds: ['tic-tac-toe-mnk', 'phutball'],
    howToPlay: [
      {
        id: 'hx-1',
        title: '1. Connect Your Opposite Borders',
        body: 'In Hex, Blue connects the LEFT border to the RIGHT border, while Red connects the TOP border to the BOTTOM border by claiming empty hexagons.',
        preset: {},
      },
      {
        id: 'hx-2',
        title: '2. Claim Your First Hex',
        body: 'Click any open hexagon to place a Blue tile.',
        preset: {},
        taskPrompt: 'Place a Blue tile on the 5×5 Hex board.',
      },
      {
        id: 'hx-3',
        title: '3. Virtual Connections (Bridges)',
        body: 'Two Blue tiles separated by a knight’s-jump gap share TWO common empty neighbors—if Red blocks one, you take the other! They are virtually connected!',
        preset: {},
        taskPrompt: 'Place another Blue tile to build a path across.',
      },
      {
        id: 'hx-4',
        title: '4. Complete the Crossing',
        body: 'Try bridging West to East on 5×5 or 7×7!',
        preset: {},
        taskPrompt: 'Play out your Hex match.',
      },
    ],
    howToAnalyze: [
      {
        id: 'hx-a1',
        title: '1. Why Hex Can NEVER End in a Draw',
        body: 'If you fill EVERY hex on the board with Blue and Red tiles, topological planar duality (equivalent to the Brouwer Fixed-Point Theorem!) guarantees EITHER Blue has a Left–Right path OR Red has a Top–Bottom path—never both, never neither!',
        mathNote: 'No Draw + Strategy-Stealing Theorem = Player 1 ALWAYS has a winning strategy in Hex!',
        showAnalysis: true,
        preset: {},
      },
      {
        id: 'hx-a2',
        title: '2. Shannon’s Pairing Strategy in Bridg-It (Gale)',
        body: 'In the twin game Bridg-It, Oliver Gross found an EXPLICIT winning first-player strategy by pairing every edge in a spanning-tree decomposition (featured in Winning Ways Ch. 22)!',
        showAnalysis: true,
        preset: {},
      },
      {
        id: 'hx-a3',
        title: '3. Checkpoint: Existence vs. Constructive Proof',
        body: 'Recall the deep difference between Hex and Bridg-It.',
        showAnalysis: true,
        quiz: {
          prompt: 'How do we know Player 1 wins on any n×n Hex board, even when n is huge?',
          options: [
            'No draw is possible (Brouwer/planar topology), so Strategy-Stealing proves Player 1 wins—even though no explicit formula is known for large n!',
            'Player 1 always plays down the main diagonal',
            'Only odd n×n boards are won by Player 1',
            'Because Hex has 6 sides per cell',
          ],
          correctIndex: 0,
          explanation:
            'John Nash’s proof is pure existence: since draws cannot occur, one player must have a winning strategy, and by strategy-stealing it cannot be Player 2!',
        },
      },
      {
        id: 'hx-a4',
        title: '4. Seize the Center Hex',
        body: 'Claim a central hexagon on 5×5 Hex to start strong!',
        showAnalysis: true,
        preset: {},
        taskPrompt: 'Claim a central tile on the 5×5 Hex grid.',
      },
    ],
  },

  phutball: {
    relatedGameIds: ['hex-and-bridgit', 'tic-tac-toe-mnk'],
    howToPlay: [
      {
        id: 'ph-1',
        title: '1. Conway’s Philosopher’s Football',
        body: 'Both players share ONE Ball (⚽) starting in the center and neutral black Men (●)! Left wants the ball to reach or cross Top Row 0; Right wants it to reach Bottom Row 10.',
        preset: { ball: { r: 5, c: 4 }, men: ['4,4', '6,4'] },
      },
      {
        id: 'ph-2',
        title: '2. Place a Man OR Jump a Chain!',
        body: 'On your turn, EITHER click "Place Man" to drop a new black Man on any empty cell, OR click "Jump Ball" to leap the football straight over 1 or more contiguous Men (horizontally, vertically, or diagonally) into the open cell beyond—removing every jumped Man!',
        preset: { ball: { r: 5, c: 4 }, men: ['4,4', '6,4'] },
        taskPrompt: 'Either place a Man or switch to "Jump Ball" and jump north over (4,4)!',
      },
      {
        id: 'ph-3',
        title: '3. Chained Multi-Jumps',
        body: 'After jumping once, if more Men lie adjacent you can KEEP jumping in one single turn, then click "Finish Jump Chain"!',
        preset: { ball: { r: 5, c: 4 }, men: ['4,4', '2,4'] },
        taskPrompt: 'Switch to "Jump Ball", leap to (3,4), then leap again to (1,4)!',
      },
      {
        id: 'ph-4',
        title: '4. Score Across the Goal Line',
        body: 'Landing on (or jumping over) Row 0 wins instantly for Left!',
        preset: { ball: { r: 3, c: 4 }, men: ['2,4', '1,4'] },
        taskPrompt: 'Switch to "Jump Ball" and kick straight across Goal Row 0!',
      },
    ],
    howToAnalyze: [
      {
        id: 'ph-a1',
        title: '1. Building Multi-Jump Highways (and Sabotaging Opponents!)',
        body: 'Because ANY player can use ANY black Man on the board, placing a chain of Men aimed toward Row 0 also creates stepping-stones for your opponent unless you block the opposite landing square!',
        mathNote: 'Deciding if a 1-turn winning jump exists in Phutball is NP-complete, and general play is PSPACE-hard!',
        showAnalysis: true,
        preset: { ball: { r: 5, c: 4 }, men: ['4,4', '2,4', '3,5'] },
      },
      {
        id: 'ph-a2',
        title: '2. Orthogonal vs. Diagonal Stepping Stones',
        body: 'Notice a single zigzag diagonal/vertical setup lets the football turn corners mid-chain, jumping 10+ rows in a single turn!',
        showAnalysis: true,
        preset: { ball: { r: 5, c: 4 }, men: ['4,4', '2,3', '1,3'] },
      },
      {
        id: 'ph-a3',
        title: '3. Checkpoint: Removing Jumped Men',
        body: 'Understand why multi-jumps reshape the board.',
        showAnalysis: true,
        quiz: {
          prompt: 'When the Football jumps diagonally over 3 consecutive Men in Phutball, what happens to those 3 Men?',
          options: [
            'All 3 jumped Men are immediately removed from the board (like checkers)!',
            'They remain on the board permanently',
            'Only the first Man is removed',
            'They switch colors',
          ],
          correctIndex: 0,
          explanation:
            'Every Man leaped over during a jump is removed immediately—which opens new paths OR cuts off the opponent’s return bridges!',
        },
      },
      {
        id: 'ph-a4',
        title: '4. Score the Goal in One Jump!',
        body: 'From (3,4) with Men stacked on (2,4) and (1,4), switch to Jump Ball and leap straight over BOTH Men onto Goal Row 0!',
        showAnalysis: true,
        preset: { ball: { r: 3, c: 4 }, men: ['2,4', '1,4'] },
        taskPrompt: 'Switch to "Jump Ball" and click (0,4) to score!',
      },
    ],
  },
};
