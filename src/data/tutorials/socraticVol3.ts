import { TutorialStep } from '../../types/game';

export const SOCRATIC_VOL3: Record<string, TutorialStep[]> = {
  'turning-turtles': [
    {
      id: 'tt-s1',
      title: '1. Why Coins Map Directly to Nim Heaps',
      body: 'In Turning Turtles, pick any coin showing Heads (`H`) at 1-indexed position `n` to flip `H → T`, and optionally flip ONE coin at ANY earlier position `k < n` (`H↔T`). Examine `[T, H, T, H, T, T, H, T]` (Heads at `#2, #4, #7`).',
      preset: { coins: ['T', 'H', 'T', 'H', 'T', 'T', 'H', 'T'] },
      socratic: {
        question: 'Why does a lone Head at 1-indexed position `n` behave IDENTICALLY to a Nim heap of size `n`?',
        options: [
          'Flipping `n (H→T)` alone lowers heap `n → 0`, while flipping `n (H→T)` PLUS toggling `k < n` changes XOR by `n ⊕ k` — turning heap `n` into `k`!',
          'You can remove `n` coins at once',
          'Heads at `#n` has value `*2^n`',
        ],
        correctIndex: 0,
        correctExplanation:
          'Even if `k` already showed Heads (making flipping `#k` turn `H → T`!), `(n ⊕ k)` still equals XORing out `n` and XORing `k` (canceling twin `k`s to 0)! Thus `H` at `#n` = Nim heap `*n`!',
        followUp: {
          prompt: 'Suppose coin `#5` (`H`) and coin `#3` (`H`) sit alone (`[T, T, H, T, H]`). What does flipping BOTH `#5` (`H→T`) and `#3` (`H→T`) accomplish in Nim terms?',
          options: ['Reduces `5 → 3`, which cancels the existing `3` (`3 ⊕ 3 = 0`) leaving all Tails!', 'Leaves a heap of size 2'],
          correctIndex: 0,
          correctFeedback: 'Toggling `#k` automatically handles BOTH creating heap `k` (if `T→H`) AND canceling an existing heap `k` (`H→T`)!',
        },
        directExplanation:
          'Flipping `(H at n → T)` plus optional toggle at `k < n` simulates `n → 0` or `n → k` modulo 2, proving each Head at `#n` equals Nim heap `n` (`XOR` sum).',
        discoveredTakeaway: 'Turning Turtles = Nim where each Head at 1-indexed `#n` is a heap of size `n`!',
      },
    },
    {
      id: 'tt-s2',
      title: '2. Why Turning a Tail INTO a Head Wins',
      body: 'Look carefully at `[T, H, T, H, T, T, H, T]`: Heads sit at `#2`, `#4`, `#7`. Compute `2 ⊕ 4 ⊕ 7`!',
      preset: { coins: ['T', 'H', 'T', 'H', 'T', 'T', 'H', 'T'] },
      socratic: {
        question: 'Since `2 ⊕ 4 ⊕ 7 = 010 ⊕ 100 ⊕ 111 = 001 = 1 ≠ 0`, which Head must shrink (`h → h ⊕ 1 < h`), and why must you turn a TAIL (`#6`) INTO A HEAD?',
        options: [
          'Never turn `T → H` — only flip `#2 (H→T)` alone',
          'Flip `#4` and `#5`',
          'Shrink `#7 → 7 ⊕ 1 = #6`: flip `#7 (H→T)` AND flip `#6 (T→H)` so remaining Heads `[#2, #4, #6]` XOR to `2 ⊕ 4 ⊕ 6 = 0`!',
        ],
        correctIndex: 2,
        correctExplanation:
          'Even though flipping `#6` creates a NEW Head (`T → H`), it shrinks `#7` down to `#6` (`2 ⊕ 4 ⊕ 6 = 0`) — leaving a P-position where every future reply opens a win!',
        followUp: {
          prompt: 'Check `2 ⊕ 4 ⊕ 6` in binary (`010`, `100`, `110`): what does `2 ⊕ 4 ⊕ 6` equal?',
          options: ['`0` (`*0` — P-position! Whereas flipping `#2`, `#4`, or `#7` alone leaves `2⊕4=6`, `2⊕7=5`, or `4⊕7=3`!)', '`2`'],
          correctIndex: 0,
          correctFeedback: 'Creating a Head at `#6` while clearing `#7` balances `[2, 4, 6]` cleanly to `*0`!',
        },
        directExplanation:
          'Nim-sum `2 ⊕ 4 ⊕ 7 = 1` reduces `7 → 7 ⊕ 1 = 6` (`flip #7 H→T` and `#6 T→H`), leaving Heads at `[#2, #4, #6]` (`2 ⊕ 4 ⊕ 6 = 0`).',
        discoveredTakeaway: 'Never fear flipping `T → H` to the left: converting `#7` down to `#6` shrinks the Nim-sum!',
      },
    },
    {
      id: 'tt-s3',
      title: '3. Checkpoint: Canceling Pairs Quickly',
      body: 'Apply Turning Turtles XOR without hesitation.',
      preset: { coins: ['T', 'H', 'T', 'T', 'T', 'H'] },
      socratic: {
        question: 'Coins `#3` and `#5` are the only Heads (`[T, T, H, T, H]`). What is the shortest winning flip?',
        options: [
          'Flip `#5` and `#4`',
          'Flip `#5` (`H→T`) AND `#3` (`H→T`) together — leaving ALL Tails immediately (`*0`)!',
          'Flip `#3` alone',
        ],
        correctIndex: 1,
        correctExplanation:
          'Because TWO coins may be flipped per turn (with `#5` rightmost H), flipping both `#5` and `#3` clears every Head simultaneously to `0` (`3 ⊕ 5` disappears in one move)!',
        followUp: {
          prompt: 'Look at `[#3 = H, #5 = H]`: are `#3` and `#5` both Heads, and is `#3` to the left of `#5`?',
          options: ['Yes! Selecting `{#3, #5}` satisfies "rightmost is H (`#5`), max 2 coins", clearing EVERY Head at once!', 'No — you must flip adjacent coins only'],
          correctIndex: 0,
          correctFeedback: 'Any `1` or `2` coins ending at an `H` can be flipped simultaneously — clearing 2 Heads ends the game instantly!',
        },
        directExplanation:
          'With `2` Heads left (`#3` and `#5`), selecting BOTH (`rightmost = #5 H`) clears all Heads in a single turn.',
        discoveredTakeaway: 'Two Heads anywhere always lose in 1 turn; three+ Heads shrink via standard Nim XOR `h → h ⊕ S`!',
      },
    },
    {
      id: 'tt-s4',
      title: '4. Execute the `#6 + #7` Flip on `[2, 4, 7]`',
      body: 'Face Heads at `#2, #4, #7` (`[T, H, T, H, T, T, H, T]`). Demonstrate the unique winning Turning Turtles move!',
      preset: { coins: ['T', 'H', 'T', 'H', 'T', 'T', 'H', 'T'] },
      requireOptimalMove: true,
      taskPrompt: 'Select TWO coins (one `H` and one `T` to its left!) and flip them to zero the Nim-sum!',
      targetHint: 'Remember Step 2: `2 ⊕ 4 ⊕ 7 = 1`, so convert `#7 → #6` by clicking coins `#6` and `#7`!',
      socratic: {
        question: 'Flip the optimal coin(s) on `#2, #4, #7`.',
        correctExplanation:
          'Flipping `#7 (H→T)` and `#6 (T→H)` leaves `[#2, #4, #6]` (`2 ⊕ 4 ⊕ 6 = 0`) — guaranteeing victory against every reply!',
        followUp: {
          prompt: 'That left a nonzero Nim-sum! Check the three Heads `#2`, `#4`, `#7` (`Nim-sum = 1`): which single pair flip turns `#7` into `#6`?',
          options: ['Click `#2` alone', 'Click `#6` AND `#7`, then Flip Selected!'],
          correctIndex: 1,
          correctFeedback: 'Click coin `#6` and coin `#7`, then hit Flip Selected!',
        },
        directExplanation:
          'Only flipping `{#6, #7}` changes `[2, 4, 7]` into `[2, 4, 6]` with Nim-sum `2 ⊕ 4 ⊕ 6 = 0`.',
        discoveredTakeaway: 'Rightmost H + `(h ⊕ S)` on the left always zeroes Turning Turtles!',
      },
    },
  ],

  'mock-turtles': [
    {
      id: 'mt-s1',
      title: '1. Why Odious Numbers Appear (`1, 2, 4, 7, 8, 11…`)',
      body: 'In Mock Turtles, you flip an `H` to `T` plus UP TO TWO coins to its left (at most 3 flips total!). Compute weights from 0-indexed `n = 0, 1, 2, 3`: `g(0)=1`, `g(1)=2`, `g(2)=4`. Check `n = 3`!',
      preset: { coins: ['H', 'T', 'H', 'T', 'T', 'H', 'T', 'T'] },
      socratic: {
        question: 'Flipping coin `#3` (0-idx) along with 0, 1, or 2 coins from `{0, 1, 2}` (weights `1, 2, 4`) achieves `0` (alone), `1, 2, 4` (with 1 left coin), AND `1⊕2=3, 1⊕4=5, 2⊕4=6` (with 2 left coins)! What is `mex{0, 1, 2, 3, 4, 5, 6}`?',
        options: [
          '`*8`',
          '`*7` — jumping straight to the next ODIOUS number (binary popcount ODD: `7 = 111₂`)!',
          '`*3` (you forgot 2-left flips)',
        ],
        correctIndex: 1,
        correctExplanation:
          'Flipping up to 2 left coins hits every single binary combination of `{1, 2, 4}` (`0..6`), forcing `g(3) = 7`! Inductively, `g(n)` is ALWAYS the `n`-th **odious number** (odd number of `1`-bits in binary)!',
        followUp: {
          prompt: 'Which nimbers from `0..7` can `[#0=1, #1=2, #2=4]` generate using subsets of size ≤ 2?',
          options: ['Only `1, 2, 4`', 'All seven numbers `0, 1, 2, 3, 4, 5, 6`! Only `7` (all three weights `1⊕2⊕4`) is unreachable with ≤ 2 left flips!'],
          correctIndex: 1,
          correctFeedback: 'That 3-coin limit hits EVERY even-popcount sum up to `6`, forcing `7` (odd popcount `111₂`) to become `g(3)`!',
        },
        directExplanation:
          'Up to 2 left coins produce all sums of `≤ 2` earlier odious weights — which covers EVERY evil (even-popcount) sum, making `g(n) = n`-th odious number (`1, 2, 4, 7, 8, 11, 13, 14…`)!',
        discoveredTakeaway: 'Mock Turtle Theorem: 0-indexed coin `n` carries nimber `= odious(n)` (`1, 2, 4, 7, 8, 11, 13, 14…`, odd `1`-bits)!',
      },
    },
    {
      id: 'mt-s2',
      title: '2. Why Even Head Counts Are Binary Hamming Parity!',
      body: 'Notice EVERY odious number (`1, 2, 4, 7, 8, 11, 13, 14`) has ODD binary weight (`popcount ≡ 1 mod 2`). Look at `[H, H, H, H]` (4 Heads at positions `0, 1, 2, 3`: weights `1, 2, 4, 7`).',
      preset: { coins: ['H', 'H', 'H', 'H'] },
      socratic: {
        question: 'In `[H, H, H, H]`, compute the Mock Turtles Nim-sum `1 ⊕ 2 ⊕ 4 ⊕ 7`.',
        options: [
          '`1 ⊕ 2 ⊕ 4 ⊕ 7 = 0`! Because EVERY odious number has an ODD popcount, XORing an ODD number of them ALWAYS gives an odd popcount (`≠ 0`)!',
          'Odd numbers of Heads can XOR to `0` at positions `0, 1, 5`',
          '`1 ⊕ 2 ⊕ 4 ⊕ 7 = 14`',
        ],
        correctIndex: 0,
        numeric: { answer: 0, unit: 'Nim-sum' },
        correctExplanation:
          'Parity conservation (`popcount(a ⊕ b) ≡ popcount(a) + popcount(b) mod 2`) proves a Mock Turtles P-position (`XOR = 0`) MUST have an **EVEN number of Heads**, matching the Extended Binary Hamming Code!',
        followUp: {
          prompt: 'Check `[1, 2, 4, 7]` in binary (`001, 010, 100, 111`): count the `1`s in each bit column (`4s, 2s, 1s`):',
          options: ['Every column is `1`', 'Each column has TWO `1`s (`1⊕1 = 0`) — so `[H, H, H, H]` = `*0` (`P`-position)!'],
          correctIndex: 1,
          correctFeedback: '`1 ⊕ 2 ⊕ 4 ⊕ 7 = 0`, and EVERY 0-sum of odd-weight integers MUST have even count (`Hamming[8,4,4]`)!',
        },
        directExplanation:
          'Because `popcount(odious) ≡ 1 (mod 2)`, `XOR = 0` enforces even overall Head parity — directly embedding the Extended Binary Hamming Code `[8, 4, 4]`!',
        discoveredTakeaway: 'Mock Turtles P-positions on 8 coins are EXACTLY the `[8, 4, 4]` Extended Binary Hamming codewords (`[H,H,H,H]` = `*0`)!',
      },
    },
    {
      id: 'mt-s3',
      title: '3. Checkpoint: Counting Flipping Options',
      body: 'Apply Mock Turtles (`max 3 flips`) on a 3-Head position `[H, T, H, T, T, H, T, T]`.',
      preset: { coins: ['H', 'T', 'H', 'T', 'T', 'H', 'T', 'T'] },
      socratic: {
        question: 'On `[H, T, H, T, T, H, T, T]` (Heads at `#1, #3, #6`, weights `1, 4, 11`), why is clearing ALL THREE Heads in one move guaranteed to win (`1 ⊕ 4 ⊕ 11 = 14`) — and could ANY 2-coin flip win instead?',
        options: [
          'Only flipping `#6` alone wins',
          'Flipping `#3` and `#6` leaves `[H]` (`*0`)',
          'Clearing all 3 Heads leaves `*0` immediately! No 2-coin flip can reach `*0` because every 2-coin flip leaves an ODD count (`1`, `3`, or `5` Heads), which NEVER sums to `*0`!',
        ],
        correctIndex: 2,
        correctExplanation:
          'Even-parity invariant in action! Starting with 3 Heads (odd), a 2-coin flip preserves odd parity (`1` or `3` Heads left, impossible to be `*0`!). You MUST flip 1 or 3 coins (`#1, #3, #6` → all Tails)!',
        followUp: {
          prompt: 'How many coins can a Mock Turtles turn flip AT MOST? And how many Heads are currently showing on `[H, T, H, T, T, H, T, T]`?',
          options: ['Only 2 coins (`max=2`)', 'Up to `3` coins, and ONLY `3` Heads (`#1, #3, #6`) exist — clear all 3 at once!'],
          correctIndex: 1,
          correctFeedback: 'Right — Mock Turtles lets you flip up to 3 coins, wiping `[H, T, H, T, T, H, T, T]` completely in 1 turn!',
        },
        directExplanation:
          'Because only even Head counts can equal `*0`, from 3 Heads you must flip 1 (`→2 H`) or 3 (`→0 H`): clearing all 3 (`#1, #3, #6`) wins instantly.',
        discoveredTakeaway: 'Parity filter: starting from ODD Heads in Mock Turtles, ONLY odd-coin flips (`1` or `3` flips) can ever hit `*0`!',
      },
    },
    {
      id: 'mt-s4',
      title: '4. Clear the 3 Heads on `[H, T, H, T, T, H, T, T]`',
      body: 'Demonstrate Mock Turtles’ 3-coin rule live (`weights: 1, 4, 11` → Nim-sum `14`)!',
      preset: { coins: ['H', 'T', 'H', 'T', 'T', 'H', 'T', 'T'] },
      requireOptimalMove: true,
      taskPrompt: 'Flip coins leaving `*0` (all Tails) on `[H, T, H, T, T, H, T, T]`!',
      targetHint: 'Since 3 Heads (`#1, #3, #6`) are showing and Mock Turtles allows up to 3 flips ending at `H`, select ALL THREE!',
      socratic: {
        question: 'Select and flip the optimal Mock Turtles set.',
        correctExplanation:
          'Selecting `#1, #3, #6` (rightmost `#6` is `H`) flips all 3 Heads to Tails cleanly in 1 move (`*0`) — zero moves remain!',
        followUp: {
          prompt: 'That move left a nonzero Hamming state (`XOR ≠ 0`). Notice `#1`, `#3`, and `#6` are the three Heads: can a single 3-coin move clear all three Heads simultaneously?',
          options: ['Yes — select `#1`, `#3`, and `#6`, then click Flip Selected!', 'No — flip only `#6`'],
          correctIndex: 0,
          correctFeedback: 'Click `#1`, `#3`, and `#6` together and flip them all to `T`!',
        },
        directExplanation:
          'Mock Turtles permits flipping up to 3 coins with rightmost `H`: picking `{#1, #3, #6}` leaves all Tails (`*0`) and wins on move 1.',
        discoveredTakeaway: 'Whenever `≤ 3` Heads show in Mock Turtles, sweep them all simultaneously!',
      },
    },
  ],

  'twins-and-triplets': [
    {
      id: 'tw-s1',
      title: '1. Why Coin `#1` Becomes Free Weight `*0`',
      body: 'In Twins, you MUST flip **EXACTLY 2 coins** every turn (`rightmost flipped coin = H`). Look at `[H, T, T, T, T]` (only Coin `#1` shows Heads).',
      preset: { coins: ['H', 'T', 'T', 'H'] },
      socratic: {
        question: 'If ONLY Coin `#1` shows Heads (`[H, T, T, T]`), how many legal Twins moves exist — and what does that make Coin `#2` (`idx 1`), Coin `#3` (`idx 2`), …, Coin `#k` equal?',
        options: [
          'Coin `#1` is worth `*1` (same as Turning Turtles)',
          'Coins alternate `0, 1, 0, 1`',
          'Coin `#1` ALONE has 0 moves (`= *0`)! Coin `#1` serves as a free `*0` dummy partner, shifting EVERY weight down by `1`: Coin `#k` has nimber `*(k − 1)` (`idx`)!',
        ],
        correctIndex: 2,
        correctExplanation:
          'In Turning Turtles, you could flip 1 coin (`k`) OR 2 coins (`j < k`). In Twins, replacing any 1-coin flip `{k}` with `{#1, k}` flips an inert `*0` coin `#1` alongside `k` — producing exact shifted Nim weights `*(k − 1)`!',
        followUp: {
          prompt: 'Check why Coin `#1` (`[H, T, T, T]`) cannot be flipped in Twins: to pick `#1` as the rightmost flipped coin, which coin lies TO THE LEFT of Coin `#1`?',
          options: ['None! So Coin `#1` alone has 0 moves (`*0`), letting any coin `#k ≥ 2` flip `{#1, #k}` cleanly!', 'Coin `#2`'],
          correctIndex: 0,
          correctFeedback: 'With Coin `#1 = *0`, weights across positions `1..n` shift left by 1: `0, 1, 2, 3, 4…`!',
        },
        directExplanation:
          'Index `#1` has 0 moves (`*0`) and serves as a zero-cost partner for every other coin `k ≥ 2`, giving `g_Twins(pos k) = *(k − 1)`.',
        discoveredTakeaway: 'Twins Theorem (Ch. 14): `g(#k) = *(k − 1)` (`0`-indexed coin positions)! Coin `#1` is always inert (`*0`)!',
      },
    },
    {
      id: 'tw-s2',
      title: '2. Simulating Single-Coin Nim Cuts Using `#1`',
      body: 'Trace `[H, T, H, T, H]` (Heads at `#1, #3, #5` → 0-indexed `[0, 2, 4]`). Notice `#1` contributes `0`, `#3` contributes `2`, `#5` contributes `4` (`Nim-sum = 0 ⊕ 2 ⊕ 4 = 6`)!',
      preset: { coins: ['H', 'T', 'H', 'T', 'H'] },
      socratic: {
        question: 'On `[H, T, H, T, H]` (`weights: #1→0, #3→2, #5→4`), notice `#1` is ignored (`*0`). How do you cancel the two active Heads `#3 (wt 2)` and `#5 (wt 4)` in ONE legal exact-2 move?',
        options: [
          'Flip `#5` alone (illegal — must pick 2 coins!)',
          'Flip `{#3, #5}` (`wt 2` and `wt 4` both `H→T`), leaving ONLY `#1` (`[H, T, T, T, T]` = `*0`!)',
          'Flip `{#1, #5}` (`leaves wt 2 ≠ 0`)',
        ],
        correctIndex: 1,
        correctExplanation:
          'Leaving `[H, T, T, T, T]` turns every `k ≥ 2` coin to Tails (`*0`), leaving your opponent with ZERO legal Twins moves (you win immediately)!',
        followUp: {
          prompt: 'If ONLY Coin `#1` stays Heads (`[H, T, T, T, T]`), why does your opponent lose on the very next turn?',
          options: ['Because `#1` has NO coin to its left, so ZERO legal 2-coin moves exist!', 'Opponent takes 1 coin'],
          correctIndex: 0,
          correctFeedback: 'Don’t waste a flip turning `#1` unless `#1` is your dummy `*0` partner — leaving `#1` alone wins instantly!',
        },
        directExplanation:
          'Flipping `{#3, #5}` clears both `wt 2` and `wt 4`, leaving `[H, T, T, T, T]` where the next player has zero moves.',
        discoveredTakeaway: 'Whenever `wt = 0` (`#1`) is the only Head left, the game ALREADY ended in a win!',
      },
    },
    {
      id: 'tw-s3',
      title: '3. Checkpoint: Testing `[T, H, T, H, H, T, H, T]`',
      body: 'Check the default 8-coin row `[T, H, T, H, H, T, H, T]` using Twins’ shifted weights (`0`-indexed `[1, 3, 4, 6]`).',
      preset: { coins: ['T', 'H', 'T', 'H', 'H', 'T', 'H', 'T'] },
      socratic: {
        question: 'With Heads at 1-indexed `#2, #4, #5, #7` (`0`-indexed weights `[1, 3, 4, 6]`), what is `1 ⊕ 3 ⊕ 4 ⊕ 6`?',
        options: [
          '`1 ⊕ 3 ⊕ 4 ⊕ 6 = 2 ⊕ 2 = *0` — SECOND player wins (it is ALREADY a P-position in Twins)!',
          'Nim-sum = `1` (Player 1 wins)',
          '`2 ⊕ 4 ⊕ 5 ⊕ 7 = *4`',
        ],
        correctIndex: 0,
        numeric: { answer: 0, unit: 'Nim-sum' },
        correctExplanation:
          'Look how easily naive 1-indexing misleads: `2⊕4⊕5⊕7 = 4`, YET Twins’ 0-indexed weights `[1, 3, 4, 6]` cancel cleanly (`1⊕3=2` and `4⊕6=2`, `2⊕2=0`)!',
        followUp: {
          prompt: 'Remember `g_Twins(pos k) = k − 1`: convert 1-indexed Heads `#2, #4, #5, #7` to Twins weights (`k − 1`), then XOR `[1, 3, 4, 6]`!',
          options: ['`1 ⊕ 3 = 2` and `4 ⊕ 6 = 2`, so `2 ⊕ 2 = 0` (`P`-position)!', '`1 ⊕ 3 ⊕ 4 ⊕ 6 = 4`'],
          correctIndex: 0,
          correctFeedback: 'Clean index discipline (`pos − 1`) avoids all off-by-one Twins errors!',
        },
        directExplanation:
          'Subtracting 1 from `[2, 4, 5, 7]` gives `[1, 3, 4, 6]`, whose XOR equals `0`, proving `[T, H, T, H, H, T, H, T]` is a P-position.',
        discoveredTakeaway: 'Always subtract 1 (`pos − 1`) in Twins: `#1=0, #2=1, #3=2…` (`Triplets` subtracts 2 / binary-masks similarly!).',
      },
    },
    {
      id: 'tw-s4',
      title: '4. Find the Exact Winning 2-Coin Flip on `[H, T, H, T, H]`',
      body: 'Face `[H, T, H, T, H]` (`0`-indexed weights `[0, 2, 4]`, Nim-sum `*6`). Play the exact 2-coin Twins flip leaving `*0`!',
      preset: { coins: ['H', 'T', 'H', 'T', 'H'] },
      requireOptimalMove: true,
      taskPrompt: 'Select EXACTLY 2 coins in `[H, T, H, T, H]` leaving Twins Nim-sum `*0`!',
      targetHint: 'Look at `[#1 (wt 0), #3 (wt 2), #5 (wt 4)]`: ignore `#1` (`wt 0`) and cancel `#3` and `#5`!',
      socratic: {
        question: 'Flip the 2 coins winning `[H, T, H, T, H]`.',
        correctExplanation:
          'Flipping `{#3, #5}` clears both positive-weight Heads (`wt 2` and `wt 4`), leaving ONLY `#1` (`wt 0`) with zero moves for your opponent!',
        followUp: {
          prompt: 'Whoa — flipping `#1` changed a `*0` dummy coin and left an uncancelled positive weight! Which TWO coins hold the positive weights (`2` and `4`)?',
          options: ['Coin `#1` and Coin `#5`', 'Coin `#3` and Coin `#5`!'],
          correctIndex: 1,
          correctFeedback: 'Select `#3` and `#5`, leaving only `#1` (`wt 0`), and click Flip Selected!',
        },
        directExplanation:
          'Flipping `{#3, #5}` drops `2 ⊕ 4 = 6` down to `0` (`[H, T, T, T, T]`), locking your opponent out of 2-coin moves immediately.',
        discoveredTakeaway: 'Never needlessly burn `#1` (`*0`) unless making a 1-weight adjustment `k → 0` requires a second flip!',
      },
    },
  ],

  'ruler-game': [
    {
      id: 'rg-s1',
      title: '1. Why Weights Follow Inch-Ruler Marks (`2^{v_2(n)}`)',
      body: 'In The Ruler Game, you flip ANY CONTIGUOUS block `[a..n]` whose rightmost coin `n` is `H`. Compute `g(1), g(2), g(3), g(4)` by hand!',
      preset: { coins: ['T', 'H', 'H', 'T', 'H', 'T', 'H', 'T'] },
      socratic: {
        question: 'Look at `[1..4]`: `#1` reaches `{0}` (`*1`); `#2` flips `[2]` (`0`) or `[1,2]` (`*1`) → `mex{0,1} = *2`! Now `#3` reaches `0` (alone), `*2` (`[2,3]`), `*1⊕*2 = *3` (`[1,2,3]`): wait — WHICH number in `{0,1,2,3}` did `#3` MISS?',
        options: [
          '`#3` reaches `[3] → 0`, `[2,3] → *2` (toggles `#2`), `[1,2,3] → *1⊕*2 = *3`, skipping `*1` — so `g(3) = mex{0, 2, 3} = *1`, giving 2-adic ruler weights `1, 2, 1, 4, 1, 2, 1, 8…`!',
          '`g(3) = *3`, `g(4) = *4`',
          '`g(3) = *0`',
        ],
        correctIndex: 0,
        correctExplanation:
          'A contiguous suffix ending at odd `#3` can’t grab `#1` (`*1`) without ALSO flipping `#2` (`*2`), so `*1` stays missing (`g(3) = *1`)! Every `n` gets weight equal to the **highest power of 2 dividing `n`** (`n & -n`)!',
        followUp: {
          prompt: 'Why couldn’t a contiguous suffix ending at `#3` leave ONLY weight `*1` (`g(1)`)?',
          options: ['It flipped `#1` alone', 'From `#3`, flipping `[3]` leaves `0`, `[2..3]` toggles `#2 (*2)`, and `[1..3]` toggles `#1⊕#2 (*3)` — no contiguous suffix gives `*1`, forcing `g(3) = *1`!'],
          correctIndex: 1,
          correctFeedback: 'That prefix-gap forces `g(n) = 2^{v₂(n)}` (`1, 2, 1, 4, 1, 2, 1, 8…`, inch-ruler markings)!',
        },
        directExplanation:
          'Contiguous block flips ending at 1-indexed `n` give `g(n) = largest power of 2 dividing n` (`n & −n`).',
        discoveredTakeaway: 'Ruler Weights (1-indexed): `g(n) = n & (−n)` (`1, 2, 1, 4, 1, 2, 1, 8…`, highest power of 2 dividing `n`)!',
      },
    },
    {
      id: 'rg-s2',
      title: '2. Why Prefix XORs Reach Every Smaller Nimber!',
      body: 'Inspect `[T, T, T, H, T, H]` (Heads at `#4` [weight `4`] and `#6` [weight `2`]). Watch how flipping contiguous tails ending at `#4` changes weight `4`!',
      preset: { coins: ['T', 'T', 'T', 'H', 'T', 'H'] },
      socratic: {
        question: 'Look at `[#1..#4]` with weights `[1, 2, 1, 4]`. Suffix flips ending at `#4` change total Nim-sum by `1` (`[3..4]`), `3` (`[2..4]`), or `2` (`[1..4]`), reaching all `4 → {0, 1, 2, 3}`! Now balance `#4 (wt 4)` + `#6 (wt 2)` (`Nim-sum = 6`) with ONE contiguous flip:',
        options: [
          'Flip `#6` alone',
          '`[4, 6]` has Nim-sum `*0`',
          'Flip contiguous block **`#3..#6`**: its four coin weights toggle `1 ⊕ 4 ⊕ 1 ⊕ 2 = 6` (`turning #4,#6 to T and #3,#5 to H`, leaving `1 ⊕ 1 = *0`)!',
        ],
        correctIndex: 2,
        correctExplanation:
          'Total Nim-sum of `#4 (4)` and `#6 (2)` is `6`! Because `#3` (`1`) and `#5` (`1`) cancel (`1 ⊕ 1 = 0`), flipping the contiguous 4-coin block **`#3, #4, #5, #6`** toggles weights `1 ⊕ 4 ⊕ 1 ⊕ 2 = 6`, dropping total `6 → 0` (leaving `[#3=H, #4=T, #5=H, #6=T]` → `1 ⊕ 1 = *0`)!',
        followUp: {
          prompt: 'Check total Nim-sum of `#4` (`wt 4`) and `#6` (`wt 2`): `4 ⊕ 2 = 6`. Notice flipping `[#4, #5, #6]` changes total XOR by `4 ⊕ 1 ⊕ 2 = 7`. What does adding `#3` (`wt 1`) to form `[#3..#6]` change the total XOR by?',
          options: ['`4`', '`6`! Flipping `[#3..#6]` clears BOTH `4` and `2` while leaving two equal `1`s (`#3` and `#5`, `1 ⊕ 1 = 0`)!'],
          correctIndex: 1,
          correctFeedback: 'Two `1`-weights inside `#3..#6` cancel each other (`1⊕1=0`), letting `#3..#6` wipe out `4⊕2 = 6` cleanly!',
        },
        directExplanation:
          'On `[T, T, T, H, T, H]`, `#4 (4)` and `#6 (2)` have `XOR = 6`; flipping contiguous block `#3..#6` (`1⊕4⊕1⊕2 = 6`) leaves Heads at `[#3, #5]` (`1⊕1 = 0`).',
        discoveredTakeaway: 'When XOR exceeds individual `H` weights (like `4⊕2=6`), look RIGHTWARD for a suffix block crossing two equal lower weights to span `Δ = S`!',
      },
    },
    {
      id: 'rg-s3',
      title: '3. Checkpoint: Computing Large Ruler Markings',
      body: 'Practice evaluating `g(n) = n & (−n)` at arbitrary coin numbers.',
      preset: { coins: ['T', 'H', 'H', 'T', 'H', 'T', 'H', 'T'] },
      socratic: {
        question: 'Using `g(n) = largest power of 2 dividing n`, what is the nimber weight of Coin `#12` (`12 = 4 × 3`)?',
        options: ['`*2`', '`*4` (`2²` divides 12, `2³ = 8` does not)', '`*12`'],
        correctIndex: 1,
        correctExplanation:
          '`12 = 1100₂`: its lowest set bit represents `4`, so Coin `#12` carries Ruler weight `*4`!',
        followUp: {
          prompt: 'Factor `12` as `(power of 2) × (odd)`: `12 = 2^k × odd`. What is `2^k`?',
          options: ['`2`', '`4` (`4 × 3 = 12`)!'],
          correctIndex: 1,
          correctFeedback: '`2^k = 4`, so `g_Ruler(12) = *4` — regardless of how huge the odd multiplier `3` (or `999`) is!',
        },
        directExplanation:
          'Factoring `12 = 4 × 3` reveals `2² = 4` as its largest power-of-2 factor, giving `g_Ruler(12) = *4`.',
        discoveredTakeaway: 'Odd factors never affect Ruler Game weight — ONLY trailing zeros in binary (`2^{v_2(n)}`) matter!',
      },
    },
    {
      id: 'rg-s4',
      title: '4. Find a Contiguous `*0` Flip on `[T, H, H, T, H, T, H, T]`',
      body: 'Heads sit at `#2 (wt 2)`, `#3 (wt 1)`, `#5 (wt 1)`, `#7 (wt 1)`: `2 ⊕ 1 ⊕ 1 ⊕ 1 = *3`! Find a CONTIGUOUS block ending at an `H` toggling weight `*3` to leave `*0`!',
      preset: { coins: ['T', 'H', 'H', 'T', 'H', 'T', 'H', 'T'] },
      requireOptimalMove: true,
      taskPrompt: 'Select a contiguous run ending on `H` in `[T, H, H, T, H, T, H, T]` that reduces the Nim-sum to `*0`!',
      targetHint: 'Remember total XOR is `3 = 2 ⊕ 1`! Notice three contiguous blocks change by `2 ⊕ 1 = 3`: `[#1..#2]`, `[#2..#3]`, and `[#6..#7]` (`#6=wt 2, #7=wt 1`)!',
      socratic: {
        question: 'Flip a contiguous winning block on the Ruler strip.',
        correctExplanation:
          'Flipping `{#6, #7}` (`wt 2 ⊕ 1 = 3`, turning `#6→H` and `#7→T`), OR `{#2, #3}`, OR `{#1, #2}` toggles weight `3` (`3 ⊕ 3 = 0`) cleanly to `*0`!',
        followUp: {
          prompt: 'That contiguous block didn’t toggle weight `3 = 2 ⊕ 1`! Check the weights of `#6 (wt 2)` and `#7 (wt 1)`: what is `g(#6) ⊕ g(#7)`, and is `#7` currently `H`?',
          options: ['`2 ⊕ 1 = 3`, and `#7` IS `H`! Flip `{#6, #7}` together (or `{#2, #3}` or `{#1, #2}`)!', '`3 ⊕ 4`'],
          correctIndex: 0,
          correctFeedback: 'Select adjacent pair `#6` and `#7` (or `#2` and `#3`) and click Flip Selected!',
        },
        directExplanation:
          'Toggling weight `3` (`XOR = 3`) is done cleanly by `{#6, #7}`, `{#2, #3}`, or `{#1, #2}` — each toggling a `*2` and `*1` weight together!',
        discoveredTakeaway: 'When `S = 3` (`2 ⊕ 1`), look for any adjacent `(2k, 2k±1)` pair ending on `H`!',
      },
    },
  ],

  'mogul-and-moebius': [
    {
      id: 'mg-s1',
      title: '1. Why Minimum Weight Is Always `t + 1`',
      body: 'In **Mogul**, you may flip an `H` plus up to **6** coins to its left (**7 flips total**!). Compare Mogul with Turn-1 (`1` coin) and Mock Turtles (`3` coins).',
      preset: { coins: ['T', 'H', 'T', 'T', 'H', 'T', 'H', 'T', 'T', 'T', 'H', 'T'] },
      socratic: {
        question: 'Any board showing `1, 2, …, 7` Heads in Mogul lets you select ALL remaining Heads and flip them to Tails in 1 move! Therefore, what is the MINIMUM number of Heads required for ANY non-zero `P`-position in Mogul (and in Moebius `t = 5`)?',
        options: [
          '`4` Heads (`Hamming` weight)',
          '`8` Heads in Mogul (an Octad of `M₂₄`!); `6` Heads in Moebius (`t + 1` minimum weight!)',
          '`7` Heads in Mogul',
        ],
        correctIndex: 1,
        correctExplanation:
          'Since any `≤ t` Heads lose in 1 move, the smallest nonzero P-position MUST have at least `t + 1` Heads — giving `8` (Golay Octads) for Mogul (`t = 7`) and `6` for Moebius (`t = 5`)!',
        followUp: {
          prompt: 'Suppose `7` Heads remain anywhere on a 24-coin Mogul strip. Why is that board ALWAYS an `N`-position (immediate 1-turn win)?',
          options: ['Because Mogul lets you flip up to `7` coins (rightmost `H`), clearing ALL `7` Heads at once!', 'Because 7 is odd'],
          correctIndex: 0,
          correctFeedback: 'That proves `P`-positions can never have weight `1..7` — the smallest non-empty `P`-position has weight `8`!',
        },
        directExplanation:
          'With max flip count `t = 7`, any state with `1..7` Heads empties in 1 turn, forcing the minimum non-zero P-weight to be `7 + 1 = 8` (a Golay Octad).',
        discoveredTakeaway: 'Coin-turning with limit `t`: every `1..t`-Head board wins immediately, pushing minimum P-weight to `t + 1`!',
      },
    },
    {
      id: 'mg-s2',
      title: '2. Golay Code `M₂₄` & the Miracle Octad Generator',
      body: 'On a 24-coin strip, Conway proved the P-positions of Mogul (`t = 7`) form a linear `[24, 12, 8]` error-correcting code: the **Extended Binary Golay Code**!',
      preset: { coins: ['T', 'H', 'T', 'T', 'H', 'T', 'H', 'T', 'T', 'T', 'H', 'T'] },
      socratic: {
        question: 'Why does the Golay Code’s minimum Hamming distance `d = 8` AUTOMATICALLY satisfy the P-position closure rule (`no legal ≤ 7-flip move from one P-position hits another P-position`)?',
        options: [
          'If two distinct Golay codewords differ in at least `8` coordinates, flipping `1..7` coins can NEVER transform one codeword into another!',
          'Golay codewords contain zero Heads',
          'Because `24 / 7 ≈ 3`',
        ],
        correctIndex: 0,
        correctExplanation:
          'Minimum distance `d = 8` between codewords literally means ANY flip of `1..7` coins escapes the codeword space (`P → N`)! Symmetrically, its covering radius ensures any `N` lies within `≤ 7` valid right-anchored flips of a codeword!',
        followUp: {
          prompt: 'Look at Hamming distance between two binary strings `A` and `B`: if `A` and `B` are distinct Golay codewords (`dist ≥ 8`), can flipping `≤ 7` bits turn `A` into `B`?',
          options: ['Impossible (`dist ≥ 8 > 7`)!', 'Yes — if rightmost is `H`'],
          correctIndex: 0,
          correctFeedback: 'Coding theory’s minimum distance `8` IS the exact geometric guarantee that `P → P` never occurs in Mogul!',
        },
        directExplanation:
          'Extended Binary Golay Code `[24, 12, 8]` guarantees any move of `1..7` flips moves off a codeword (`P → N`), making all 4,096 codewords P-positions!',
        discoveredTakeaway: 'Mock Turtles (`t=3`) ↔ `[8,4,4]` Hamming Code;  Mogul (`t=7`) ↔ `[24,12,8]` Golay Code!',
      },
    },
    {
      id: 'mg-s3',
      title: '3. Checkpoint: Counting Heads on the 12-Coin Row',
      body: 'Check `[T, H, T, T, H, T, H, T, T, T, H, T]` (`12` coins). Count how many Heads show.',
      preset: { coins: ['T', 'H', 'T', 'T', 'H', 'T', 'H', 'T', 'T', 'T', 'H', 'T'] },
      socratic: {
        question: 'The current 12-coin Mogul strip shows ONLY 4 Heads (`#2, #5, #7, #11`). What does Step 1 say about any Mogul board with ≤ 7 Heads?',
        options: [
          'It is a weight-4 P-position',
          'You may only flip 2 Heads at a time',
          'Guaranteed 1-move win! Select ALL 4 Heads (`#2, #5, #7, #11`) and flip them cleanly to all Tails!',
        ],
        correctIndex: 2,
        correctExplanation:
          'With `t = 7` flips allowed and only `4 ≤ 7` Heads standing, sweeping all 4 Heads leaves all Tails (`*0`) immediately!',
        followUp: {
          prompt: 'Are `#2, #5, #7, #11` allowed to be selected together in Mogul (`max 7 flips, rightmost = H`)?',
          options: ['Yes — 4 ≤ 7, and rightmost `#11` is `H`!', 'No — max 2 coins'],
          correctIndex: 0,
          correctFeedback: 'Select `#2, #5, #7, #11` to sweep the entire row!',
        },
        directExplanation:
          'Only 4 Heads remain on `[T, H, T, T, H, T, H, T, T, T, H, T]`, well under Mogul’s 7-coin limit — sweep all 4 for an instant win.',
        discoveredTakeaway: 'On any `t = 7` Mogul strip (use the Game Maker to try 24 coins!), watch the 8-Head threshold!',
      },
    },
    {
      id: 'mg-s4',
      title: '4. Sweep the 4 Heads in 1 Move',
      body: 'Demonstrate the Mogul 1-move sweep on the 12-coin row (`#2, #5, #7, #11` are Heads).',
      preset: { coins: ['T', 'H', 'T', 'T', 'H', 'T', 'H', 'T', 'T', 'T', 'H', 'T'] },
      requireOptimalMove: true,
      taskPrompt: 'Flip ALL 4 Heads (`#2, #5, #7, #11`) together in a single Mogul move!',
      targetHint: 'Click each of the 4 `H` coins (`#2, #5, #7, #11`) and click Flip Selected!',
      socratic: {
        question: 'Execute the winning Mogul sweep.',
        correctExplanation:
          'Flipping all 4 Heads leaves zero Heads anywhere (`*0`), winning immediately! (Notice if 8+ Heads formed a Golay Octad in Game Maker, you couldn’t clear them at once!)',
        followUp: {
          prompt: 'That left a Head standing (and nonzero weight)! Since Mogul lets you flip up to 7 coins, which subset clears EVERY Head on `[#2, #5, #7, #11]` in 1 move?',
          options: ['Only `#11` alone', 'All four Heads (`#2, #5, #7, #11`) simultaneously!'],
          correctIndex: 1,
          correctFeedback: 'Select all four `H` coins and click Flip Selected!',
        },
        directExplanation:
          'Selecting `#2, #5, #7, #11` (`4 ≤ 7`) zeroes every coin on the board in one turn.',
        discoveredTakeaway: 'In Mogul (`.7`-flip threshold = 7), `≤ 7` Heads always clear immediately (`all T = *0`)!',
      },
    },
  ],

  'acrostic-and-tartans': [
    {
      id: 'ac-s1',
      title: '1. From 1D Lines to 2D Nim-Multiplication (`r ⊗ c`)',
      body: 'In Acrostic / Turning Corners, you flip the **4 corners** `(r₁,c₁), (r₁,c₂), (r₂,c₁), (r₂,c₂)` of any axis-aligned rectangle whose bottom-right corner `(r₂, c₂)` shows `H`. Look at 0-indexed coordinates `(r, c)`.',
      preset: {},
      socratic: {
        question: 'Check `r = 0` or `c = 0`: every corner in Row `0` has `g(0, c) = *0`, and Column `0` has `g(r, 0) = *0` (`since (0,c)` has no upper corners)! Why does a general cell `(r, c)` take Conway’s finite-field NIM-PRODUCT `r ⊗ c` (where `1⊗1 = 1, 2⊗2 = 3, 2⊗3 = 1`)?',
        options: [
          'Because cell weight equals ordinary arithmetic `r × c`',
          'Because Row 0 has weight `*1`',
          'Because rectangle-4 corner flips change XOR by `(r₁⊗c₁) ⊕ (r₁⊗c₂) ⊕ (r₂⊗c₁) ⊕ (r₂⊗c₂) = (r₁ ⊕ r₂) ⊗ (c₁ ⊕ c₂)` — bilinear distribution over XOR!!',
        ],
        correctIndex: 2,
        correctExplanation:
          'By Conway’s **Tartan Theorem**, flipping `r₁ < r₂` and `c₁ < c₂` hits ALL lower values `((r₁⊕r₂) ⊗ (c₁⊕c₂))` strictly below `r₂ ⊗ c₂` — literally defining Nim-multiplication `r₂ ⊗ c₂` by `mex{a⊗b′ ⊕ a′⊗b ⊕ a′⊗b′}`!',
        followUp: {
          prompt: 'In any grid row `r = 0` or col `c = 0`, can `(0, c)` or `(r, 0)` EVER sit as the **bottom-right corner** `(r₂ > r₁, c₂ > c₁)` of a valid 4-corner rectangle?',
          options: ['Yes — corners wrap around', 'NO — there is no smaller row `r₁ < 0` or column `c₁ < 0`, so `g(0, c) = 0` and `g(r, 0) = 0` (`0 ⊗ x = 0`)!'],
          correctIndex: 1,
          correctFeedback: 'Row `0` and Column `0` carry nimber `*0`, serving as free rectangle-border pivots just like Coin `#1` in Twins!',
        },
        directExplanation:
          'Rectangle flips on `(r₁,r₂) × (c₁,c₂)` obey the distributive law `Δ = (r₁ ⊕ r₂) ⊗ (c₁ ⊕ c₂)`, proving `g(r, c) = r ⊗ c` (Tartan Theorem).',
        discoveredTakeaway: 'Turning Corners weight at `(r, c)` (`0`-indexed) = Nim-Product `r ⊗ c` (inspect the 16×16 `⊗` table in CGT Lab Tab 2)!',
      },
    },
    {
      id: 'ac-s2',
      title: '2. Computing the Default Grid (`*1, *4, *1`)',
      body: 'Examine the 5 Heads on the default 4×5 grid (`0`-indexed): `(0, 2)`, `(1, 1)`, `(1, 4)`, `(2, 3)`, and `(3, 0)`.',
      preset: {},
      socratic: {
        question: 'Using `0⊗x = 0`, `1⊗x = x`, and `2⊗3 = 1` (`Fermat 2-power rule: 2 ⊗ 2 = 3`, so `2 ⊗ (2⊕1) = 3 ⊕ 2 = 1`!): evaluate `(0,2)`, `(1,1)`, `(1,4)`, `(2,3)`, and `(3,0)`, and compute their total Nim-sum!',
        options: [
          '`*0` (balanced)',
          '`*0 ⊕ *1 ⊕ *4 ⊕ *1 ⊕ *0 = *4`! (`*1` at `(1,1)` and `*1` at `(2,3)` cancel cleanly, leaving just `*4` at `(1, 4)`!)',
          '`*12`',
        ],
        correctIndex: 1,
        correctExplanation:
          'Spot on! `(0,2)=0` and `(3,0)=0` vanish (`border 0`), `1⊗1 = 1`, `2⊗3 = 1` (`1⊕1 = 0`), and `1⊗4 = 4`, leaving total Nim-sum **`*4`**!',
        followUp: {
          prompt: 'Compute `2 ⊗ 3` carefully using `2 ⊗ 2 = 3` and distribution over `⊕` (`3 = 2 ⊕ 1`): `2 ⊗ (2 ⊕ 1) = (2 ⊗ 2) ⊕ (2 ⊗ 1) = 3 ⊕ 2 = ?`',
          options: ['`*6`', '`*1` (which cancels `(1, 1) = *1`, leaving ONLY `(1, 4) = 1⊗4 = *4`!)'],
          correctIndex: 1,
          correctFeedback: 'Because `(2, 3)` evaluates to `*1` and `(1, 1)` to `*1`, only `*4` at `(1, 4)` stays unbalanced (`Nim-sum = *4`)!',
        },
        directExplanation:
          'Evaluating `r ⊗ c` gives `(0,2)=0, (1,1)=1, (1,4)=4, (2,3)=1, (3,0)=0` — summing to `*4`.',
        discoveredTakeaway: 'Nim-product check: `2⊗2 = 3`, `2⊗3 = 1` — learn `⊗` on Fermat 2-powers (`2, 4, 16`) in CGT Lab Tab 2!',
      },
    },
    {
      id: 'ac-s3',
      title: '3. Checkpoint: Fermat 2-Power Rule for `⊗`',
      body: 'Conway’s Nim-Multiplication turns non-negative integers into an algebraically closed field of characteristic 2!',
      preset: {},
      socratic: {
        question: 'In Conway’s Nim-Field, Fermat 2-powers `F = 2^{2^k}` (`2, 4, 16, 256…`) satisfy `F ⊗ a = F × a` for distinct factors (`2 ⊗ 4 = 8`), AND what is `F ⊗ F` (`e.g. 2 ⊗ 2` and `4 ⊗ 4`)?',
        options: [
          '`F ⊗ F = (3/2) F` (so `2 ⊗ 2 = 3`, `4 ⊗ 4 = 6`, `16 ⊗ 16 = 24`!)',
          '`F ⊗ F = F²` (`2 ⊗ 2 = 4`)',
          '`F ⊗ F = 0`',
        ],
        correctIndex: 0,
        correctExplanation:
          'Multiplying two EQUAL Fermat 2-powers applies Conway’s `3/2` rule (`F ⊕ F/2`): `2⊗2 = 2⊕1 = 3`, `4⊗4 = 4⊕2 = 6`! Check every entry live in CGT Lab Tab 2!',
        followUp: {
          prompt: 'Using `F ⊗ F = F ⊕ (F/2)` for `F = 2`: what is `2 ⊕ (2/2) = 2 ⊕ 1`?',
          options: ['`4`', '`3`! (And for `F = 4`: `4 ⊕ 2 = 6`!)'],
          correctIndex: 1,
          correctFeedback: 'Fermat 2-power rule (`distinct → multiply`, `equal → 3/2`) + distribution over `⊕` computes ANY `a ⊗ b`!',
        },
        directExplanation:
          'Fermat 2-powers (`2, 4, 16…`) multiply normally when distinct (`2⊗4 = 8`), and become `(3/2)F` (`F ⊕ F/2`) when squared (`2⊗2 = 3, 4⊗4 = 6`).',
        discoveredTakeaway: 'Nim-Field closure: `(a < 2^{2^k})` closes under `⊕` and `⊗` into `GF(2^{2^k})` — explained inside CGT Lab Tab 2!',
      },
    },
    {
      id: 'ac-s4',
      title: '4. Flip the Exact `*0` Rectangle on the Tartan Grid',
      body: 'The default grid has Nim-sum `*4` (`from H at (1, 4)`). Using Row 0 and Col 0 (`nimber *0` borders!), there is a CLEAN 4-corner rectangle flipping `(1, 4)` (`*4`) with zero other weight change!',
      preset: {},
      requireOptimalMove: true,
      taskPrompt: 'Select 4 corners of a rectangle (bottom-right = H) to drop the Tartan Nim-sum from `*4` to `*0`!',
      targetHint: 'Look at Row `0` and Col `0` corners `(0, 0), (0, 4), (1, 0)`: ALL THREE have weight `0⊗c` or `r⊗0 = *0`, while `(1, 4)` is `H` (`*4`)!',
      socratic: {
        question: 'Select and flip the 4-corner rectangle reducing the grid to `*0`.',
        correctExplanation:
          'Flipping `(0,0), (0,4), (1,0), (1,4)` removes `(1, 4)` (`*4 → 0`) while only toggling `*0` border coins — dropping total XOR from `*4` straight to `*0`!',
        followUp: {
          prompt: 'That rectangle left a non-zero Nim-sum! Remember Row `0` and Col `0` coins carry weight `*0`! Which rectangle places its bottom-right corner on `(1, 4)` (`*4`) and all other three corners on Row `0` or Col `0`?',
          options: ['Rows `0` & `1`, Columns `0` & `4` (`(0,0), (0,4), (1,0), (1,4)`)!', 'Rows `1` & `2`, Columns `1` & `4`'],
          correctIndex: 0,
          correctFeedback: 'Click `(0,0), (0,4), (1,0), (1,4)` (0-indexed: Row 1/2 cols 1/5) and flip!',
        },
        directExplanation:
          'Rectangle `[r=0,1] × [c=0,4]` has weights `{*0, *0, *0, *4}`, flipping ONLY `(1, 4)`’s `*4` weight to leave `(1,1)` and `(2,3)` balanced (`1 ⊕ 1 = *0`)!',
        discoveredTakeaway: 'Border Row `0` and Col `0` are `*0` wildcards — pair ANY target cell `(r, c)` with `(0,0), (0,c), (r,0)` to cancel its `*r⊗c` cleanly!',
      },
    },
  ],

  'silver-dollar': [
    {
      id: 'sd-s1',
      title: '1. Why Coin Distances Reduce to Nim Heaps',
      body: 'In Silver Dollar, coins slide left on a 1D strip without jumping (`no coins pass each other`). Look at `[2, 5, 7, $10]`. Pair adjacent coins from RIGHT to LEFT: `(7, $10)` and `(2, 5)`!',
      preset: { coins: [2, 5, 7, 10], dollarIdx: 3 },
      socratic: {
        question: 'Look at the two gaps inside `[2, 5, 7, 10]`: `(7..10)` has `10 − 7 − 1 = 2`, and `(2..5)` has `5 − 2 − 1 = 2`. What happens if a player slides the LEFT coin of a pair (`7` left toward `5`) instead of the right coin (`10` left toward `7`)?',
        options: [
          'Sliding `7` left INCREASES `gap(7..10)` (a reversible **bogus move**!), which the opponent immediately cancels by sliding `10` left the exact same distance!',
          'Sliding `7` left deletes the Silver Dollar coin',
          'Only gaps before the first coin (`0..2`) count',
        ],
        correctIndex: 0,
        correctExplanation:
          'Even if someone pulls a pair wider (`7 → 6`, widening `gap(7..10) = 3`), the opponent immediately slides `10 → 9` (restoring `gap = 2`) — leaving `[2, 5, 7, 10]` identical to Nim `[2, 2] = *0`!',
        followUp: {
          prompt: 'Suppose gaps `(2..5) = 2` and `(7..10) = 2`, and Player 1 slides `7` left to `6` (making gaps `[2, 3]`, wait `2..5` unchanged and `6..10 = 3`!). How does Player 2 erase that move immediately?',
          options: ['Slide `10` left by 1 (`→ 9`), restoring `[2, 2]` (`6..9` has gap `2`)!', 'Slide `2` left to `0`'],
          correctIndex: 0,
          correctFeedback: 'Paired gaps `(c_{n-1} − c_{n-2} − 1)` work like Northcott/Poker-Nim: expanding them is immediately reversible!',
        },
        directExplanation:
          'Grouping coins from right to left `[ …, (c_{n-1}, c_n) ]` turns interior pair-gaps `(c_right − c_left − 1)` into Nim heaps (plus `c₀` if count is odd); opening a pair is bogus/reversible.',
        discoveredTakeaway: 'Silver Dollar = Nim on Right-to-Left paired gaps! (`[2, 5, 7, 10]` → gaps `[2, 2]` = `*0`).',
      },
    },
    {
      id: 'sd-s2',
      title: '2. What Happens When Number of Coins Is ODD?',
      body: 'Test odd vs. even coin count carefully: `[2, 5, 10]` (3 coins) vs `[2, 5, 7, 10]` (4 coins).',
      preset: { coins: [2, 5, 7, 10], dollarIdx: 3 },
      socratic: {
        question: 'When grouping from RIGHT to LEFT on **3 coins** `[2, 5, 10]`, pair `(5, 10)` has gap `4`. What serves as the remaining unpaired heap for coin `2`?',
        options: [
          'Ignore coin `2` completely',
          'Gap between `2` and `5` (`2`)',
          'The open gap BEFORE coin `2` (`squares 0, 1` → heap size **`2`**! Because `2` can slide directly down to `0` or `1` without blocking any coin on its left!)',
        ],
        correctIndex: 2,
        correctExplanation:
          'Think of a phantom coin fixed at index `−1` (`gap = 2 − (−1) − 1 = 2`)! Pairing from the right handles even AND odd coin counts seamlessly!',
        followUp: {
          prompt: 'On `[2, 5, 10]`, why can moving coin `2` left never be reversed by moving a phantom coin to its left?',
          options: ['Because there IS no coin to the left of `2` — sliding `2 → 0` permanently removes 2 moves like Nim heap `2`!', 'Because `5` is blocked'],
          correctIndex: 0,
          correctFeedback: 'The leftmost unpaired coin always forms a direct Nim heap of size `c₀` (`0..c₀−1` moves)!',
        },
        directExplanation:
          'Right-to-left pairing gives: `(c₁−c₀−1), (c₃−c₂−1)…` for even `n`; add leading heap `c₀` for odd `n`!',
        discoveredTakeaway: 'Even `n`: heaps `(c₁−c₀−1, c₃−c₂−1, …)`;  Odd `n`: heaps `(c₀, c₂−c₁−1, …)`!',
      },
    },
    {
      id: 'sd-s3',
      title: '3. Checkpoint: Evaluating `[1, 4, 6, 10]`',
      body: 'Compute the Nim heaps for `[1, 4, 6, 10]` (`n = 4`, even).',
      preset: { coins: [1, 4, 6, 10], dollarIdx: 3 },
      socratic: {
        question: 'On `[1, 4, 6, 10]`, what are the two paired gaps `(1..4)` and `(6..10)` — and how should you move to reach `*0`?',
        options: [
          'Already `*0`',
          'Gaps `2` (`4−1−1`) and `3` (`10−6−1`), Nim-sum `2 ⊕ 3 = 1` → slide coin `10 → 9` to leave gaps `[2, 2]` (`*0`)!',
          'Gaps `3` and `4` → slide `6 → 5`',
        ],
        correctIndex: 1,
        correctExplanation:
          'Strict interior gaps: `{2, 3}` (size `2`) and `{7, 8, 9}` (size `3`)! Shrinking gap `3 → 2` by moving `10 → 9` gives `[1, 4, 6, 9]` with `2 ⊕ 2 = 0`!',
        followUp: {
          prompt: 'Count empty squares STRICTLY BETWEEN `6` and `10`: `{7, 8, 9}` = how many squares?',
          options: ['`3` empty squares (`10 − 6 − 1 = 3`); between `1` and `4` (`{2, 3}`) = `2`!', '`4` empty squares'],
          correctIndex: 0,
          correctFeedback: 'Interior gap = `(c_right − c_left − 1)`: `[2, 3]` shrinks to `[2, 2]` via `10 → 9`!',
        },
        directExplanation:
          '`[1, 4, 6, 10]` translates to `[4−1−1, 10−6−1] = [2, 3]`. Reducing `10 → 9` equalizes gaps to `[2, 2]` (`*0`).',
        discoveredTakeaway: 'Subtract `1` when measuring gaps: squares between `a` and `b` = `b − a − 1`!',
      },
    },
    {
      id: 'sd-s4',
      title: '4. Balance `[1, 4, 6, 10]` to `*0`',
      body: 'Demonstrate the winning Silver Dollar move on `[1, 4, 6, $10]` (`gaps [2, 3]`)!',
      preset: { coins: [1, 4, 6, 10], dollarIdx: 3 },
      requireOptimalMove: true,
      taskPrompt: 'Slide a coin on `[1, 4, 6, $10]` to make the paired gaps XOR to `*0`!',
      targetHint: 'Equalize the `[2, 3]` gaps to `[2, 2]` by sliding the Silver Dollar (`10`) just 1 square left (`10 → 9`)!',
      socratic: {
        question: 'Slide the winning coin on `[1, 4, 6, 10]`.',
        correctExplanation:
          'Sliding `$10 → 9` leaves `[1, 4, 6, 9]` (`gaps [2, 2]`, `2 ⊕ 2 = 0`): if opponent widens gap `(6..9)` by sliding `6 → k`, you restore `gap 2` with `9`, and if opponent slides `4 → m` (shrinking `(1..4)`), you match cleanly on `$9` (`gap 2 → m − 2`)!',
        followUp: {
          prompt: 'That slide didn’t equalize `[2, 3]`! Notice `(1, 4)` has gap `2` (`{2, 3}`), while `(6, 10)` has gap `3` (`{7, 8, 9}`). Which single slide shrinks gap `3 → 2`?',
          options: ['Slide Coin `4` onto square `3`', 'Slide Coin `$10` onto square `9`!'],
          correctIndex: 1,
          correctFeedback: 'Click coin `10`, then click square `9`!',
        },
        directExplanation:
          'Moving `10 → 9` turns gaps `[2, 3]` into balanced `[2, 2]` (`*0`). (And if `1` ever moved `1 → 0`, you slide `4 → 3` to restore gap `2`!)',
        discoveredTakeaway: 'Always leave `b_1 − a_1 − 1 = b_2 − a_2 − 1` paired gaps equal!',
      },
    },
  ],

  'welters-game': [
    {
      id: 'wt-s1',
      title: '1. Why Jumping Breaks Silver Dollar Gaps',
      body: 'In Welter’s Game, coins STILL can’t share a square (`distinct indices`), EXCEPT now any coin CAN jump OVER other coins leftward! Look at `[1, 2, 3, 6]`.',
      preset: { coins: [1, 2, 3, 6] },
      socratic: {
        question: 'With jumping ALLOWED on `[a, b]` (`a < b`), Conway & Welter proved `[a | b] = (a ⊕ b) − 1` (`so [0, 1] = 0, [0, 2] = *1, [1, 2] = *2`, since `2→0` leaves `0` and `1→0` leaves `*1`). Why didn’t `[a | b]` equal `a ⊕ b` directly?',
        options: [
          'Because `[1, 2] = *0`',
          'Because two coins CANNOT stack on the same square (`a = b` is forbidden!), shifting values via Welter’s 2-coin law `[a | b] = (a ⊕ b) − 1` (`1⊕2−1 = 2`)!',
          'Because 2-coin games equal `b − a − 1` like Silver Dollar',
        ],
        correctIndex: 1,
        correctExplanation:
          'When `a = b` becomes illegal, `a` jumping over `a⊕b` loses one available target — adjusting XOR cleanly into `(a ⊕ b) − 1`!',
        followUp: {
          prompt: 'Verify `[1, 2]` directly by counting moves: `2 → 0` leaves `[0, 1]` (`0` moves = `*0`); `1 → 0` leaves `[0, 2]` (`1` move `2→1` = `*1`). What is `mex{0, 1}`?',
          options: ['`*3`', '`*2` — which equals `(1 ⊕ 2) − 1 = 3 − 1 = 2`!'],
          correctIndex: 1,
          correctFeedback: 'Exclusion (`no stacking`) creates the `-1` shift inside Welter’s `2`-coin formula `[a | b] = (a ⊕ b) − 1`!',
        },
        directExplanation:
          'Because two coins can never occupy the same square, 2-coin Welter value obeys `[a | b] = (a ⊕ b) − 1` (`[1 | 2] = *2`).',
        discoveredTakeaway: 'Welter 2-coin Rule: `[a | b] = (a ⊕ b) − 1` (`always subtract 1 after XORing`!).',
      },
    },
    {
      id: 'wt-s2',
      title: '2. Conway’s Mating Method for Multi-Coin Boards',
      body: 'Evaluate `[1, 2, 3, 6]` using **Mating**: pair the two coins matching in the **most trailing binary bits** (`parity / 2-adic closeness`), compute `[u | v] = (u ⊕ v) − 1`, and XOR pairs together!',
      preset: { coins: [1, 2, 3, 6] },
      socratic: {
        question: 'Look at `[1 (001), 2 (010), 3 (011), 6 (110)]`: `(2, 6)` both end in `10₂` (matching `2` trailing bits!) — leaving `(1, 3)`! Compute `[2 | 6] ⊕ [1 | 3]` (`using [a | b] = (a ⊕ b) − 1`)!',
        options: [
          '`[2 | 6] = (2⊕6)−1 = 4−1 = 3`, and `[1 | 3] = (1⊕3)−1 = 2−1 = 1` → `3 ⊕ 1 = *2`!',
          '`*0` (since `[1, 2, 3, 6]` is packed?)',
          '`*6`',
        ],
        correctIndex: 0,
        correctExplanation:
          'Mating `(2, 6)` and `(1, 3)` computes `3 ⊕ 1 = *2` (`≠ 0`, winning!). Look how `[1, 2, 3, 6]` has ONE move straight to `*0` (`6 → 0`, leaving packed `[0, 1, 2, 3]`!)!',
        followUp: {
          prompt: 'Check the two mated pairs separately first: `(2 ⊕ 6) − 1 = ?` and `(1 ⊕ 3) − 1 = ?`',
          options: ['`4` and `2`', '`(4 − 1) = 3` and `(2 − 1) = 1`, whose XOR is `3 ⊕ 1 = *2`!'],
          correctIndex: 1,
          correctFeedback: 'Conway’s Mating computes `[1, 2, 3, 6] = *2`, meaning a winning move dropping `*2 → *0` exists!',
        },
        directExplanation:
          'Conway’s Mating Method pairs closest trailing-bit partners `(2, 6)` (`[2|6]=3`) and `(1, 3)` (`[1|3]=1`), summing `3 ⊕ 1 = *2`.',
        discoveredTakeaway: 'Welter Mating Rule (Ch. 15): pair coins sharing maximal trailing bits (`2-adic mates`), evaluate `[a | b] = (a ⊕ b) − 1`, and XOR!',
      },
    },
    {
      id: 'wt-s3',
      title: '3. Checkpoint: Verifying `[0, 2, 5, 7]`',
      body: 'Test Conway’s Mating Method on a second 4-coin strip `[0, 2, 5, 7]`.',
      preset: { coins: [0, 2, 5, 7] },
      socratic: {
        question: 'In `[0 (000), 2 (010), 5 (101), 7 (111)]`, evens `(0, 2)` and odds `(5, 7)` mate! Compute `[0 | 2] ⊕ [5 | 7]`:',
        options: [
          '`*2`',
          '`*7`',
          '`[0 | 2] = 2 − 1 = 1` and `[5 | 7] = 2 − 1 = 1` → `1 ⊕ 1 = *0` (`P`-position — second player wins `[0, 2, 5, 7]`)!',
        ],
        correctIndex: 2,
        correctExplanation:
          '`(0, 2)` and `(5, 7)` BOTH sit distance-2 apart in parity-clean bits (`[0|2]=1` and `[5|7]=1`), giving `1 ⊕ 1 = *0` — no move from `[0, 2, 5, 7]` leaves `*0`!',
        followUp: {
          prompt: 'Compute `[0 | 2] = (0 ⊕ 2) − 1` and `[5 | 7] = (5 ⊕ 7) − 1` (`5 = 101₂, 7 = 111₂`):',
          options: ['`1` and `2`', 'Both equal `1`, so `1 ⊕ 1 = *0`!'],
          correctIndex: 1,
          correctFeedback: '`[0, 2, 5, 7]` evaluates cleanly to `*0` (`P`-position)!',
        },
        directExplanation:
          '`[0 | 2] = 1` and `[5 | 7] = 1` (`1 ⊕ 1 = *0`), confirming `[0, 2, 5, 7]` is a losing P-position.',
        discoveredTakeaway: 'Even `[0, 2]` (`*1`) and `[5, 7]` (`*1`) balance cleanly in Welter: `[0, 2, 5, 7] = *0`!',
      },
    },
    {
      id: 'wt-s4',
      title: '4. Jump Coin `6` Into `*0` on `[1, 2, 3, 6]`',
      body: 'Execute the exact winning Welter jump on `[1, 2, 3, 6]` (`value = *2`)!',
      preset: { coins: [1, 2, 3, 6] },
      requireOptimalMove: true,
      taskPrompt: 'Jump a coin leftward on `[1, 2, 3, 6]` to leave Welter value `[*0]`!',
      targetHint: 'Unlike Silver Dollar, coins CAN jump in Welter! Where is the ONLY empty square `< 6` on `[1, 2, 3, 6]` that packs all 4 coins tight at the left wall?',
      socratic: {
        question: 'Play the unique winning move on `[1, 2, 3, 6]`.',
        correctExplanation:
          'Jumping Coin `6` over `3, 2, 1` onto empty square `0` packs `[0, 1, 2, 3]` (`[*0]`) — zero legal moves remain anywhere, winning immediately!',
        followUp: {
          prompt: 'That move left `6` at `4` or `5` (still leaving `welterValue ≠ 0` — opponent jumps to win!). Since jumping IS legal in Welter, where can Coin `6` jump directly to end the game at `[0, 1, 2, 3]`?',
          options: ['Jump Coin `6` all the way onto square `0`!', 'Slide Coin `6` to `4`'],
          correctIndex: 0,
          correctFeedback: 'Click Coin `6`, then click square `0` to jump into `[0, 1, 2, 3]`!',
        },
        directExplanation:
          'Jumping `6 → 0` produces `[0, 1, 2, 3]` with zero empty left spaces (`*0`), winning immediately.',
        discoveredTakeaway: 'When square `0` sits empty behind a front block `[1, 2, 3]`, jumping the leading coin straight to `0` locks the board!',
      },
    },
  ],

  'northcotts-game': [
    {
      id: 'nc-s1',
      title: '1. Why Board Columns Disappear (Only Gaps Matter!)',
      body: 'On each row of Northcott’s Game, Left (`L`) slides left or right without crossing `R`, and `R` slides without crossing `L`. Examine `[{1, 5}, {0, 6}, {2, 4}]`.',
      preset: { rows: [{ l: 1, r: 5 }, { l: 0, r: 6 }, { l: 2, r: 4 }] },
      socratic: {
        question: 'In Row 1 (`L` at `1`, `R` at `5`), there are `5 − 1 − 1 = 3` empty squares between them. If Left retreats BACKWARD (`1 → 0`, opening gap `3 → 4`), why is that a Poker-Nim **bogus move**?',
        options: [
          'Retreating reverses the whole game',
          'Heaps equal `l + r`',
          'Right immediately chases Forward by 1 (`5 → 4`), restoring gap `3` (`4 − 0 − 1 = 3`) while pushing `L` closer to the left wall! Thus EVERY row behaves identically to a Nim heap of size `(r − l − 1)`!',
        ],
        correctIndex: 2,
        correctExplanation:
          'Because advancing shrinks `(r − l − 1)` monotonically down toward `0` while retreating lets the opponent chase you an equal number of squares against the wall, Northcott’s Game IS literally Nim on gap lengths `[r − l − 1]`!',
        followUp: {
          prompt: 'If `L` is at `1` and `R` is at `5`, and `L` backs up to `0` (`gap = 4`), can `R` restore `gap = 3` cleanly by stepping `5 → 4`?',
          options: ['Yes! And once `L` hits wall `0`, `L` can never retreat again!', 'No — `R` is blocked'],
          correctIndex: 0,
          correctFeedback: 'Any gap expansion is immediately reversed while squeezing `L` closer to wall `0`!',
        },
        directExplanation:
          'Each Northcott row `{l, r}` (`l < r`) is isomorphic to a Nim heap of size `r − l − 1`, with backward retreats serving as finite Poker-Nim bogus moves.',
        discoveredTakeaway: 'Northcott Row `{l, r}` = Nim heap `(r − l − 1)`; treat retreats as bogus moves!',
      },
    },
    {
      id: 'nc-s2',
      title: '2. Computing the `[3, 5, 1]` Nim-Sum',
      body: 'Translate the 3 rows `[{1, 5}, {0, 6}, {2, 4}]` into their exact gap sizes `(r − l − 1)`.',
      preset: { rows: [{ l: 1, r: 5 }, { l: 0, r: 6 }, { l: 2, r: 4 }] },
      socratic: {
        question: 'The gaps of `[{1, 5}, {0, 6}, {2, 4}]` are `[3, 5, 1]`. Compute `3 ⊕ 5 ⊕ 1`, and determine which gap shrinks to zero the Nim-sum!',
        options: [
          'Already `*0`',
          '`3 ⊕ 5 ⊕ 1 = 7`! Only `5 ⊕ 7 = 2 < 5` — so shrink Row 2’s gap from `5` down to `2` (`advance L from 0 → 3`)!',
          'Shrink Row 1’s gap `3 → 0`',
        ],
        correctIndex: 1,
        correctExplanation:
          '`3 = 011, 5 = 101, 1 = 001` → XOR `= 111 = 7`! Neither `3 ⊕ 7 = 4` nor `1 ⊕ 7 = 6` shrinks a heap — ONLY `5 ⊕ 7 = 2 < 5` works (`L` advances `0 → 3`, leaving `{3, 6}` with gap `6−3−1 = 2`)!',
        followUp: {
          prompt: 'Check `3 ⊕ 5 ⊕ 1`: `4`-bit (`1`), `2`-bit (`1`), `1`-bit (`3` odd → `1`) = `7`! Which heap in `[3, 5, 1]` actually contains the `4`-bit of `7` (`≥ 4`)?',
          options: ['Only `5` (`5 ⊕ 7 = 2`), so advance `L` in Row 2 (`{0, 6}`) so `gap = 2` (`0 → 3`)!', 'Heap `3`'],
          correctIndex: 0,
          correctFeedback: 'Always pick a heap possessing the highest set bit of the Nim-sum (`4`-bit → heap `5`)!',
        },
        directExplanation:
          '`3 ⊕ 5 ⊕ 1 = 7` uniquely selects heap `5` (`Row 2`: `{0, 6}`) reducing `5 → 2` by advancing `L: 0 → 3`.',
        discoveredTakeaway: 'Measure `(r − l − 1)` per row, find `h ⊕ S < h`, and advance `l → r − target − 1`!',
      },
    },
    {
      id: 'nc-s3',
      title: '3. Checkpoint: Pinning Against Walls',
      body: 'What happens if `L` holds an end-row position `{6, 7}` (`gap = 0`)?',
      preset: { rows: [{ l: 4, r: 7 }, { l: 5, r: 7 }] },
      socratic: {
        question: 'If EVERY row has gap `0` (`[0, 0, …]`, with `L` pinned directly left of `R`), WHY does the player on turn STILL eventually lose even though `L` might hold empty squares behind at `0..5`?',
        options: [
          'If Left retreats `k` spaces, Right marches forward `k` spaces right behind Left — monotonically closing all trailing squares until Left hits wall `0` with gap `0` and loses!',
          'It ends in an infinite loop draw (like Backsliding Toads)',
          'Retreating flips the parity of Nim',
        ],
        correctIndex: 0,
        correctExplanation:
          'Unlike Backsliding Toads where pieces can pass/stay apart, chasing `R` strictly reduces total trailing space `(L_dist_from_wall)` or gap — guaranteeing finite termination with Right winning `gap = 0`!',
        followUp: {
          prompt: 'Notice the wall invariant: when `L` backs up by `1` in `{6, 7} → {5, 7}`, and `R` immediately follows `7 → 6` (`{5, 6}`), what happened to `L + R`?',
          options: ['Both pieces shifted 1 square toward the left wall — approaching `0` where `L` runs out of wall space!', 'Nothing changed cleanly forever'],
          correctIndex: 0,
          correctFeedback: 'Even with retreats, progress toward the opponent’s wall keeps the game finite (`≠` infinite loops)!',
        },
        directExplanation:
          'Maintaining gap `0` against retreats pushes the retreating player monotonically onto their own wall (`0` or `max`), guaranteeing finite termination.',
        discoveredTakeaway: 'When gap `= 0`, never give up space — always mirror any opponent retreat forward!',
      },
    },
    {
      id: 'nc-s4',
      title: '4. Advance Row 2 to Zero the Gap Nim-Sum',
      body: 'Execute the exact winning move from Step 2 on `[{1, 5}, {0, 6}, {2, 4}]` (`gaps [3, 5, 1]`)!',
      preset: { rows: [{ l: 1, r: 5 }, { l: 0, r: 6 }, { l: 2, r: 4 }] },
      requireOptimalMove: true,
      taskPrompt: 'Slide Blue (`L`) in one row to reduce total gap Nim-sum to `*0`!',
      targetHint: 'Row 2 (`L=0, R=6`, gap `5`) needs gap `2` (`3 ⊕ 2 ⊕ 1 = 0`). Which square leaves `2` empty squares strictly between `L` and `6` (`{4, 5}`)?',
      socratic: {
        question: 'Play Left’s winning Northcott slide.',
        correctExplanation:
          'Sliding `L` in Row 2 from square `0 → 3` leaves `{4, 5}` (`2` empty squares between `3` and `6`), balancing `[3, 2, 1]` (`3 ⊕ 2 ⊕ 1 = *0`)!',
        followUp: {
          prompt: 'That move didn’t leave `3 ⊕ 2 ⊕ 1 = 0`! In Row 2 (`R` at square `6`), to leave `2` empty squares between `L` and `6` (`6 − l − 1 = 2`), where must `L` sit?',
          options: ['Square `4` (`gap = 1`)', 'Square `3` (`6 − 3 − 1 = 2`!)'],
          correctIndex: 1,
          correctFeedback: 'Click Square `3` in Row 2 (`{0, 6} → {3, 6}`)!',
        },
        directExplanation:
          'Moving Row 2’s `L` from `0 → 3` turns gap `5` into gap `2`, zeroing `[3, 2, 1]` (`*0`).',
        discoveredTakeaway: 'Target position formula: `l_new = r − target_gap − 1` (`6 − 2 − 1 = 3`).',
      },
    },
  ],

  'push-and-shove': [
    {
      id: 'ps-s1',
      title: '1. Shoving Blocks & Pushing Opponents Off Edge `0`',
      body: 'In Push & Shove, every piece pushes **1 square LEFT** (`toward index 0`), shoving any contiguous chain touching its left side! Look at `[·, L, R, ·, L]`.',
      preset: { cells: ['.', 'L', 'R', '.', 'L'] },
      socratic: {
        question: 'Notice at index `0` a piece pushed left vanishes! Compare `L(1)` shoving LEFT (`→ [L, R, ·, ·, L]`) vs `R(2)` shoving `L` AND `R` together (`[·, L, R]` → `[L, R, ·]`)! Look closely: why does EVERY Push & Shove strip evaluate to a **pure dyadic number** (never `*` or hot switches)?',
        options: [
          'Pushing an `L` closer to `0` consumes Left’s tempo, while pushing a chain with `R`s ALSO pushes those `R`s closer to falling off `0` — guaranteeing `G^L < G < G^R` and reducing every position to a pure cold dyadic number!',
          'Because pieces never collide',
          'Because `[R, L]` equals `*`',
        ],
        correctIndex: 0,
        correctExplanation:
          'On `[R, L]`: Left at `L(1)` pushes `R(0)` off the edge leaving `[L, ·] = +1`, while Right at `R(0)` steps off leaving `[·, L] = +2`. Since `G^L = +1 < G^R = +2`, `[R, L] = {1 | 2} = +3/2` (pure number)! Pushing pieces leftward never produces hot switches.',
        followUp: {
          prompt: 'Evaluate `[R, L]` (on 2 squares `0, 1`): Left pushes `L(1)` shoving `R` off the edge (`→ [L, ·] = +1`). Meanwhile Right pushes `R(0)` off the edge (`→ [·, L]` — how many steps does `L(1)` still have left?)',
          options: ['Zero moves', '`2` moves (`1→0→off` = `+2`)! So `[R, L] = {+1 | +2} = +3/2`!'],
          correctIndex: 1,
          correctFeedback: 'Since Left options stay `<` Right options (`+1 < +2`), `{1 | 2} = +3/2` — pure cold number!',
        },
        directExplanation:
          'Check `[R, L]`: `L` shoves `R` off (`+1`) while `R` retreats off (`+2`), yielding `{1 | 2} = +3/2`. Every Push & Shove board satisfies `G^L < G^R` (dyadic rationals).',
        discoveredTakeaway: 'Push & Shove strips are ALWAYS cold dyadic numbers (`[R, L] = +3/2`, `[L, R] = −3/2`)!',
      },
    },
    {
      id: 'ps-s2',
      title: '2. Why Being Behind Your Opponent Gives Half-Points (`[·, L, R, ·, L] = 13/4`)',
      body: 'Examine `[R, L, ·, R, L]` (`+11/4`) vs. `[·, L, R, ·, L]` (`+13/4`). Look at `L(1)` vs `L(4)`: pushing the BACK `L(4)` vs FRONT `L(1)` burns different dyadic fractions!',
      preset: { cells: ['R', 'L', '.', 'R', 'L'] },
      socratic: {
        question: 'In `[R, L, ·, R, L]` (`= 11/4`), compare Left pushing `L(1)` (`→ [L, ·, ·, R, L]` = `5/2`) vs. Left pushing `L(4)` (`→ [R, L, R, L, ·]` = `17/8`)! Which Left option leaves the LARGER positive reserve (`> 2` moves left)?',
        options: [
          '`L(4)` (`17/8`) is larger than `5/2`',
          'Both leave `+3`',
          '`L(1)` (`[L, ·, ·, R, L]` = `5/2 = 2.5`) > `L(4)` (`17/8 = 2.125`) — shoving `R(0)` off the board BEFORE your back pair breaks preserves `11/4` tempo!',
        ],
        correctIndex: 2,
        correctExplanation:
          '`5/2 = 20/8 > 17/8`! Eliminating `R(0)` early while keeping `[R, L]` intact at the back prevents Right from pushing `R` all the way behind empty slots!',
        followUp: {
          prompt: 'Compare `5/2` (`= 20/8`) and `17/8`: which fraction gives Left MORE remaining tempo (`larger value`)?',
          options: ['`17/8`', '`5/2` (`20/8` beats `17/8` — eliminate front `R(0)` first!)'],
          correctIndex: 1,
          correctFeedback: 'Always shove front `R`s off edge `0` cleanly rather than crowding your back pieces early!',
        },
        directExplanation:
          'In `[R, L, ·, R, L] = 11/4`, pushing `L(1)` removes `R(0)` leaving `5/2 = 20/8`, dominating pushing back `L(4)` (`17/8`).',
        discoveredTakeaway: 'Clear opponent pieces ahead of you off index `0` first rather than collapsing empty space behind them!',
      },
    },
    {
      id: 'ps-s3',
      title: '3. Checkpoint: Counting Single-Piece Distance',
      body: 'Confirm how a lone unopposed piece measures its distance to index `0`.',
      preset: { cells: ['.', 'L', 'R', '.', 'L'] },
      socratic: {
        question: 'Suppose a single Blue piece `L` sits alone at 0-indexed square `3` (`[·, ·, ·, L]`). Since even at square `0` it still takes 1 push to leave the board, what is `[·, ·, ·, L]` worth?',
        options: ['`+1`', '`+4` (`steps 3→2→1→0→off`)!', '`+3`'],
        correctIndex: 1,
        correctExplanation:
          'Square `0` = `+1`, square `1` = `+2`, square `2` = `+3`, so square `k` alone is `+(k + 1)` (`+4` at `k = 3`)!',
        followUp: {
          prompt: 'At index `0` (`[L, ·, ·, ·]`), does Left still have 1 legal move (push `L` off the left edge)? Yes (`+1`)! So at index `3` (`[·, ·, ·, L]`), count moves: `3→2, 2→1, 1→0, 0→off`:',
          options: ['`3` moves (`+3`)', '`4` moves (`+4`)!'],
          correctIndex: 1,
          correctFeedback: 'Unblocked distance = `index + 1` (since `index 0 → off` is 1 final push)!',
        },
        directExplanation:
          'An isolated `L` at 0-indexed square `k` requires `k + 1` pushes to exit off `-1`, giving integer value `+(k + 1)`.',
        discoveredTakeaway: 'Single isolated piece at `0`-indexed cell `k`: value `= ±(k + 1)`!',
      },
    },
    {
      id: 'ps-s4',
      title: '4. Find Left’s Best Shove on `[·, L, R, ·, L]`',
      body: 'Here stands `[·, L, R, ·, L]` (`+13/4`). Compare pushing `L(1)` (`→ [L, ·, R, ·, L]`, value `+3`) vs pushing `L(4)` (`→ [·, L, R, L, ·]`, value `+9/4`). Shove the stronger piece!',
      preset: { cells: ['.', 'L', 'R', '.', 'L'] },
      requireOptimalMove: true,
      taskPrompt: 'Push `L(1)` left to advance toward `+3` (`> 9/4`) — or check `[L, R]` spacing!',
      targetHint: 'Remember `[' + "'.', 'L', 'R', '.', 'L'" + ']` has both `L` pushes keeping `> 0`, with `L(1)` leaving `+3` (`> 9/4`)!',
      socratic: {
        question: 'Shove the best Blue piece on `[·, L, R, ·, L]`.',
        correctExplanation:
          'Shoving `L(1)` left creates `[L, ·, R, ·, L]` (`+3 = 12/4`), giving Left 3 clear extra moves (`> 9/4`)!',
        followUp: {
          prompt: 'Compare `[L, ·, R, ·, L] = +3` (`L(1)`) against `[·, L, R, L, ·] = +9/4` (`L(4)`): which gives Left the stronger fractional lead?',
          options: ['Shove `L(1)` (`+3 = 12/4 > 9/4`)!', 'Shove `L(4)`'],
          correctIndex: 0,
          correctFeedback: 'Shove `L` at square `1` leftward to preserve `+3`!',
        },
        directExplanation:
          'On `[·, L, R, ·, L]` (`+13/4`), both Blue shoves win (`isOptimal` checks `outcomeClass === L`), with `L(1)` yielding the highest continuation (`+3`).',
        discoveredTakeaway: 'Keep trailing `L` pieces far right (`higher k+1`!) while pushing front pieces first!',
      },
    },
  ],

  nimble: [
    {
      id: 'nb-s1',
      title: '1. Why Stacking Makes Coins Completely Independent',
      body: 'In Nimble, coins slide leftward to any square `0..pos−1`, jumping is allowed, AND **multiple coins may stack on the same square**. Examine `[1, 3, 5, 6]`.',
      preset: { coins: [1, 3, 5, 6] },
      socratic: {
        question: 'Because coins NEVER block or prevent another coin from landing at `k < pos`, what is a single coin on square `s` mathematically identical to?',
        options: [
          'Welter value `s − 1`',
          'A pure Nim heap of size `s`! (It can move to ANY `0, 1, …, s−1` independently of all other coins — zero Welter `-1` shift!)',
          'Silver Dollar gap `(s_right − s_left − 1)`',
        ],
        correctIndex: 1,
        correctExplanation:
          'When stacking is permitted (`Nimble`), one coin never constrains another! Moving a coin from square `s` to square `t < s` is verbatim reducing Nim heap `s → t`!',
        followUp: {
          prompt: 'If a coin sits at square `5` and another coin sits at square `2`, can coin `5` STILL move to `2` (stacking on top) or to `0, 1, 3, 4`?',
          options: ['Yes — ALL targets `0, 1, 2, 3, 4` are legal, identically to Nim heap `5`!', 'No — `2` is blocked'],
          correctIndex: 0,
          correctFeedback: 'Stackable positions eliminate blocking completely, mapping Nimble 1-to-1 onto standard Nim `[s₁, s₂, …]`!',
        },
        directExplanation:
          'Since coins at squares `s_i` move independently to any `0 ≤ t < s_i` regardless of stacked neighbors, Nimble on `[s₁, …, s_k]` equals standard Nim `[s₁, …, s_k]`.',
        discoveredTakeaway: 'Nimble on squares `[s₁, s₂, …]` ≡ ordinary Nim with heaps `[s₁, s₂, …]`!',
      },
    },
    {
      id: 'nb-s2',
      title: '2. Stacking Two Coins Cancels Both (`[2, 2] = *0`)',
      body: 'Compare `[2, 2, 4, 7]` in Nimble. Two coins already share square `2`.',
      preset: { coins: [2, 2, 4, 7] },
      socratic: {
        question: 'What happens to the two stacked coins at `[2, 2]` in the Nim-sum of `[2, 2, 4, 7]` — and what single coin slide zeroes `[2, 2, 4, 7]`?',
        options: [
          '`2 ⊕ 2 = 0` (stacked twins cancel!), leaving `4 ⊕ 7 = 3` → slide coin `7 → 7 ⊕ 3 = 4` (stacking two coins on square `4` for `[2, 2, 4, 4]` = `*0`!)',
          'Double coin weight `2+2=4`, leaving `[4, 4, 7]`',
          'Coins on `2` cannot move',
        ],
        correctIndex: 0,
        correctExplanation:
          'Two coins stacked on the same square form a Tweedledum–Tweedledee twin pair (`s ⊕ s = 0`)! Stacking `7 → 4` creates `[2, 2, 4, 4]`, letting you mirror every opponent move!',
        followUp: {
          prompt: 'Ignore the twin stacked pair `[2, 2]` (`2 ⊕ 2 = 0`). Look solely at the remaining two coins `[4, 7]`: how do you make `[4, 7]` twin-equal too?',
          options: ['Slide coin `7` onto square `4`, forming twin pair `[4, 4]` (`[2, 2, 4, 4] = *0`)!', 'Slide coin `4` to `1`'],
          correctIndex: 0,
          correctFeedback: 'Whenever two coins stack on the same square, ignore them completely when XORing — or deliberately stack onto a partner to balance!',
        },
        directExplanation:
          'Twins `[s, s]` cancel under XOR (`s ⊕ s = 0`); on `[2, 2, 4, 7]`, sliding `7 → 4` balances `[2, 2, 4, 4]` (`*0`).',
        discoveredTakeaway: 'Stacking two coins onto the exact same square (`s ⊕ s = 0`) pairs them off cleanly!',
      },
    },
    {
      id: 'nb-s3',
      title: '3. Checkpoint: Computing `[1, 3, 5, 6]`',
      body: 'Evaluate `[1, 3, 5, 6]` using Bouton’s Nim-sum.',
      preset: { coins: [1, 3, 5, 6] },
      socratic: {
        question: 'On `[1, 3, 5, 6]`, compute `1 ⊕ 3 ⊕ 5 ⊕ 6` (`001 ⊕ 011 ⊕ 101 ⊕ 110`). Notice `[3, 5, 6]` already equals `0` (`011 ⊕ 101 ⊕ 110 = 000`)! What single move wins?',
        options: ['Slide coin `6 → 4`', 'Already `*0`', 'Slide coin `1 → 0`, leaving `[0, 3, 5, 6]` (`*0`)!'],
        correctIndex: 2,
        correctExplanation:
          'Because `3 ⊕ 5 ⊕ 6 = 0`, removing coin `1` down to the terminal stack `0` (`1 → 0`) reduces total XOR `1 → 0` cleanly!',
        followUp: {
          prompt: 'Check `3 ⊕ 5 ⊕ 6`: `4`-bit (`5, 6` → 2 even), `2`-bit (`3, 6` → 2 even), `1`-bit (`3, 5` → 2 even) = `0`! So which SINGLE odd coin sits ruining `[0, 3, 5, 6]`?',
          options: ['Coin `1`! Move `1 → 0`!', 'Coin `5`'],
          correctIndex: 0,
          correctFeedback: 'Because `[3, 5, 6]` sums to `0`, parking coin `1` on square `0` completes the P-position!',
        },
        directExplanation:
          '`3 ⊕ 5 ⊕ 6 = 0` makes `1 ⊕ 3 ⊕ 5 ⊕ 6 = 1`, solved uniquely by `1 → 0` (`[0, 3, 5, 6]`).',
        discoveredTakeaway: 'Check if any subset (`3, 5, 6`) already sums to `0` — then simply dump the extra coin to `0`!',
      },
    },
    {
      id: 'nb-s4',
      title: '4. Park Coin `1` on Square `0` in `[1, 3, 5, 6]`',
      body: 'Demonstrate the unique Nimble winning move on `[1, 3, 5, 6]`!',
      preset: { coins: [1, 3, 5, 6] },
      requireOptimalMove: true,
      taskPrompt: 'Slide the unique winning coin onto square `0` in `[1, 3, 5, 6]`!',
      targetHint: 'Look at Nim-sum `1 ⊕ 3 ⊕ 5 ⊕ 6 = 1`: reducing ANY odd coin by `1` flips the `1`-bit (`1 → 0`, `3 → 2`, or `5 → 4`) to reach Nim-sum `0`!',
      socratic: {
        question: 'Make a Nim-sum zeroing slide on `[1, 3, 5, 6]`.',
        correctExplanation:
          'Moving `1 → 0` (or `3 → 2`, or `5 → 4` — reducing ANY odd coin by `1` toggles the `1`-bit `1 → 0`) brings `[1, 3, 5, 6]` cleanly to `*0`!',
        followUp: {
          prompt: 'That slide left Nim-sum nonzero! Check `1 ⊕ 3 ⊕ 5 ⊕ 6 = 1`: WHICH moves shrink a coin by `XOR 1` (`flipping the lowest 1-bit`)?',
          options: ['Slide Coin `6 → 3`', 'Slide Coin `1 → 0` (or `3 → 2`, or `5 → 4`)!'],
          correctIndex: 1,
          correctFeedback: 'Click Coin `1`, then click Square `0` (or `3 → 2` / `5 → 4`)!',
        },
        directExplanation:
          'With `S = 1`, flipping the `1`-bit on any odd coin (`1 → 0`, `3 → 2`, or `5 → 4`) gives Nim-sum `0`.',
        discoveredTakeaway: 'Any coin holding the highest set bit of `S` yields a winning `(h ⊕ S) < h` slide!',
      },
    },
  ],

  'staircase-nim': [
    {
      id: 'st-s1',
      title: '1. Why ONLY Odd-Numbered Steps Count!',
      body: 'Coins sit on Steps `1, 2, 3, 4, 5…` On your turn, move `≥ 1` coin from ONE step down **1 step** (`Step k → Step k − 1`, or off Step `1` to Floor `0`). Inspect `[2, 3, 1, 4, 2]`.',
      preset: { stairs: [2, 3, 1, 4, 2] },
      socratic: {
        question: 'In Staircase Nim `[2, 3, 1, 4, 2]`, why can we **COMPLETELY IGNORE** all coins sitting on EVEN steps (`Step 2 = 3`, `Step 4 = 4`), evaluating ONLY Odd Steps (`Step 1 ⊕ Step 3 ⊕ Step 5`)?',
        options: [
          'Coins on even steps can never be moved',
          'Even steps are subtracted instead of XORed',
          'If your opponent moves `k` coins down from an EVEN step (`Step 2n → Step 2n−1`), you IMMEDIATELY push those same `k` coins down from `Step 2n−1 → Step 2n−2` — leaving every ODD step unchanged!',
        ],
        correctIndex: 2,
        correctExplanation:
          'Because every move from an even step dumps onto an odd step (`below it`), you can immediately shuttle those exact coins one step further down onto an even step (or the floor `0`!), restoring all odd steps!',
        followUp: {
          prompt: 'Suppose all odd steps (`1, 3, 5`) satisfy `2 ⊕ 0 ⊕ 2 = 0`, and your opponent drops `3` coins from Even Step `4` onto Odd Step `3`. How do you restore `(Step 1, Step 3, Step 5) = (2, 0, 2)` immediately?',
          options: ['Move `2` coins off Step `5`', 'Drop those same `3` coins from Step `3` down to Step `2` (`next even step`)!'],
          correctIndex: 1,
          correctFeedback: 'Every Even-step invasion into Odd territory gets swept straight down one more step, proving Odd steps act like pure Nim heaps!',
        },
        directExplanation:
          'Even-step moves are Poker-Nim/Northcott bogus moves: pushing `k` coins `2m → 2m−1` gets neutralized immediately by pushing those `k` coins `2m−1 → 2m−2`, so P-positions satisfy `Odd_1 ⊕ Odd_3 ⊕ Odd_5 ⊕ … = 0`!',
        discoveredTakeaway: 'Staircase Nim Theorem: board is `P`-position iff `XOR(Step 1, Step 3, Step 5, …) = 0`!',
      },
    },
    {
      id: 'st-s2',
      title: '2. Sweeping Even-Step Shifts Without Changing Odd Heaps',
      body: 'Examine `[2, 5, 2]` (Step 1 = `2`, Step 2 = `5`, Step 3 = `2`). Odd steps hold `[2, 2]` (`2 ⊕ 2 = *0`!). Notice `Step 2 = 5` sits between them.',
      preset: { stairs: [2, 5, 2] },
      socratic: {
        question: 'On `[2, 5, 2]`, Player 1 MUST move! If Player 1 moves `1` coin down from `Step 3 → Step 2` (`odd = [2, 1]`), Player 2 drops `1` from `Step 1 → floor` (`[1, 1] = *0`). What if Player 1 tries touching `Step 2` (`5 → 3` down to `Step 1`, making odd steps `[4, 2]`)?',
        options: [
          'Coins bounce back up to Step 3',
          'Player 2 immediately pushes those exact `2` coins off `Step 1 → Floor 0`, snapping odd steps right back to `[2, 2]` (`*0`)!',
          'Player 2 loses on `[4, 5, 2]`',
        ],
        correctIndex: 1,
        correctExplanation:
          'Moving down from `Step 2` puts extra coins onto `Step 1`, which you simply dump onto Floor `0` (`total moves finite because total coins × step decreases!`) — keeping odd steps locked at `[2, 2]`!',
        followUp: {
          prompt: 'When Player 1 drops `2` coins from `Step 2 → Step 1` (changing `Step 1` from `2` to `4`), where does Player 2 dump those `2` coins next?',
          options: ['Back up to Step 2', 'Off `Step 1` onto Floor `0`, restoring `Step 1 = 2` (`[2, 2]`)!'],
          correctIndex: 1,
          correctFeedback: 'Always sweep even-to-odd additions right down one step (`Step 1 → Floor` or `Step 2k-1 → Step 2k-2`)!',
        },
        directExplanation:
          'Pushing `k` coins from Step 2 to Step 1 on `[2, 5, 2]` gets cleared immediately off Step 1 to Floor `0`, returning odd heaps `[2, 2]` (`*0`).',
        discoveredTakeaway: 'Never touch even steps unless mirroring an opponent’s push or setting up a non-odd threat (`all even → Floor` ends finite play)!',
      },
    },
    {
      id: 'st-s3',
      title: '3. Checkpoint: Evaluating `[2, 3, 1, 4, 2]`',
      body: 'Apply the Odd-Step XOR rule cleanly to `[2, 3, 1, 4, 2]`.',
      preset: { stairs: [2, 3, 1, 4, 2] },
      socratic: {
        question: 'In Steps `1..5 = [2, 3, 1, 4, 2]`, the odd steps (`Step 1, Step 3, Step 5`) hold `[2, 1, 2]`. What is their XOR, and which move restores `XOR = 0`?',
        options: [
          '`2 ⊕ 1 ⊕ 2 = 1` → move `1` coin down from **Step 3 to Step 2**, leaving odd steps `[2, 0, 2]` (`2 ⊕ 0 ⊕ 2 = 0`)!',
          'Already `*0`',
          'Move `1` coin from Step 2 to Step 1',
        ],
        correctIndex: 0,
        correctExplanation:
          '`Step 1 (2)` and `Step 5 (2)` already cancel (`2 ⊕ 2 = 0`), leaving only `1` coin on `Step 3`! Pushing it onto Step 2 takes it off the odd grid cleanly (`[2, 0, 2]`)!',
        followUp: {
          prompt: 'Ignore Even Steps (`Step 2 = 3`, `Step 4 = 4`). Which single odd step (`Step 1 = 2`, `Step 3 = 1`, `Step 5 = 2`) upsets `[2, 2]` pairing?',
          options: ['`Step 2`', '`Step 3` (`1` coin)! Drop `1` down from `Step 3 → Step 2`!'],
          correctIndex: 1,
          correctFeedback: 'Moving `1` coin off Step 3 onto Even Step 2 balances Odd Steps `[2, 0, 2]` (`*0`)!',
        },
        directExplanation:
          'Odd steps `[2, 1, 2]` have `XOR = 1`, zeroed uniquely by moving the `1` coin on Step 3 down onto Step 2.',
        discoveredTakeaway: 'Read ONLY Steps `1, 3, 5…`! Treat them identically to standard Nim heaps moving down onto inactive Even bins.',
      },
    },
    {
      id: 'st-s4',
      title: '4. Zero Odd Steps on `[2, 3, 1, 4, 2]`',
      body: 'Execute the Odd-Step Nim move on `[2, 3, 1, 4, 2]` (`Odd = [2, 1, 2]`)!',
      preset: { stairs: [2, 3, 1, 4, 2] },
      requireOptimalMove: true,
      taskPrompt: 'Move coin(s) from one step down so the Odd-Step Nim-sum equals `*0`!',
      targetHint: 'Look at Step 3 (`1` coin) vs. Steps `1` and `5` (`2` each): push Step 3’s lone coin down to Step 2!',
      socratic: {
        question: 'Play the optimal Staircase Nim move on `[2, 3, 1, 4, 2]`.',
        correctExplanation:
          'Moving `1` coin down from `Step 3 → Step 2` yields `[2, 4, 0, 4, 2]`, whose odd steps `[2, 0, 2]` satisfy `2 ⊕ 0 ⊕ 2 = 0`!',
        followUp: {
          prompt: 'That left `Odd_1 ⊕ Odd_3 ⊕ Odd_5 ≠ 0`! Look at Steps `1, 3, 5 = [2, 1, 2]`: moving `1` coin down off which step makes `[2, 0, 2]` (`XOR = 0`)?',
          options: ['Move `1` coin down from **Step 3**!', 'Move `1` coin down from Step 1'],
          correctIndex: 0,
          correctFeedback: 'Click `-1` (or `-all`) under **Step 3**!',
        },
        directExplanation:
          'Dropping `1` from Step 3 down to Step 2 turns odd steps `[2, 1, 2]` into balanced `[2, 0, 2]` (`*0`).',
        discoveredTakeaway: 'Step `2k` acts as an odd-heap trash bin (`Step 2k+1 → Step 2k` removes it from Odd parity!).',
      },
    },
  ],

  'dim-and-prim': [
    {
      id: 'dp-s1',
      title: '1. Proper Divisor `Dim` (`2-adic Valuation`)',
      body: 'In **Dim**, you remove any **proper divisor `d < n`** (`1 ≤ d < n, d | n`). Test small heaps `1..8`: `1` has NO proper divisors (`g(1) = 0`), `2` reaches `1` (`g(2) = 1`), `3` reaches `2` (`g(3) = 0`), `4` reaches `2, 3` (`g(4) = 2`)!',
      preset: { heaps: [12, 9], dimMode: 'dim' },
      socratic: {
        question: 'Inspect `g_Dim(1..8) = [0, 1, 0, 2, 0, 1, 0, 3]`: EVERY odd number has `g(n) = 0`, `2×odd → 1`, `4×odd → 2`, `8×odd → 3`! What general function is `g_Dim(n)`?',
        options: [
          '`g_Dim(n) = v₂(n)` — the **EXPONENT** of `2` in `n`’s prime factorization (`n = 2^k × odd → *k`)!!',
          '`g_Dim(n) = n mod 2` (`*0` or `*1` only)',
          '`g_Dim(n) = 2^{v₂(n)}` (`same as Ruler Game!`)',
        ],
        correctIndex: 0,
        correctExplanation:
          'Careful NOT to mix up `v₂(n)` (`0, 1, 2, 3…`, Dim!) with `2^{v₂(n)}` (`1, 2, 4, 8…`, Ruler)! Subtracting an odd divisor turns odd → even (`*k ≥ 1`), so EVERY odd `n` misses `0` (`g = 0`) and `2^k × odd` reaches `v₂ = 0..k−1` (`g = k`)!',
        followUp: {
          prompt: 'Check `n = 8 = 2³ × 1` vs `n = 12 = 2² × 3`: does proper-divisor `Dim` allow `d = 8` (`8−8=0`)? No! What divisors of `8` exist `< 8` (`1, 2, 4`), giving `8−1=7 (v₂=0), 8−2=6 (v₂=1), 8−4=4 (v₂=2)`?',
          options: ['`{0, 1, 2}` → `mex = *3` (`the exponent k=3 itself`, NOT `2³=8`!)!', '`*8`'],
          correctIndex: 0,
          correctFeedback: 'Because `d < n` forbids reaching `0` from `1`, all values shift to `v₂(n) = 0, 1, 2, 3…`!',
        },
        directExplanation:
          'By proper-divisor induction (`d < n`), `g_Dim(n) = v₂(n)` (`0, 1, 0, 2, 0, 1, 0, 3, 0, 1, 0, 2…`): odd numbers have value `0`.',
        discoveredTakeaway: 'Proper-Divisor `Dim`: `g(n) = v₂(n)` (count of factors of 2 dividing `n`: odd=`*0`, `4=`*2`, `8=`*3`, `12=`*2`).',
      },
    },
    {
      id: 'dp-s2',
      title: '2. Now Contrast With Coprime `Prim` (`g_Prim(n)`)',
      body: 'Switch mentally to **Prim** (remove any `1 ≤ d < n` with `gcd(d, n) = 1`, coprime to `n`). Notice `1` IS coprime to everything (`> 1`), whereas `2` is ONLY coprime to odd numbers!',
      preset: { heaps: [12, 9], dimMode: 'prim' },
      socratic: {
        question: 'Look at EVEN vs. PRIME numbers in Prim (`1 ≤ d < n` coprime): every even `n ≥ 2` only permits odd `d` (landing strictly on odd numbers!), and `n = 2` reaches `1 (*0)` so `g(2) = 1`. What is `g_Prim` for primes `2, 3, 5, 7, 11` (`where every 1..p−1 is coprime to p`)?',
        options: [
          'Odd numbers always have `g = 0` in Prim too',
          'Both Dim and Prim have identical `g(n)`',
          'Every EVEN number `≥ 2` evaluates to `*1` (`odd heaps avoid multiples of 2`), while `p_k` (`k`-th prime `2, 3, 5, 7, 11…`) takes consecutive nimbers `*1, *2, *3, *4, *5…` (`g(n) = rank of smallest prime dividing n`)!',
        ],
        correctIndex: 2,
        correctExplanation:
          'Check `g_Prim(1..12) = [0, 1, 2, 1, 3, 1, 4, 1, 2, 1, 5, 1]`: EVERY composite shares a prime factor `q` whose multiples have ALL been skipped on the way down — making `g_Prim(n)` equal to `rank(least prime factor of n)` (`even=1, mult of 3=2, mult of 5=3, mult of 7=4…`)!',
        followUp: {
          prompt: 'If `n = 9 = 3²`, which numbers `< 9` are NOT coprime to `9` (so you CANNOT take them to land on `n − d`)?',
          options: ['Multiples of `3` (`3, 6`): since subtracting a non-multiple of `3` can NEVER yield a multiple of `3`, `*2` is missed and `g(9) = *2` just like `3`!', 'Even numbers'],
          correctIndex: 0,
          correctFeedback: 'Any `gcd(d, n) = 1` move leaves `gcd(n − d, n) = 1`, meaning `n − d` NEVER shares ANY prime factor with `n` — locking `g(n) = prime_index(lpf(n))`!',
        },
        directExplanation:
          'In Prim (`gcd(d, n) = 1`), since `gcd(n−d, n) = 1`, `n−d` cannot share the smallest prime `p_k | n`, proving `g_Prim(n) = k` where `p_k` is the least prime factor of `n` (`g(1)=0`, `2→1`, `3→2`, `5→3…`).',
        discoveredTakeaway: '`Dim` tracks `2`-factors (`v₂(n)`); `Prim` tracks the LEAST PRIME FACTOR (`even→*1, div3→*2, div5→*3…`)!',
      },
    },
    {
      id: 'dp-s3',
      title: '3. Checkpoint: Why `[12, 9]` Wins Differently in Dim vs. Prim',
      body: 'Compare `[12, 9]` under Dim AND under Prim using Step 1 and Step 2!',
      preset: { heaps: [12, 9], dimMode: 'dim' },
      socratic: {
        question: 'Evaluate `[12, 9]` under **Dim** (`v₂`) vs. under **Prim** (`least prime factor index`):',
        options: [
          '`12` is odd',
          'In **Dim**: `v₂(12) = 2, v₂(9) = 0` (`XOR = 2 ≠ 0` — N-pos!). In **Prim**: `lpf(12) = 2 (*1)` and `lpf(9) = 3 (*2)` (`XOR = 3 ≠ 0` — ALSO N-pos, yet via totally different target values!)',
          'Both give Nim-sum `0`',
        ],
        correctIndex: 1,
        correctExplanation:
          'In Dim you want `v₂(12_new) = v₂(9) = 0` (`make 12 ODD` via `-1` → `11` or `-3` → `9`!). In Prim you want `g_Prim(12_new) = *2` (`divisible by 3, NOT 2`, i.e., reduce `12` by a coprime like `5 → 7? No g(7)=4; 12−3? Not coprime! Check 9→even via −1`!)',
        followUp: {
          prompt: 'Check Dim on `[12, 9]` first: `9` is odd, so `g_Dim(9) = 0`. What must `g_Dim(new heap 1)` equal to match `g_Dim(9) = 0`?',
          options: ['`*0` (turn `12` into an ODD number like `11` or `9` by subtracting proper divisor `1` or `3`!)', '`*2`'],
          correctIndex: 0,
          correctFeedback: 'Subtracting odd divisor `1` (`12→11`) or `3` (`12→9`) makes Heap 1 odd (`*0`), balancing `*0 ⊕ *0 = 0`!',
        },
        directExplanation:
          'In Dim, `v₂(9) = 0` and `v₂(12) = 2`, so any proper odd divisor of `12` (`1` or `3`) turns `12` odd (`v₂ = 0`), hitting `*0`!',
        discoveredTakeaway: 'Always verify which rule is active (`Dim` proper divisor vs `Prim` coprime): they induce completely dual nimber structures!',
      },
    },
    {
      id: 'dp-s4',
      title: '4. Find a Winning Dim Move on `[12, 9]`',
      body: 'Face `[12, 9]` in **Dim** mode (`v₂(12)=*2`, `v₂(9)=*0`). Turn `12` into an odd heap (`*0`) to match `9` (`*0`)!',
      preset: { heaps: [12, 9], dimMode: 'dim' },
      requireOptimalMove: true,
      taskPrompt: 'Remove a proper divisor from `12` or `9` in Dim mode leaving Nim-sum `*0`!',
      targetHint: 'Only two proper divisors of `12` (`{1, 2, 3, 4, 6}`) are odd (`making 12 − d ODD` so `v₂ = 0`!): subtract `1` (`→ 11`) or `3` (`→ 9`)!',
      socratic: {
        question: 'Play an optimal Dim move on `[12, 9]`.',
        correctExplanation:
          'Subtracting `1` (`12 → 11`, leaving `[11, 9]`) or `3` (`12 → 9`, leaving twin `[9, 9]`) turns Heap 1 odd (`v₂ = 0`), balancing `0 ⊕ 0 = *0`!',
        followUp: {
          prompt: 'That left an even heap with `v₂ ≥ 1` (`XOR ≠ 0`)! Which divisors of `12` (`1, 2, 3, 4, 6`) subtract from `12` to leave an ODD (`v₂ = 0`) heap?',
          options: ['`2` or `6`', '`1` (`12 → 11`) or `3` (`12 → 9`)!'],
          correctIndex: 1,
          correctFeedback: 'Click `-1` (leaving `[11, 9]`) or `-3` (leaving `[9, 9]`) under Heap `12`!',
        },
        directExplanation:
          'Since `v₂(9) = 0` and `v₂(12) = 2`, subtracting odd divisor `1` (`→ 11`) or `3` (`→ 9`) produces `*0 ⊕ *0 = *0`.',
        discoveredTakeaway: 'In proper-divisor Dim, even minus odd = odd (`*0`) — whenever facing an odd partner (`*0`), subtract an ODD proper divisor!',
      },
    },
  ],

  'dots-and-boxes': [
    {
      id: 'db-s1',
      title: '1. Why Greedy Box-Grabbing Fails (Double-Dealing!)',
      body: 'Everyone knows Dots-and-Boxes starts with drawing safe (`0- or 1-sided`) edges. Yet the ENTIRE endgame flips when a player must open a long chain (`≥ 3` boxes): watch what the **Double-Dealing** sacrifice does!',
      preset: { size: 3 },
      socratic: {
        question: 'Suppose TWO long chains remain (say Chain A of 4 boxes, and Chain B of 6 boxes), and Opponent just sacrificed Chain A to you! If you greedily capture ALL 4 boxes of Chain A, you MUST move again and open Chain B (losing 6–4!). What should you do instead at box 3 of Chain A?',
        options: [
          'Never draw safe edges early in the game',
          'Play **Hard-Hearted Handout (Double-Dealing)**: stop at box 2, draw the FAR dividing edge inside the final 2 boxes (`handing both final boxes to Opponent`) — FORCING Opponent to score those 2 boxes and THEN open Chain B for you (`2+6 = 8` vs `2`!)!!',
          'Always take every available box whenever possible',
        ],
        correctIndex: 1,
        correctExplanation:
          'Because completing a box FORCES you to take another move, leaving a **2-box double-dealing handout** forces your opponent to score the 2 remaining boxes AND then open the next (larger!) chain for YOU!',
        followUp: {
          prompt: 'When you complete a box, do you GET a choice to pass, or are you **FORCED** to draw another edge immediately?',
          options: ['You may pass anytime', 'FORCED to draw again! That’s why giving away the last 2 boxes of a 4-chain forces Opponent to draw first into the 6-chain!'],
          correctIndex: 1,
          correctFeedback: 'Mandatory continuation after scoring turns control into a powerful tactical weapon (`Double-Dealing`)!',
        },
        directExplanation:
          'Double-dealing sacrifices the last 2 boxes of an opened chain (drawing the shared interior edge of the final pair) so Opponent takes 2 boxes and must open the next chain!',
        discoveredTakeaway: 'Endgame Golden Rule: NEVER surrender control! Sacrifice 2 boxes at the end of a chain (`Double-Dealing`) to steal every remaining chain!',
      },
    },
    {
      id: 'db-s2',
      title: '2. Understanding the Strings-and-Coins Dual Graph',
      body: 'Click "Show Strings-and-Coins Dual" (or picture each box as a Coin held by 4 cuttable strings). Every open edge you draw cuts one string!',
      preset: { size: 3 },
      socratic: {
        question: 'In the Strings-and-Coins dual of a Dots-and-Boxes board, what does a "Long Chain" look like, and what is a **Loony Move**?',
        options: [
          'A string path of degree-2 coins; giving a player a 1-string coin (`a 3-sided box!`) or chain is a **Loony Move** because the catcher gets BOTH choices: keep control (`take all`) OR hand control back (`Double-Dealing`)!',
          'Coins with 4 strings attached',
          'Completed boxes',
        ],
        correctIndex: 0,
        correctExplanation:
          'A degree-2 coin path is literally a chain of 2-sided boxes! Cutting an edge into a chain (making a 3-sided box) gives the opponent a Loony Choice: either capture all boxes (`keep turn`) or sacrifice the last 2 (`flip turn`)!',
        followUp: {
          prompt: 'How many open edges (`strings`) remain on a box when it sits INSIDE an unstarted 2-sided corridor (waiting to become a chain)?',
          options: ['`4` edges', 'Exactly `2` open edges (`valence 2`), so drawing EITHER edge turns it into a 3-sided freebie (`valence 1`)!'],
          correctIndex: 1,
          correctFeedback: 'Boxes of valence `2` (`2` open strings) form chains; boxes of valence `3` or `4` are still SAFE to touch!',
        },
        directExplanation:
          'Strings-and-Coins reveals chains as degree-2 vertex paths and shows why leaving any valence-1 (`3-sided`) box gives Opponent control via taking all vs. double-dealing.',
        discoveredTakeaway: 'Avoid creating `valence 1` (`3-sided`) boxes while `valence > 2` safe edges still exist!',
      },
    },
    {
      id: 'db-s3',
      title: '3. Checkpoint: The Long-Chain Parity Rule (`Dots + Chains`)',
      body: 'Conway solved how to count WHO gets forced to open the FIRST long chain — simply count DOTS plus LONG CHAINS!',
      preset: { size: 3 },
      socratic: {
        question: 'Consider an `m × n` box board (`3×3` boxes has `(3+1)×(3+1) = 16` dots). Since EVERY opening edge before chains acts like cutting a tree edge (`total turns before chains = #dots − #components` or parity = `(#dots + #longChains)`), who does the Long-Chain Rule favor on a `3×3` board with `1` long chain?',
        options: [
          'First Player wants EVEN (`Dots + LongChains` even)',
          'Chain count never affects who opens first',
          'Count `(Dots = 16) + (Long Chains = 1) = 17` (**ODD**): First Player wins whenever `#dots + #long-chains` is **ODD**, whereas Second Player wants it **EVEN** (`for example 1×1 has 4 dots + 0 chains = 4 even, so Player 2 wins`)!',
        ],
        correctIndex: 2,
        correctExplanation:
          'Verify directly on `1×1` (`4` dots, `0` long chains → `4 + 0 = 4` EVEN): Player 1 draws 1st, Player 2 draws 2nd, Player 1 draws 3rd (opening the box!), and Player 2 scores! Thus **Player 1 wants `(#dots + #long-chains)` ODD, and Player 2 wants it EVEN**!',
        followUp: {
          prompt: 'Sanity check the formula on the tiniest board `1×1` (`2×2 = 4` dots, `0` long chains → `4` edges): Player 1 draws 1st, Player 2 draws 2nd, Player 1 is forced to draw the 3rd side! Who wins `1×1` (`4 + 0 = 4` EVEN)?',
          options: ['Player 1 wins `1×1`', 'Player 2 wins when `#dots + #long-chains` is EVEN — so Player 1 wants it ODD (`16 + 1 = 17` on `3×3`)!'],
          correctIndex: 1,
          correctFeedback: 'Checking tiny `1×1` instantly recovers the exact Long-Chain Parity rule (`Odd → P1`, `Even → P2`)!',
        },
        directExplanation:
          'On `1×1` (`4` dots, `0` chains, sum `= 4` even), P1 must open the 3rd edge and P2 wins! Hence Long-Chain Rule favors P1 iff `(#dots + #long-chains)` is ODD (`16 + 1 = 17` on `3×3` with 1 chain).',
        discoveredTakeaway: 'Long-Chain Rule (Ch. 16): First Player wants `(#dots + #long-chains)` ODD; Second Player wants EVEN!',
      },
    },
    {
      id: 'db-s4',
      title: '4. Claim the Ready Box Without Blundering Safe Edges',
      body: 'Look closely at this `2×2` partial board (`Box (0,0)` already has 3 sides drawn!). What happens if you draw an edge elsewhere (`ignoring the 3-sided box`) versus claiming `(0,0)`?',
      preset: {
        size: 2,
        hEdges: [['L', null], ['R', null], [null, null]],
        vEdges: [['L', null, null], [null, null, null]],
      },
      requireOptimalMove: true,
      taskPrompt: 'Capture the 3-sided Box `(0,0)` first instead of opening an unsafe edge elsewhere!',
      targetHint: 'Box `(0,0)` has top, bottom, and left edges already drawn — click its missing RIGHT vertical edge!',
      socratic: {
        question: 'Draw the optimal edge on the `2×2` board.',
        correctExplanation:
          'Closing the 4th edge of `(0,0)` scores 1 point AND keeps your turn so you never hand a free box away (while watching for double-dealing if multiple chains remain)!',
        followUp: {
          prompt: 'Leaving a `3-sided` (`valence 1`) box behind hands a free capture straight to your opponent! Where is the missing 4th edge of top-left Box `(0,0)`?',
          options: ['The vertical dashed edge between `(0,0)` and `(0,1)`!', 'Bottom-right horizontal edge'],
          correctIndex: 0,
          correctFeedback: 'Click the missing right vertical edge of Box `(0,0)` to capture it!',
        },
        directExplanation:
          'Whenever an immediate capture (`valence 1` box) exists without a double-dealing trap, claim it first rather than handing it over.',
        discoveredTakeaway: 'Check `valence = 1` capture boxes every turn (capture vs. double-deal depending on remaining chains)!',
      },
    },
  ],

  nimstring: [
    {
      id: 'ns-s1',
      title: '1. Playing Dots-and-Boxes Purely Under Normal Play',
      body: 'In Nimstring, every box is a Coin held by strings (`click edges to cut strings`). Completing a coin STILL forces an extra turn (`loony recapture!`), yet **score doesn’t matter — ONLY making the final move wins**!',
      preset: { size: 2 },
      socratic: {
        question: 'In Nimstring, suppose you face a `3`-coin long chain and Opponent cuts its first string (`loony move!`). Why does having BOTH "take all 3" AND **Double-Dealing** (`capture 1, then leave 2 forcing Opponent to capture 2 and move again`) give the catcher total control?',
        options: [
          'You always want to capture the fewest boxes',
          'Double-dealing is illegal in Nimstring',
          'Every string cut IS a move AND capturing a 1-string coin forces another move — so "take all 3" keeps control while "double-deal leaving 2" hands the move away, guaranteeing victory regardless of parity!',
        ],
        correctIndex: 2,
        correctExplanation:
          'When handed a 2+ coin chain (a Loony configuration!), you hold **BOTH turn-parity options**: keeping the move (take all!) OR handing the move away (double-deal!). Thus ANY player forced to make a Loony Move in Nimstring immediately loses!',
        followUp: {
          prompt: 'Suppose making a move gives Opponent the ability to choose whether THEY go next (`take all + make next move`) OR YOU go next (`double-deal the final 2 coins so you must move next`)! Who controls turn parity?',
          options: ['Your OPPONENT completely controls turn parity (`so YOU lose whenever you open a chain ≥ 2!`)!', 'Nobody'],
          correctIndex: 0,
          correctFeedback: 'Because either parity wins (`take all` vs `double-deal`), whoever can AVOID opening a chain (`non-loony edges`) wins Nimstring!',
        },
        directExplanation:
          'Every chain of `≥ 2` coins acts as a parity-flipping switch (`Loony`): whoever cuts a string reducing ANY coin to degree `1` hands total turn control to the opponent (`Nimstring Theorem`).',
        discoveredTakeaway: 'Nimstring Theorem: whoever makes the FIRST **Loony Move** (creating a degree-1 coin that isn’t the sole ending!) loses!',
      },
    },
    {
      id: 'ns-s2',
      title: '2. Notice Why `[2×2]` Nimstring Reduces to `8` Spokes + Safe Edges',
      body: 'Inspect the Strings-and-Coins dual of a `2×2` grid (`4` central coins). Count how many safe cuts exist before someone must leave a degree-1 coin (`loony edge`)!',
      preset: { size: 2 },
      socratic: {
        question: 'Each of the `4` coins on `2×2` starts with `degree 4` (`2` exterior boundary spokes + `2` interior edges = `12` strings total). How many cuts in a row can hit ANY single coin before reaching `degree 1` (`Loony`)?',
        options: [
          '`2×2` has 0 safe cuts',
          'Only `2` safe cuts (`degree 4 → 3 → 2`), because the `3rd` cut drops a coin to `degree 1` (`Loony`!) — turning Nimstring into a game on `degree ≥ 2` safe cuts!',
          'All `4` cuts around a box are safe',
        ],
        correctIndex: 1,
        correctExplanation:
          'Every `4`-degree coin handles up to 2 safe string-cuts (`to degree 2`), turning the entire `2×2` board into a finite tree/graph game of non-loony cuts!',
        followUp: {
          prompt: 'When a box/coin sits at `degree 2` (2 strings remaining), what happens to its degree if you cut ONE of its 2 remaining strings?',
          options: ['It drops to `degree 1` (`3` sides drawn = a Loony free capture handing Opponent parity control!)', 'It stays at `degree 2`'],
          correctIndex: 0,
          correctFeedback: 'Degree-2 coins are brittle: cutting ANY string attached to a degree-2 coin triggers a Loony trap unless it’s the very end of the game!',
        },
        directExplanation:
          'Cutting a string on a degree-2 coin drops it to degree 1 (a Loony capture giving the opponent control), reducing Nimstring to safe non-loony graph play.',
        discoveredTakeaway: 'In Nimstring (`Strings-and-Coins`), safe moves cut ONLY strings between coins of `degree ≥ 3`!',
      },
    },
    {
      id: 'ns-s3',
      title: '3. Checkpoint: Distinguishing Dots-and-Boxes From Nimstring',
      body: 'Summarize why Chapter 16 proves Dots-and-Boxes via Nimstring.',
      preset: { size: 3 },
      socratic: {
        question: 'Suppose on `2×2` Nimstring you capture `1` coin while your opponent captures `3` coins, yet YOU cut the final string (winning Nimstring!). How does Winning Ways use Nimstring to solve Dots-and-Boxes?',
        options: [
          'In big Dots-and-Boxes boards, long chains matter most for WHO gets control (`not the single odd box!`); playing **Nimstring** (`avoid losing the last non-loony move!`) tells you EXACTLY who wins control of all long chains!',
          'Whoever scores more boxes wins Nimstring too',
          'Nimstring ignores the Strings-and-Coins dual',
        ],
        correctIndex: 0,
        correctExplanation:
          'Aside from rare tiebreakers on tiny boards like `2×2`, **playing Dots-and-Boxes until long chains dominate reduces directly to winning Nimstring** on the safe edges!',
        followUp: {
          prompt: 'What is the ONLY win condition in Nimstring (`unlike regular Dots-and-Boxes`)?',
          options: ['Making the VERY LAST legal cut (`Normal Play`, regardless of box scores)!', 'Capturing the majority of boxes'],
          correctIndex: 0,
          correctFeedback: 'In Nimstring, captures only force an extra move (`Normal Play`); whoever stays in control through the last non-loony cut wins!',
        },
        directExplanation:
          'Because capturing in Nimstring merely forces continuation, whoever wins the last safe move (`Nimstring winner`) forces Opponent to open the final chain in Dots-and-Boxes!',
        discoveredTakeaway: 'Master Dots-and-Boxes = win **Nimstring** on safe edges (`avoid cutting first loony degree-2 edge`), then double-deal chains!',
      },
    },
    {
      id: 'ns-s4',
      title: '4. Find a Safe Non-Loony Cut on `2×2` Nimstring',
      body: 'Look at this partial `2×2` Strings-and-Coins graph (`top-left box ALREADY has 3 sides = degree 1, wait — OR cut safely on fresh 2×2`!). Here Box `(0,0)` has 2 sides drawn (`degree 2`) while `(1,1)` has `degree 4`: avoid touching the degree-2 coin `(0,0)`!',
      preset: {
        size: 2,
        hEdges: [['L', null], [null, null], [null, null]],
        vEdges: [['L', null, null], [null, null, null]],
      },
      requireOptimalMove: true,
      taskPrompt: 'Make a SAFE cut that does NOT touch a degree-2 (`2-sided`) box!',
      targetHint: 'Box `(0,0)` already has 2 sides drawn (`top` and `left`) — cutting its bottom or right edge drops it to `degree 1` (`Loony!`). Cut an edge touching ONLY `3+`-degree boxes instead!',
      socratic: {
        question: 'Cut a safe string on the partial `2×2` Nimstring board.',
        correctExplanation:
          'Cutting an outer or lower edge of `(1,1)`, `(1,0)`, or `(0,1)` leaves `(0,0)` untouched at `degree 2`, avoiding any Loony handout!',
        followUp: {
          prompt: 'Whoa — you just cut an edge bordering Box `(0,0)`, dropping it from `2` open strings down to `1` (`Loony handout`!)! Which boxes have `3 or 4` open strings so cutting their outer edge stays SAFE?',
          options: ['Cut the bottom edge of `(0,0)`', 'Cut an edge along Bottom Row `(1,0)/(1,1)` or Right Column `(0,1)/(1,1)` away from `(0,0)`!'],
          correctIndex: 1,
          correctFeedback: 'Click a dashed edge on the lower-right boxes `(1,0)`, `(1,1)`, or `(0,1)` that does NOT touch `(0,0)`!',
        },
        directExplanation:
          'Because Box `(0,0)` has valence `2` (`degree 2`), its two remaining edges (`h[1][0]`, `v[0][1]`) are Loony traps; any other untouched edge stays completely safe (`valence > 2`).',
        discoveredTakeaway: 'Before cutting in Nimstring, inspect box valences: NEVER cut an edge bordering a `degree ≤ 2` coin unless forced!',
      },
    },
  ],

  sprouts: [
    {
      id: 'sp-s1',
      title: '1. Why Every `n`-Spot Sprouts Game Ends in `≤ 3n − 1` Moves',
      body: 'In Sprouts, start with `n` empty spots (`each with 3 lives ♥`). Each move draws a non-crossing curve joining two live ends (consuming `2` lives!) and puts 1 NEW degree-2 spot midway (`contributing +1 life`!).',
      preset: { spots: 2 },
      socratic: {
        question: 'Look at how total lives ♥ change on EVERY turn (`−2` consumed + `+1` newborn = net change of `−1`!). Starting from `n` spots (`3n` lives total), why can a game NEVER exceed `3n − 1` moves?',
        options: [
          'Every move drops total lives by `1` (`from 3n down`), and once total lives hits `1` (after `3n − 1` drops!) you lack the `2` lives needed to draw ANY curve!',
          'Because curves cross after `2n` moves',
          'Each spot starts with `4` lives',
        ],
        correctIndex: 0,
        correctExplanation:
          'Each spot has `3` lives (`total = 3n`). Since every move turns `2` old lives into `1` new life (`net Δ = −1`), `3n − m = 1` at `m = 3n − 1` moves! On `n = 2`, at most `5` moves can happen!',
        followUp: {
          prompt: 'Compute net change in total remaining lives ♥ on ONE move of Sprouts: `-2` (endpoints used) `+ 1` (new spot placed in middle with `3 − 2 = 1` life left) = ?',
          options: ['`+1` life per turn', '`−1` life per turn (`from 3n down to ≥ 2`)!'],
          correctIndex: 1,
          correctFeedback: 'With `6` lives initially on `2` spots, dropping `1` per turn reaches `1` life after `3(2) − 1 = 5` moves!',
        },
        directExplanation:
          'Total lives `L = 3n − m` decreases strictly by `1` per move; since making a move requires `2` lives (`or 2 ends on 1 spot with ≥2`), `3n − m ≥ 2 ⇒ m ≤ 3n − 1`.',
        discoveredTakeaway: 'Sprouts Fundamental Bound: `Total Lives = 3n − m`, forcing `m ≤ 3n − 1` moves maximum (`2`-spot `≤ 5`)!',
      },
    },
    {
      id: 'sp-s2',
      title: '2. Why Dead Spots ("Pharisees") Shorten the Game!',
      body: 'Test a `3`-spot board (`9` lives → `max 8 moves`), yet games often end in `6` or `7` moves! Why don’t ALL spots spend their final life?',
      preset: { spots: 3 },
      socratic: {
        question: 'Suppose a 1-life spot ends up trapped ALONE inside a closed region separated by curves from EVERY other live spot in the plane (`by Jordan Curve Theorem`!). What happens to its last `1` life?',
        options: [
          'It regains `2` more lives',
          'Curves can tunnel through vertices',
          'Because a spot with `1` life CANNOT loop to itself (`needs 2 lives!`) and cannot cross the boundary wall, it becomes a **dead Pharisee**, permanently reducing the remaining move bound by `1`!',
        ],
        correctIndex: 2,
        correctExplanation:
          'When `1`-life spots ("Pharisees") are enclosed alone inside topological regions (`no other live spot inside!`), those leftover `1` lives cannot be paired — flipping odd vs. even move counts (`winning or losing`)!',
        followUp: {
          prompt: 'Why can’t a lone spot with ONLY `1` life remaining draw a loop to ITSELF inside an empty region?',
          options: ['Because self-loops are illegal everywhere in Sprouts', 'A self-loop uses TWO connections (`2` lives) on that single spot, exceeding degree 3 (`only 1 life left!`)!'],
          correctIndex: 1,
          correctFeedback: 'Isolating a `1`-life spot (Pharisee!) inside a closed loop freezes its remaining life forever — weaponizing topology to flip parity!',
        },
        directExplanation:
          'Jordan Curve walls trap isolated `1`-life spots ("Pharisees") unable to self-loop (`needs 2 lives`), cutting total achievable moves strictly below `3n − 1` and letting players steer odd/even parity.',
        discoveredTakeaway: 'Topological Strategy: count **Survivors** (live vertices) vs **Pharisees** (isolated 1-life pockets) to control parity!',
      },
    },
    {
      id: 'sp-s3',
      title: '3. Checkpoint: Exact Parity Winner on `2`-Spot Sprouts',
      body: 'Conway solved `1`-spot (`2` moves max → P2 wins!) and `2`-spot (`P2` wins!) completely. Check `n = 2`.',
      preset: { spots: 2 },
      socratic: {
        question: 'On `2`-spot Sprouts (`6` lives), Player 1 can connect `0–1` (`leaves two 2-life spots + one 1-life spot`) or draw a self-loop `0–0` (`enclosing spot 1? No, loop leaves 1 free outside!`). By drawing walls isolating Pharisees cleanly, **who wins optimal `2`-spot Sprouts**?',
        options: [
          'It ends in a draw',
          'Player 2 (`Second Player` — forces either `4` moves total or avoids `5`! Notice `n=1` `2` moves = P2 wins; `n=2` = P2 wins; `n=3, 4, 5` = P1 wins!)',
          'Player 1 always wins `2`-spot Sprouts',
        ],
        correctIndex: 1,
        correctExplanation:
          'Conway and Paterson proved `n = 2` ends cleanly at `4` moves (or parity-controlled even length) for a **Player 2 win** (`unlike n = 3, 4, 5 which P1 wins` — Conway’s famous conjecture P1 wins iff `n ≡ 3, 4, 5 mod 6`!).',
        followUp: {
          prompt: 'Remember the maximum possible length of `2`-spot Sprouts is `3(2) − 1 = 5` (ODD!). Why does Player 2 want to trap **1 Pharisee (`dead 1-life pocket`)** inside a closed loop?',
          options: ['It increases moves to `6`', 'Killing `1` life as a Pharisee reduces total moves from `5` (`odd`) down to `4` (`EVEN — Player 2 wins!`)!'],
          correctIndex: 1,
          correctFeedback: 'Every Pharisee steals 1 move off the `3n − 1` ceiling (`5 − 1 = 4` even!), flipping parity directly to Player 2!',
        },
        directExplanation:
          'In `2`-spot Sprouts (`max 5`), Player 2 isolates a Pharisee (`or forces even parity`) to finish in `4` moves (`P2` win; `Sprouts conjecture`: `P1` iff `n ≡ 3, 4, 5 mod 6`).',
        discoveredTakeaway: '`2`-Spot Sprouts = Second Player Win (`force 1 Pharisee to drop max 5 → 4 moves!`).',
      },
    },
    {
      id: 'sp-s4',
      title: '4. Track the Lives Invariant on `2`-Spot Sprouts',
      body: 'Test your Pharisee/Lives analysis on the live `2`-spot board! First confirm the net change in lives `♥` per turn, then draw a connection.',
      preset: { spots: 2 },
      acceptAnyValidMove: true,
      taskPrompt: 'Answer the Lives invariant question, then connect two spots (or draw a self-loop) on the `2`-spot canvas!',
      targetHint: 'Click Spot `#0`, then click Spot `#1` (or click `#0` twice for a loop!) while watching total ♥ Lives drop `6 → 5`!',
      socratic: {
        question: 'Before your opening move on `2`-spot Sprouts, total remaining lives equal `6`. Immediately after your opening curve places Spot `#2`, what MUST total lives ♥ equal?',
        options: ['`5` lives (`−2 + 1 = −1` per move, regardless of loop vs segment!)', '`4` lives', '`7` lives'],
        correctIndex: 0,
        numeric: { answer: 5, unit: 'lives' },
        correctExplanation:
          'Total lives ALWAYS starts at `3n = 6` and decrements by `1` to `5`, then `4, 3, 2, 1` — whether you draw a segment or a self-loop!',
        followUp: {
          prompt: 'How many total connections can Spot `#2` (just created with 2 curve ends entering it) STILL accept afterward?',
          options: ['`3` lives remaining', '`1` life remaining (`3 − 2 = 1`), so subtracting the `2` spent endpoint lives gives `6 − 2 + 1 = 5`!'],
          correctIndex: 1,
          correctFeedback: 'Spot `#2` starts with `1` life ♥ left (`6 − 2 + 1 = 5`) — now connect two spots on the canvas to watch!',
        },
        directExplanation:
          'Every move spends `2` lives and births `1` (`total = 6 − 1 = 5`), visibly tracked in the Lives ♥ HUD!',
        discoveredTakeaway: 'Watch `Lives ♥ = 3n − m`: subtract `1` per Pharisee created to predict whether the game ends on an even (`P2`) or odd (`P1`) move!',
      },
    },
  ],

  'brussels-sprouts': [
    {
      id: 'bs-s1',
      title: '1. Why Brussels Sprouts Is a Topological Joke (`5n − 2` Always!)',
      body: 'Brussels Sprouts begins with `n` 4-armed crosses (`4n` free tips!). On every move you connect 2 free tips cleanly AND add a crossbar yielding 2 new free tips (`one on each side of the curve`). Count free tips first!',
      preset: { spots: 2 },
      socratic: {
        question: 'Each move consumes `2` free arms (`−2`) AND adds a crossbar with `2` new free arms (`+2`), keeping total free arms constant at `4n` until NO region holds `≥ 2` free arms! When the game ends after `m` moves, how many **FACES (regions)** must exist once NO face contains `≥ 2` free arms?',
        options: [
          'Only `2` faces remain (`F = 2`)',
          'Number of faces depends on player strategy',
          'Every single free arm (`all 4n arms!`) MUST sit alone inside its own separate face (`F = 4n` faces at game end!)!',
        ],
        correctIndex: 2,
        correctExplanation:
          'If ANY face still held `2` free arms inside it, you could connect them without crossing curves! Thus the game ONLY terminates when EVERY ONE of the `4n` conserved free arms sits trapped inside its OWN private region (`F = 4n`)!',
        followUp: {
          prompt: 'Why is total free-arm count ALWAYS `4n` on every single turn of Brussels Sprouts (`unlike ordinary Sprouts which drops by 1`)?',
          options: ['Free arms decrease by 1 each move', 'Joining 2 arms subtracts `2`, and the perpendicular crossbar creates `2` new arms (`−2 + 2 = 0`), preserving `4n` forever!'],
          correctIndex: 1,
          correctFeedback: 'Because `4n` arms are conserved and termination requires `≤ 1` arm per face, termination ALWAYS creates EXACTLY `F = 4n` faces!',
        },
        directExplanation:
          'Conservation of free tips (`−2 + 2 = 0`) leaves `4n` tips at termination; halting requires `≤ 1` tip per face (`F = 4n`).',
        discoveredTakeaway: 'Conserved free arms (`4n`) force exact terminal faces `F = 4n` regardless of play!',
      },
    },
    {
      id: 'bs-s2',
      title: '2. Deriving `5n − 2` With Euler’s Formula (`V − E + F = 2`)',
      body: 'Let `m` equal total moves played from `n` initial crosses (`3` spots in the preset). Count Vertices `V` and Edges `E` after `m` moves!',
      preset: { spots: 3 },
      socratic: {
        question: 'Starting with `V₀ = n` cross centers and `E₀ = 0` edges, each move adds `+1` crossbar vertex and splits its arc into `2` half-edges (`V = n + m`, `E = 2m`). At termination, connectivity holds (`c = 1`, `F = 4n`): solve `V − E + F = 2`, i.e., `(n + m) − 2m + 4n = 2`:',
        options: [
          '`m = 4n`',
          '`5n − m = 2`  ⟹  **`m = 5n − 2`** ALWAYS — every finished planar graph must fuse into `1` connected component (`since two separate components still share an enclosing region with ≥1 arm each`)!',
          '`m = 3n − 1`',
        ],
        correctIndex: 1,
        correctExplanation:
          'If two components remained disconnected when each had `≤ 1` arm per face, their shared enclosing/exterior face would still hold at least `2` free arms (`allowing another move`)! Hence termination guarantees `c = 1`, and Euler’s formula `(n + m) − 2m + 4n = 2` forces **`m = 5n − 2`** regardless of strategy!',
        followUp: {
          prompt: 'Solve `(n + m) − 2m + 4n = 2` for `m` (`total number of moves`):',
          options: ['`m = 3n − 2`', '`m = 5n − 2`!'],
          correctIndex: 1,
          correctFeedback: 'Because two finished disconnected graphs would share an exterior face (`2` arms together!), termination FORCES connectivity (`c = 1`), sealing `m = 5n − 2`!',
        },
        directExplanation:
          'Termination with ≤ 1 arm per face forces connectivity (`c = 1`); Euler’s formula `(n+m) − 2m + 4n = 2` proves EVERY game lasts identically `m = 5n − 2` moves!',
        discoveredTakeaway: 'Brussels Sprouts Theorem: `V = n+m`, `E = 2m`, `F = 4n`, `c = 1` ⇒ total moves `= 5n − 2` ALWAYS!',
      },
    },
    {
      id: 'bs-s3',
      title: '3. Checkpoint: Winner Before Move 1 (`Odd vs. Even n`)',
      body: 'Use `m = 5n − 2` to decide any Brussels Sprouts game instantly.',
      preset: { spots: 2 },
      socratic: {
        question: 'Who ALWAYS wins Brussels Sprouts starting with `n = 4` crosses, and with `n = 3` crosses?',
        options: [
          '`n = 4`: `5(4) − 2 = 18` moves (EVEN → **Player 2 always wins!**); `n = 3`: `5(3) − 2 = 13` (ODD → **Player 1 always wins!**)',
          'Player 1 always wins regardless of `n`',
          'Depends on strategy',
        ],
        correctIndex: 0,
        correctExplanation:
          '`5n − 2 ≡ n (mod 2)`! Whenever `n` is EVEN, total moves `5n − 2` is EVEN (Player 2 makes the last move); whenever `n` is ODD, Player 1 makes the last move — zero skill can alter the outcome!',
        followUp: {
          prompt: 'Look at parity of `5n − 2`: `5n` has the same odd/even parity as `n`, and subtracting even `2` keeps the exact same parity! So when is `5n − 2` EVEN (giving the final move to Player 2)?',
          options: ['Whenever `n` is ODD', 'Whenever `n` is EVEN (`n = 2 → 8 moves, n = 4 → 18 moves`)!'],
          correctIndex: 1,
          correctFeedback: 'Even `n` = Player 2 ALWAYS wins; Odd `n` = Player 1 ALWAYS wins!',
        },
        directExplanation:
          '`5n − 2 ≡ n (mod 2)`: P1 wins iff `n` is odd (`n=3 → 13 moves`); P2 wins iff `n` is even (`n=2 → 8, n=4 → 18 moves`).',
        discoveredTakeaway: '`5n − 2 ≡ n (mod 2)`: zero strategy exists — `n` even = P2 win, `n` odd = P1 win!',
      },
    },
    {
      id: 'bs-s4',
      title: '4. Watch the `8`-Move Countdown on `2` Crosses',
      body: 'Start `2`-cross Brussels Sprouts (`n = 2`). First state the exact number of moves the match MUST last (`regardless of what curves anyone draws!`), then play a move!',
      preset: { spots: 2 },
      acceptAnyValidMove: true,
      taskPrompt: 'Predict the total fixed game length of `2`-cross Brussels Sprouts, then connect two crosses!',
      targetHint: 'Plug `n = 2` into `5n − 2`, then click Spot `#0` and Spot `#1` to watch remaining moves count down!',
      socratic: {
        question: 'No matter how you or the AI connect curves on `2` crosses (`n = 2`), how many total moves MUST the game take from start to finish?',
        options: ['Up to `5` moves', '`10` moves', 'Exactly `8` moves (`5(2) − 2 = 8`, so Player 2 wins every time!)'],
        correctIndex: 2,
        correctExplanation:
          'Even if someone plays "randomly", `5(2) − 2 = 8` moves will elapse before every arm sits sealed in its own face (`F = 8`)!',
        followUp: {
          prompt: 'Plug `n = 2` directly into Euler’s Brussels Sprouts formula `m = 5n − 2`:',
          options: ['`6` moves', '`5 × 2 − 2 = 8` moves!'],
          correctIndex: 1,
          correctFeedback: '8 moves total (`even → AI/P2 gets the 8th move!`) — try connecting the two crosses below!',
        },
        directExplanation:
          'At `n = 2`, `5(2) − 2 = 8` moves is a topological invariant forced by Euler’s formula.',
        discoveredTakeaway: 'Brussels Sprouts proves how invariants (`V − E + F = 2`) can completely trivialize an entire planar game!',
      },
    },
  ],

  'sylver-coinage': [
    {
      id: 'scn-s1',
      title: '1. Sylvester’s Frobenius Number (`ab − a − b`)',
      body: 'In Sylver Coinage, you cannot mint any integer representable as a non-negative integer combination of previously minted coins. Minted **`[4, 5]`** have `gcd(4, 5) = 1`.',
      preset: { coins: [4, 5] },
      socratic: {
        question: 'Once two coprime coins `a, b` (`gcd = 1`) are minted, EVERY integer strictly larger than Sylvester’s **Frobenius Number** `F(a, b) = ab − a − b` is representable and vanishes immediately! For `[4, 5]`, what is `4×5 − 4 − 5`, and WHICH numbers remain open?',
        options: [
          'Infinitely many numbers stay unrepresentable',
          '`F(4, 5) = 11`! The remaining unrepresentable numbers are ONLY `[1, 2, 3, 6, 7, 11]`!',
          '`F(4, 5) = 20`',
        ],
        correctIndex: 1,
        correctExplanation:
          '`20 − 4 − 5 = 11`: notice `8 = 4+4`, `9 = 4+5`, `10 = 5+5`, and EVERY `n ≥ 12` can be formed from `{4, 5}`! Thus `[4, 5]` collapses instantly to a tiny 6-number finite endgame `[1, 2, 3, 6, 7, 11]`!',
        followUp: {
          prompt: 'Test numbers from `8` upward using ONLY `{4, 5}`: `8 = 4+4`, `9 = 4+5`, `10 = 5+5`, `12 = 4+4+4`, `13 = 4+4+5`… Why is `11` the VERY LAST impossible number (`4×5 − 4 − 5 = 11`)?',
          options: ['`11` is prime', 'Because `12, 13, 14, 15` form 4 consecutive hits (`+4` covers ALL larger integers ≥ 12!), leaving `11` as the Frobenius ceiling!'],
          correctIndex: 1,
          correctFeedback: 'Since `4` consecutive integers `12, 13, 14, 15` exist, adding copies of `4` generates EVERY integer `≥ 12`!',
        },
        directExplanation:
          'Frobenius Formula: for coprime `a, b`, largest unreachable integer is `ab − a − b` (`11` for `[4, 5]`), leaving finitely many moves `[1, 2, 3, 6, 7, 11]`.',
        discoveredTakeaway: 'Once ANY coprime coins exist (`gcd = 1`), `F(a,b) = ab − a − b` collapses infinitely many coins into a tiny finite endgame!',
      },
    },
    {
      id: 'scn-s2',
      title: '2. Why Opening With `2` or `3` Loses Instantly (Hutchinson–Conway)',
      body: 'Think before minting a tiny coin like `2` or `3` at the start of a fresh Sylver Coinage game.',
      preset: { coins: [2] },
      socratic: {
        question: 'If Player 1 opens with `2` (`killing ALL even numbers 4, 6, 8…`), how does Player 2 force Player 1 to mint `1` (and LOSE!) on the very next turn?',
        options: [
          'Player 2 mints **`3`**: since `2` and `3` generate EVERY integer `≥ 2` (`F(2,3) = 6−5 = 1`!), ONLY `1` remains unrepresentable!',
          'Player 2 mints `5`',
          'Opening with `2` actually wins',
        ],
        correctIndex: 0,
        correctExplanation:
          'Check `[2, 3]`: `F(2, 3) = 2(3) − 2 − 3 = 1`! Every even (`2k`) and odd `≥ 3` (`3 + 2k`) is covered, leaving **ONLY `1`** — forcing Player 1 to mint `1` and lose!',
        followUp: {
          prompt: 'With `[2, 3]` minted, can ANY odd number `n ≥ 3` (`3, 5, 7, 9…`) fail to be written as `3 + 2k`?',
          options: ['Yes — `5` and `7` remain', 'NO — every odd `n ≥ 3` is `3` plus `(n−3)/2` twos! ONLY `1` remains legal (meaning instant loss)!'],
          correctIndex: 1,
          correctFeedback: 'Similarly opening with `3` lets Player 2 reply `2`, ending the game in 2 moves (`[2, 3] → only 1`)!',
        },
        directExplanation:
          'Minting `2` followed by `3` (`F(2,3) = 1`) eliminates all integers `≥ 2` immediately, proving both `2` and `3` are suicidal openings (`while primes ≥ 5 win!` via Conway’s theorem).',
        discoveredTakeaway: 'Avoid `[2, 3]` trap: NEVER allow your opponent to complete `[2, 3]` (`leaves ONLY 1 → instant loss`)!',
      },
    },
    {
      id: 'scn-s3',
      title: '3. Checkpoint: Why Sylver Coinage ALWAYS Terminates',
      body: 'Conway noted Sylver Coinage runs on infinitely many positive integers — why can a game NEVER go on forever?',
      preset: { coins: [4, 5] },
      socratic: {
        question: 'Even if players keep avoiding `gcd = 1` (`for instance minting multiples of 2 or 3`), by Dickson’s Lemma / Hilbert’s Basis Theorem, why must EVERY legal Sylver Coinage match end in finitely many turns?',
        options: [
          'Because rules cap at 72',
          'Because `1` must be picked by turn 10',
          'Every new coin `c` is independent modulo earlier coins (and reducing `gcd` strictly decreases until `gcd = d` hits a Frobenius ceiling `F(a/d, b/d)` leaving finitely many multiples of `d`, PLUS only finitely many non-multiples of `d` exist before `F = 1`!), making infinite coin chains impossible!',
        ],
        correctIndex: 2,
        correctExplanation:
          'No infinite sequence of integers `(c₁, c₂, …)` can avoid some `c_k` being a non-negative combination of earlier coins (`Dickson’s Lemma` on remainders mod `c₁`)!',
        followUp: {
          prompt: 'Fix the very first coin `c₁`. There are only `c₁` possible remainders modulo `c₁`! Once a remainder `r mod c₁` gets hit by a coin `c`, what happens to ALL larger integers `c + m·c₁` in that residue class?',
          options: ['New numbers appear in that residue class', 'They ALL become representable (`disappear permanently!`), so at most ONE smallest coin per residue class mod `c₁` can ever exist!'],
          correctIndex: 1,
          correctFeedback: 'Finitely many residue classes (`c₁` classes!) force every match to collapse to `[1]` in finite time!',
        },
        directExplanation:
          'Modulo the first coin `c₁`, only finitely many residue classes (`c₁`) can ever be minted before `F` caps everything — guaranteeing finite termination.',
        discoveredTakeaway: 'Residue-Class Proof (`Dickson’s Lemma`): at most ONE smallest coin per remainder mod `c₁` can ever be added!',
      },
    },
    {
      id: 'scn-s4',
      title: '4. Find the Exact Winning Move on `[4, 5]`!',
      body: 'Unrepresentable numbers on `[4, 5]` are `[1, 2, 3, 6, 7, 11]`. Remember `1` loses immediately; `2` leaves `[3]`, `3` leaves `[2]`, and minting `6` (`[4, 5, 6]`) allows Opponent to mint `7` leaving `[2, 3]` (lose!).',
      preset: { coins: [4, 5] },
      requireOptimalMove: true,
      taskPrompt: 'Mint the UNIQUE non-losing winning coin from `[2, 3, 6, 7, 11]` on `[4, 5]`!',
      targetHint: 'Remember why `6` and `7` lose to each other (`leaving [2, 3]`), whereas minting `11` pairs BOTH `[2, 3]` and `[6, 7]` cleanly!',
      socratic: {
        question: 'First verify which move defeats the `2 ↔ 3` and `6 ↔ 7` traps on `[4, 5]`, or mint it live on the grid!',
        options: [
          'Mint `6` (leaves `[1, 2, 3, 7]`)',
          'Mint **`11`**! (`[4, 5, 11]` leaves `[2, 3, 6, 7]`: if Opp mints `2` → you mint `3`; if Opp mints `3` → `3+3=6` and `3+4=7`, leaving ONLY `2` which you mint! If Opp mints `6` or `7`, you pair the other!)',
          'Mint `2` (leaves `[1, 3]`)',
        ],
        correctIndex: 1,
        correctExplanation:
          'Look how `[4, 5, 11]` traps EVERY reply: `2 ↔ 3` (`3` also clears `6` and `7` via `3+3` and `3+4`!), and `6 ↔ 7` (`4+4` and `4+5` sit above `7`), so minting **`11`** wins uniquely!',
        followUp: {
          prompt: 'Check `[4, 5, 6]`: if you mint `6` and Opponent replies `7` (`minting 7`!), remaining non-1s are `[2, 3]` where `2` loses to `3`! By contrast, what non-1 unrepresentables remain after minting **`11`** on `[4, 5]`?',
          options: ['Only `[2, 3]`', 'Paired `[2, 3, 6, 7]` — every opponent choice among `{2, 3, 6, 7}` has an immediate winning reply!'],
          correctIndex: 1,
          correctFeedback: 'Notice why: `6` vs `7` doesn’t kill `6+4`? Pairing `[2,3]` and `[6,7]` via minting **`11`** wins! Click **`11`** on the grid!',
        },
        directExplanation:
          'On `[4, 5]`, minting `6` lets Opponent reply `7` (`leaving [2, 3]` where `2` loses to `3`), and `2`/`3` lose immediately. Only **`11`** (`leaves [2, 3, 6, 7]`) wins: answer `2↔3` and `6↔7`!',
        discoveredTakeaway: 'Frobenius endgame (`[4, 5]`): mint **`11`** to leave paired `[2, 3, 6, 7]` (`never break [6, 7] without neutralizing [2, 3]!`).',
      },
    },
  ],

  quadraphage: [
    {
      id: 'qp-s1',
      title: '1. Conway’s Famous Angel vs. Devil Threshold (`k = 1` vs `k ≥ 2`)',
      body: 'In Quadraphage, Left moves a Chess King (`k = 1`) or Angel (`k = 2, 3`) starting at center `(3, 3)` trying to escape onto ANY border square; Right (the Square-Eater) eats 1 square per turn trying to box Left in.',
      preset: { piecePos: { r: 3, c: 3 }, eaten: [] },
      socratic: {
        question: 'On an **infinite** chessboard, John Conway posed one of the most famous open problems in Winning Ways Ch. 19: can the Devil ALWAYS trap a `k = 1` King, and what happened to `k = 2` (resolved only in 2006)?',
        options: [
          'A `k = 1` King CAN be trapped (`Conway’s Phalanx`!), whereas in 2006 four mathematicians proved an **Angel of power `k ≥ 2` ALWAYS escapes**!',
          'Even `k = 1` always escapes',
          'Even `k = 10` gets trapped on infinite grids',
        ],
        correctIndex: 0,
        correctExplanation:
          'On bounded grids a King (`k=1`) must beware being fenced early, while on infinite grids jumping `k ≥ 2` steps (leaping eaten walls!) guarantees perpetual freedom!',
        followUp: {
          prompt: 'Why is an Angel of power `k ≥ 2` fundamentally harder for the Square-Eater to trap than a `k = 1` King?',
          options: ['The Devil gets fewer turns', 'A `k ≥ 2` Angel can **LEAP** completely over 1-thick walls of eaten squares!'],
          correctIndex: 1,
          correctFeedback: 'Building an impenetrable moat against `k ≥ 2` requires eating 2-thick walls (`too slow to outrun the Angel!`).',
        },
        directExplanation:
          'Chapter 19’s Angel Problem separates `k = 1` (trappable by Devil) from `k ≥ 2` (always escapes via leap-paths, proven in 2006).',
        discoveredTakeaway: '`k = 1` King: trapped if perimeter seals;  `k ≥ 2` Angel: leaps over 1-square walls!',
      },
    },
    {
      id: 'qp-s2',
      title: '2. Dual-Border Pressure (Why Diagonals Win)',
      body: 'Look at `(3, 3)` on the `7×7` board (`border = row/col 0 or 6`). Notice moving straight North threatens only Row 0, whereas moving **diagonally (`(2, 2)` or `(2, 4)`)** attacks TWO border sides at once!',
      preset: { piecePos: { r: 3, c: 3 }, eaten: [] },
      socratic: {
        question: 'From `(3, 3)` (3 steps from every edge), why does stepping DIAGONALLY (`e.g. (2, 2)` toward Top and Left borders) put maximum strain on the Square-Eater compared to stepping orthographically `(2, 3)`?',
        options: [
          'Diagonal steps move `2` squares in King mode',
          'Corner borders count as `2` wins',
          'From `(2, 2)` there are **TWO** distance-2 edges (`Row 0` AND `Col 0`, spanning `5` distinct exit squares!) — one Eater bite per turn can’t close both sides!',
        ],
        correctIndex: 2,
        correctExplanation:
          'Diagonal moves preserve BOTH row and column escape corridors simultaneously (`threat fanning`), multiplying exits faster than a single-square Eater can plug!',
        followUp: {
          prompt: 'How many open border exit directions (`North, West, NW`) does `(2, 2)` sit within `2` moves of, compared to `(2, 3)` (`which is within 2 moves only of North`)?',
          options: ['`(2, 3)` is closer to both borders', '`(2, 2)` is 2 steps from BOTH `Row 0` and `Col 0` simultaneously!'],
          correctIndex: 1,
          correctFeedback: 'Always expand diagonally toward an unguarded quadrant to stretch the Eater’s defensive perimeter!',
        },
        directExplanation:
          'Diagonal advance halves Chebyshev distance to TWO perpendicular walls at once, creating more exits (`5+`) than single-square eating can seal.',
        discoveredTakeaway: 'Step diagonally toward the least-eaten quadrant to double your border threats simultaneously!',
      },
    },
    {
      id: 'qp-s3',
      title: '3. Checkpoint: Counting Minimum Border Distance',
      body: 'Analyze breakout geometry on `(2, 2)` when two orthogonal exits `(1, 2)` and `(2, 1)` are already eaten!',
      preset: { piecePos: { r: 2, c: 2 }, eaten: ['1,2', '2,1'] },
      socratic: {
        question: 'Even though `(1, 2)` (North) and `(2, 1)` (West) are BOTH blocked by eaten moats, look diagonally from `(2, 2)`: which move reaches `1` step from TWO edges cleanly?',
        options: [
          'Step SE to `(3, 3)`',
          'Step diagonally NW to `(1, 1)`! (`From (1, 1), ALL FIVE squares (0,0), (0,1), (0,2), (1,0), (2,0) lie directly on the Goal Border — Right can only eat ONE!`)',
          'Step East back to `(2, 3)`',
        ],
        correctIndex: 1,
        correctExplanation:
          'Diagonal `(1, 1)` slips straight past the orthogonal eaten squares `(1,2)` and `(2,1)` and immediately threatens **FIVE** border squares on the next turn (`unstoppable breakout!`)!',
        followUp: {
          prompt: 'Can two orthographically placed eaten squares `(1, 2)` and `(2, 1)` stop a King at `(2, 2)` from stepping diagonally to `(1, 1)`?',
          options: ['Yes — orthogonal moats block diagonals', 'No — diagonal King steps pass cleanly between `(1, 2)` and `(2, 1)` into `(1, 1)`!'],
          correctIndex: 1,
          correctFeedback: 'Diagonal steps pierce incomplete orthogonal moats and threaten 5 border exits from `(1, 1)`!',
        },
        directExplanation:
          'Stepping diagonally `(2, 2) → (1, 1)` bypasses `(1,2)` and `(2,1)` and attacks 5 border squares simultaneously, forcing victory next turn.',
        discoveredTakeaway: 'Orthogonal blocks leak diagonally! A King only fails to escape if diagonal moats overlap.',
      },
    },
    {
      id: 'qp-s4',
      title: '4. Break Out Diagonally From `(2, 2)`!',
      body: 'Notice `(1, 2)` and `(2, 1)` are eaten! Choose which move guarantees an unstoppable next-turn breakout, then step there!',
      preset: { piecePos: { r: 2, c: 2 }, eaten: ['1,2', '2,1'] },
      acceptAnyValidMove: true,
      taskPrompt: 'Pick the unbeatable breakout square from `(2, 2)` and move your King there!',
      targetHint: 'Remember Step 3: `(1, 1)` threatens FIVE border exits at once (`(0,0), (0,1), (0,2), (1,0), (2,0)`)!',
      socratic: {
        question: 'Which square from `(2, 2)` guarantees Left reaches the border on the very next turn regardless of which square the Square-Eater eats?',
        options: [
          '`(1, 1)` — slipping diagonally past `(1,2)` and `(2,1)` to attack 5 border exits!',
          '`(3, 3)` (retreating to center)',
          '`(2, 3)`',
        ],
        correctIndex: 0,
        correctExplanation:
          'Because `(1, 1)` borders five outer squares (`only 1 can be eaten!`), stepping to `(1, 1)` makes victory 100% forced!',
        followUp: {
          prompt: 'How many squares on Row `0` or Col `0` touch `(1, 1)` directly (`distance = 1`)?',
          options: ['1 square', '5 squares (`(0,0), (0,1), (0,2), (1,0), (2,0)`)!'],
          correctIndex: 1,
          correctFeedback: 'Click `(1, 1)` on the board now to break out past the eaten cross!',
        },
        directExplanation:
          'Diagonal `(2, 2) → (1, 1)` touches 5 goal squares simultaneously, overpowering any single Eater bite.',
        discoveredTakeaway: 'Reach any interior corner `(1, 1)` / `(1, n-2)` cleanly and the Eater cannot stop 5 border threats!',
      },
    },
  ],

  'fox-and-geese': [
    {
      id: 'fg-s1',
      title: '1. Why Forward-Only Walls Break Like Swiss Cheese',
      body: 'In Fox & Geese (dark checkerboard squares), the **4 Geese** can ONLY move diagonally UPWARD (`toward Row 0`), whereas the **1 Fox** moves BOTH forward and backward! Inspect the starting phalanx (`Geese` at Row 7).',
      preset: {
        fox: { r: 0, c: 3 },
        geese: [{ r: 7, c: 0 }, { r: 7, c: 2 }, { r: 7, c: 4 }, { r: 7, c: 6 }],
      },
      socratic: {
        question: 'In Ch. 20 ("Fox and Geese"), WHY does optimal Goose defense ALWAYS win from the starting line `[7,0], [7,2], [7,4], [7,6]`, yet a SINGLE uneven push loses immediately?',
        options: [
          'Geese can jump backward over the Fox',
          'The Fox cannot move diagonally backward',
          'The 4 Geese advance strictly as an unbroken checkerboard rank (`no 2-diagonal gaps!`), maintaining spare parity moves (`loopy Fox values`); any gap lets the Fox slip behind, and Geese can NEVER move backward to catch it!',
        ],
        correctIndex: 2,
        correctExplanation:
          'Even though the Fox can dance back-and-forth (`loopy`), Geese keep a watertight 4-wide frontier across the 4 dark squares of a row (`leaving ZERO 2-step channels`). Once breached, un-retreatable Geese lose!',
        followUp: {
          prompt: 'Why is a Goose stepping out alone 2 rows ahead (`breaking the horizontal phalanx`) so catastrophic against the Fox?',
          options: ['Because Geese only win at Row 0', 'Geese CANNOT step backward to mend the hole once the Fox slips behind them!'],
          correctIndex: 1,
          correctFeedback: 'No backward Goose steps = advance as a unified horizontal phalanx (`and use side-wall flips for parity!`).',
        },
        directExplanation:
          'Geese win by preserving an unbroken 4-square horizontal front with exact loopy Fox-value parity; any split lets the reversible Fox slip through permanently.',
        discoveredTakeaway: 'Phalanx Invariant: keep Geese side-by-side (`no ≥2-diagonal gaps`); against broken fronts, Fox threads straight behind!',
      },
    },
    {
      id: 'fg-s2',
      title: '2. Reading a Broken Phalanx (`(6,1), (5,2), (6,5), (6,7)`)',
      body: 'Look closely at the Fox at `(4, 3)` facing `Geese at [(6,1), (5,2), (6,5), (6,7)]`. Notice the huge open dark-square highway between `(5, 2)` and `(6, 5)`!',
      preset: {
        fox: { r: 4, c: 3 },
        geese: [{ r: 6, c: 1 }, { r: 5, c: 2 }, { r: 6, c: 5 }, { r: 6, c: 7 }],
      },
      socratic: {
        question: 'Look at Fox `(4, 3)`: check BOTH forward diagonals `(5, 2)` (occupied by Goose) and `(5, 4)` (EMPTY). If Fox steps down-right to `(5, 4)`, can any Goose reach `(6, 3)` (`to the left of Goose (6, 5)`) before Fox crosses Row 6?',
        options: [
          'Fox gets trapped at `(5, 4)`',
          'No! Check `(5, 2)` (`moves only up to Row 4`) and `(6, 1)` (`only up to Row 5`); the Geese on Row 6 right of Col 2 (`(6, 5)` and `(6, 7)`) move **UP** to Row 5, leaving `(6, 3)` and Row 7 wide open for a forced Fox breakthrough!',
          'Goose `(6, 5)` moves down to `(7, 4)` to block',
        ],
        correctIndex: 1,
        correctExplanation:
          'Because Geese `(6, 5)` and `(6, 7)` NEVER step down onto Row 7 (`and stepping up onto Row 5 misses Row 6!`), `(5, 4)` slips cleanly between `(5, 2)` and `(6, 5)`, reaching `(6, 3)` and Row 7 unimpeded!',
        followUp: {
          prompt: 'Once the Fox steps to `(5, 4)` (`Row 5`), look at Goose `(6, 5)`: can `(6, 5)` move DOWNWARD to guard `(7, 4)` or SIDEWAYS to guard `(6, 3)`?',
          options: ['Yes — sideways along Row 6', 'NO! Geese move ONLY diagonally upward (`to Row 5`) — leaving `(6, 3)` completely unguarded!'],
          correctIndex: 1,
          correctFeedback: 'Upward-only Goose movement turns diagonal gap `(5, 4) → (6, 3)` into an unstoppable Fox breakout!',
        },
        directExplanation:
          'Stepping `Fox (4, 3) → (5, 4)` threads the broken Goose wall, because `(6, 5)` can only step up (`not down or sideways`), leaving `(6, 3) → Row 7` wide open.',
        discoveredTakeaway: 'Once a Fox draws even with (`same row`) or slips past (`larger r`) ANY Goose’s empty lane, that Goose becomes permanently useless!',
      },
    },
    {
      id: 'fg-s3',
      title: '3. Checkpoint: Loopy `Fox Values` (Ch. 20)',
      body: 'Conway assigns every Geese configuration a loopy surreal value measuring extra Goose waiting moves.',
      preset: {
        fox: { r: 0, c: 3 },
        geese: [{ r: 7, c: 0 }, { r: 7, c: 2 }, { r: 7, c: 4 }, { r: 7, c: 6 }],
      },
      socratic: {
        question: 'Why does Conway use **symmetric non-number loopy values (`like 1 + over` or fractional waiting tempos)** for Geese formations (`rather than finite Nimbers`), and what decides whether Geese win?',
        options: [
          'The Fox has reversible loops (`stepping back and forth`), while Geese have finite upward moves (`like 1/2-moves forcing the Fox into opposition until trapped at Row 0/wall!`)',
          'Both sides count only total pieces left',
          'Geese always draw against any Fox',
        ],
        correctIndex: 0,
        correctExplanation:
          'In Winning Ways Ch. 20, "Fox Value" counts how many extra waiting moves the Geese can burn (`with parity 0/+1/…`) while advancing their 4-Goose wall to suffocate the reversible Fox against Row 0!',
        followUp: {
          prompt: 'What stops Fox & Geese from cycling forever (`when Geese want to win, not draw`)?',
          options: ['Each side only gets 5 moves', 'Each Goose advance permanently shrinks the Fox’s upper territory until zero empty dark squares remain (`opposition trap`!).'],
          correctIndex: 1,
          correctFeedback: 'As long as Geese keep advancing strictly upward without gaps, the Fox’s trapped region shrinks until checkmate!',
        },
        directExplanation:
          'Loopy Fox values measure spare Goose waiting moves before forcing the Fox out of dark squares (`opposition`).',
        discoveredTakeaway: 'Fox & Geese Theorem (Ch. 20): standard start = Geese Win by maintaining `even phalanx parity` up the board!',
      },
    },
    {
      id: 'fg-s4',
      title: '4. Thread the Gap as the Fox!',
      body: 'Face the broken Goose formation `[(6, 1), (5, 2), (6, 5), (6, 7)]` with Fox at `(4, 3)`. Choose the winning breakthrough square and step there!',
      preset: {
        fox: { r: 4, c: 3 },
        geese: [{ r: 6, c: 1 }, { r: 5, c: 2 }, { r: 6, c: 5 }, { r: 6, c: 7 }],
      },
      acceptAnyValidMove: true,
      taskPrompt: 'Pick the breakthrough step from `(4, 3)` (`not backwards!`), then move the Fox there on the board!',
      targetHint: 'Look at Step 2: `(5, 4)` threads directly between `(5, 2)` and `(6, 5)` toward unguarded `(6, 3)`!',
      socratic: {
        question: 'Which legal step from `(4, 3)` breaks cleanly through the Geese gap toward Row 7?',
        options: [
          'Up-left to `(3, 2)` (backing up!)',
          'Up-right to `(3, 4)`',
          'Down-right to **`(5, 4)`** (heading directly past `(6, 5)` through `(6, 3)` to Row 7!)',
        ],
        correctIndex: 2,
        correctExplanation:
          '`(5, 4)` dives straight into the broken gap between `(5, 2)` and `(6, 5)`: no Goose can cover `(6, 3)`, giving the Fox a clean path to Row 7!',
        followUp: {
          prompt: 'Which side (`Col 2` or `Col 4`) has an open path past Row 5 toward Row 7 (`check (5, 2) vs (5, 4)`)?',
          options: ['Left `(5, 2)` (already occupied by a Goose!)', 'Right diagonal `(5, 4)` is completely open, leading straight to `(6, 3)` and Row 7!'],
          correctIndex: 1,
          correctFeedback: 'Click `(5, 4)` on the board now to slip the Fox through!',
        },
        directExplanation:
          'Stepping down-right `(4, 3) → (5, 4)` enters the unguarded channel behind `(5, 2)` and `(6, 5)` for an unstoppable Fox breakout.',
        discoveredTakeaway: 'When facing Geese, target ANY square whose vertical projection splits two Geese separated by `≥ 3` columns!',
      },
    },
  ],

  'hare-and-hounds': [
    {
      id: 'hhn-s1',
      title: '1. Column Sums & Opposition on the 11-Node French Military Board',
      body: 'In Hare & Hounds, 3 Blue Hounds (`never move left`) hunt 1 Red Hare (`moves any edge`). Number the columns `0, 1, 2, 3, 4` from left (`node 0`) to right (`node 10`). Examine start `Hounds [0, 1, 3], Hare [10]`.',
      preset: { hounds: [0, 1, 3], hare: 10 },
      socratic: {
        question: 'Look at the vertical edges inside Columns `1, 2, 3` (`top–mid–bot`) AND the total Column-Sum (`c(Hound₁)+c(Hound₂)+c(Hound₃)+c(Hare)`)! Why do Hounds need **Vertical Moves** (`preserving Column Sum mod 2`) to win?',
        options: [
          'The Hare cannot move horizontally',
          'Moving vertically flips WHOSE TURN IT IS without yielding forward ground — letting Hounds seize **Opposition** (leaving Column-Sum **EVEN** after Hounds move, so Hare gets trapped at Node `10`!)!',
          'Hounds win by racing individually straight to Node `10` as fast as possible',
        ],
        correctIndex: 1,
        correctExplanation:
          'In Winning Ways Ch. 21, every diagonal/horizontal step changes Column Sum by `1` (`mod 2`), while vertical steps change Column Sum by `0` (`mod 2`)! Controlling Opposition forces the Hare backward until boxed against Node `10`!',
        followUp: {
          prompt: 'When a Hound slides **vertically** (`staying inside Column 1, 2, or 3`), does that Hound’s column number change (`mod 2`)? What if it steps forward horizontally/diagonally (`col + 1`)?',
          options: ['Both change column by 1', 'Vertical = `Δcol = 0` (`keeps parity`); Forward = `Δcol = 1` (`flips parity`) — giving Hounds a turn-flipping tempo weapon!'],
          correctIndex: 1,
          correctFeedback: 'Vertical waiting edges let Hounds hold or flip Opposition Parity at will!',
        },
        directExplanation:
          'By combining forward (`Δcol = 1`) and vertical (`Δcol = 0`) steps, Hounds control total column-sum parity (`Opposition`) to squeeze the Hare without letting it slip left.',
        discoveredTakeaway: 'Hare & Hounds Parity (Ch. 21): vertical edges = waiting moves (`Δc = 0`); forward edges = `Δc = 1`!',
      },
    },
    {
      id: 'hhn-s2',
      title: '2. Why Opening `Hound 0 → 2` Forms an Iron Curtain',
      body: 'Inspect the starting position: Hounds at `0 (col 0)`, `1 (col 1 top)`, `3 (col 1 bottom)`; Hare at `10 (col 4)`. Look closely at what happens if you move Hound `0 → 2` (col 1 middle) vs moving `1 → 4`!',
      preset: { hounds: [0, 1, 3], hare: 10 },
      socratic: {
        question: 'Compare `Hound 0 → 2` (aligning all 3 Hounds cleanly down **Column 1** `[1, 2, 3]`!) versus advancing an edge Hound `1 → 4` (splitting Column 1 open at `1`!):',
        options: [
          '`0 → 2` seals **ALL THREE LANES** across Column 1 (`[1, 2, 3]`) with Hound column sum `1 + 1 + 1 = 3` (Hare `4` → odd opposition!), forcing Hare left into Column 3 (`7, 8, or 9`) where Hounds respond with matching opposition!',
          'Advancing `1 → 4` traps the Hare faster',
          '`0 → 2` leaves an open path on Row 1',
        ],
        correctIndex: 0,
        correctExplanation:
          'Aligning `[1, 2, 3]` builds an impenetrable vertical barrier (`Hounds occupy all 3 rows!`) AND hands the move cleanly to the Hare (`who has NO waiting move at Node 10 — forced onto col 3!`)!',
        followUp: {
          prompt: 'If `1` leaves Column 1 prematurely (`1 → 4`), look at Node `1` (`now empty!`): can the Hare eventually aim through empty top-row `1` to slip left of Hound `3` (`at col 1`) and escape?',
          options: ['No — Node `1` is unreachable', 'Yes — splitting your vertical wall creates top/bottom edge leaks (`especially since Hounds can NEVER retreat back to plug Node 1`!)!'],
          correctIndex: 1,
          correctFeedback: 'Never break the 3-Hound wall prematurely — step `0 → 2` to assemble the complete Column-1 curtain `[1, 2, 3]`!',
        },
        directExplanation:
          'Opening `Hound 0 → 2` places all 3 Hounds across Column 1 (`[1, 2, 3]`), blocking every lane and forcing Hare off Node `10` (`Δc = −1`) cleanly into Hound opposition!',
        discoveredTakeaway: 'Opening Rule: play **`0 → 2`** first (`forming [1, 2, 3] wall`), then advance symmetrically keeping middle Node `5` anchored!',
      },
    },
    {
      id: 'hhn-s3',
      title: '3. Checkpoint: Optimal Outcome of Hare & Hounds',
      body: 'Note what the `max-stall` draw rule in Ch. 21 says vs. accurate Hound trapping.',
      preset: { hounds: [4, 5, 6], hare: 10 },
      socratic: {
        question: 'Under perfect play from `[0, 1, 3]` vs `Hare 10` (remembering repeated vertical Hound moves ≥ 10 can grant Hare an escape rule!), who ALWAYS wins?',
        options: [
          'The Hare always escapes',
          'Always a draw unless Hounds start in Column 2',
          '**The Hounds ALWAYS win** (forcing the Hare into Node `10` boxed by `[7, 8, 9]` or cornered on `7/9` within `≤ 10` non-advancing moves!)',
        ],
        correctIndex: 2,
        correctExplanation:
          'Winning Ways Ch. 21 completely enumerates all states: with perfect play (`holding central diamonds + column-sum Opposition`), the Hounds always cage the Hare cleanly!',
        followUp: {
          prompt: 'Once the Hounds stand aligned on Column 2 (`[4, 5, 6]`) facing the Hare in `[7, 8, 9, 10]`, why can the Hare NEVER slip past Column 2?',
          options: ['Hare cannot move left', 'All 3 lanes of Column 2 are occupied AND connected vertically, sealing the left side completely!'],
          correctIndex: 1,
          correctFeedback: 'Advancing cleanly from Column 1 `[1, 2, 3]` → Column 2 `[4, 5, 6]` → Column 3 `[7, 8, 9]` traps the Hare on Node `10`!',
        },
        directExplanation:
          'Perfect Hound strategy marches intact vertical curtains (`[1,2,3] → [4,5,6] → [7,8,9]`) using middle waiting moves, guaranteeing a forced Hound victory.',
        discoveredTakeaway: 'Control the central diamond (`nodes 2, 5, 8`)! Complete Solution (Ch. 21): **Hounds win** from `[0, 1, 3] vs 10`.',
      },
    },
    {
      id: 'hhn-s4',
      title: '4. Build the Column-1 Wall (`0 → 2`)',
      body: 'Start from `[0, 1, 3], Hare 10`. Choose the classic optimal opening Hound move and play it on the 11-node board!',
      preset: { hounds: [0, 1, 3], hare: 10 },
      acceptAnyValidMove: true,
      taskPrompt: 'Select the unique optimal opening Hound move from `[0, 1, 3]` and play `0 → 2` on the board!',
      targetHint: 'Remember Step 2: move the leftmost Hound at Node `0` onto the empty middle node `2` of Column 1!',
      socratic: {
        question: 'Which opening move from `Hounds [0, 1, 3]` establishes complete Column-1 blockade AND Opposition?',
        options: [
          'Move Hound `3 → 6`',
          'Move **Hound `0 → 2`** (forming `[1, 2, 3]` wall across Column 1!)',
          'Move Hound `1 → 4`',
        ],
        correctIndex: 1,
        correctExplanation:
          '`0 → 2` leaves `[1, 2, 3]`, immediately blocking every path left of Column 1 and forcing the Hare onto Column 3!',
        followUp: {
          prompt: 'Compare `[1, 2, 3]` (`0 → 2`) vs `[0, 3, 4]` (`1 → 4`): in which one are ALL THREE nodes of Column 1 sealed tightly across?',
          options: ['`1 → 4`', '`0 → 2` (`occupying 1, 2, and 3`)!'],
          correctIndex: 1,
          correctFeedback: 'Click Hound at Node `0`, then click Node `2` to close the Column-1 wall!',
        },
        directExplanation:
          'Moving `0 → 2` constructs the full `[1, 2, 3]` vertical blockade, locking the Hare on the right side of the board.',
        discoveredTakeaway: 'First principle in French Military Hunts: close the full vertical column `[1, 2, 3]` before advancing!',
      },
    },
  ],

  'tic-tac-toe-mnk': [
    {
      id: 'mnk-s1',
      title: '1. Why Every `m, n, k`-Game Never Wins for Player 2 (`Strategy-Stealing`)',
      body: 'From `3×3` and `4×4` Tic-Tac-Toe up to `3×3×3` Qubic (`3D`) and `9×9` Go-Moku, Player 1 places `X` first and Player 2 places `O`. Notice an extra mark of your own color can NEVER hurt you!',
      preset: { mnkMode: '4x4' },
      socratic: {
        question: 'How does John Nash & Winning Ways’ **Strategy-Stealing Argument** prove Player 2 can **NEVER** have a guaranteed winning strategy in ANY symmetric `m, n, k`-alignment game (`3×3, 4×4, 9×9, 3D Qubic…`)?',
        options: [
          'If Player 2 had a winning strategy, Player 1 could place an arbitrary dummy `X` on move 1, pretend to be Player 2 (`ignoring that dummy X until the strategy asks for it — then playing anywhere else!`), and win INSTEAD (contradiction!!)!',
          'Because Player 1 gets `1` more move at the very end only on odd boards',
          'Because draws are impossible in Tic-Tac-Toe',
        ],
        correctIndex: 0,
        correctExplanation:
          'Because having an extra `X` on the board NEVER makes completing a line of `k` harder (`monotonic`), Player 1 can steal any hypothetical Player 2 winning strategy cleanly — so **Player 1 always either wins or forces a draw**!',
        followUp: {
          prompt: 'Could having an EXTRA `X` already sitting somewhere on a Go-Moku or Qubic board ever PREVENT `X` from winning when completing a line of length `k`?',
          options: ['Yes — extra marks disqualify lines', 'Never! Extra `X`s only help `X` (`monotonicity`), letting Player 1 steal Player 2’s own strategy!'],
          correctIndex: 1,
          correctFeedback: 'Strategy-Stealing guarantees Player 2 NEVER holds a win in any positional alignment game!',
        },
        directExplanation:
          'By monotonicity + symmetry, Strategy-Stealing guarantees Player 2 can never have a winning strategy in any `m,n,k`-game (outcome is always P1 Win or Draw).',
        discoveredTakeaway: 'Strategy-Stealing Theorem: Any symmetric positional game (`m,n,k`, `Hex`, `Go-Moku`) is NEVER a Player 2 win!',
      },
    },
    {
      id: 'mnk-s2',
      title: '2. Proving `4×4` Tic-Tac-Toe Is Always a Draw (`Pairing Strategy`!)',
      body: 'Even though Player 2 can’t win `4×4`, can Player 1 win `4×4`? NO (`4×4` has 10 winning lines of length 4: 4 rows + 4 cols + 2 diagonals, on 16 squares)! Winning Ways draws a **Pairing Strategy** across those squares.',
      preset: { mnkMode: '4x4' },
      socratic: {
        question: 'What is a **Disjoint Pairing Strategy** proving `4×4` (and any `k ≥ 9` alignment without sufficient density) is a forced **DRAW**?',
        options: [
          'Player 2 just plays diagonally opposite forever',
          'Because `16` is even, Player 1 loses',
          'Partition the board into disjoint pairs `{a_i, b_i}` (`on 4×4`, 8 disjoint pairs — 6 along edges/sides and 2 inner pairs — hit ALL 10 four-cell lines!): whenever Player 1 takes `a_i`, Player 2 immediately takes `b_i`, blocking every winning line!',
        ],
        correctIndex: 2,
        correctExplanation:
          'In fact `4×4` admits an explicit **8-pair** (and Hales–Jewett) covering where every single one of the 10 winning lines contains at least one paired `{a_i, b_i}` (`if X takes a_i, O replies b_i`), guaranteeing O blocks every line!',
        followUp: {
          prompt: 'Suppose every single winning line contains AT LEAST ONE paired set `{a_i, b_i}` (all pairs disjoint!). If Player 1 enters `a_i` and Player 2 ALWAYS replies with its partner `b_i`, can Player 1 EVER own ALL `4` squares of any line?',
          options: ['Yes — diagonals stay open', 'Impossible! Every line contains a partner `b_i` captured by Player 2!'],
          correctIndex: 1,
          correctFeedback: 'Disjoint pairing (`Hales–Jewett`) kills every winning line cleanly in `O(1)` lookup, proving `4×4` (and standard `3×3`, unlike 3D Qubic!) draws!',
        },
        directExplanation:
          'Hales–Jewett Pairing covers all 10 lines of `4×4` with disjoint pairs `{a_i, b_i}`: copying pairs blocks every line simultaneously (`forced Draw`).',
        discoveredTakeaway: 'Disjoint Pair Blocking (`a_i ↔ b_i` covering all lines) proves draws (`4×4`, `3×3`, hypercube `m,n,k` for high `k`) without tree search!',
      },
    },
    {
      id: 'mnk-s3',
      title: '3. Checkpoint: Counting Lines Through Qubic Center `(1, 1, 1)`',
      body: 'Switch to `3×3×3` **Qubic**! Why does Qubic shatter `3×3`’s draw (`and 4×4’s pairing`) into a rapid **Player 1 WIN**?',
      preset: { mnkMode: 'qubic' },
      socratic: {
        question: 'In `3×3×3` Qubic (27 cells total), how many winning `3`-in-a-row lines pass through the **Center Cubelet `(Layer 2 center)`**, and why can’t Player 2 stop it (`unlike 4×4×4 Qubic which took Patashnik’s computer proof`)?',
        options: [
          'Qubic is an automatic draw by pairing',
          'Exactly **`13` winning lines** pass directly through `(1, 1, 1)` (`half of 26 outer directions = 13 lines`), overwhelming Player 2 with simultaneous forks (`and even on 4×4×4, 76 lines beat 64 cells!`)!',
          'Only `4` lines pass through center `(1, 1, 1)`',
        ],
        correctIndex: 1,
        correctExplanation:
          'Look around `(1, 1, 1)` in 3D: there are `3³ − 1 = 26` neighboring outer directions (`±1, 0`), forming **`26 / 2 = 13` lines** through the single center cell! Seizing `(1, 1, 1)` forks endlessly!',
        followUp: {
          prompt: 'Count the directions `(dx, dy, dz)` with `dx, dy, dz ∈ {-1, 0, 1}` not all zero: there are `3×3×3 − 1 = 26` rays coming out of center `(1, 1, 1)`, paired oppositely (`+v` and `-v`) into lines. `26 ÷ 2 = ?`',
          options: ['`6` lines', '**`13` winning lines** through center `(1, 1, 1)`!'],
          correctIndex: 1,
          correctFeedback: '13 lines out of 27 cells (`density > 1/2`!) — Qubic center completely dominates `3×3×3`!',
        },
        directExplanation:
          '`(3³ − 1)/2 = 13` lines cross the `3×3×3` Qubic center `(1, 1, 1)`, preventing pairing draws and guaranteeing Player 1 victory.',
        discoveredTakeaway: '3D Qubic Center `(1,1,1)` sits on **13** lines (`(3³−1)/2`), turning `3×3` draws into instant forks!',
      },
    },
    {
      id: 'mnk-s4',
      title: '4. Seize Qubic’s 13-Line Hub!',
      body: 'Open `3D Qubic` (`3×3×3`). Decide which cell controls maximum winning lines (`13` vs `7` vs `4`), then claim it on the live 3D layers!',
      preset: { mnkMode: 'qubic' },
      acceptAnyValidMove: true,
      taskPrompt: 'Identify the highest-line cell in `3×3×3` Qubic, then claim it on Layer 2!',
      targetHint: 'Look at the middle layer (**Layer 2**) center square `(1, 1, 1)`!',
      socratic: {
        question: 'In `3×3×3` Qubic (`Layers 1, 2, 3`), compare cell line degrees: corner `(0,0,0)` touches `7` lines, edge `(0,1,0)` touches `4`, face-center `(0,1,1)` touches `7`, and **`Layer 2 center (1,1,1)`** touches `13`. Which opening gives Player 1 an overwhelming fork attack?',
        options: [
          'Claim **Layer 2 Center `(1, 1, 1)`** (`13` lines — double every other cell!)',
          'Claim Layer 1 edge center (`4` lines)',
          'Claim Layer 3 corner (`7` lines)',
        ],
        correctIndex: 0,
        correctExplanation:
          'Layer 2 Center `(1, 1, 1)` simultaneously touches 13 winning lines across all 3 planes and diagonals — creating immediate double-threats (`no pairing can stop it`!).',
        followUp: {
          prompt: 'Which of the three stacked 3×3 slices (`Layer 1`, `Layer 2`, `Layer 3`) holds the exact 3D interior center of the cube?',
          options: ['Layer 1 center', 'The middle square of **Layer 2**!'],
          correctIndex: 1,
          correctFeedback: 'Click the center cell of **Layer 2** in the 3D Qubic grid!',
        },
        directExplanation:
          'Opening at `(1, 1, 1)` (center of Layer 2) grabs all 13 central lines at once, making 2nd-player defense impossible in `3×3×3` Qubic.',
        discoveredTakeaway: 'In higher-dimensional `m, n, k`, evaluate vertex line-degree first: `(1, 1, 1)` = `13` lines vs edges `4`!',
      },
    },
  ],

  'hex-and-bridgit': [
    {
      id: 'hx-s1',
      title: '1. Why Hex Can NEVER End in a Draw (`Brouwer Topology`)',
      body: 'In Hex, Blue (`Left–Right`) and Red (`Top–Bottom`) fill an `n × n` diamond of hexagons. Unlike Tic-Tac-Toe (`4×4` draws!), a completely filled Hex board NEVER ties!',
      preset: {},
      socratic: {
        question: 'Imagine filling ALL `n²` hexes arbitrarily with Blue and Red stones (`even randomly!`). Why must EITHER Blue hold a connected West–East path OR Red hold a North–South path (`never both, never neither`)?',
        options: [
          'Because `n × n` has odd area only',
          'Because Blue plays first on `5×5`',
          'Planar hexagon adjacency (`every corner meets 3 hexes, never 4!`) guarantees the boundary tracing curve separating West-Blue from North-Red cannot self-intersect or deadlock — forcing ONE unbroken crossing bridge (`equivalent to Brouwer Fixed-Point Theorem!`)!',
        ],
        correctIndex: 2,
        correctExplanation:
          'Walking between Blue hexes on your left and Red hexes on your right from the NW border corner ALWAYS reaches the SE or SW/NE border without ambiguity (`since 3-way hex junctions never have alternating diagonal crossings!`), guaranteeing NO DRAWS!',
        followUp: {
          prompt: 'Remember why standard square `Tic-Tac-Toe` CAN allow opposite crossings to block each other? At a 4-way corner intersection of a square grid, diagonal Red and Blue pairs cross (`if orthogonal-only`); on a **Hexagon** grid, how many hexagons meet at ANY single corner vertex?',
          options: ['`4` hexagons', 'Only `3` hexagons! You cannot cross two opposite 4-way diagonals (`at least 2 of the 3 share a color`!), preventing stalemate walls!'],
          correctIndex: 1,
          correctFeedback: 'Degree-3 dual corners eliminate diagonal deadlock completely (`David Gale’s Hex Theorem` ≡ Brouwer Fixed-Point Theorem)!',
        },
        directExplanation:
          '3-valent hex vertices ensure boundary-wall tracing from corner NW to opposite edges always yields a unique Blue W–E or Red N–S winner (`zero draws!`).',
        discoveredTakeaway: 'No-Draw Hex Theorem: any filled hex board yields a unique Blue OR Red bridge (`≡ Brouwer Fixed-Point`)!',
      },
    },
    {
      id: 'hx-s2',
      title: '2. Nash’s Existence Proof vs. Oliver Gross’s Bridg-It Solution',
      body: 'Combine Step 1 (`No Draw Possible!`) with Strategy-Stealing (`extra stone never hurts!`). What does that immediately prove about ANY `n × n` Hex board — even `100 × 100`?',
      preset: {},
      socratic: {
        question: 'WHY did John Nash’s proof win renown as a "non-constructive existence" proof for Hex, whereas Oliver Gross gave an **explicit** winning algorithm for **Bridg-It (Gale)**?',
        options: [
          'Player 2 wins Hex on even `n`',
          'No-Draw + Strategy-Stealing proves Player 1 MUST win `n × n` Hex (`even though NO general explicit strategy is known for large n!`!), whereas in Bridg-It the graph splits neatly into two edge-disjoint **spanning trees** allowing explicit pairing!',
          'Both Hex and Bridg-It remain completely unsolved for `n = 5`',
        ],
        correctIndex: 1,
        correctExplanation:
          'Pure existence (`if P2 could win, P1 steals P2’s strategy!`) proves P1 wins ALL `n×n` Hex boards without showing HOW, while **Bridg-It** (`Ch. 22`) admits Shannon’s Matroid Partition into two spanning trees with explicit pairing replies!',
        followUp: {
          prompt: 'Apply Strategy-Stealing cleanly: `Hex` cannot tie, so one player (`P1` or `P2`) MUST have a forced win on `5×5` (or `19×19`). Why can’t it be Player 2?',
          options: ['Because Player 1 has wider borders', 'Because Player 1 could play an extra stone first and steal Player 2’s strategy (`contradiction!`) — forcing **Player 1 Win**!'],
          correctIndex: 1,
          correctFeedback: 'Contradiction via Strategy-Stealing proves Player 1 wins EVERY `n×n` Hex board (no explicit formula needed)!',
        },
        directExplanation:
          'Hex proves Player 1 wins non-constructively (`No Draw + Strategy Stealing`), whereas twin Bridg-It admits an explicit spanning-tree pairing strategy.',
        discoveredTakeaway: '`Hex`: P1 wins constructively up to small `n` (`non-constructive proof for all n!`); `Bridg-It`: explicit edge-pairing win!',
      },
    },
    {
      id: 'hx-s3',
      title: '3. Checkpoint: Virtual Connections (Two-Bridges)',
      body: 'In practical Hex play, learn the #1 tactical building block: the **Two-Bridge** (knight’s-step virtual link).',
      preset: {},
      socratic: {
        question: 'Suppose Blue holds hex `(2, 1)` AND hex `(1, 3)` (`separated by the pair of common empty neighbors (1, 2) and (2, 2)`!). Why are `(2, 1)` and `(1, 3)` ALREADY virtually connected against Red?',
        options: [
          'Because TWO independent shared empty hexes (`a 2-bridge carrier`) link them: if Red blocks `(1, 2)`, Blue immediately claims `(2, 2)` (`connecting them permanently!`)!',
          'Blue can jump over Red hexes',
          'Because they share the same row',
        ],
        correctIndex: 0,
        correctExplanation:
          'Two disjoint empty neighbors `(1,2)` and `(2,2)` form a Pairing Strategy in miniature (`Tweedledum–Tweedledee`): Blue simply takes whichever half of the 2-bridge Red leaves open!',
        followUp: {
          prompt: 'If `(2, 1)` and `(1, 3)` share TWO empty bridge hexes `{(1,2), (2,2)}` and it is Red’s turn, can Red block BOTH `(1, 2)` AND `(2, 2)` in one move?',
          options: ['Yes — playing `(1, 2)` breaks both', 'No — Red only places 1 stone per turn, so Blue always completes the connection through the other bridge cell!'],
          correctIndex: 1,
          correctFeedback: 'Building chains of 2-bridges (`virtual links`) leaps across the board twice as fast as solid lines!',
        },
        directExplanation:
          'Two hexes sharing two common empty neighbors (`knight-step 2-bridge`) form an unbreakable virtual connection: if Red fills one, Blue takes the other.',
        discoveredTakeaway: 'Don’t fill your own 2-bridges (`waste of tempo!`): build `knight-step` 2-bridge skeletons across the board!',
      },
    },
    {
      id: 'hx-s4',
      title: '4. Claim the Strong Opening on `5×5` Hex',
      body: 'Face a clean `5×5` Hex board (`Blue connects Left ↔ Right`). Decide which region yields balanced virtual-bridge pressure toward both borders, then place your opening tile!',
      preset: {},
      acceptAnyValidMove: true,
      taskPrompt: 'Explain why central or obtuse-diagonal openings dominate `5×5` Hex, then place a central Blue hex!',
      targetHint: 'Think: center `(2, 2)` (`or acute/obtuse center`) maximizes distance-2 virtual bridges to BOTH Left and Right borders!',
      socratic: {
        question: 'On an empty `5×5` Hex board (without the swap/pie rule), why does claiming the **exact center hex `(2, 2)`** (or obtuse center neighborhood) beat hiding in an acute corner like `(0, 0)`?',
        options: [
          'Corner `(0, 0)` connects automatically to the opposite corner',
          'Outer borders don’t need virtual bridges',
          'Center `(2, 2)` reaches BOTH Left and Right borders via symmetric `2-bridge` paths (`with equal distance 2 both ways!`), whereas acute corners touch both enemy N/W walls simultaneously!',
        ],
        correctIndex: 2,
        correctExplanation:
          'Claiming `(2, 2)` commands the board’s central crossing paths (`winning 5×5 Hex directly`), projecting 2-bridges toward both West and East simultaneously!',
        followUp: {
          prompt: 'Remember acute corner `(0, 0)` touches BOTH the Left edge (Blue) AND Top edge (Red) directly — easily pinned by Red! Where instead can Blue connect symmetrically toward BOTH Left and Right?',
          options: ['The acute corner `(0, 0)`', 'The exact central hex `(2, 2)`!'],
          correctIndex: 1,
          correctFeedback: 'Click the center hex `(2, 2)` on the `5×5` diamond to launch your crossing!',
        },
        directExplanation:
          'In `5×5` Hex, central `(2, 2)` maximizes symmetrical 2-bridge vectors to West and East borders (`winning immediately without Pie Rule`).',
        discoveredTakeaway: 'Aim for central 2-bridge hubs (`avoid acute corners (0,0)` where Red’s border touches yours)!',
      },
    },
  ],

  phutball: [
    {
      id: 'ph-s1',
      title: '1. Why Shared Men Make Phutball Asymmetric Only by Goals',
      body: 'In Conway’s Philosopher’s Football (**Phutball**), BOTH players control the SAME black Men (`●`) and ONE shared Ball (`⚽`)! Left wants `⚽` to land on/above Row `0`; Right wants Row `10`. Examine `{ball: (5,4), men: [4,4; 2,4; 3,5]}`.',
      preset: { ball: { r: 5, c: 4 }, men: ['4,4', '2,4', '3,5'] },
      socratic: {
        question: 'If you place a black Man at `(3, 4)` (or `(1, 4)`!) to build a highway north toward Row `0`, wait — why is placing a stepping-stone Man at `(3, 4)` **RISKY** unless you also protect the southward jump (`or jump RIGHT NOW`), AND why does Phutball reach **PSPACE-hardness / NP-completeness**?',
        options: [
          'Men remain forever after being jumped',
          'Every black Man placed CAN BE JUMPED IN EITHER DIRECTION (`even diagonally/southward by Right!`!), AND chains can weave across arbitrary orthogonal/diagonal zigzags (`making finding a 1-turn winning jump NP-complete!`)!',
          'Left owns even columns and Right owns odd columns',
        ],
        correctIndex: 1,
        correctExplanation:
          'Because black Men are neutral (`symmetric pieces`) AND a single turn may chain ANY length of 8-way straight jumps removing jumped Men dynamically along the way, even spotting if a 1-move win exists is **NP-complete** (Erik Demaine et al.)!',
        followUp: {
          prompt: 'Look closely at `{ball: (5,4), men: [4,4; 3,5; 2,4]}`: when `⚽` leaps North over `(4, 4)` to `(3, 4)`, notice `(3, 5)` and `(2, 4)` sit right next to `(3, 4)`! Could `⚽` jump from `(3, 4)` BOTH North over `(2, 4)` (`→ (1, 4)`) OR East/SE over `(3, 5)`?!',
          options: ['No — orthogonal moves only', 'YES — any contiguous straight line of Men (`orthogonal or diagonal`) can be jumped cleanly!'],
          correctIndex: 1,
          correctFeedback: 'Neutral 8-way multi-jumps turn simple setups into sprawling goal-line highways — and potential reverse highways for your opponent!',
        },
        directExplanation:
          'Neutral 8-way Men + arbitrary-length chained jumps (`removing each jumped Man`) allow dramatic reverse counter-jumps and make 1-turn mate detection NP-complete.',
        discoveredTakeaway: 'Phutball Paradox: every stone you place builds a step for YOUR jumps **AND** potentially for your opponent’s reverse jumps (`NP-complete` chains)!',
      },
    },
    {
      id: 'ph-s2',
      title: '2. Why Tackling Backwards Blocks Return Chains (`Tackling / Spoiling`)',
      body: 'Examine `{ball: (5,4), men: [4,4; 2,3; 1,3]}` (`ball` at `(5, 4)`, Men leading North-West toward Goal Row `0`). Trace a multi-jump path from `(5, 4)`!',
      preset: { ball: { r: 5, c: 4 }, men: ['4,4', '2,3', '1,3'] },
      socratic: {
        question: 'Look at `[ball (5,4), men (4,4), (2,3), (1,3)]`: Left jumps North `(5,4) → (3,4)` (`removing (4,4)`). Notice `⚽` at `(3, 4)` sits diagonally adjacent to `(2, 3)`! Where does jumping diagonally NW over `(2, 3)` land, and can `⚽` STILL jump `(1, 3)` right after?',
        options: [
          'Jumping `(3,4) → (1,2)` leaves `(1,3)` ONLY side-adjacent (`not jumped!`), and from `(1,2)` a horizontal jump East over `(1,3)` sends `⚽` to `(1,4)` — away from Goal Row 0 (`showing how exact landing parity controls goal scoring`)!',
          'You jump straight from `(5,4)` over `(4,4)`, `(2,3)`, `(1,3)` in one straight jump without stopping',
          'Diagonal jumps aren’t legal in Phutball',
        ],
        correctIndex: 0,
        correctExplanation:
          'Tracing exact landing squares matters enormously! `(5,4)→(3,4)` clears `(4,4)`, `(3,4)→(1,2)` clears `(2,3)` (`leaving (1,3)` sideways — NOT toward Row `0`!). Checking landing coordinates beats wishful thinking!',
        followUp: {
          prompt: 'When `⚽` jumps from `(3, 4)` diagonally over `(2, 3)` along `(-1, -1)` vector, what coordinates does `⚽` land on?',
          options: ['`(0, 3)`', '`(1, 2)` (`(3−2, 4−2) = (1, 2)`) — NOT `(0, 3)`!'],
          correctIndex: 1,
          correctFeedback: 'Jumps always land collinearly (`2 steps` over 1 Man, or `k+1` steps over `k` contiguous Men): `(3,4) → (2,3) → (1,2)`!',
        },
        directExplanation:
          'Collinear straight-line jumping sends `(5,4)→(3,4)` then `(3,4)→(1,2)` — showing why placing `(2,4)` vs `(2,3)` completely shifts whether `(1,3)` leads across Row `0`!',
        discoveredTakeaway: 'Verify exact jump vectors (`Δr, Δc`)! Collinear placement onto `(r_0 − 2k)` decides whether chains score or stall at Row 1.',
      },
    },
    {
      id: 'ph-s3',
      title: '3. Checkpoint: Contiguous Men = ONE Single Leap!',
      body: 'Contrast TWO adjacent Men (`no gap between them`) with two separated Men (`gap of 1 empty square`).',
      preset: { ball: { r: 3, c: 4 }, men: ['2,4', '1,4'] },
      socratic: {
        question: 'Look at `⚽` at `(3, 4)` directly below TWO contiguous stacked Men at **`(2, 4)` AND `(1, 4)`** (`no gap!`). How does `⚽` leap across BOTH in Phutball?',
        options: [
          'Illegal — you can only jump 1 Man at a time (`must have a gap`)',
          'Lands on `(1, 4)` removing `(2, 4)` only',
          'In **ONE SINGLE LEAP** from `(3, 4)` straight over `(2, 4)` AND `(1, 4)` onto **`(0, 4)`** (removing BOTH Men and scoring immediately — you CANNOT stop between adjacent Men!)',
        ],
        correctIndex: 2,
        correctExplanation:
          'Unlike checkers (`which jumps 1 piece per hop`), Phutball leaps an ENTIRE **contiguous line of `1, 2, 3, …` Men** in a single straight jump to the first empty square beyond them!',
        followUp: {
          prompt: 'With contiguous Men stacked at `(2, 4)` and `(1, 4)`, where is the FIRST empty square beyond them straight North from `(3, 4)`?',
          options: ['Square `(1, 4)`', 'Square `(0, 4)` — right on Left’s Goal Row `0`!'],
          correctIndex: 1,
          correctFeedback: 'Leaping `(3, 4) → (0, 4)` jumps BOTH `(2, 4)` and `(1, 4)` at once for an instant goal!',
        },
        directExplanation:
          'A single Phutball jump vaults ALL contiguous Men along an 8-way ray until the very next empty square (`and removes them all!`), scoring `(3,4)→(0,4)` at once.',
        discoveredTakeaway: 'Contiguous chains `(k Men touching)` act as 1 long vault `(k+1 steps)` — don’t forget `k` contiguous Men = 1 single un-interruptible leap!',
      },
    },
    {
      id: 'ph-s4',
      title: '4. Kick Across Goal Row `0` in One Vault!',
      body: 'Face `⚽` at `(3, 4)` with contiguous Men at `(2, 4)` and `(1, 4)`. Explain why Left scores without giving Right a turn, then execute the Jump!',
      preset: { ball: { r: 3, c: 4 }, men: ['2,4', '1,4'] },
      acceptAnyValidMove: true,
      taskPrompt: 'Answer how the double-Man jump scores, then switch to **Jump Ball** and click `(0, 4)`!',
      targetHint: 'Toggle "Jump Ball" mode above the grid, then click `(0, 4)` right above `(1, 4)`!',
      socratic: {
        question: 'Before toggling **Jump Ball**, confirm: when `⚽` at `(3, 4)` leaps both `(2, 4)` and `(1, 4)` onto `(0, 4)`, how many turns does it cost Left?',
        options: [
          'Placing a new Man at `(0, 4)` first is required',
          'Just **ONE turn (`1` jump!)**: vaulting contiguous Men `(2,4), (1,4)` lands directly on Goal Row `0` (`(0, 4)`) and wins immediately!',
          'Two turns (`cannot leap 2 adjacent Men without an empty square`)',
        ],
        correctIndex: 1,
        correctExplanation:
          'Because `(2, 4)` and `(1, 4)` form a solid 2-Man line straight North toward `(0, 4)`, one Jump Ball move vaults cleanly onto Goal Row `0`!',
        followUp: {
          prompt: 'Does Phutball allow vaulting OVER 2 touching Men in a single straight jump, or only 1 Man at a time?',
          options: ['Only 1 Man at a time', 'Any contiguous line of 1, 2, 3+ Men can be jumped cleanly in ONE leap to the first empty square beyond!'],
          correctIndex: 1,
          correctFeedback: 'Switch to **Jump Ball** now and click Goal square `(0, 4)`!',
        },
        directExplanation:
          'Contiguous `(2, 4) + (1, 4)` allows a single Jump Ball move straight from `(3, 4)` to Goal Row `(0, 4)`.',
        discoveredTakeaway: 'When stacking Men, a gap lets you change direction mid-turn (`multi-jump`); no gap launches one straight mega-vault!',
      },
    },
  ],
};
