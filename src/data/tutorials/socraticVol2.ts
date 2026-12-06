import { TutorialStep } from '../../types/game';

export const SOCRATIC_VOL2: Record<string, TutorialStep[]> = {
  'all-the-kings-horses': [
    {
      id: 'kh-s1',
      title: '1. Why Joins End at the Shortest Component',
      body: 'In a Conjunctive Join (All the King’s Horses), you MUST move EVERY active knight one knight-step left/down toward the bottom-left boundary. The moment ANY one knight gets trapped (say at `(0,0)`), whoever holds the turn immediately LOSES!',
      preset: { horses: [{ r: 4, c: 5 }, { r: 3, c: 4 }] },
      socratic: {
        question: 'Suppose Horse A sits 3 moves from getting stuck and Horse B sits 10 moves away. Why does the winner want to END the game on an ODD number of turns, while the loser tries to DRAG IT OUT on EVEN?',
        options: [
          'You add their remoteness scores (`R(A) + R(B)`)',
          'You take the maximum (`max_i R(H_i)`)',
          'Play ends at the first 0',
        ],
        correctIndex: 2,
        correctExplanation:
          'Unlike disjunctive sums (where components finish independently), a Conjunctive Join ends the instant ANY single horse hits 0 moves! The winner speeds up to an odd finish; the loser stalls on even squares.',
        followUp: {
          prompt: 'When Horse A has NO legal knight moves left (`R(A) = 0`), can the player on turn still win by moving Horse B?',
          options: ['Yes — play continues with Horse B', 'NO — you must move ALL horses every turn'],
          correctIndex: 1,
          correctFeedback: 'Because one frozen horse ends everything, the overall Join remoteness is constrained by the SMALLEST (`min`) remoteness!',
        },
        directExplanation:
          'In Conjunctive Joins, play stops when the fastest component runs out, so `R(Join) = min_i R(H_i)` — Player 1 wins iff `min R(H_i)` is odd.',
        discoveredTakeaway: 'Conjunctive Join Rule: `R(Join) = min_i R(G_i)` (win iff minimum remoteness is ODD!).',
      },
    },
    {
      id: 'kh-s2',
      title: '2. Computing Knight Remoteness Backward From `(0, 0)`',
      body: 'Check `(3, 3)` on the board: legal knight steps go closer to the axes (`(r−2, c±1)` or `(r±1, c−2)`). Any square stuck at the `(0..1, 0..1)` corner has remoteness `R = 0`.',
      preset: { horses: [{ r: 3, c: 3 }, { r: 3, c: 4 }] },
      socratic: {
        question: 'How does Steinhaus’s backward formula compute `R(x)` for a winning square (having moves to EVEN squares) vs. a losing square (moves ONLY to ODD squares)?',
        options: [
          'XOR all child remotenesses together',
          'Win (`odd`)',
          'Always take `1 + min(all children)`',
        ],
        correctIndex: 1,
        correctExplanation:
          'Winners race to finish (`1 + min even`), while losers stall (`1 + max odd`). For `(3, 3)`, targets reach `R = 1` and `(1, 4), (4, 1)` have `R = 2` (even!), giving `R(3, 3) = 1 + 2 = 3` (odd)!',
        followUp: {
          prompt: 'Suppose a winning position can reach an opponent loss at `R = 2` OR another loss at `R = 6`. Which move finishes earliest under optimal play?',
          options: ['Move to `R = 6`', 'Move to `R = 2`'],
          correctIndex: 1,
          correctFeedback: 'Winners pick `min(even)` (`+1`), and losers pick `max(odd)` (`+1`)!',
        },
        directExplanation:
          'Steinhaus Remoteness: `R = 1 + min(even targets)` if an even target exists; otherwise `R = 1 + max(odd targets)`.',
        postCheck: {
          prompt: 'If a position can move to targets with remotenesses R = 2, R = 4, and R = 5, what is its Steinhaus remoteness R?',
          numeric: { answer: 3 },
          explanation: 'Even targets exist ({2, 4}), so it is a winning N-position choosing the fastest even target: 1 + min(2, 4) = 3.',
        },
        discoveredTakeaway: 'Odd `R` = N-position (aim for `1 + min even`);  Even `R` = P-position (stall with `1 + max odd`).',
      },
    },
    {
      id: 'kh-s3',
      title: '3. Checkpoint: Minimum of Two Knights',
      body: 'Evaluate a 2-horse Conjunctive Join from remoteness values.',
      preset: { horses: [{ r: 4, c: 5 }, { r: 3, c: 4 }] },
      socratic: {
        question: 'At `[(4, 5), (3, 4)]`, Horse 1 sits on `R = 4` (even — all targets `R = 3`) and Horse 2 sits on `R = 3` (odd — can jump to `(1, 5): R = 2`). What is `R(Join)`, and who wins?',
        options: [
          '`min(4, 3) = 3` (ODD!)',
          '`4 ⊕ 3 = 7`',
          '`min(4, 3) = 3` means Player 2 wins',
        ],
        correctIndex: 0,
        correctExplanation:
          'Even though Horse 1 alone sits on an EVEN (`R=4`) square, Horse 2 can drop to `R = 2` EVEN, dragging the Join minimum down to `2` (`P`-position for Opponent)!',
        followUp: {
          prompt: 'When Player 1 moves ALL horses simultaneously (`(4,5) → R=3` and `(3,4) → (1,5)` with `R=2`), what is `min(3, 2)` handed to Player 2?',
          options: ['`3`', '`2`'],
          correctIndex: 1,
          correctFeedback: 'One horse landing on an EVEN `R = 2` makes `min(3, 2) = 2` even, sealing Player 1’s win!',
        },
        directExplanation:
          'Sure enough, landing Horse 2 on `(1, 5)` drops `min(3, 2) = 2` (even) while keeping every horse at `≥ 2`, guaranteeing Player 1 wins on the fastest clock.',
        discoveredTakeaway: 'To win a Conjunctive Join from odd `min`, drop `min(next R)` to EVEN (put a horse on even `2k` with no other horse on a smaller odd `< 2k`)!',
      },
    },
    {
      id: 'kh-s4',
      title: '4. Execute the Fast-Kill Join on `[(3,3), (3,4)]`',
      body: 'Here both knights sit on `R = 3` (`min(3, 3) = 3` odd!), and BOTH knights have an `R = 2` EVEN target square (`(1, 4)` or `(4, 1)` from `(3,3)`, and `(1, 5)` from `(3,4)`)!',
      preset: { horses: [{ r: 3, c: 3 }, { r: 3, c: 4 }] },
      requireOptimalMove: true,
      taskPrompt: 'Move BOTH horses together so at least one lands on an `R = 2` (EVEN) square!',
      targetHint: 'For `(3,3)`, `(1,4)` and `(4,1)` have `R = 2`. For `(3,4)`, `(1,5)` has `R = 2` (`(1,3)` and `(2,2)` have `R = 1` odd!).',
      socratic: {
        question: 'Select destinations for both knights and commit your winning Join move.',
        correctExplanation:
          'Steering either knight onto its `R = 2` square drops the new Join minimum to `2` (EVEN!), guaranteeing Player 1 wins in at most 2 more moves!',
        followUp: {
          prompt: 'Both horses landed on ODD remoteness squares (`R = 1` or `R = 3`), handing Player 2 an odd minimum to win! Check `(3, 3)`’s moves: `(1,2)` and `(2,1)` reach `(0,0)` in 1 jump (`R=1`), whereas `(1,4)` and `(4,1)` have `R = ?`',
          options: ['`R = 2`', '`R = 1`'],
          correctIndex: 0,
          correctFeedback: 'Land at least one knight on `(1,4)`, `(4,1)`, or `(1,5)` so `min(next R)` is EVEN (`2`)!',
        },
        directExplanation:
          'Landing either Horse 1 on `(1,4)/(4,1)` (`R=2`) or Horse 2 on `(1,5)` (`R=2`) makes `minNextRem = 2` even, securing victory.',
        discoveredTakeaway: 'Never jump onto `R = 1` unless you ALREADY hit `0` — you only hand the opponent an immediate 1-step win!',
      },
    },
  ],

  eatcake: [
    {
      id: 'ec-s1',
      title: '1. Why Bynum’s `1×1` Differs From Cutcake',
      body: 'In Eatcake (Bynum’s Game), instead of slicing between squares, Left EATS an entire vertical column and Right EATS an entire horizontal row! Check `1×1`, `2×1`, and `1×2`.',
      preset: { cakes: [{ id: 'c1', w: 2, h: 2 }] },
      socratic: {
        question: 'Notice `1×1` lets either Left (eat 1 col) or Right (eat 1 row) finish it to `0`, so `1×1 = *`. Now evaluate `1×2` (1 col, 2 rows): Left eats the sole column (`→ 0`), while Right eats 1 row (`→ 1×1 = *`). What game value is `{0 | *}`?',
        options: [
          '`1×2 = {0 | *} = ↑`',
          '`1×2 = −1` (same as Cutcake)',
          '`1×2 = 0`',
        ],
        correctIndex: 0,
        correctExplanation:
          'Because eating the single row of `1×2` leaves `1×1 = *` while Left clears `1×2` in one bite (`→ 0`), `1×2 = {0 | *} = ↑` (> 0, an infinitesimal win for Left)! Symmetrically `2×1 = {* | 0} = ↓` (< 0 for Right)!',
        followUp: {
          prompt: 'When Right eats 1 row off a tall `1×2` strip in Eatcake, what piece stays on the table?',
          options: ['A single `1×1` square', 'Two separate `1×1` crumbs (`0`)'],
          correctIndex: 0,
          correctFeedback: 'Since `1×1 = *`, `{0 | *} = ↑` — the exact opposite direction of Cutcake!',
        },
        directExplanation:
          'In Eatcake, `1×1 = *`, making `1×2 = {0 | *} = ↑` (> 0 for Left) and `2×1 = {* | 0} = ↓` (< 0 for Right).',
        discoveredTakeaway: 'Bynum’s Eatcake reversals: `1×1 = *`, `1×2 = ↑ > 0`, `2×1 = ↓ < 0`!',
      },
    },
    {
      id: 'ec-s2',
      title: '2. Why Center Bites on `3×2` Create `+2↑`!',
      body: 'Examine the `3×2` rectangle (`w = 3, h = 2`). Left has two distinct vertical bites: an EDGE column (`→ 2×2`) or the MIDDLE column (`→ 1×2 + 1×2`).',
      preset: { cakes: [{ id: 'c1', w: 3, h: 2 }] },
      socratic: {
        question: 'Earlier you found `1×2 = ↑` and `2×2 = *` (symmetric N-pos!). Compare Left’s two bites on `3×2`: eating an edge column leaves `2×2 = *`, while eating the CENTER column splits `3×2` into two `1×2`s. What is `1×2 + 1×2`?',
        options: [
          '`−2` (terrible for Left)',
          '`0`',
          '`↑ + ↑ = 2↑ > 0`',
        ],
        correctIndex: 2,
        correctExplanation:
          'Center column splits `3×2 → 1×2 + 1×2 = 2↑ > 0` (Right loses moving next!), whereas eating an edge column leaves `2×2 = *` where Right immediately steals `* → 0`? Actually Right on `2×2` reduces to `2×1 = ↓` (losing!) or wait: `2×2` IS `*` (`N`-pos — Right wins `*`!)!!',
        followUp: {
          prompt: 'On `2×2` (`*`), Right plays 1st and wins (`2×2` is symmetric with `1×1`’s parity: Right eats a row → `2×1 = ↓ < 0`, so Right wins!). Compare leaving `2×2` vs leaving `↑ + ↑ = 2↑ > 0`:',
          options: ['Leave `2↑` by eating the CENTER column (`2`) of `3×2`!', 'Eat an edge column to leave `2×2`'],
          correctIndex: 0,
          correctFeedback: 'Unlike Cutcake where middle cuts hurt, eating the middle column of `3×2` splits into winning `2↑`!',
        },
        directExplanation:
          'In `3×2` Eatcake, eating the middle column produces `1×2 + 1×2 = 2↑ > 0` (strictly positive Left win!), whereas eating an edge leaves `2×2 = *` (Right wins).',
        discoveredTakeaway: '`3×2` Eatcake = `{2↑ | *} > 0`: Left wins by splitting into `2↑` (`1×2 + 1×2`)!',
      },
    },
    {
      id: 'ec-s3',
      title: '3. Checkpoint: Square Symmetry in Eatcake',
      body: 'Analyze general `n×n` square cakes under Bynum’s Eatcake rules.',
      preset: { cakes: [{ id: 'c1', w: 2, h: 2 }] },
      socratic: {
        question: 'Why does ANY single square `n×n` cake (`1×1`, `2×2`, `3×3`…) equal a fuzzy N-position (next player wins) rather than `0`?',
        options: [
          'Because `2×2 = 0`',
          'By symmetry `G = −G`, yet unlike `0`, each first move improves that player’s position',
          'Because `n×n` is always strictly `> 0` for Left',
        ],
        correctIndex: 1,
        correctExplanation:
          'Left moving first on `2×2` eats a column to `1×2 = ↑ > 0`, and Right eats a row to `2×1 = ↓ < 0`! Because `{↑ | ↓} = *` (`> 0` on Left, `< 0` on Right), the FIRST player wins every small `n×n` square!',
        followUp: {
          prompt: 'When Left eats 1 column off `2×2`, leaving `1×2 = ↑ > 0`, who wins `↑` under optimal play regardless of turn?',
          options: ['Left', 'Right'],
          correctIndex: 0,
          correctFeedback: 'Because `{↑ | ↓} = *` has positive Left move `↑` and negative Right move `↓`, `2×2` is a crisp N-position!',
        },
        directExplanation:
          'On `2×2`, Left enters `↑ > 0` and Right enters `↓ < 0`, simplifying `{↑ | ↓} = *` (first player win for `1×1, 2×2, 3×3`).',
        discoveredTakeaway: '`{↑ | ↓} = *` (`2×2` Eatcake) — first player wins small squares!',
      },
    },
    {
      id: 'ec-s4',
      title: '4. Split `3×2` Into `2↑`!',
      body: 'Demonstrate your analysis on the `3×2` Eatcake board!',
      preset: { cakes: [{ id: 'c1', w: 3, h: 2 }] },
      acceptAnyValidMove: true,
      taskPrompt: 'First choose the optimal column on `3×2`, then eat it on the board!',
      targetHint: 'Remember Step 2: compare `2×2 = *` against `1×2 + 1×2 = 2↑ > 0`!',
      socratic: {
        question: 'Which vertical column of `3×2` guarantees Left a `2↑ > 0` win?',
        options: [
          'Column 2 (the middle column), creating `1×2 + 1×2 = 2↑`!',
          'Column 1 or Column 3 (the outer columns, leaving `2×2 = *`)',
          'Any column gives `*0`',
        ],
        correctIndex: 0,
        correctExplanation:
          'Eating Column 2 creates two identical `1×2` strips worth `↑ + ↑ = 2↑ > 0`! Notice the AI wins `2×2 = *` immediately if you eat Column 1 or 3 instead!',
        followUp: {
          prompt: 'Re-check what stays after eating Column 1 (`2×2`) vs. Column 2 (`1×2 + 1×2`): remember `2×2 = *` lets Right win on the very next turn! Which bite avoids handing Right `*`?',
          options: ['Column 2', 'Column 3'],
          correctIndex: 0,
          correctFeedback: 'Now click Column 2 to split `3×2` cleanly into `1×2 + 1×2`!',
        },
        directExplanation:
          'Middle Column 2 turns `3×2` into `1×2 + 1×2 = 2↑ > 0`, whereas edge Columns 1 and 3 leave `2×2 = *` (Right wins).',
        discoveredTakeaway: 'Compute `↑` fractions carefully: eating middle columns can flip a loss (`*`) into a crisp infinitesimal win (`2↑`)!',
      },
    },
  ],

  'moores-nim': [
    {
      id: 'mn-s1',
      title: '1. Generalizing Bouton’s Binary Columns Beyond `k = 1`',
      body: 'In Moore’s Nim_k, a player may remove ≥ 1 counters from UP TO `k` heaps simultaneously. Examine `[3, 3, 3]` when `k = 2` (`max 2 heaps`).',
      preset: { heaps: [3, 3, 3], mooreK: 2 },
      socratic: {
        question: 'In `[3, 3, 3]` with `k = 2`, why does Player 2 ALWAYS win even though `3 ⊕ 3 ⊕ 3 = 3 ≠ 0` in ordinary Nim (`k = 1`)?',
        options: [
          'Odd numbers of equal heaps always cancel regardless of `k`',
          'Moore’s Nim is always won by Player 1',
          'Each bit column sums to `0 (mod k+1)`',
        ],
        correctIndex: 2,
        correctExplanation:
          'E. H. Moore’s Theorem: write every heap in binary, and add each bit column **without carry modulo `(k + 1)`**! A state is a P-position iff EVERY bit column sum `≡ 0 (mod k + 1)`!',
        followUp: {
          prompt: 'Suppose Player 1 takes all `3` from TWO heaps of `[3, 3, 3]` (allowed since `k = 2`), leaving `[3]` for Player 2 to win immediately. What if Player 1 instead reduces only ONE heap `[3, 3, 3] → [1, 3, 3]`?',
          options: ['Player 2 takes 2 from both 3s', 'Player 2 clears every remaining heap'],
          correctIndex: 0,
          correctFeedback: 'Leaving `[1, 1, 1]` when `k = 2` lets your opponent grab the third `1` after you take 1 or 2 — 3 identical copies (`mod k+1 = 3`) always cancel!',
        },
        directExplanation:
          'Moore’s Theorem (`Nim_k`): add binary columns mod `(k + 1)`. Every column sum `≡ 0 (mod 3)` proves `[3, 3, 3]` is a P-position for `k = 2`.',
        discoveredTakeaway: 'Moore’s `Nim_k` Rule: P-position iff EVERY binary bit column sums to `0 (mod k + 1)`!',
      },
    },
    {
      id: 'mn-s2',
      title: '2. Why Binary Carries Never Happen Between Columns',
      body: 'Check `[3, 5, 6, 4]` with `k = 2` (`mod 3`). Write in binary: `3 = 011`, `5 = 101`, `6 = 110`, `4 = 100`.',
      preset: { heaps: [3, 5, 6, 4], mooreK: 2 },
      socratic: {
        question: 'Sum each binary column of `[3 (011), 5 (101), 6 (110), 4 (100)]` WITHOUT carrying: what are the three column sums `(4s, 2s, 1s)` modulo 3?',
        options: [
          '`[1, 2, 0] mod 3`',
          '`4s = 3 ≡ 0`, `2s = 2`, `1s = 2` → `[0, 2, 2] mod 3`',
          '`[0, 0, 0] mod 3`',
        ],
        correctIndex: 1,
        correctExplanation:
          'Three heaps (`5, 6, 4`) have bit `4` (`3 ≡ 0 mod 3`); two heaps (`3, 6`) have bit `2` (`2`); two heaps (`3, 5`) have bit `1` (`2`). Only `[0, 0, 0] mod 3` is a P-position!',
        followUp: {
          prompt: 'Count how many of `{3 (011), 5 (101), 6 (110), 4 (100)}` have `1` in the `4s` column, `2s` column, and `1s` column:',
          options: ['`4s`', '`4s`: 2 heaps'],
          correctIndex: 0,
          correctFeedback: 'Mod 3, `3 ≡ 0`, `2 ≡ 2`, `2 ≡ 2` — we need to adjust at most 2 heaps so ALL three columns become divisible by 3!',
        },
        directExplanation:
          'Column sums for `[3, 5, 6, 4]` are `4s: 3≡0`, `2s: 2≡2`, `1s: 2≡2 (mod 3)`, so the board is winning (`N`).',
        discoveredTakeaway: 'Write heaps vertically in binary; check each column sum independently mod `(k + 1)`!',
      },
    },
    {
      id: 'mn-s3',
      title: '3. Checkpoint: Recognizing `Nim_2` P-Positions',
      body: 'Test your mod-3 bit checker across three sample boards for `k = 2`.',
      preset: { heaps: [3, 3, 3], mooreK: 2 },
      socratic: {
        question: 'Which of these heap sets is a `P`-position in Moore’s `Nim_2` (`k = 2`)?',
        options: [
          '`[1, 5, 5, 4]`',
          '`[1, 2, 3]` (`col sums = (0, 2, 2) mod 3`)',
          '`[2, 4, 6]` (`col sums = (2, 2, 0) mod 3`)',
        ],
        correctIndex: 0,
        correctExplanation:
          'Look at `[1, 5, 5, 4]`: `1+5+5` hits the `1`s bit `3` times (`≡0`), `2`s bit `0` times (`≡0`), and `5+5+4` hits the `4`s bit `3` times (`≡0 mod 3`)!',
        followUp: {
          prompt: 'Test `[1, 2, 3]` in binary (`01, 10, 11`): how many `1`s are in the `2`s column and `1`s column?',
          options: ['Two `2`s and two `1`s', 'Three `1`s'],
          correctIndex: 0,
          correctFeedback: '`[1, 2, 3]` sums to `0 mod 2` (ordinary Nim) — NOT `0 mod 3` (`Moore k=2`)!',
        },
        directExplanation:
          '`[1, 5, 5, 4]` has bit sums `4s: 3`, `2s: 0`, `1s: 3` — every column divisible by `3`.',
        discoveredTakeaway: 'For `k = 2`, every power of 2 must occur `0, 3, 6…` times (`≠ 2`!)',
      },
    },
    {
      id: 'mn-nim1-vs-nim2',
      title: '4. Why Normal Nim Zero `[1, 2, 3]` Breaks Under `Nim_2`',
      body: 'Every ordinary Nim P-position satisfies `XOR = 0`. Does an ordinary Nim zero automatically stay a loss when players can touch `k = 2` heaps? Test `[1, 2, 3]` (`01, 10, 11` in binary).',
      preset: { heaps: [1, 2, 3], mooreK: 2 },
      socratic: {
        question: 'For `[1, 2, 3]`, `1 ⊕ 2 ⊕ 3 = 0` (`Nim_1` P-position). What happens under Moore’s `Nim_2` (`k = 2`)?',
        options: [
          'Still a P-position because `1 ⊕ 2 ⊕ 3 = 0`',
          'P1 wins via `[1, 1, 1]`',
          'P1 must empty both `2` and `3` to win',
        ],
        correctIndex: 1,
        correctExplanation:
          'In `[1, 2, 3]`, binary columns sum to `(2, 2)`, which is NOT `≡ (0, 0) (mod 3)`! Because `k = 2` lets Player 1 shrink BOTH `2 → 1` and `3 → 1` on one turn, Player 1 reaches `[1, 1, 1]` (`1`-bit sum `3 ≡ 0 mod 3`) and guarantees the win!',
        followUp: {
          prompt: 'Which two-heap move in `Nim_2` reduces `[1, 2, 3]` (`1`s sum `2`, `2`s sum `2`) to bit columns divisible by `3`?',
          options: ['`[1, 1, 1]`', 'Only `[1, 2, 1]` works'],
          correctIndex: 0,
          correctFeedback: 'Reducing both `2 → 1` and `3 → 1` drops the `2`s column to `0` and boosts the `1`s column to `3` (`≡ 0 mod 3`)!',
        },
        directExplanation:
          '`[1, 2, 3]` is a `Nim_1` P-position (`2`s and `1`s sums are `2 ≡ 0 mod 2`), yet an `N`-position in `Nim_2` because `2 ≢ 0 (mod 3)`: reducing both `2` and `3` to `1` reaches `[1, 1, 1]` (`0 mod 3`).',
        discoveredTakeaway: 'Equal bit pairs (`count = 2`) cancel in `Nim_1`, whereas `Nim_2` needs triples (`count ≡ 0 mod 3`)!',
      },
    },
    {
      id: 'mn-s4',
      title: '5. Find the Unique `k = 2` Move on `[3, 5, 6, 4]`',
      body: 'From `[3, 5, 6, 4]` (bit sums `[0, 2, 2] mod 3`), you may change AT MOST 2 HEAPS to hit `[0, 0, 0] mod 3`!',
      preset: { heaps: [3, 5, 6, 4], mooreK: 2 },
      requireOptimalMove: true,
      taskPrompt: 'Select reductions on 2 heaps in `[3, 5, 6, 4]` and commit the unique `Nim_2` winning move!',
      targetHint: 'Look at Step 3: how can changing AT MOST 2 heaps turn `[3, 5, 6, 4]` into `[1, 5, 5, 4]`?',
      socratic: {
        question: 'Commit the unique base-3 P-position move on `[3, 5, 6, 4]`.',
        correctExplanation:
          'Taking `2` from Heap #1 (`3 → 1`) and `1` from Heap #3 (`6 → 5`) reaches `[1, 5, 5, 4]`, making every bit column sum to `3 ≡ 0 (mod 3)`!',
        followUp: {
          prompt: 'That left a non-zero base-3 bit sum! Compare `[3, 5, 6, 4]` with our verified P-position `[1, 5, 5, 4]` from Step 3 — which two heaps changed?',
          options: ['Only Heap #4 (`4 → 0`)', 'Heap #1 (`3 → 1`, taking `2`) AND Heap #3'],
          correctIndex: 1,
          correctFeedback: 'Select `-2` on Heap #1 (`→ 1`) and `-1` on Heap #3 (`→ 5`), then commit!',
        },
        directExplanation:
          'Reducing `3 → 1` and `6 → 5` in one turn hits `[1, 5, 5, 4]` with all binary column sums divisible by `3`.',
        discoveredTakeaway: 'Zero highest differing bit mod `(k + 1)` downwards, adjusting ≤ `k` heaps in lower bits (turning `0→1` inside reduced heaps!).',
      },
    },
  ],

  'selective-unions': [
    {
      id: 'su-s1',
      title: '1. Disjunctive vs. Conjunctive vs. Selective Rules',
      body: 'In a Selective Union (`G₁ ∨ G₂ ∨ G₃`), you choose ANY non-empty subset of active components (1, 2, or all 3!) and move in each one simultaneously.',
      preset: { exprs: ['{3 | -1}', '{2 | -2}', '{1 | 0}'] },
      socratic: {
        question: 'When does a Selective Union of components finally TERMINATE with a player losing?',
        options: [
          'Only when ALL components run out of moves',
          'As soon as ANY ONE component finishes (like Conjunctive Join)',
          'Only when components are equal numbers',
        ],
        correctIndex: 0,
        correctExplanation:
          'Unlike a Conjunctive Join (`min` remoteness), you can nurse a slow component at `1` step at a time while racing others — so survival follows longest length / Suspense Numbers!',
        followUp: {
          prompt: 'Suppose Components 1 and 2 have 0 Left moves left, while Component 3 (`1`) still gives Left 1 move. Does Left lose or play in Component 3?',
          options: ['Left loses immediately', 'Left plays in the subset `{Component 3}` and continues!'],
          correctIndex: 1,
          correctFeedback: 'Any non-empty subset `≥ 1` is legal, so Left survives until ALL components run dry!',
        },
        directExplanation:
          'Selective Unions end only when all components simultaneously run out of moves; Conway (Ch. 10) solves them via Suspense Numbers and Overheating.',
        discoveredTakeaway: 'Disjunctive = `1` component; Conjunctive = ALL (`min`); Selective = ANY subset ≥ `1` (`Suspense`)!',
      },
    },
    {
      id: 'su-s2',
      title: '2. Why Hot Switches Behave Differently Under Selective Unions',
      body: 'Examine `{3 | −1} + {2 | −2} + {1 | 0}`. In a disjunctive sum (`Hot Switches`), Right steals whichever component you leave behind.',
      preset: { exprs: ['{3 | -1}', '{2 | -2}', '{1 | 0}'] },
      socratic: {
        question: 'In a Selective Union `{3 | −1} ∨ {2 | −2} ∨ {1 | 0}`, if Left simultaneously locks ALL three open switches onto their Left options (`3`, `2`, `1`), why can Right no longer turn `{3 | −1}` negative (`−1`)?',
        options: [
          'You add numbers at the end and highest score wins',
          'Converting switches to positive integers loses the game',
          'Because a Selective Union allows sweeping multiple active switches in one turn',
        ],
        correctIndex: 2,
        correctExplanation:
          'Under normal-play Selective Union, moving simultaneously from `{3 | −1} → 3`, `{2 | −2} → 2`, and `{1 | 0} → 1` leaves pure `[3, 2, 1]`, where Right has zero moves anywhere and loses immediately!',
        followUp: {
          prompt: 'Once Left simultaneously grabs `3`, `2`, and `1` across `{3 | −1} ∨ {2 | −2} ∨ {1 | 0}`, how many legal Right moves exist in `3`, `2`, or `1`?',
          options: ['Right has 6 moves', 'ZERO'],
          correctIndex: 1,
          correctFeedback: 'Locking EVERY active component onto positive integers `[3, 2, 1]` gives Right 0 legal moves!',
        },
        directExplanation:
          'Because a Selective Union allows sweeping multiple components at once, Left can freeze all non-number switches into positive numbers simultaneously, winning instantly!',
        discoveredTakeaway: 'Unlike Disjunctive Sums (where you only snatch 1 hot switch per turn), Selective Unions let you sweep ALL open switches at once!',
      },
    },
    {
      id: 'su-s3',
      title: '3. Checkpoint: Selective Parity Delay (Stalling With Cold Numbers)',
      body: 'Once components ARE cold integers (like `1` vs `−2`), remember you don’t HAVE to spend all numbers at once.',
      preset: { exprs: ['{2 | 0}', '{1 | 0}', '1'] },
      socratic: {
        question: 'Suppose Left holds pure positive integers `[3, 2, 1]` against Right’s negative integer `−4` elsewhere. Should Left step `[3, 2, 1]` down 1-component-at-a-time or all 3 simultaneously?',
        options: [
          'Both last the exact same number of turns (`max = 3`)',
          'Step ONLY ONE cold component per turn',
          'Always move in all three components simultaneously to finish fastest',
        ],
        correctIndex: 1,
        correctExplanation:
          'In Selective Union, moving in ALL 3 wastes all heights down to `max(3,2,1) = 3` turns (`< 4` turns, losing to `−4`!), whereas moving in JUST ONE component stretches 6 full turns (`6 > 4`), winning easily!',
        followUp: {
          prompt: 'How many turns can Left stretch `[3, 2, 1]` out if Left reduces ONLY ONE number by 1 each turn vs. all three by 1 every turn?',
          options: ['Both last `3` turns', '`6` turns (moving 1-by-1) vs. only `3` turns'],
          correctIndex: 1,
          correctFeedback: 'To stretch survival against an opponent’s negative integer (`−4`), move in ONE cold component per turn; to kill an opponent’s switches, sweep them all!',
        },
        directExplanation:
          'In Selective Unions you delay by stepping ONE cold component per turn (`Σ` turns) while rushing hot switches together.',
        discoveredTakeaway: 'Sweep switches together to deny opponent options; stretch pure numbers one-at-a-time (`Sum > Max`)!',
      },
    },
    {
      id: 'su-s4',
      title: '4. Sweep `{2 | 0} ∨ {1 | 0} ∨ 1`',
      body: 'Apply your insight on `{2 | 0} ∨ {1 | 0} ∨ 1`: notice `{2 | 0}` and `{1 | 0}` STILL let Right move (`→ 0`) if left alone, whereas `2`, `1`, and `1` give Right ZERO moves!',
      preset: { exprs: ['{2 | 0}', '{1 | 0}', '1'] },
      acceptAnyValidMove: true,
      taskPrompt: 'First answer which move subset wins instantly, then execute it on the board!',
      targetHint: 'Remember Step 2: if you seize BOTH `{2 | 0} → 2` AND `{1 | 0} → 1` on the same turn (leaving `1` untouched!), what moves remain for Right?',
      socratic: {
        question: 'Which Selective Union move leaves Right with ZERO legal moves immediately?',
        options: [
          'Select `{2 | 0} → 2` AND `{1 | 0} → 1` simultaneously',
          'Move only in `1 → 0`',
          'Select `{2 | 0} → 2` alone (leaving `{1 | 0}` open for Right)',
        ],
        correctIndex: 0,
        correctExplanation:
          'Closing both switches into `[2, 1, 1]` simultaneously leaves Right zero moves in ALL 3 components, winning on the spot!',
        followUp: {
          prompt: 'Look at `[ {2 | 0}, {1 | 0}, 1 ]`: if Left only moves in ONE component (leaving `{1 | 0}` untouched), can Right move `{1 | 0} → 0` on the next turn?',
          options: ['No — Right can never touch `{1 | 0}`', 'Yes'],
          correctIndex: 1,
          correctFeedback: 'Pick BOTH `→ 2` and `→ 1`, then click Commit Selective Union Move!',
        },
        directExplanation:
          'Sweeping `{2|0} → 2` and `{1|0} → 1` together turns the entire union into positive `[2, 1, 1]`, giving Right zero legal moves.',
        discoveredTakeaway: 'Win Selective Unions of switches by capturing every open switch simultaneously!',
      },
    },
  ],

  'infinite-hackenbush': [
    {
      id: 'ih-s1',
      title: '1. Understanding `ON`, `OFF`, and `OVER` (`loopy-stalk`)',
      body: 'Look at the Carousel (`loopy-stalk`): Left has a grounded Blue stalk (`g1–a`) topped by a **RED SELF-LOOP** (`a → a`), PLUS a spare grounded Blue–Red stalk (`g2–c–d`)!\n\nLoopy values: `ON = {ON | }` (+∞) means Left can move forever, `OFF = { | OFF}` (−∞) means Right can move forever, and `OVER = {0 | OVER}` is a positive infinitesimal.',
      preset: { presetId: 'loopy-stalk' },
      socratic: {
        question: 'Consider the grounded Blue stalk `g1–a` supporting a Red self-loop at node `a`: Right could chop that Red self-loop back to the same position forever. How does Left terminate the infinite Red loop?',
        options: [
          'Self-loops can never be disconnected from the ground',
          'Chopping the Red loop drops `g1–a`',
          'Left chopping the Blue ground base `g1–a` drops node `a` AND its Red loop straight to `0`!',
        ],
        correctIndex: 2,
        correctExplanation:
          'Even if a subgraph has infinitely many self-loop moves (`OFF`), chopping its finite supporting stalk `g1–a` crashes the entire loop down to `0` in a single move!',
        followUp: {
          prompt: 'Look closely at what supports node `a` (carrying the Red loop) to the ground `g1`:',
          options: ['A Red base edge', 'The grounded BLUE edge `g1–a`'],
          correctIndex: 1,
          correctFeedback: 'Cutting a base stalk immediately terminates everything hanging above it — even infinite loops!',
        },
        directExplanation:
          'Because the Red loop at `a` rests strictly on Left’s Blue stem `g1–a`, Left controls the off-switch (`{0 | …}`) and can sever the loop anytime.',
        discoveredTakeaway: 'Support beats height: even an endlessly looping position falls instantly if its ground bridge is enemy-chopped!',
      },
    },
    {
      id: 'ih-s2',
      title: '2. What Value Is `{0 | OVER}` (Conway’s Sidling Algorithm)?',
      body: 'Evaluate the Blue base `g1–a` supporting ONE Red self-loop (if Left cuts `g1–a → 0`, if Right cuts the loop, the same position `G` returns!). Notice `G = {0 | G}`!!',
      preset: { presetId: 'loopy-stalk' },
      socratic: {
        question: 'Look at `G = {0 | G}` (`Left → 0`, `Right → G` forever!): is `G > 0` (`Left` wins even going 2nd), or a loopy Draw / `0`?',
        options: [
          '`G = 1`',
          '`G = over`',
          '`G` is strictly negative (`< 0`)',
        ],
        correctIndex: 1,
        correctExplanation:
          'Solve `{0 | G}` by Conway’s **Sidling Algorithm**: `G = {0 | G}` is fixed point `over` (`0 < over ≪ ↑`), positive on its onside because Right can NEVER make `G ≤ 0` without looping infinitely forever!',
        followUp: {
          prompt: 'On `G = {0 | G}`, if Left gets to move (`→ 0`), does Left win immediately? Yes (`0` leaves Right no moves)! If Right moves (`→ G`), can Right EVER force Left into a losing position?',
          options: ['Yes — Right reaches `-1`', 'No — Right is trapped returning to `G` again and again'],
          correctIndex: 1,
          correctFeedback: 'Left holds `0` in one chop while Right can only spin on `G` — defining the famous fixed-point `over = {0 | over}`!',
        },
        directExplanation:
          'Conway’s Sidling Algorithm solves recursive loop equations `G = {0 | G}` as `over` (positively biased loopy infinitesimal between `0` and positive finite games).',
        discoveredTakeaway: '`{0 | X} = over`: Blue stem under Red loop = fixed-point `G = {0 | G}` (`0 ≤_L over`).',
      },
    },
    {
      id: 'ih-s3',
      title: '3. Checkpoint: `ON`, `OFF`, and `DUD`',
      body: 'Distinguish Winning Ways Chapter 11’s three fundamental infinite constants.',
      preset: { presetId: 'loopy-stalk' },
      socratic: {
        question: 'Match `ON = {ON | }`, `OFF = { | OFF}`, and `DUD = {DUD | DUD}` to their exact outcomes!',
        options: [
          '`ON = +∞` (never stops), `OFF = −∞`, `DUD = Draw`',
          'Bounded finite values: `ON = +1`, `OFF = −1`, and `DUD = *`',
          'All three constants simplify to `0`',
        ],
        correctIndex: 0,
        correctExplanation:
          'Notice how `OFF` simply negates `ON` (`-ON`), while symmetric pass `{DUD | DUD}` (Deathless Universal Draw) lets either side loop forever without finishing!',
        followUp: {
          prompt: 'If BOTH Left and Right always have a move back to the exact same state (`G = {G | G}`), what happens under perfect play?',
          options: ['First player always wins', 'Draw'],
          correctIndex: 1,
          correctFeedback: '`{G | G} = DUD` (Draw); `{G | } = ON`; `{ | G} = OFF`!',
        },
        directExplanation:
          '`ON = {ON | }`, `OFF = { | OFF}`, `DUD = {DUD | DUD}` anchor Conway’s Onside/Offside order in Ch. 11.',
        discoveredTakeaway: '`ON = {ON | }` (+∞), `OFF = { | OFF}` (−∞), `DUD = {DUD | DUD}` (infinite Draw).',
      },
    },
    {
      id: 'ih-s4',
      title: '4. Compare the Stalks on the Loopy Carousel',
      body: 'Inspect the Carousel (`loopy-stalk`) again: Left has `(g1–a Blue base + Red loop)` plus `(g2–c–d)`! Which move destroys the Red loop OR leaves Right stuck?',
      preset: { presetId: 'loopy-stalk' },
      acceptAnyValidMove: true,
      taskPrompt: 'First deduce how Left neutralizes the Red loop, then chop the base edge `g1–a` on the board!',
      targetHint: 'Look at `g1–a` (Blue base holding the Red loop) vs. chopping upper parts of `g2–c–d`!',
      socratic: {
        question: 'If Left wants to immediately eliminate the Red loop (turning `{0 | G}` into `0`), which Blue edge must Left chop?',
        options: [
          'Chop the Red loop directly (Blue cannot chop Red!)',
          'Leave the Red loop forever',
          'Chop the grounded Blue base `g1–a` directly beneath the Red self-loop, collapsing node `a` and the loop cleanly to `0`!',
        ],
        correctIndex: 2,
        correctExplanation:
          'Left can never chop a Red edge, so Left MUST sever the supporting Blue trunk `g1–a` beneath it to drop the loop into the ground!',
        followUp: {
          prompt: 'Can Blue directly chop a Red self-loop itself?',
          options: ['Yes', 'No — Blue only chops Blue edges'],
          correctIndex: 1,
          correctFeedback: 'Click the grounded Blue trunk `g1–a` directly underneath the Red loop!',
        },
        directExplanation:
          'Cutting grounded Blue trunk `g1–a` drops node `a` and terminates the attached Red loop completely.',
        discoveredTakeaway: 'Always look ONE edge down the support tree to cut off an opponent’s infinite loop!',
      },
    },
  ],

  'backsliding-toads': [
    {
      id: 'bt-s1',
      title: '1. How Retreating Destroys Finite Termination',
      body: 'In Backsliding Toads-and-Frogs, pieces keep forward slides and hops — PLUS Toads (`L`) can slide 1 square BACKWARD (left) and Frogs (`R`) can slide 1 square BACKWARD (right)! Inspect `[L, ·, R, ·]`.',
      preset: { cells: ['L', '.', 'R', '.'] },
      socratic: {
        question: 'In standard Toads-and-Frogs, pieces eventually slam into opposite walls (`[R, R, L, L] = 0`). Why can `[L, ·, R, ·]` NEVER be won by Left OR Right unless someone is completely trapped against a wall?',
        options: [
          'Because Toads still only move right',
          'Any unblocked piece at the edge can always step 1 square BACKWARD and wait',
          'Pieces jump backward infinitely far',
        ],
        correctIndex: 1,
        correctExplanation:
          'An open square behind a piece acts like an infinite back-and-forth pass (`{G | …}`) unless the opponent seals BOTH its forward AND backward squares!',
        followUp: {
          prompt: 'Suppose a single lone Blue Toad sits on an empty strip `[·, ·, L, ·]`. Even if Left reaches the right edge `[·, ·, ·, L]`, is Left out of moves in Backsliding Toads?',
          options: ['Yes — edge pieces die', 'NO — Left can backslide `[·, ·, ·, L] → [·, ·, L, ·]` forever'],
          correctIndex: 1,
          correctFeedback: 'Without an enemy blocker pinning BOTH front and back, a single piece possesses infinite moves (`ON` / `OFF`)!',
        },
        directExplanation:
          'Because empty trailing space lets a piece oscillate back-and-forth indefinitely, any win requires trapping ALL opponent pieces cleanly with zero forward AND zero backward escapes.',
        discoveredTakeaway: 'In Backsliding Toads, a piece alone on an open board has infinite moves (`ON`/`OFF`); trapping requires pinning BOTH sides!',
      },
    },
    {
      id: 'bt-s2',
      title: '2. When DOES Someone Actually Lose in `[·, L, R, ·]`?',
      body: 'Examine `[·, L, R, ·]`. Suppose Left is at 1 and Right is at 2. Notice square `0` behind `L` is open, AND square `3` behind `R` is open!',
      preset: { cells: ['.', 'L', 'R', '.'] },
      socratic: {
        question: 'Look at `[·, L, R, ·]`: if Left hops `1 → 3` (`[·, ·, R, L]`), wait — in `[·, ·, R, L]`, look at `L` at right wall `3`! Can `L` move forward (off `3`)? NO! Can `L` hop backward (`L` can only slide back 1 — NEVER jump backward)? NO! Is square `2` empty behind `L`?!',
        options: [
          'Square `2` holds `R`',
          'L can jump backward over R',
          'Both are trapped in `[·, ·, R, L]`',
        ],
        correctIndex: 0,
        correctExplanation:
          'In `[·, ·, R, L]`, Left is momentarily pinned (`0` moves), yet Right must step left (`→ [·, R, ·, L]`), immediately freeing `L` to backslide (`2`) and sustain the loop! True checkmate only occurs when you pin all opponent pieces in a corner while retaining free space (such as `[R, L, …]` against the left wall)!',
        followUp: {
          prompt: 'Which configuration permanently pins `R` with ZERO forward (left) AND ZERO backward (right) moves on `[0, 1, 2, 3]`?',
          options: ['`[·, R, L, ·]`', '`[R, L, ·, ·]`'],
          correctIndex: 1,
          correctFeedback: 'Pin `R` at index `0` with `L` behind at index `1` (`[R, L, …]`), leaving `R` zero forward AND zero backward moves!',
        },
        directExplanation:
          'Even in `[·, L, R, ·]`, jumping over `R` to `[·, ·, R, L]` fails to win forever unless you lock ALL `R`s at index `0` behind `L`s (`[R, L, …]`) while retaining space to backslide.',
        discoveredTakeaway: 'Pinning configuration in Backsliding: trap `R` against Left wall behind `L` (`[R, L, …]`), leaving `R` 0 moves while `L` holds space!',
      },
    },
    {
      id: 'bt-s3',
      title: '3. Checkpoint: Draws in Normal-Play Loopy Games',
      body: 'Summarize how Chapter 11–12 handles cycles across Toads, Chess, and Loopy Graphs.',
      preset: { cells: ['L', '.', 'R', '.'] },
      socratic: {
        question: 'Under Normal Play (`first unable to move loses`), why do repeated positions in Backsliding Toads result in a Draw (`over`, `DUD`) rather than a loss?',
        options: [
          'First player always loses on loops',
          'Second player wins any cycle',
          'Because neither player ever runs out of legal moves when oscillating cleanly',
        ],
        correctIndex: 2,
        correctExplanation:
          'Winning requires trapping the opponent with ZERO legal moves! So long as both sides retain safe alternating retreats, optimal play cycles indefinitely in a Draw.',
        followUp: {
          prompt: 'When does a player actually lose under normal play in Backsliding Toads?',
          options: ['Whenever they repeat a square twice', 'ONLY when it is their turn and EVERY piece of theirs is completely pinned with 0 legal moves!'],
          correctIndex: 1,
          correctFeedback: 'Normal play never penalizes cycling unless a rule (like Go ko) bans it — infinite optimal cycles are Draws!',
        },
        directExplanation:
          'Unless one player runs completely out of legal moves, infinite repetition under optimal play yields a Draw (`DUD`).',
        discoveredTakeaway: 'Loopy Normal Play has THREE outcomes on a board: `L` wins, `R` wins, `N/P`, or `Draw` (infinite survival)!',
      },
    },
    {
      id: 'bt-s4',
      title: '4. Test Forward Jump vs. Trap in `[·, L, R, ·]`',
      body: 'Play out `[·, L, R, ·]` as Left! Think: which move tests trapping `R` vs. stepping backward to keep control?',
      preset: { cells: ['.', 'L', 'R', '.'] },
      acceptAnyValidMove: true,
      taskPrompt: 'Decide which move Left can force on `[·, L, R, ·]`, then play a move on the board!',
      targetHint: 'Look at Left at `1`: sliding left `1 → 0` opens `[L, ·, R, ·]`; hopping right `1 → 3` leaves `[·, ·, R, L]`!',
      socratic: {
        question: 'Compare Left’s two moves from `[·, L, R, ·]` (`L → 0` vs `L jumps R → 3`): what happens right after Left hops `1 → 3` leaving `[·, ·, R, L]`?',
        options: [
          '`R` jumps backward over `L` off the board',
          'In `[·, ·, R, L]`, `L` blocks `R`’s backslide',
          'Left wins on the very next turn from `[·, ·, R, L]`',
        ],
        correctIndex: 1,
        correctExplanation:
          'From `[·, ·, R, L]`, `R` is forced to step left to `[·, R, ·, L]` (`R` cannot backslide into `L`), leaving an open back-and-forth game!',
        followUp: {
          prompt: 'Look at `[·, ·, R, L]`: can Right (`R` at index 2) backslide rightward onto index 3?',
          options: ['Yes — `R` swaps with `L`', 'No — index 3 is occupied by `L`'],
          correctIndex: 1,
          correctFeedback: 'Now try either sliding or hopping on the `[·, L, R, ·]` track to explore the loop!',
        },
        directExplanation:
          'In `[·, L, R, ·]`, hopping `1→3` puts `R` in `[·, ·, R, L]` forcing `R → 1`, after which `L` backslides and cycles (`Draw`).',
        discoveredTakeaway: 'Compare loopy lines empirically: look for whether opponent pieces have an unobstructed exit away from corners!',
      },
    },
  ],

  'traffic-jams': [
    {
      id: 'tj-s1',
      title: '1. Labeling Directed Road Networks Backward (`P0, N1, P2…`)',
      body: 'Traffic Jams is an impartial loopy game: 1 shared token moves along directed arrows; reaching a dead-end Exit loses for the NEXT player (so whoever lands on Exit wins!). Let us derive C.A.B. Smith’s labeling algorithm from the Exit backwards!',
      preset: { trafficNode: 0 },
      socratic: {
        question: 'Look at Node `Exit` (5, no outgoing edges) and Node `D` (3, ONLY points to `Exit`), and Node `E` (4, ONLY points to `D`). What are the outcome labels and remoteness numbers of `(Exit, D, E)`?',
        options: [
          '`Exit = P0` (0 moves left → loses for next player), `D = N1` (1 move straight to `Exit`!), `E = P2`',
          'All three nodes are Draws (`D`)',
          '`Exit = N0`, `D = P1`, `E = N2`',
        ],
        correctIndex: 0,
        correctExplanation:
          'Any sink with no exits is `P(0)`. Any node pointing TO a `P`-node is `N(1 + min P)` (`D = N1`). Any node whose EVERY outgoing edge points ONLY to `N`-nodes becomes `P(1 + max N)` (`E = P2`)!',
        followUp: {
          prompt: 'If the token is at Node `D` (whose sole road leads to `Exit`), does the player at `D` win immediately on the next move?',
          options: ['No (`D` loses)', 'Yes (`D = N1`)'],
          correctIndex: 1,
          correctFeedback: 'Sink `Exit = P0` propagates backwards immediately: `D = N1`, then `E = P2`!',
        },
        directExplanation:
          'C.A.B. Smith’s Algorithm starts at terminal sinks (`P0`), labels predecessors `N` (`∃ P`), and labels nodes whose ALL exits go to `N` as `P` (`∀ N`).',
        discoveredTakeaway: 'Smith’s Loopy Rules: `No moves → P0`;  `Edge to P → N(1+min P)`;  `ALL edges go to N → P(1+max N)`!',
      },
    },
    {
      id: 'tj-s2',
      title: '2. Why Unlabeled Nodes Lock Into Draw (`D`) Cycles',
      body: 'Keep propagating from Step 1 (`Exit=P0, D=N1, E=P2`): Node `C` (2) has arrows `C → B` and `C → E`. Because `C` CAN drive to `E (P2)`, `C` becomes `N3`! Now look at Node `B` (1) and Node `A` (0): `B` points to `A`, `C (N3)`, and `D (N1)`. `A` points ONLY to `B`!',
      preset: { trafficNode: 1 },
      socratic: {
        question: 'Once `C = N3` and `D = N1`, why do `A` and `B` NEVER receive `P` or `N` labels — leaving BOTH labeled `D (Draw cycle)`?',
        options: [
          '`B` drives to `D` (`N1`) to win',
          '`A` has no outgoing edges so `A = P0`',
          '`B` loops back to `A`',
        ],
        correctIndex: 2,
        correctExplanation:
          'Since BOTH `C (N3)` and `D (N1)` hand an instant win to the opponent, a player stuck at `B` refuses `C/D` and loops back to `A`, which must return to `B` — a classic `Draw` cycle!',
        followUp: {
          prompt: 'Check every outgoing arrow from `B`: to `A` (unlabeled), `C (N3)`, and `D (N1)`. Do ANY of `B`’s destinations equal a `P`-position?',
          options: ['Yes — `C` is a `P`-position', 'No — none are `P`'],
          correctIndex: 1,
          correctFeedback: 'At fixed point, every remaining unlabeled node guarantees a Draw under optimal avoidance!',
        },
        directExplanation:
          'Neither `A` nor `B` has a move to `P`, nor are all moves forced into `N` (`A ↔ B` stays open), so both settle permanently as `D` (Draw)!',
        discoveredTakeaway: 'When Smith’s propagation stabilizes, all unlabeled nodes (`A, B`) form optimal Draw (`D`) traps!',
      },
    },
    {
      id: 'tj-s3',
      title: '3. Checkpoint: Mixing Edges to `P` and `D`',
      body: 'Test your grasp of C.A.B. Smith’s rule at any fork where a node touches BOTH a `Draw` cycle and a `P`-position.',
      preset: { trafficNode: 1 },
      socratic: {
        question: 'Suppose Node `X` has two roads: `X → Cycle (Draw)` and `X → E (P2)`. What is `X`’s Smith label?',
        options: [
          '`P` (opponent chooses where to go)',
          '`N` (e.g. `N3`!)',
          '`D` (Draw cycle infects `X`)',
        ],
        correctIndex: 1,
        correctExplanation:
          'Because YOU choose which road to take out of `X`, having even ONE edge into `P` guarantees YOU win immediately — just like Node `C` (`C → B (Draw)`, `C → E (P2)`) is `N3`!',
        followUp: {
          prompt: 'At `X`, YOU are moving the token (not your opponent). Would you pick a road leading to a Draw when `X → E (P2)` guarantees a forced WIN in 2 more moves?',
          options: ['Always take the Draw', 'No — pick `X → E (P2)` and win'],
          correctIndex: 1,
          correctFeedback: 'Whenever ANY edge hits a `P`-node, `X` is a forced `N` win (`1 + min P`) — Draw cycles never stop `N`!',
        },
        directExplanation:
          'In Smith’s algorithm, ANY node with ≥ 1 edge to a `P`-node becomes `N` immediately, regardless of other Draw neighbors (like `C` pointing to `B` and `E`).',
        discoveredTakeaway: 'Rule of thumb on road forks: `Edge to P ⇒ Win (N)`; `Only edges to N ⇒ Loss (P)`; `Edges to N + Self/Draw ⇒ Draw (D)`!',
      },
    },
    {
      id: 'tj-s4',
      title: '4. Find the Winning Exit From Node `C`',
      body: 'The token sits at Node `C` (`2`), which connects to `B` (`Draw`) and `E` (`P2`). Only one choice wins instead of falling back into the `A ↔ B` traffic loop!',
      preset: { trafficNode: 2 },
      requireOptimalMove: true,
      taskPrompt: 'From Node `C`, drive along the unique winning road!',
      targetHint: 'Remember `C → B` hands control back to a `Draw` cycle (`D`), whereas `C → E` traps the opponent on `E` (`P2`)!',
      socratic: {
        question: 'Drive to the winning destination from Node `C`.',
        correctExplanation:
          'Driving `C → E` (`P2`) traps the AI on `E`, whose ONLY road goes to `D` (`N1`), allowing you to finish cleanly into `Exit` (`P0`)!',
        followUp: {
          prompt: 'Driving `C → B` slipped back into the infinite `A ↔ B` Draw loop (`D`)! Which destination out of `C` is a `P`-position (`P2`) that forces the opponent to lose?',
          options: ['Node `E`', 'Node `B`'],
          correctIndex: 0,
          correctFeedback: 'Click Node `E` from Node `C` to force the win!',
        },
        directExplanation:
          'From `C` (`N3`), moving to `B` settles for a Draw, whereas moving to `E` (`P2`) wins in 2 steps (`E → D → Exit`).',
        discoveredTakeaway: 'Never turn off an `N`-node onto a `D`-node! Trace `P → N` ladders down to `P0`.',
      },
    },
  ],

  'baked-alaska': [
    {
      id: 'ba-s1',
      title: '1. Why Squares (`n × n`) Are Poisoned (`☽`)',
      body: 'In Baked Alaska (Ch. 12), Left cuts vertically and Right cuts horizontally like Cutcake — EXCEPT creating ANY square `n × n` cake (`1×1`, `2×2`, `3×3`…) is a forbidden **Loony (`☽`) move** that loses the entire game instantly!',
      preset: { cakes: [{ id: 'c1', w: 4, h: 3 }] },
      socratic: {
        question: 'Look at a `2 × 1` rectangle (`w = 2, h = 1`): Left’s ONLY vertical cut (`1 | 1`) creates two `1 × 1` squares (`☽`!). Meanwhile Right has NO horizontal cuts (`h = 1`)! So in `2 × 1` Baked Alaska, who wins if Left is forced to move on `2 × 1`?',
        options: [
          '`2×1` has value `0`',
          'Right wins',
          'Left wins `+1`',
        ],
        correctIndex: 1,
        correctExplanation:
          'Normally `2×1 = +1`, but when `1×1` squares are fatal (`☽`), Left’s ONLY cut on `2×1` loses immediately — turning apparent assets into poison traps!',
        followUp: {
          prompt: 'When Left cuts a `2 × 1` rectangle along its single vertical line (`1 | 1`), what dimensions do both resulting cakes have?',
          options: ['Two `1 × 1` squares', 'Two `1 × 2` rectangles'],
          correctIndex: 0,
          correctFeedback: '`1 × 1` is a square (`w === h`), making `2×1` fatal (`☽`) whenever Left cuts it!',
        },
        directExplanation:
          'Forbidden `n×n` squares flip `w=2, h=1` (and every `2k×k` strip cut in half) into instant `☽` losses.',
        discoveredTakeaway: 'Chapter 12 Moon `☽`: cutting a `w×h` rectangle at `w − h` or `h` immediately creates an `h×h` square (`☽`, instant defeat)!',
      },
    },
    {
      id: 'ba-s2',
      title: '2. Tracing Safe Options on `3×2` and `4×3`',
      body: 'Inspect `3 × 2` (`w = 3, h = 2`): Left has vertical cuts at `1 | 2`, giving `1×2 + 2×2`! Notice `2×2` IS A SQUARE (`☽`)!!',
      preset: { cakes: [{ id: 'c1', w: 3, h: 2 }] },
      socratic: {
        question: 'Can Left make ANY SAFE (non-`☽`) vertical cut on `3 × 2`? And symmetrically, Right cutting `3 × 2` horizontally (`1 | 1`) creates `3×1 + 3×1` (safe rectangles!). What happens to `3 × 2`?',
        options: [
          'Left has ZERO safe cuts on `3 × 2`',
          'Both players cut `3×2` safely forever',
          '`3×2 = +2`',
        ],
        correctIndex: 0,
        correctExplanation:
          'Trace that chain: `3×1` forces Left into `1×1` (`☽`) while Right has no horizontal cuts, so `3×1 = 0` (`no safe moves`)! Therefore on `3×2`, Left has NO safe move while Right cuts `3×2 → 3×1 + 3×1 = 0`, giving `3×2 = { | 0} = −1`!',
        followUp: {
          prompt: 'Check `3 × 2` vertical cuts `(1 | 2)` and `(2 | 1)`: both produce a `1×2` AND a `2×2`. Is `2×2` legal under Baked Alaska?',
          options: ['No — it is square', 'Yes — `2×2` stays safe'],
          correctIndex: 0,
          correctFeedback: 'Since Left has no safe move on `3×2` while Right reaches `3×1 + 3×1 = 0`, `3×2` simplifies cleanly to `−1`!',
        },
        directExplanation:
          'Left’s cuts on `3×2` always manufacture a `2×2` square (`☽`), leaving Left zero safe options (`3×2 = { | 0} = −1` since `3×1` safe value is `0`)!',
        discoveredTakeaway: 'Whenever `w = h + 1` (like `3×2`), checking whether `x = h` leaves safe remainders flips naive Cutcake signs (`3×2 = −1`)!',
      },
    },
    {
      id: 'ba-s3',
      title: '3. Checkpoint: Counting Safe Moves on `(w, h)`',
      body: 'Compare `4 × 3` cleanly using non-square avoidance.',
      preset: { cakes: [{ id: 'c1', w: 4, h: 3 }] },
      socratic: {
        question: 'On `4 × 3`, vertical cuts are `(1 | 3)`, `(2 | 2)`, `(3 | 1)`. Which vertical cut avoids creating ANY `n × n` square (`☽`)?',
        options: [
          'ONLY `(1 | 3)` is safe',
          'All three cuts are safe',
          'ONLY `(2 | 2)`',
        ],
        correctIndex: 2,
        correctExplanation:
          'Whenever `w > h`, cutting `x = h` or `x = w − h` slices off a `h × h` square (`☽`)! For `(4, 3)`, only `x = 2` misses both `3` and `4 − 3 = 1`!',
        followUp: {
          prompt: 'Notice the dimensions if Left slices `x = 1` from `4 × 3`: the pieces are `1 × 3` and `3 × 3`. Which piece breaks Baked Alaska’s rule?',
          options: ['`3 × 3`', '`1 × 3`'],
          correctIndex: 0,
          correctFeedback: 'Avoid cutting off side lengths equal to the perpendicular dimension `h` (`x ≠ h` and `x ≠ w − h`)!',
        },
        directExplanation:
          'Safe vertical cuts on `w × h` require `x ≠ h` and `x ≠ w − h`. On `4 × 3`, `x = 1` and `x = 3` hit `3 × 3`, leaving only `(2 | 2)`.',
        discoveredTakeaway: 'Never slice `x = h` or `w − h` on a `w × h` cake (it creates `h × h = ☽`)!',
      },
    },
    {
      id: 'ba-4x2-check',
      title: '4. Why `4×2` Drops From `+1` to `0` Under Forbidden Squares',
      body: 'In ordinary Cutcake, `4×2 = +1` because Left cuts symmetrically down the middle `(2 | 2) → 2×2 + 2×2 = 0`. In Baked Alaska, `2×2` IS A SQUARE (`☽`) and therefore forbidden!\n\nWithout `(2 | 2)`, Left’s only safe vertical cut is `(1 | 3) → 1×2 (0) + 3×2 (−1) = −1`, while Right cuts horizontally `(1 | 1) → 4×1 (+1) + 4×1 (+1) = +2`.',
      preset: { cakes: [{ id: 'c1', w: 4, h: 2 }] },
      socratic: {
        question: 'With `(2 | 2)` banned as `☽`, Left’s safe cut gives `−1` and Right’s gives `+2`. What is `4×2 = {−1 | +2}` in Baked Alaska?',
        numeric: { answer: 0, unit: 'value' },
        correctExplanation:
          'Even though `4×2` is `+1` in normal Cutcake, banning the halving cut `(2 | 2)` pushes Left down from `0` to `−1`, lowering `{−1 | +2}` cleanly to `0` (`second-player win`)!',
        followUp: {
          prompt: 'When Left makes the safe cut `(1 | 3)` on `4×2` (`1×2 = 0` and `3×2 = −1`), what is Left’s option `G^L`?',
          options: ['`+1` (`1×2 + 3×2` is positive)', '`−1` (`1×2 + 3×2`)'],
          correctIndex: 1,
          correctFeedback: 'Because `G^L = −1 < 0` and `G^R = +2 > 0`, Conway’s Simplicity Rule drops `4×2` from `+1` down to `0`!',
        },
        directExplanation:
          'Banning `(2 | 2)` removes Left’s best Cutcake cut, leaving `4×2 = {−1 | +2} = 0` — losing all `+1` advantage.',
        discoveredTakeaway: 'Loony square bans shrink values whenever the symmetric midpoint split creates an `h × h` square (`4×2: +1 → 0`)!',
      },
    },
    {
      id: 'ba-s4',
      title: '5. Execute the Sole Safe Cut on `4×3`',
      body: 'Face the `4 × 3` Baked Alaska cake. Two of Left’s three vertical cuts trigger instant defeat (`☽!`); ONLY one survives and keeps playing!',
      preset: { cakes: [{ id: 'c1', w: 4, h: 3 }] },
      requireOptimalMove: true,
      taskPrompt: 'Make the unique safe vertical cut on the `4 × 3` cake!',
      targetHint: 'Cut symmetrically down the middle `(2 | 2)` so neither piece is `3 × 3`!',
      socratic: {
        question: 'Slice `4 × 3` without creating a forbidden square.',
        correctExplanation:
          'Cutting `(2 | 2)` gives two non-square `2 × 3` pieces! Right can only cut each `2 × 3` horizontally (`(1 | 2)` or `(2 | 1)`), which always produces `2 × 1` + a fatal `2 × 2` (`☽`) — so Right has zero safe moves and Left wins immediately!',
        followUp: {
          prompt: 'That cut created a `3 × 3` square (`☽`) and lost on the spot! Which cut on `4 × 3` produces two rectangular `2 × 3` cakes?',
          options: ['`(1 | 3)`', '`(2 | 2)`'],
          correctIndex: 1,
          correctFeedback: 'Look at `2 × 3`: every horizontal cut by Right hits a `2×2` square (`☽`), so `(2 | 2)` wins `4 × 3` at once!',
        },
        directExplanation:
          'Cutting `(2 | 2)` leaves two `2 × 3` cakes on each of which EVERY Right cut (`(1 | 2)` / `(2 | 1)`) creates a fatal `2 × 2` square (`☽`), giving Left an immediate win!',
        discoveredTakeaway: 'Cutting `(2 | 2)` avoids `3×3` and simultaneously forces Right into two `2×3` traps where Right has zero safe cuts!',
      },
    },
  ],

  'misere-nim-lab': [
    {
      id: 'mis-s1',
      title: '1. Misère vs. Normal Play on Singletons (`[1, 1, …]`)',
      body: 'In Misère Nim, taking the VERY LAST counter LOSES! Test what changes from Normal Nim when ONLY heaps of size `1` remain (`[1]`, `[1, 1]`, `[1, 1, 1]`).',
      preset: { heaps: [3, 1, 1] },
      socratic: {
        question: 'In a Misère Nim endgame where ALL remaining heaps have size `1` (each player can only take 1 heap per turn), WHICH positions are winning `P`-positions (handing defeat to your opponent)?',
        options: [
          'An EVEN number of `1`-heaps (`[1, 1]`, same as Normal Nim)',
          'Always 0 heaps only',
          'An **ODD** number of `1`-heaps',
        ],
        correctIndex: 2,
        correctExplanation:
          'On an ODD count of 1s (like `[1, 1, 1]`), every turn removes exactly one `1`, so the moves strictly alternate — forcing the first mover (`1st, 3rd`...) to take the final `1` and lose!',
        followUp: {
          prompt: 'Trace `[1, 1, 1]` under Misère play (`last move loses`): Player A takes one `1` → `[1, 1]`; Player B takes one `1` → `[1]`; Player A is forced to take the last `1`! Who LOST `[1, 1, 1]`?',
          options: ['Player B', 'Player A (the first to move in `[1, 1, 1]`, proving ODD count of 1s = `P`-position in Misère!)'],
          correctIndex: 1,
          correctFeedback: 'On all-1s positions, Misère parity completely flips from Normal (`even` wins → `odd` loses to first mover)!',
        },
        directExplanation:
          'When all heaps satisfy `h ≤ 1`, Misère `P`-positions have an **odd** number of `1`s (notice empty `[]` is a Misère `N`-position because whoever already emptied the table lost!).',
        postCheck: {
          prompt: 'In Misère Nim on [1, 1, 1, 1, 1] (five 1-heaps), how many total turns will the game last before the first player is forced to take the final counter and lose?',
          numeric: { answer: 5, unit: 'turns' },
          explanation: 'Each turn removes one 1-heap, so 5 turns total: Player 1 takes the 1st, 3rd, and 5th (final, losing) counter.',
        },
        discoveredTakeaway: 'Misère Rule (all `h ≤ 1`): leave an **ODD** number of `1`s (`[1]`, `[1,1,1]`, `[1,1,1,1,1]…`)!',
      },
    },
    {
      id: 'mis-s2',
      title: '2. Why Normal Nim Strategy Works Until the Last `≥ 2` Heap!',
      body: 'Examine `[3, 4, 5]` (three heaps ALL ≥ 2). Why can you STILL play ordinary Bouton `XOR = 0` here until only ONE big heap remains?',
      preset: { heaps: [3, 4, 5] },
      socratic: {
        question: 'So long as AT LEAST TWO heaps have size `≥ 2`, your opponent can never drop the board to `[1, 1, …]` (`all ≤ 1`) in one turn (since one move only alters one heap!). At the pivot move where reducing one big heap leaves ALL remaining heaps `≤ 1`, why can the mover ALWAYS choose EVEN OR ODD?',
        options: [
          'Because Misère swaps parity even on `[3, 4, 5]`',
          'Because at the pivot move ONLY ONE heap has `≥ 2` (size `m ≥ 2`) and `k` heaps of `1` remain',
          'Because `m` must be reduced to `2`',
        ],
        correctIndex: 1,
        correctExplanation:
          'Whenever you play a Normal `XOR = 0` `P`-position with `≥ 2` big heaps (`≥ 2`), it is impossible to leave ONLY ONE heap `≥ 2` (because binary bits ≥ 2 wouldn’t cancel!). Thus your opponent either stays in `≥ 2` big heaps or hands you `[m ≥ 2, 1, …, 1]`, letting you pick `m → 0` vs `m → 1` to force an ODD count of 1s!',
        followUp: {
          prompt: 'Suppose you sit at `[7, 1, 1, 1]` (one big heap `7` plus three `1`s). Compare reducing `7 → 0` vs `7 → 1` under Misère rules:',
          options: ['Hold off until all 1s are cleared', '`7 → 0` leaves 3 ones'],
          correctIndex: 1,
          correctFeedback: 'Having that lone big heap `m ≥ 2` gives BOTH `k` and `k+1` 1-heaps — guaranteeing you hit ODD!',
        },
        directExplanation:
          'Bouton’s Misère Theorem: play Normal Nim (`XOR = 0`) as long as `≥ 2` heaps exceed `1`; the moment ONLY ONE heap has `≥ 2`, clear it to `0` OR shrink it to `1` so an ODD count of `1`s remains!',
        discoveredTakeaway: 'Bouton Misère Algorithm: follow `XOR = 0` EXCEPT when your move leaves all heaps `≤ 1` (then leave an ODD count of `1`s)!',
      },
    },
    {
      id: 'mis-s3',
      title: '3. Checkpoint: Conway’s Genus `g^{g₀ g₁ …}` (Tame vs. Wild)',
      body: 'Conway’s Ch. 13 shows why Nim stays easy in Misère ("tame") while games like Kayles or Dawson’s behave "wildly" in Misère sums!\n\nThe genus of a game is written `g^{g₀ g₁ …}`: the base `g` is its normal-play Grundy value, and `g₀, g₁, …` are the misère Grundy values after adding `0, 1, …` extra Nim heaps of size 2 (`*2`). A game is “tame” when it behaves like Nim overall; otherwise it is “wild”.',
      preset: { heaps: [3, 4, 5] },
      socratic: {
        question: 'Look at `[3, 4, 5]`’s Genus `2^{20}` vs `[3, 1, 1]`’s Genus `3^{31}` in Conway notation. Why is Misère Nim easy while Misère Kayles is famously complicated?',
        options: [
          'Every Nim position is "tame" and tracks only normal nimber plus the all-`1`s reversal',
          'Nim has fewer moves',
          'Because Kayles cannot end',
        ],
        correctIndex: 0,
        correctExplanation:
          'In Winning Ways Ch. 13, "tame" games match a single Nim heap once you track their normal nimber and restiveness (`0 ↔ 1` when only size-1 heaps remain), giving compact genera like `2^{20}` (`2⊕0=2`, `2⊕2=0`) or `3^{31}`. Wild games escape tame classification and require full misère quotient algebra.',
        followUp: {
          prompt: 'In Genus notation `g^{g₀ g₁…}`, what does the base number BEFORE the exponent (`3` in `3^{31}`, `2` in `2^{20}`) represent?',
          options: ['The number of remaining heaps', 'The ordinary NORMAL-PLAY Sprague–Grundy nimber'],
          correctIndex: 1,
          correctFeedback: 'The base is the normal-play Nim-value, and the superscript records the misère values as you add `0, 1, 2…` heaps of size `*2`!',
        },
        directExplanation:
          'Tame impartial games have genera like `2^{20}` and `3^{31}` (`g_k = g ⊕ 2k` whenever a heap ≥ 2 exists), reducing Misère play to normal XOR plus the all-`1`s endgame switch.',
        discoveredTakeaway: 'Tame Games (`Nim`): Normal XOR solves everything except the critical all-`≤ 1` endgame transition!',
      },
    },
    {
      id: 'mis-genus-compare',
      title: '4. Same Normal Value, Different Genera: `[2, 2]` vs. `[1, 1]`',
      body: 'Two positions can share the exact same normal-play Grundy value `*0` yet have opposite winners under Misère play — which is precisely why Conway’s **genus** adds superscripts!\n\nCompare `[2, 2]` (has heaps `≥ 2`, normal `0`) with `[1, 1]` (all heaps `≤ 1`, normal `0`).',
      preset: { heaps: [2, 2] },
      socratic: {
        question: 'Both `[2, 2]` and `[1, 1]` have normal Grundy value `g = 0`. Compare their Conway genera `0^{g₀ g₁…}` and Misère winners!',
        options: [
          'Both are Misère P-positions because `2⊕2 = 1⊕1 = 0`',
          '`[1, 1]` loses for Player 1 while `[2, 2]` wins',
          '`[2, 2]` (`0^{02}`) P; `[1, 1]` (`0^{120}`) N',
        ],
        correctIndex: 2,
        correctExplanation:
          'In `[2, 2]` (`genus 0^{02}`), at least two heaps are `≥ 2`, so normal mirroring wins cleanly for the second player (`g₀ = 0`, Misère P-position). In `[1, 1]` (`genus 0^{120}`), ONLY heaps of `1` remain, flipping Misère parity to a first-player win (`g₀ = 1`, Misère N-position)!',
        followUp: {
          prompt: 'Which of `[2, 2]` and `[1, 1]` (`both normal XOR = 0`) is ALREADY an all-`1`s Misère N-position where Player 1 wins by taking one counter?',
          options: ['`[1, 1]` (`N`, all `≤ 1`)', '`[2, 2]` (even count of size-2 heaps)'],
          correctIndex: 0,
          correctFeedback: 'On `[1, 1]`, taking one `1` hands `[1]` to Opponent (P-position); on `[2, 2]`, second player always mirrors to victory!',
        },
        directExplanation:
          'Normal value `*0` splits into tame genera `0^{02}` (`[2, 2]`, P) and `0^{120}` (`[1, 1]`, N) once `≤ 1` endgame parity differs.',
        discoveredTakeaway: 'Never ignore superscripts in `g^{g₀ g₁…}`: `[2, 2]` is `P` (`0^{02}`), while `[1, 1]` is `N` (`0^{120}`)!',
      },
    },
    {
      id: 'mis-s4',
      title: '5. Execute the Misère Pivot on `[3, 1, 1]`',
      body: 'Face `[3, 1, 1]`! Under Normal Nim you would drop `3 → 0` (`[1, 1]`, `1⊕1=0`). Under Misère Nim, that loses! Play the exact winning Misère move.',
      preset: { heaps: [3, 1, 1] },
      requireOptimalMove: true,
      taskPrompt: 'Make the ONLY winning Misère move on `[3, 1, 1]`!',
      targetHint: 'Notice `3` is the SOLE heap `≥ 2` (`k = 2` heaps of `1` remain): should you turn `3 → 0` (leaving `2` ones) or `3 → 1` (leaving `3` ones)?',
      socratic: {
        question: 'Play the Misère-winning move on `[3, 1, 1]`.',
        correctExplanation:
          'Dropping `3 → 1` leaves `[1, 1, 1]` — THREE `1`s (ODD!), forcing the AI to take `1st`, you take `2nd`, and the AI takes the final `1` and LOSES!',
        followUp: {
          prompt: 'That lost under Misère play (`[1, 1]` leaves Opponent taking `1` and handing YOU the very last `1`!)! Remember Step 1: how many `1`-heaps do you want to LEAVE on `[3, 1, 1]`?',
          options: ['`3` ones', '`2` ones (`[1, 1]`)'],
          correctIndex: 0,
          correctFeedback: 'Click `→ 1` under Heap #1 (`3`) to leave `[1, 1, 1]`!',
        },
        directExplanation:
          'Because `3` is the sole heap `≥ 2`, reducing `3 → 1` leaves three `1`s (`ODD`), winning Misère Nim!',
        discoveredTakeaway: 'At the critical last-big-heap turn, leave ODD `1`s (`1, 3, 5…`) in Misère — the EXACT flip of Normal Nim!',
      },
    },
  ],
};
