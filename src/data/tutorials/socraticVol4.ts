import { TutorialStep } from '../../types/game';

export const SOCRATIC_VOL4: Record<string, TutorialStep[]> = {
  'peg-solitaire': [
    {
      id: 'peg-s1',
      title: '1. Why Reiss 3-Color Parity Locks Possible Endings',
      body: 'Label every hole on the `7×7` cross along diagonals `(r + c) mod 3` (`classes 0, 1, 2`). Every orthogonal jump removes TWO pegs (at `A, B`) and places ONE peg (at `C`) across three consecutive residues `{0, 1, 2}`!',
      preset: { presetId: 'plus' },
      socratic: {
        question: 'Because every jump touches ALL THREE color classes (`removing 1 from two colors and adding 1 to the third`), how do the three color counts `(c₀, c₁, c₂) mod 2` change on EVERY turn — and why does Central Solitaire (`32 pegs, missing (3,3)`) trap the final single peg?',
        options: [
          'Every jump flips ALL THREE parities `(c₀, c₁, c₂)` mod 2 simultaneously',
          'Color parities stay completely unchanged (`0, 0, 0`)',
          'Any of the 33 holes can host the final peg',
        ],
        correctIndex: 0,
        correctExplanation:
          'Intersecting both `(r+c) mod 3` AND `(r−c) mod 3` partitions the 33 holes into Reiss classes: any single surviving peg must match Central Solitaire’s starting parity class (`only 5 symmetric holes out of 33`)!',
        followUp: {
          prompt: 'When a peg at residue class `0` jumps over class `1` into empty class `2`, which of the three class counts `(c₀, c₁, c₂)` change by `±1 (flipping odd/even parity)`?',
          options: ['Only two of them', 'ALL THREE'],
          correctIndex: 1,
          correctFeedback: 'Flipping all 3 mod-2 parities (`a, b, c → a+1, b+1, c+1`) keeps `(a − b, b − c) mod 2` invariant forever!',
        },
        directExplanation:
          'Every orthogonal jump flips all three mod-3 diagonal parity bits simultaneously (`±1` across `0, 1, 2`), restricting single-peg finishes from Central Solitaire (`missing (3,3)`) strictly to `(3,3)` or the 4 edge centers `(0,3), (6,3), (3,0), (3,6)`.',
        followUpsByOption: {
          1: {
            prompt: 'Every jump deletes two pegs (colors `a, b`) and adds one peg (color `c`). Does each count change by 0 or ±1?',
            options: ['Each of the 3 colors changes by ±1, flipping all 3 parities mod 2', 'None of them change'],
            correctIndex: 0,
            correctFeedback: 'Since every color count changes by ±1, all 3 parities flip on every move!',
          },
          2: {
            prompt: 'Check the parities `(c₀, c₁, c₂) mod 2` of Central Solitaire: starting from `(0, 1, 1)` (missing `(3,3)` in class 0?), wait — can a single final peg in class 1 match a finish in class 0?',
            options: ['No — changing color class flips the invariant difference `(a − b) mod 2`', 'Yes — any class can win'],
            correctIndex: 0,
            correctFeedback: 'Reiss parity allows single-peg finishes only in the center `(3,3)` or the 4 edge-centers!',
          },
        },
        postCheck: { prompt: 'How many pegs are removed net on every single Peg Solitaire jump?', numeric: { answer: 1, unit: 'peg' }, explanation: 'Each jump removes 2 pegs and places 1 peg: net change = −1 peg.' },
        discoveredTakeaway: 'Reiss 3-Color Theorem: each jump flips ALL 3 mod-3 class parities; Central Solitaire finishes ONLY at `(3,3)` or 4 edge-centers!',
      },
    },
    {
      id: 'peg-s2',
      title: '2. Why Parity Alone Isn’t Enough: Conway’s Pagoda Functions',
      body: 'Inspect `central`: even within valid Reiss parity holes, you CANNOT finish Central Solitaire on corners or push pegs arbitrarily far outward! Winning Ways Ch. 23 assigns board cells weights `w(r, c)` satisfying **`w(A) + w(B) ≥ w(C)`** for every legal jump `A → over B → C`.',
      preset: { presetId: 'central' },
      socratic: {
        question: 'If EVERY legal jump `A over B into C` removes `w(A)` and `w(B)` and adds `w(C)` with **`w(A) + w(B) ≥ w(C)`**, what can we prove mathematically about the **Total Pagoda Value `Σ w`** across all remaining pegs?',
        options: [
          'Total Pagoda Value strictly increases each jump',
          'Pagoda values measure only peg count',
          'Sum `Σ w` never increases',
        ],
        correctIndex: 2,
        correctExplanation:
          '`w(C) − w(A) − w(B) ≤ 0` guarantees total Pagoda sum monotonically **non-increases** (`Monovariant`) — ruling out edge-clearing traps and half-plane goals in one line of arithmetic!',
        followUp: {
          prompt: 'Suppose jumping peg `A` (weight `1`) over `B` (weight `1`) to `C` (weight `2`) yields change `2 − 1 − 1 = 0`, and every other jump gives `≤ 0`. Can the sum EVER rise from `12` up to `13`?',
          options: ['Yes, after 5 jumps', 'Never'],
          correctIndex: 1,
          correctFeedback: 'A non-increasing Pagoda function acts like conservation/entropy: any target requiring more weight than you start with is provably impossible!',
        },
        directExplanation:
          'Any weighting obeying `w(A) + w(B) ≥ w(C)` on all triples `A,B,C` prevents `Σ w` from ever increasing, proving impossibility whenever `w(target) > Σ w(start)`.',
        postCheck: {
          prompt: 'Start with 4 pegs at Pagoda weights 4, 3, 2, and 2. What is the maximum possible Pagoda sum Σ w reachable after any sequence of legal jumps?',
          numeric: { answer: 11 },
          explanation: 'Initial Σ w = 4 + 3 + 2 + 2 = 11, and Σ w never increases on legal jumps, so it can never exceed 11.',
        },
        discoveredTakeaway: 'Pagoda Invariant: `w(A) + w(B) ≥ w(C)` ⇒ `Σ w` NEVER increases (`proving impossible finishes`)!',
      },
    },
    {
      id: 'peg-s3',
      title: '3. Checkpoint: Testing the `Plus (5-Peg)` Pagoda Budget',
      body: 'Examine the 5-peg **Plus** (`(3,3)` + 4 orthogonal neighbors). Here our center-4 Pagoda uses `w(3,3) = 4`, `neighbors = 2` (`total = 4 + 4×2 = 12`).',
      preset: { presetId: 'plus' },
      socratic: {
        question: 'Can the 5-peg Plus (`Pagoda = 12`) finish with ONE single peg standing at the **CENTER `(3, 3)` (`w = 4 ≤ 12`)**? Since `(3, 3)` and all four orthogonally adjacent holes start occupied, how must Plus begin?',
        options: [
          'Pagoda drops below `4` immediately',
          'Jump center `(3, 3)` outward first (`Pagoda = 8`)',
          'Plus (`5` pegs) is impossible because `(3,3)` starts occupied',
        ],
        correctIndex: 1,
        correctExplanation:
          'Starting from Plus (`4 + 2+2+2+2 = 12`), jumping `(3,3)` outward drops `12 → 8` (`(3,1),(3,4),(2,3),(4,3)`), still ≥ `4` (`exact 4-step clear finishes at (3,3)` weight `4`!) — every step obeys `Δw ≤ 0`!',
        followUp: {
          prompt: 'Look at the board of **Plus**: `(3,3)` and all 4 adjacent holes are pegs, while `(3,1)`, `(3,5)`, `(1,3)`, `(5,3)` at distance 2 are EMPTY! Which peg MUST make the very first jump?',
          options: ['Any outer peg jumps inward', 'Only center `(3, 3)` can jump OUTWARD (`over one neighbor onto distance 2`), dropping Pagoda `12 → 8`!'],
          correctIndex: 1,
          correctFeedback: 'Plus forces center `(3, 3)` to hop outward first, keeping Pagoda well above `4` on the 4-move finish into `(3,3)`!',
        },
        directExplanation:
          'Plus (`Pagoda = 12`) begins by jumping `(3, 3)` outward to `Pagoda = 8`, then sweeps around to land the lone survivor on `(3, 3)` (`Pagoda = 4`).',
        discoveredTakeaway: 'Always reserve enough Pagoda weight (`≥ target weight`) on every intermediate jump (`avoid dumping into low-weight holes`!).',
      },
    },
    {
      id: 'peg-pagoda-design',
      title: '4. Testing Which Weights Form a Valid Pagoda',
      body: 'Not just any grid weighting proves impossibility — a triple `(A, B, C)` along a jump `A → over B → C` MUST obey `w(A) + w(B) ≥ w(C)` (so `Δ = w(C) − w(A) − w(B) ≤ 0`), in BOTH jump directions along the line!',
      preset: { presetId: 'plus' },
      socratic: {
        question: 'Test candidate weights `(w(A), w(B), w(C))` along a line: why does `(1, 1, 2)` pass the Pagoda condition (`1 + 1 ≥ 2`), while `(1, 1, 3)` fails (`jumping A over B into C`)?',
        options: [
          'Any triple `(w(A), w(B), w(C))` with `w(C) > w(A) + w(B)` is valid',
          '`(1, 1, 2)` is valid (`Δ ≤ 0`), `(1, 1, 3)` breaks it',
          'Only negative weights can ever satisfy `w(A) + w(B) ≥ w(C)`',
        ],
        correctIndex: 1,
        correctExplanation:
          'Under `(1, 1, 2)`, jumping `A → over B → C` gives `Δ = 2 − 1 − 1 = 0 ≤ 0` (and backward `C → over B → A` gives `1 − 1 − 2 = −2 ≤ 0`)! Under `(1, 1, 3)`, jumping into `C` gives `Δ = 3 − 1 − 1 = +1 > 0`, letting `Σ w` INCREASE and breaking the invariant (`1, 1, 2, 3, 5…` Fibonacci sequences fail too!).',
        followUp: {
          prompt: 'If weights along three consecutive holes `(A, B, C)` are `(1, 1, 3)` and a peg at `A` jumps over `B` into `C`, what is the change `Δ = w(C) − w(A) − w(B)`?',
          options: ['`Δ = +1` (rises, invalid)', '`Δ = 0` (so `(1, 1, 3)` is a valid Pagoda triple)'],
          correctIndex: 0,
          correctFeedback: 'Total Pagoda weight would rise (`+1`), violating non-increase! Every line triple must satisfy `w(A) + w(B) ≥ w(C)` in both directions.',
        },
        directExplanation:
          '`(1, 1, 2)` obeys `w(A) + w(B) ≥ w(C)` in both directions (`Δ = 0` and `−2`), whereas `(1, 1, 3)` gains `+1` when jumping onto `C`, violating the Pagoda monovariant.',
        discoveredTakeaway: 'Verify EVERY collinear triple `(A, B, C)` in BOTH directions (`w(A)+w(B) ≥ w(C)` AND `w(C)+w(B) ≥ w(A)`) before claiming a Pagoda bound!',
      },
    },
    {
      id: 'peg-s4',
      title: '5. Jump Center Outward on Plus While Watching Pagoda ≥ 4',
      body: 'Face the 5-peg **Plus** puzzle! First verify how total Pagoda (`12`) transitions on move 1 (`jumping center (3,3)`), then perform an opening jump on the board!',
      preset: { presetId: 'plus' },
      acceptAnyValidMove: true,
      taskPrompt: 'Verify the move-1 Pagoda transition on Plus, then make your opening jump from `(3, 3)`!',
      targetHint: 'Click center peg `(3, 3)`, then click an empty distance-2 green hole like `(3, 1)` or `(1, 3)`!',
      socratic: {
        question: 'When center peg `(3, 3)` (weight `4`) jumps over an adjacent peg (weight `2`) onto an outer distance-2 hole (weight `2`), by how much does the board’s total Pagoda value drop (`from 12`)?',
        options: ['Drops by `4`', 'Drops by `0` (`Pagoda stays 12`)', 'Drops below `4` (`impossible!`)'],
        correctIndex: 0,
        correctExplanation:
          'Removing `4 + 2` and adding `2` subtracts `4`, bringing `12 → 8`, cleanly preserving budget `≥ 4` (`to reach (3, 3)` at the end)!',
        followUp: {
          prompt: 'Compute `w(removed: 4 + 2) − w(placed: 2)` when `(3,3)` jumps out onto `(3,1)`:',
          options: ['`2` lost', '`6 − 2 = 4` lost'],
          correctIndex: 1,
          correctFeedback: 'Now click center peg `(3, 3)` and jump outward to watch total Pagoda update `12 → 8`!',
        },
        directExplanation:
          'Center jump `(3, 3)` → outer square exchanges `(4+2) → 2`, dropping Pagoda from `12` to `8` (`≥ 4`).',
        discoveredTakeaway: 'Track Pagoda losses (`4+2→2 = −4`) like a bank account: never dip below your target hole’s Pagoda cost!',
      },
    },
  ],

  'conways-soldiers': [
    {
      id: 'cs-s1',
      title: '1. Why Conway Chose Golden Ratio Weights `σ^d` (`σ² + σ = 1`)',
      body: 'In Conway’s Soldiers, the horizontal red line separates `Row ≤ 0` (your infinite half-plane army) from `Row ≥ 1` (the empty desert). The goal is to get one soldier onto the target row.\n\nTo prove a row is unreachable, Conway uses a **Pagoda function**: assign every square a nonnegative weight so that (1) no legal jump ever increases the total weight, and (2) a soldier standing on the target would have weight `1`. If the entire starting army weighs less than `1`, no sequence of jumps can ever reach the target.\n\nSet `w(target) = 1` and `w(square) = σ^d` on every square at Manhattan distance `d` from the target (Manhattan distance means grid distance: count the squares moved horizontally plus the squares moved vertically, with no diagonals). A forward jump from distance `d + 2` over `d + 1` onto `d` replaces weights `σ^{d+2} + σ^{d+1}` with `σ^d`. To make that exchange never increase the total, we need `σ^d ≥ σ^{d+1} + σ^{d+2}`, or after dividing by `σ^d`, `1 ≥ σ + σ²`. Conway chooses the positive root `σ = (√5 − 1)/2` of `σ² + σ = 1`, which turns the inequality into an exact equality: `σ^d = σ^{d+1} + σ^{d+2}`.',
      preset: {
        targetRow: 5,
        soldiers: [
          '0,-3', '0,-2', '0,-1', '0,0', '0,1', '0,2', '0,3',
          '-1,-3', '-1,-2', '-1,-1', '-1,0', '-1,1', '-1,2', '-1,3',
          '-2,-2', '-2,-1', '-2,0', '-2,1', '-2,2',
          '-3,-1', '-3,0', '-3,1', '-4,0',
        ],
      },
      socratic: {
        question: 'When a soldier at distance `d + 2` jumps FORWARD over `d + 1` onto `d`, total weight changes by `σ^d − σ^{d+1} − σ^{d+2}`. Why did Conway set **`σ = (√5 − 1)/2 ≈ 0.618034` (`satisfying σ² + σ = 1`)**?',
        options: [
          'Because `σ = 1/2` gives sum `1`',
          'Because `σ² = 2` makes forward jumps increase weight',
          'Because `σ² + σ = 1` makes **forward jumps EXACTLY conserve Pagoda weight (`Δ = 0`)**',
        ],
        correctIndex: 2,
        correctExplanation:
          'Factoring out `σ^d` gives `σ^d(1 − σ − σ²) = 0`. Solving `σ² + σ − 1 = 0` gives `σ = (−1 ± √5)/2`; the positive root is `(√5 − 1)/2 ≈ 0.618`. With that choice every forward jump toward the target is **exactly weight-preserving**, while sideways or backward jumps strictly lose weight. So the total Pagoda weight can never increase, and reaching the target would require weight `1`.',
        followUp: {
          prompt: 'Verify what happens on a SIDEWAYS jump (`(r, c)` at dist `d`, `(r, c±1)` at dist `d+1` or `d`, landing on `d`): if `A` and `B` stay at distance `≥ d` and land at `d + 2`? No: e.g. `σ^{d+1} + σ^d → σ^{d+1}` loses `-σ^d < 0`! Only jumping CLOSER (`d+2` over `d+1` → `d`) gives `σ^d(1 − σ − σ²)` — what root `(0 < σ < 1)` makes `1 − σ − σ² = 0`?',
          options: ['`σ = 0.5`', '`σ = (√5 − 1)/2 ≈ 0.618`'],
          correctIndex: 1,
          correctFeedback: 'Setting `σ² + σ = 1` turns forward moves into exact lossless Pagoda exchanges (`Δ = 0`)!',
        },
        directExplanation:
          'With `σ = (√5 − 1)/2`, `σ² + σ = 1` guarantees a forward jump conserves weight (`σ^{d+2} + σ^{d+1} = σ^d`), while sideways or backward jumps lose strictly more than `0`. The total weight therefore never increases from its starting value, and a soldier on the target would need weight `1` all by itself.',
        discoveredTakeaway: 'Conway’s Magic Root: `σ = (√5 − 1)/2` (`σ² + σ = 1`) makes progress lossless while prohibiting excess weight (`Δ ≤ 0`)!',
      },
    },
    {
      id: 'cs-s2',
      title: '2. Why Even an INFINITE Army Can NEVER Reach Row 5!',
      body: 'Sum `σ^d` across **EVERY SINGLE SQUARE IN THE ENTIRE INFINITE LOWER HALF-PLANE** (`all r ≤ 0, all −∞ < c < +∞`) targeting **`(Row 5, Col 0)`** (`distance to (0,0) = 5`!).',
      preset: {
        targetRow: 5,
        soldiers: [
          '0,-3', '0,-2', '0,-1', '0,0', '0,1', '0,2', '0,3',
          '-1,-3', '-1,-2', '-1,-1', '-1,0', '-1,1', '-1,2', '-1,3',
        ],
      },
      socratic: {
        question: 'Summing `c = 0` (`σ⁵ + σ⁶ + … = σ⁵/(1−σ)`) plus symmetric wings `c = ±1, ±2…` gives `Σ_infinite = σ⁵/(1 − σ) × (1 + 2σ/(1 − σ))`. Using `1 − σ = σ²` and `σ + 1 = σ⁻¹`, what does `Σ_infinite` for **Row 5** simplify to?!',
        options: [
          '`0.5` (even Row 4 is impossible!)',
          'EXACTLY **`1.000000`**',
          'Infinite (`∞`) — Row 5 just needs more soldiers',
        ],
        correctIndex: 1,
        correctExplanation:
          'Check that algebra: `σ⁵ / σ² × (1 + 2σ / σ²) = σ³ (1 + 2/σ) = σ³ + 2σ² = σ³ + σ² + σ² = σ(σ²+σ) + σ² = σ + σ² = 1` EXACTLY!! Any finite army misses positive tail squares, forcing total Pagoda **`< 1`** forever!',
        followUp: {
          prompt: 'Look at that stunning identity using `σ² + σ = 1`: what does `σ⁵ / (1 − σ) · (1 + 2σ/(1 − σ))` simplify down to when `1 − σ` gets replaced by `σ²`?',
          options: ['`2`', '`σ³ + 2σ² = (σ³ + σ²) + σ² = σ + σ² = 1` EXACTLY!'],
          correctIndex: 1,
          correctFeedback: 'An infinite army sums to `1` — meaning EVERY finite starting army sums to `< 1` (`impossible to reach Row 5 weight 1`!)!',
        },
        directExplanation:
          'Substituting `1 − σ = σ²` reduces the infinite Row-5 half-plane geometric sum cleanly to `σ³ + 2σ² = σ + σ² = 1`, proving every finite army has weight `< 1` and can never reach Row 5.',
        discoveredTakeaway: 'Conway’s Row 5 Proof: infinite half-plane Pagoda = `1` ⇒ EVERY finite army `< 1` ⇒ **Row 5 is IMPOSSIBLE** (`Row 4 needs ≥ 20`)!',
      },
    },
    {
      id: 'cs-s3',
      title: '3. Checkpoint: Minimum Soldiers for Rows 1, 2, 3, 4',
      body: 'Contrast Row 2 (`4 soldiers`), Row 3 (`8 soldiers`), Row 4 (`20 soldiers`), and Row 5 (`impossible!`).',
      preset: {
        targetRow: 2,
        soldiers: ['0,0', '-1,0', '0,-1', '0,-2'],
      },
      socratic: {
        question: 'For Target `(2, 0)`, examine the tight 4-soldier L-formation `[(0,0), (-1,0), (0,-1), (0,-2)]` at distances `[2, 3, 3, 4]`. Since `σ² + 2σ³ + σ⁴ = σ(σ²+σ) + σ²(σ²+σ) = σ + σ² = 1.0000`, why does this exact army have ZERO slack?',
        options: [
          'Every single jump in the 4-soldier Row-2 solution MUST be strictly forward (`Δ = 0`!), arriving at `(2, 0)` with exact weight `1.0000`!',
          'You can waste 1 sideways jump and still reach `(2, 0)`',
          'Row 2 needs 8 soldiers',
        ],
        correctIndex: 0,
        correctExplanation:
          'Because `(σ² + σ³) + (σ³ + σ⁴) = σ + σ² = 1.0000` holds with zero slack, even a single backward or orthogonal jump drops total weight below `1` and makes `(2, 0)` unreachable!',
        followUp: {
          prompt: 'Check `σ² + 2σ³ + σ⁴` using `σ² + σ = 1`: `(σ² + σ³) = σ(σ² + σ) = σ`, and `(σ³ + σ⁴) = σ²(σ² + σ) = σ²`. What is `σ + σ²`?',
          options: ['`0.5`', '`1`'],
          correctIndex: 1,
          correctFeedback: 'Zero margin! Every move (`(-1,0)→(1,0)`, then `(0,-2)→(0,0)`, then `(0,0)→(2,0)`) preserves `1.0000`!',
        },
        directExplanation:
          '`σ² + 2σ³ + σ⁴ = σ + σ² = 1`, proving `4` is the exact tight minimum for Row 2 with zero wasted potential.',
        discoveredTakeaway: 'Tight Conway bounds: Row 1 (`2`), Row 2 (`4`), Row 3 (`8`), Row 4 (`20` — tight!), Row 5 (`∞`!).',
      },
    },
    {
      id: 'cs-jump-directions',
      title: '4. Which Jump Directions Waste Zero Pagoda Weight?',
      body: 'Conway’s distance `d(r, c) = (targetRow − r) + |c − targetCol|` assigns weight `σ^d`. Every jump either steps TOWARD the target (`d+2, d+1 → d`), AWAY from it (`d, d+1 → d+2`), or symmetrically across the target axis (`|c|` moves `1 → 0 → 1`).',
      preset: {
        targetRow: 2,
        soldiers: ['0,0', '-1,0', '0,-1', '0,-2'],
      },
      socratic: {
        question: 'In Row 2 (`[(0,0), (−1,0), (0,−1), (0,−2)]` targeting `(2, 0)`), why are BOTH forward Northward jumps AND inward horizontal jumps `(0,−2) → (0,0)` lossless (`Δ = 0`), while jumping backward or outward loses potential?',
        options: [
          'Forward and inward jumps keep `Δ = 0`',
          'Only straight vertical jumps forward keep `Δ = 0`',
          'Jumping sideways outward preserves total Pagoda weight',
        ],
        correctIndex: 0,
        correctExplanation:
          'ANY jump stepping closer (`distances d+2, d+1 → d`, whether upward vertically OR sideways inward toward `c = 0` like `(0,−2)→(0,0)`) has change `σ^d − σ^{d+1} − σ^{d+2} = σ^d(1 − σ − σ²) = 0`! Jumping away (`d, d+1 → d+2`) changes weight by `σ^{d+2} − σ^{d+1} − σ^d < 0`, wasting weight irreversibly!',
        followUp: {
          prompt: 'When `(0, −2)` (distance `4` from `(2, 0)`, weight `σ⁴`) jumps horizontally INWARD over `(0, −1)` (`σ³`) onto `(0, 0)` (`σ²`), what is `σ² − σ³ − σ⁴`?',
          options: ['`σ⁴ + σ³ − σ² = +1` (strictly increases)', '`0` (since `σ² = σ³ + σ⁴`)'],
          correctIndex: 1,
          correctFeedback: 'Golden identity `σ² + σ = 1` holds along EVERY step decreasing `d` (`North` OR inward `East/West`!), while outward/backward jumps strictly lose weight!',
        },
        directExplanation:
          'Any jump strictly decreasing Manhattan distance `d` by 2 (`distances d+2, d+1 → d`) gives `Δ = σ^d(1 − σ − σ²) = 0`; outward or backward jumps decrease total weight.',
        discoveredTakeaway: 'Lossless (`Δ = 0`) jumps must step strictly closer to target `(targetRow, targetCol)`: North OR horizontally inward!',
      },
    },
    {
      id: 'cs-s4',
      title: '5. Climb Onto Row +1 Without Wasting Pagoda Weight',
      body: 'Start with the exact 4-soldier Row-2 L-formation (`[(0,0), (-1,0), (0,-1), (0,-2)]`, `Pagoda = 1.0000`). Pick the first step onto Row `+1` that preserves `1.0000` (`so (0,-2)→(0,0)→(2,0)` finishes!), then jump it on the board!',
      preset: {
        targetRow: 2,
        soldiers: ['0,0', '-1,0', '0,-1', '0,-2'],
      },
      acceptAnyValidMove: true,
      taskPrompt: 'Select the lossless opening jump onto Row `+1`, then execute it on the board!',
      targetHint: 'Compare `(-1, 0) → (1, 0)` (climbing straight up Column 0 over `(0, 0)`) vs. `(0, 0) → (0, +2)` or jumping `(0, -1)`!',
      socratic: {
        question: 'From `[(0,0), (-1,0), (0,-1), (0,-2)]` (`target (2, 0)`), compare jumping `(-1, 0) → (1, 0)` versus moving `(0, -2) → (0, 0)` later vs moving `(0, 0) → (0, -2)` / `(0, -1)` away: which opening jump keeps Pagoda `= 1.0000` and completes Row 2 in 3 moves?',
        options: [
          'Jump `(0, 0)` sideways away from `(2, 0)`',
          'Jumping `(0, 0)` onto `(0, 2)` increases Pagoda above 1',
          'Jump **`(-1, 0) → (1, 0)`** straight up Column 0',
        ],
        correctIndex: 2,
        correctExplanation:
          'Every one of the three jumps `(-1,0) → (1,0)`, `(0,-2) → (0,0)`, and `(0,0) → (2,0)` converts `σ^{d+2} + σ^{d+1} → σ^d` (`Δ = 0`), finishing cleanly on `(2, 0)` with weight `1.0000`!',
        followUp: {
          prompt: 'Note `(−1, 0) → (1, 0)` jumps straight up Column 0 onto Row `+1` cleanly along the vertical axis toward Row 2 — click `(-1, 0)`, then click `(1, 0)`!',
          options: ['Jump `(0, 0)` sideways', 'Jump `(-1, 0)` straight over `(0, 0)` onto `(1, 0)`!'],
          correctIndex: 1,
          correctFeedback: 'Click `(-1, 0)` and jump straight onto `(1, 0)` (`Row +1`)!',
        },
        directExplanation:
          'Jumping `(-1, 0)` over `(0, 0)` onto `(1, 0)` keeps `d = 3+2 → 1` strictly forward, holding full Pagoda weight along the target column (`and remember T/L-shaped 4-soldier sets like (0,0), (-1,0), (-2,0), (-1,-1) complete Row 2`!).',
        discoveredTakeaway: 'Never jump AWAY from the target row/col when budget equals `1.000` (`Δ < 0` breaks solvability immediately)!',
      },
    },
  ],

  'fifteen-puzzle': [
    {
      id: 'fp-s1',
      title: '1. Why Every Slide Flips TWO Parities Together',
      body: 'In the 15-Puzzle (`4×4`), think of every slide into the blank (`0`) as swapping `0` with one adjacent tile on a **checkerboard coloring** of the grid. Inspect Sam Loyd’s swapped board `[1..13, 15, 14, 0]`.',
      preset: { size: 4, tiles: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14, 0] },
      socratic: {
        question: 'Every single tile slide swaps two entries (1 transposition, flipping permutation parity!) AND moves the blank `0` 1 step (flipping its taxicab/checkerboard color!). Therefore, whenever `0` returns to its home bottom-right corner, which permutations of `1..15` are EVER reachable?',
        options: [
          'Only cyclic shifts of `1..15`',
          'ONLY **even permutations**',
          'All `15!` arrangements can be solved with enough slides',
        ],
        correctIndex: 1,
        correctExplanation:
          'Walking the blank on a bipartite grid from `(3,3)` back to `(3,3)` ALWAYS takes an **even** number of slides — composing an even number of transpositions! Swapping `14 ↔ 15` alone is a `1`-transposition (odd permutation), forever locked out!',
        followUp: {
          prompt: 'On a checkerboard, can you walk a rook 1 step at a time from a white corner `(3, 3)` back onto that exact same corner `(3, 3)` in an **ODD** number of steps?',
          options: ['Yes — in 15 steps', 'Never'],
          correctIndex: 1,
          correctFeedback: 'Even round trips = even transpositions (`A₁₅`), forever separating solvable states from Sam Loyd’s `(14, 15)` component!',
        },
        directExplanation:
          'Returning the blank to bottom-right requires an even taxicab loop (`bipartite grid`), allowing only the Alternating Group `A₁₅` of even permutations.',
        discoveredTakeaway: '15-Puzzle Conservation Law: `Permutation Parity === Blank Checkerboard Parity`!',
      },
    },
    {
      id: 'fp-s2',
      title: '2. Counting `(Inversions + BlankRowFromBottom)` on `n × n`',
      body: 'Test ANY intermediate state (not just blank at bottom-right!) using our HUD’s exact formula: `Inversions` (`pairs i < j with tile[i] > tile[j]`) and `BlankRowFromBottom` (`1` for bottom row, `4` for top row on `4×4`).',
      preset: { size: 4, tiles: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14, 0] },
      socratic: {
        question: 'Check the solved board `[1..15, 0]`: `Inversions = 0` (even) and `BlankRowFromBottom = 1` (`1` = odd), so `0 + 1 = 1` (**ODD**). Now check **Sam Loyd `[1..13, 15, 14, 0]`**: what are `Inversions` and `(Inversions + BlankRowFromBottom)`?',
        options: [
          '`Inversions = 1` (`15` before `14`!) + `BlankRowFromBottom = 1` = **`2` (EVEN → UNSOLVABLE on `4×4`)**!',
          '`Inversions = 0`, `Sum = 1`',
          '`Inversions = 2`, `Sum = 3` (`Solvable!`)',
        ],
        correctIndex: 0,
        correctExplanation:
          'On any even-width `n × n` (`like 4×4`), sliding horizontally leaves both terms fixed, while sliding vertically flips BOTH `BlankRowFromBottom` (`±1`) and `Inversions` (`3` tiles jumped = odd flip, cancelling `±1 + ±1 ≡ 0 mod 2`!), conserving `(Inv + BlankRowFromBottom) mod 2`!',
        followUp: {
          prompt: 'How many inverted out-of-order pairs exist in `[1,2,3,4, 5,6,7,8, 9,10,11,12, 13,15,14,0]`?',
          options: ['`2` inversions', 'Exactly `1` inversion'],
          correctIndex: 1,
          correctFeedback: 'On even `n` (`4×4`), a vertical slide crosses `n − 1 = 3` tiles (odd!) + `1` row change = `4` (even), keeping `(Inv + BlankRowFromBottom) mod 2` strictly invariant!',
        },
        directExplanation:
          'Solvability on even-width `4×4` requires `(Inversions + BlankRowFromBottom) % 2 === 1`. Sam Loyd’s `1 + 1 = 2` fails cleanly.',
        discoveredTakeaway: 'Invariant Formula: `n` odd (`3×3`) ⇒ `Inv even`;  `n` even (`4×4`) ⇒ `(Inv + BlankRowFromBottom)` **ODD**!',
      },
    },
    {
      id: 'fp-s3',
      title: '3. Checkpoint: `3 × 3` vs `4 × 4` Parity Rules',
      body: 'Why doesn’t `BlankRowFromBottom` enter the parity rule on `3 × 3` (an ODD grid)?',
      preset: { size: 3, tiles: [1, 2, 3, 4, 5, 6, 0, 7, 8] },
      socratic: {
        question: 'When the blank moves **vertically** (`1 row`) on a `3 × 3` board (`width 3`), how many tiles does it jump past in reading order — and why does `Inversions % 2 === 0` ALONE decide `3 × 3` solvability?',
        options: [
          'Because `3×3` boards allow diagonal slides',
          'Because `3×3` has `3!` states only',
          'A vertical step on `3×3` crosses **`n − 1 = 2` (EVEN!)** tiles in reading order',
        ],
        correctIndex: 2,
        correctExplanation:
          'Because `n − 1 = 2` is even on ANY odd `n × n` grid, vertical slides transpose the blank past an EVEN count of tiles (`2` swaps = even permutation in reading list!), preserving `Inversions mod 2` directly (`must be EVEN`)!',
        followUp: {
          prompt: 'In reading order of `[1, 2, 3, 4, 5, 6, 0, 7, 8]` after sliding tile `4` down into `0` (`[1,2,3, 0,5,6, 4,7,8]`), how many tiles lie strictly between `4`’s old index (`3`) and new index (`6`)?',
          options: ['`3` tiles', 'Exact `2` tiles (`5` and `6` — `n − 1 = 2`!), changing inversion parity by `2 ≡ 0 (mod 2)`!'],
          correctIndex: 1,
          correctFeedback: 'On ANY odd grid (`3×3, 5×5`), vertical moves cross `n − 1` = EVEN tiles, keeping Inversions parity alone conserved!',
        },
        directExplanation:
          'Vertical blank shifts jump `n − 1` neighbors in reading order: `n − 1` is EVEN for odd grids (`Inv mod 2` fixed) and ODD for even grids (`(Inv + row) mod 2` fixed).',
        discoveredTakeaway: 'Vertical slides jump `n − 1` tiles in reading order: that’s WHY even and odd grid sizes differ by `BlankRowFromBottom`!',
      },
    },
    {
      id: 'fp-s4',
      title: '4. Finish `[1..14, 0, 15]` and Verify `(Inv + Row) = 1`',
      body: 'Start from `[1..14, 0, 15]` (where `15` sits 1 slide away). Compute `(Inversions + BlankRowFromBottom)` right now, then slide tile `15` to solve it!',
      preset: { size: 4, tiles: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 0, 15] },
      acceptAnyValidMove: true,
      taskPrompt: 'Compute the solvable parity value for `[1..14, 0, 15]`, then click Tile `15` to solve the puzzle!',
      targetHint: 'Remember `Inversions` ignores `0` (the blank)! Count how many pairs `1..15` are out of ascending order, then click Tile `15`!',
      socratic: {
        question: 'In `[1..14, 0, 15]`, `0` is left of `15` (so `BlankRowFromBottom = 1`). Remember we ignore `0` when counting tile inversions `1..15`! What are `Inversions` and `(Inv + BlankRowFromBottom)` right now?',
        options: [
          'Unsolvable (`Sum = 2`)',
          '`Inversions = 0` (`1..15` are ALREADY sorted ascending!) and `BlankRowFromBottom = 1` → Sum = `1`',
          '`Inversions = 1` (`0` counts before `15`)',
        ],
        correctIndex: 1,
        correctExplanation:
          'Yes! Zero (`the blank`) NEVER counts toward `Inversions`: `1..15` have `0` inversions, making `0 + 1 = 1` (odd → solvable)! Click Tile `15` to slide left and watch it solve!',
        followUp: {
          prompt: 'Check strictly ascending order among the **numbered tiles** `[1, 2, …, 14, 15]` (skipping `0`): are ANY numbered tiles out of order right now?',
          options: ['One inversion (`14, 15`)', 'None (`0` inversions!)'],
          correctIndex: 1,
          correctFeedback: 'With `0` inversions + `BlankRowFromBottom = 1` (`= 1` ODD), click Tile `15` to solve!',
        },
        directExplanation:
          '`[1..14, 0, 15]` already has `0` inversions (`ignoring blank 0`) and `BlankRow = 1` (`Sum = 1`, solvable in 1 slide!).',
        discoveredTakeaway: 'Never include the blank `0` in `Inversions` — track `0` separately via `BlankRowFromBottom` on even grids!',
      },
    },
  ],

  'rubiks-cube': [
    {
      id: 'rc-s1',
      title: '1. Group Commutators `[A, B] = A B A⁻¹ B⁻¹`',
      body: 'Winning Ways Ch. 24 unlocks Rubik’s Cube cleanly using **Group Commutators**: apply macro `A`, macro `B`, undo `A⁻¹`, undo `B⁻¹`.',
      preset: {},
      socratic: {
        question: 'If sequence `A` disturbs **only the bottom-right corner/slot** of the Top (`U`) layer (`leaving the rest of U untouched!`), and `B = U` rotates the Top layer `90°`, WHY does the commutator **`[A, U] = A · U · A⁻¹ · U⁻¹`** twist/cycle ONLY ~3 cubies while leaving the ENTIRE rest of the cube solved?!',
        options: [
          'Because ANY cubie NOT touched by BOTH `A` and `U` cancels cleanly',
          'Because `U` undoes `A` automatically',
          'Because every cube macro has order 2',
        ],
        correctIndex: 0,
        correctExplanation:
          'Wherever `A` and `B` act on disjoint cubies, they commute (`AB = BA ⇒ ABA⁻¹B⁻¹ = I`)! Thus a commutator concentrates the ENTIRE effect onto the tiny intersection of `A` and `B` — letting you build surgical `3-cycles` and `2-twists`!',
        followUp: {
          prompt: 'Consider cubies on the Bottom (`D`) face touched by a deep move `A`, while `B = U` turns ONLY the Top layer. Do `A` and `B` overlap on the `D`-face cubies?',
          options: ['Yes — they tangle permanently', 'NO — wait if `A` changes `D` cubies and `U` doesn’t move `D`, `A` changes them and `A⁻¹` (`at the end of ABA⁻¹B⁻¹`) UNDOES all `D` changes identically!!'],
          correctIndex: 1,
          correctFeedback: 'Everything OUTSIDE the intersection of `A`’s slice and `B`’s slice cancels back to solved automatically!',
        },
        directExplanation:
          'Commutators `[A, B] = ABA⁻¹B⁻¹` annihilate everywhere outside `supp(A) ∩ supp(B)`, creating surgical `3-cycles` and pair flips (`like [R, U]`).',
        discoveredTakeaway: 'Commutator Law `[A, B] = A B A⁻¹ B⁻¹`: isolate ANY single cubie in `U` with `A`, spin `U`, reverse `A⁻¹ U⁻¹` → clean 3-cycle!',
      },
    },
    {
      id: 'rc-s2',
      title: '2. Why `1/12` Parity Laws Lock Cube Reachability',
      body: 'Just like the `1/2` invariant on the 15-Puzzle (`only A₁₅ reachable`), Rubik’s Cube obeys THREE simultaneous conservation invariants cutting random reassemblies by **`3 × 2 × 2 = 12`**!',
      preset: {},
      socratic: {
        question: 'Every quarter face turn (`90°`) cycles 4 corners (`a 4-cycle = ODD perm!`) AND cycles 4 edges (`ODD perm!`) simultaneously. What THREE conservation laws MUST every reachable cube state satisfy?',
        options: [
          'Corner twist `≡ 0 (mod 2)` and edges rotate `mod 3`',
          'Corner permutation parity stays strictly even overall',
          'Twist `≡ 0 (3)`, flip `≡ 0 (2)`, same perm parity',
        ],
        correctIndex: 2,
        correctExplanation:
          'One `90°` turn does ONE 4-cycle on corners AND ONE 4-cycle on edges (`odd + odd = both change parity together`!), while preserving mod-3 corner twists and mod-2 edge flips — leaving only `1/12` of all naive assemblies solvable!',
        followUp: {
          prompt: 'Why is it impossible to swap ONLY two edge pieces on a Rubik’s Cube while keeping all 8 corners fixed (`no corners moved`)?',
          options: ['Because edge swaps change twists mod 3', 'Because every `90°` turn changes BOTH corner parity and edge parity together'],
          correctIndex: 1,
          correctFeedback: 'A single 2-edge transposition (`odd` edges, `even` corners) breaks `sgn(C) = sgn(E)` parity — impossible (`only 3-cycles of edges or 2-edges+2-corners are legal!`)!',
        },
        directExplanation:
          'Legal cube moves enforce `(∑corner_twist) ≡ 0 (mod 3)`, `(∑edge_flip) ≡ 0 (mod 2)`, and `sgn(corners) === sgn(edges)` — leaving exactly `1/12` (`4.3 × 10¹⁹`) solvable positions.',
        discoveredTakeaway: 'Cube Conservation Laws: `Corner twist mod 3 = 0`, `Edge flip mod 2 = 0`, and `Parity(Corners) = Parity(Edges)`!',
      },
    },
    {
      id: 'rc-s3',
      title: '3. Checkpoint: Impossible Corner Twist',
      body: 'Test the `1/12` Conservation Theorem on a classic Rubik’s Cube prank.',
      preset: {},
      socratic: {
        question: 'If a friend pops out ONE corner cubie on a solved Rubik’s Cube and snaps it back twisted `120°` clockwise (`leaving all 7 other corners and all 12 edges untouched`), what happens when you try to solve it?',
        options: [
          'Flipping 2 edges compensates for 1 corner twist',
          'Mathematically IMPOSSIBLE',
          'Repeating `[R, U]` solves it cleanly',
        ],
        correctIndex: 1,
        correctExplanation:
          'Corner orientation mod 3 is independent of edge orientation (`mod 2`) and permutation parity (`±1`): twisting 1 corner puts the cube into one of the `2/3` unreachable orientation orbits!',
        followUp: {
          prompt: 'In any valid move sequence from Solved, what MUST the sum of all 8 corner orientations (`0 = solved, 1 = +120° CW, 2 = −120° CCW`) equal modulo `3`?',
          options: ['`1 (mod 3)`', '`0 (mod 3)`'],
          correctIndex: 1,
          correctFeedback: 'Twisting 1 single corner gives `1 ≢ 0 (mod 3)`, guaranteed unsolvable by legal face turns!',
        },
        directExplanation:
          'Because `∑ corner_twist ≡ 0 (mod 3)` is an exact group invariant, a single `+120°` corner twist leaves `1 ≢ 0 (mod 3)` and cannot be solved cleanly.',
        discoveredTakeaway: 'Never chase a solitary twisted corner (`mod 3 ≠ 0`): either 2 opposite corners or 3 matching corners twist together!',
      },
    },
    {
      id: 'rc-s4',
      title: '4. Test a Surgical `3-Edge Cycle` Macro',
      body: 'Watch the **Commutator Principle** in action! Predict which cubies the `3-Edge Cycle` macro preserves vs. cycles, then run it on the 2D net!',
      preset: {},
      acceptAnyValidMove: true,
      taskPrompt: 'Answer what a pure `3-Edge Cycle` obeys mathematically, then click the **3-Edge Cycle** macro button!',
      targetHint: 'Look at the macro buttons below the face turns (`3-Edge Cycle`, `Commutator [R, U]`) — click **3-Edge Cycle** and verify all 8 corners stayed fixed!',
      socratic: {
        question: 'Why does a pure `3-Edge Cycle` (`A → B → C → A`, leaving all other cubies untouched) satisfy ALL THREE Rubik’s conservation laws (`while a 2-Edge Swap does NOT`)?',
        options: [
          'A `3-cycle` is an **EVEN permutation** (`= 2 swaps`!), keeping `Edge Parity = Even = Corner Parity`, with zero flips/twists!',
          'A `3-cycle` is an odd permutation balancing corner twists',
          'Because it touches 3 corners too',
        ],
        correctIndex: 0,
        correctExplanation:
          'Every 3-cycle decomposes into `2` transpositions (`EVEN`!) so edge parity matches the fixed corners (`EVEN`), leaving `8` corners solved!',
        followUp: {
          prompt: 'How many transpositions (`2-swaps`) compose one 3-cycle `(A, B, C)` — is a 3-cycle an EVEN or ODD permutation?',
          options: ['ODD (`1` swap)', 'EVEN'],
          correctIndex: 1,
          correctFeedback: 'EVEN 3-cycles conserve `sgn(Corners) = sgn(Edges)` cleanly — click **3-Edge Cycle** on the board now to see!',
        },
        directExplanation:
          '3-cycles are even permutations (`sgn = +1`), conserving `sgn(Corners) = sgn(Edges) = +1` while repositioning only 3 edges.',
        discoveredTakeaway: 'All pure single-type piece moves (`3-edge cycles`, `3-corner cycles`, `dual flips/twists`) preserve parity cleanly!',
      },
    },
  ],

  'soma-cube': [
    {
      id: 'sm-s1',
      title: '1. Checkerboard-Coloring the `3×3×3` Cube (`14 Black vs 13 White`)',
      body: 'Piet Hein’s 7 non-convex Soma polycubes (`one 3-cube V + six 4-cubes L, T, Z, A, B, P = 27`) pack into a `3×3×3` cube. Checkerboard-color all `27` unit cells (`black if (x+y+z) even, white if odd`)!',
      preset: {},
      socratic: {
        question: 'If corner `(0, 0, 0)` is Black (`0+0+0 = 0 even`), then ALL **8 outer corners** `(±/even sums)` are **BLACK**! Total Black = `14`, Total White = `13`. Now check the 7 Soma pieces: SIX of them (`V, L, Z, A, B, P`) split `(2:1)` or `(2:2)` cleanly (`0` excess), EXCEPT **which ONE piece has a `3:1` checkerboard imbalance**?',
        options: [
          'The `V`-piece (`3:0`)',
          'All 7 pieces have equal black and white cubes',
          'The **`T`-piece**',
        ],
        correctIndex: 2,
        correctExplanation:
          'Let’s check BOTH `V` (`3` cells → `2:1`, diff `±1`) and `T` (`4` cells → **`3:1`, diff `±2`**!). Because `14 − 13 = +1`, `L, Z, A, B, P` ALL have `diff = 0` (`2 Black, 2 White`), leaving **`diff(T) + diff(V) = +1`**, which forces **`T` to take `3 Black + 1 White` (`diff = +2`) AND `V` to take `1 Black + 2 White` (`diff = −1`)** EVERY SINGLE TIME!!',
        followUp: {
          prompt: 'Check the checkerboard split of `T` (`crossbar of 3 + middle stem of 1`): the 3 collinear crossbar cells alternate `(Black, White, Black)` (`or W, B, W`), and the central stem touching the middle cell has the SAME color as the two ends! What is `diff(T)`?',
          options: ['`2 − 2 = 0` (equal split)', '`3 − 1 = ±2`'],
          correctIndex: 1,
          correctFeedback: 'Because `T` contributes `±2` and `V` (`3` cubes) contributes `±1` to achieve `14 − 13 = +1`, `T` MUST ALWAYS be `+2` (`3 Black`) and `V` MUST be `−1` (`1 Black, 2 White`)!',
        },
        directExplanation:
          '`L, Z, A, B, P` each hold `2B + 2W` (`diff = 0`). To match the `3×3×3` excess `14B − 13W = +1`, **EVERY** Soma solution must orient **`T` as `3B + 1W` (`+2`)** and **`V` as `1B + 2W` (`−1`)**!',
        discoveredTakeaway: 'Parity Proof (Ch. 24): In ALL 240 Soma Cube solutions, `T` MUST occupy `3 Black + 1 White` cells and `V` occupies `1 Black + 2 White`!',
      },
    },
    {
      id: 'sm-s2',
      title: '2. Why Conway’s Corner Parity (`SOMAP`) Locks Piece `T` Into Corners!',
      body: 'Look even deeper: where DO the `8` Black outer corners of `3×3×3` go? Count how many outer-cube **CORNERS (`degree-3 corners`)** each of the 7 Soma pieces CAN occupy simultaneously!',
      preset: {},
      socratic: {
        question: 'Corner cells sit at the ends of 3-cell outer edges (`(0,0,0), (2,0,0), …`), so the flat 3-cell crossbar of `T` covers either `2` corners (along an outer edge) or `0` corners (inside a face). Since `T` must be `3B + 1W` (`crossbar ends = Black`), if `T` sat inside a face (`0` corners), what happens to the remaining 6 pieces (`V, L, Z, A, B, P`)?',
        options: [
          '`V` covers `3` corners at once',
          'They can cover at most `7` corners total (`V(1)+L(2)+Z(1)+A(1)+B(1)+P(1) = 7 < 8`) when constrained by checkerboard parity',
          '`T` can cover `3` corners at once',
        ],
        correctIndex: 1,
        correctExplanation:
          'Conway’s famous **Corner Parity** counts how many of the `8` cube corners each placement covers: `T` covers `2` (or `0` when face-centered), anchoring Conway, Berlekamp & Guy’s celebrated **SOMAP** (`all 240 solutions connected by local 2/3-piece swaps`)!',
        followUp: {
          prompt: 'Why can the `T`-piece NEVER cover an **ODD** number (`1` or `3`) of `3×3×3` cube corners?',
          options: ['`T` covers `1` corner cleanly', 'Look at `T`’s 4 cells'],
          correctIndex: 1,
          correctFeedback: 'Even-corner parity (`0` or `2`) of `T` (alongside checkerboard parity!) eliminates huge branches of dead-end Soma searches immediately!',
        },
        directExplanation:
          '`T` can only cover `0` or `2` of the 8 outer corners (`always even`), while Checkerboard `+2` forces `T`’s two ends onto Black cells — organizing all 240 solutions in the SOMAP.',
        discoveredTakeaway: 'Place `T` FIRST (`with crossbar ends on Black outer corners, covering 2 corners`) to prune impossible Soma starts!',
      },
    },
    {
      id: 'sm-s3',
      title: '3. Checkpoint: Verifying `V` and `T` Parity Together',
      body: 'Verify why swapping ONLY `V` and `T` checkerboard colors never happens.',
      preset: {},
      socratic: {
        question: 'Since ALL `8` outer corners of the `3×3×3` cube (`(0,0,0), (2,0,0), (0,2,0), …`) have EVEN coordinate sum (`0, 2, 4, 6` → **Black!**), what is IMPOSSIBLE for Piece `V` (whose 3 cells must total `1 Black + 2 White`)?',
        options: [
          'Both wings cannot touch outer cube corners',
          'Piece `V` can never touch any corner (`it must cover 0 corners`)',
          'Piece `V` uses `3` Black cells',
        ],
        correctIndex: 0,
        correctExplanation:
          'If BOTH wings of `V` sat on Black outer corners (`e.g. (0,0,0)` and `(2,0,0)`? No, `V` has wings at `(0,1)` and `(1,0)` around corner `(0,0)` = `1 Black corner + 2 White edge-centers = 1B+2W!`), whereas centering `V`’s elbow on an edge-center (`White`) touches `2` Black corners (`2B + 1W`) — FORBIDDEN!',
        followUp: {
          prompt: 'Check `V`’s elbow cell (`middle of the L-triomino`): in `1B + 2W`, WHICH cell of `V` (`the corner elbow`, or `both wing tips`) MUST be the single **Black** cell?',
          options: ['Both outer tips', 'The corner **elbow** (`so both outer tips of V sit on White!`), which ALSO means if `V` touches a cube corner, `V`’s elbow sits ON the corner!'],
          correctIndex: 1,
          correctFeedback: 'Incredible deduction! `V` (`1B + 2W`) can ONLY occupy an outer cube corner WITH ITS ELBOW (`never straddling two Black cells`)!',
        },
        directExplanation:
          'Because `V` must take `1B + 2W` (with `1` elbow between `2` opposite-color wings), `V`’s elbow MUST always lie on a **Black** cell (`never on a White edge-center`!).',
        discoveredTakeaway: 'Never place `V`’s center elbow on a White square (`(x+y+z)` odd) — it ALWAYS triggers an unsolvable checkerboard parity deadlock!',
      },
    },
    {
      id: 'sm-s4',
      title: '4. Place `T` (`3B + 1W`) Along a Cube Edge!',
      body: 'Apply your Checkerboard + Corner Parity invariant on the live `3×3×3` layers (`Layer z=1, z=2, z=3`)!',
      preset: {},
      acceptAnyValidMove: true,
      taskPrompt: 'Select the right checkerboard placement constraint for `T`, then orient and place piece `T` (or `V`) in the `3×3×3` cube!',
      targetHint: 'Pick Piece `T` above, align its 3-cell crossbar flat along the bottom edge `(0,0,0)-(1,0,0)-(2,0,0)` of Layer `z = 1`, and click `(0,0)`!',
      socratic: {
        question: 'Before clicking Layer `z = 1`: remember corners `(0,0)` and `(2,0)` of Layer `z = 1` are **BLACK** (`x+y+z = 0, 2`) and `(1,0)` between them is **WHITE**. Where does `T` (`when placed flat on Layer 1 covering 2 Black corners`) place its 1-cell middle stem?',
        options: [
          'Anywhere covering `3 White + 1 Black` (`−2`)',
          'At the middle `(1, 1, 1)` (`cannot touch Layer 1 edges`)',
          'Inward onto **`(1, 1)`**',
        ],
        correctIndex: 2,
        correctExplanation:
          'Along a Layer-1 edge `(0,0)–(1,0)–(2,0)`, the bud at `(1, 1)` lands cleanly on Black `(1, 1, 0)`, giving `T` `3` Blacks `(0,0), (2,0), (1,1)` + `1` White `(1,0)` — satisfying BOTH Parity and SOMAP! Place `T` now!',
        followUp: {
          prompt: 'Check coordinates on Layer `z = 1` (`z=0` 0-indexed): `(0,0)` is Black, `(1,0)` is White, `(2,0)` is Black, and `(1,1)` (`1+1+0 = 2`) is...?',
          options: ['White (`(x+y+z)` odd)', 'Black'],
          correctIndex: 1,
          correctFeedback: 'Orient `T` flat and place its crossbar along Layer 1’s outer corners `(0,0)-(1,0)-(2,0)`!',
        },
        directExplanation:
          'Laying `T` along a `z = 1` outer edge places its ends (`(0,0), (2,0)`) and inner stem (`(1,1)`) on 3 Black squares and `(1,0)` on 1 White, matching the exact SOMAP parity.',
        discoveredTakeaway: 'Test your `3×3×3` starts with parity FIRST: `T` covers `3 Black`, `V` puts its elbow on `Black`!',
      },
    },
  ],

  'hanoi-and-rings': [
    {
      id: 'hr-s1',
      title: '1. Why Chinese Rings Follow a Reflected Binary Gray Code',
      body: 'In **Chinese Rings** (`5 rings ON: [true, true, true, true, true]`), Ring `1` toggles ANYTIME, while Ring `k > 1` can ONLY toggle when Ring `k − 1` is `ON (1)` and Rings `1..k − 2` are ALL `OFF (0)`. Notice ONLY `1` OR `2` rings are ever legal!',
      preset: { hanoiMode: 'rings', rings: [true, true, true, true, true] },
      socratic: {
        question: 'Look at how **adjacent single-bit Gray codes** step one bit at a time (`0 → 1 → 3 → 2 → 6 → 7…`): why does flipping bit `k` in a Reflected Binary Gray Code match toggling Ring `k` ONLY when bit `k−1 = 1` and `1..k−2 = 0`?',
        options: [
          'Because every ring state allows 5 different toggles',
          'Unique Gray Hamiltonian path via prefix XOR',
          'Because ring removals multiply by 2 every turn',
        ],
        correctIndex: 1,
        correctExplanation:
          'At every position (`except 00000 and 10000`), ONLY TWO moves exist (`one increments Gray→Binary by +1, one decrements it by −1`) — so you can NEVER lose your way as long as you never undo your immediately preceding move!',
        followUp: {
          prompt: 'How many total legal ring toggles (`moves`) exist from `[1, 1, 1, 1, 1]` on Move 1: check Ring `1` (`always legal!`), Ring `2` (`Ring 1 = ON`, legal!), Ring `3..5` (`Ring 1 is STILL ON! Illegal!`)?',
          options: ['All 5 rings toggle', 'Only `2` rings'],
          correctIndex: 1,
          correctFeedback: 'A puzzle graph of maximum degree `2` (`1` straight chain!) decodes directly via Gray-to-Binary prefix XOR!',
        },
        directExplanation:
          'Legality constrains Chinese Rings to degree `≤ 2` (`a linear path!` ≡ Reflected Binary Gray Code). Prefix-XOR decoding gives the exact optimal remaining steps.',
        discoveredTakeaway: 'Chinese Rings = 1D Gray Code Ladder: `exact remaining moves = GrayToBinary(rings)` (`21` for 5 rings all ON)!',
      },
    },
    {
      id: 'hr-s2',
      title: '2. Computing `Gray → Binary` for `[1, 1, 1, 1, 1]` (`21 Moves!`)',
      body: 'Decode `[R₅, R₄, R₃, R₂, R₁] = [1, 1, 1, 1, 1]` from MSB (`Ring 5`, top!) to LSB (`Ring 1`): start `g = 0`, set `g = g ⊕ b_i` for each ring from `5` down to `1`!',
      preset: { hanoiMode: 'rings', rings: [true, true, true, true, true] },
      socratic: {
        question: 'Run `g = g ⊕ b_i` across `[1, 1, 1, 1, 1]` from `R₅` down to `R₁`: `1` → `1⊕1=0` → `0⊕1=1` → `1⊕1=0` → `0⊕1=1`, yielding binary **`10101₂`**! What decimal number is `10101₂` (`16 + 4 + 1`)?',
        options: [
          '**`21`** moves (`⌊2^6 / 3⌋ = 21`)',
          '`31` moves (`2⁵ − 1`, same as Tower of Hanoi)',
          '`15` moves',
        ],
        correctIndex: 0,
        correctExplanation:
          '`16 + 4 + 1 = 21`! Dropping **Ring 1 (`OFF`)** updates `[1, 1, 1, 1, 0]` whose decoded binary is `10100₂ = 20` (`−1` step!), whereas dropping Ring 2 gives `[1, 1, 1, 0, 1] → 10110₂ = 22` (`WRONG direction!`)!',
        followUp: {
          prompt: 'Decode `[1, 1, 1, 1, 0]` (`R₁ = OFF`): prefix-XOR from left `1 → 0 → 1 → 0 → 0` = `10100₂`. Compare `10100₂` (`20`) with `21` (`[1,1,1,1,1]`): did turning Ring 1 OFF move CLOSER to solved (`0`) or FARTHER (`22`)?',
          options: ['Farther (`22`)', 'CLOSER'],
          correctIndex: 1,
          correctFeedback: 'Always pick the move changing `GrayToBinary(rings)` from `N` to `N − 1` (`never N + 1`!)!',
        },
        directExplanation:
          'Prefix XOR decodes `[1, 1, 1, 1, 1]` to `10101₂ = 21`. Toggling Ring 1 (`→ 11110`) decodes to `10100₂ = 20` (`optimal −1`), whereas Ring 2 increases to `22`.',
        discoveredTakeaway: 'All `n` rings ON needs `⌊2^{n+1}/3⌋` moves (`5 → 21`); pick whichever legal ring (`parity`) makes `GrayToBinary` even-stepped down!',
      },
    },
    {
      id: 'hr-s3',
      title: '3. Checkpoint: Contrasting `2^n − 1` (`Hanoi`) With `⌊2^{n+1}/3⌋` (`Rings`)',
      body: 'Why does Tower of Hanoi take `2^n − 1` (`31` for `5` disks) while Chinese Rings takes `~ (2/3) × 2^n` (`21` for `5` rings)?',
      preset: { hanoiMode: 'hanoi', pegs: [[4, 3, 2, 1], [], []] },
      socratic: {
        question: 'Compare their recurrences: Hanoi clears `n` disks in `H(n) = 2 H(n−1) + 1 = 2^n − 1` (`4 → 15` moves). Why does Chinese Rings (`clearing n` from `[1,…,1]`) satisfy `C(n) = C(n−1) + 2 C(n−2) + 1` (`2^n` divided by ~`1.5`, saving 1/3 the work)?',
        options: [
          'Rings can move two at a time in Chinese Rings',
          'Hanoi takes fewer moves than Chinese Rings (`15 < 21` for `n=4`? Check: `n=4` Hanoi `= 15`, Rings `= ⌊32/3⌋ = 10 < 15`!)',
          'To free Ring `n`, you only clear `n − 2` rings (`keeping Ring n−1 ON!` → `C(n−2)`), pop Ring `n` (`+1`), put `n − 2` back (`+ C(n−2)`), and finish `n − 1`',
        ],
        correctIndex: 2,
        correctExplanation:
          'Leaving Ring `n−1` ON while toggling Ring `n` saves clearing the top `n−1` stack twice (`you only clear n−2 twice + n−1 once!`), giving `n=4 → 10` vs Hanoi’s `15`, and `n=5 → 21` vs Hanoi’s `31`!',
        followUp: {
          prompt: 'When unlocking Ring `n`, must Ring `n − 1` be cleared OFF first (`like Hanoi`), or kept **ON** (`only clearing 1..n−2`)?',
          options: ['Cleared OFF first', 'Kept **ON**'],
          correctIndex: 1,
          correctFeedback: 'Keeping `n−1` ON saves an entire sub-recursion every level (`H(4)=15` vs `Rings(4)=10`)!',
        },
        directExplanation:
          'Hanoi recurrence `H(n) = 2H(n−1)+1 = 2^n − 1` (`n=4 → 15`), while Chinese Rings obeys `C(n) = C(n−1) + 2C(n−2) + 1 = ⌊2^{n+1}/3⌋` (`n=5 → 21`).',
        discoveredTakeaway: 'Hanoi = `2^n − 1` (`4 → 15`); Chinese Rings = `⌊2^{n+1}/3⌋` (`4 → 10`, `5 → 21`).',
      },
    },
    {
      id: 'hr-s4',
      title: '4. Drop `[1, 1, 1, 1, 1]` From `21` → `20` Moves',
      body: 'Face all 5 Chinese Rings ON (`21` moves remaining). Between the two legal rings (`Ring 1` and `Ring 2`), ONE moves toward solved (`20`) while the OTHER goes backward (`22`)!',
      preset: { hanoiMode: 'rings', rings: [true, true, true, true, true] },
      requireOptimalMove: true,
      taskPrompt: 'Toggle the legal ring that **REDUCES** the Gray-Code counter (`21 → 20`)!',
      targetHint: 'Look at Step 2 (`10101₂ → 10100₂`): ONLY flipping **Ring 1** lowers `21` to `20` (`whereas flipping Ring 2 raises 21 → 22`)!',
      socratic: {
        question: 'Toggle the optimal ring on the 5-ring board.',
        correctExplanation:
          'Toggling **Ring 1** OFF drops decoded remaining moves from `21` down to `20` (`next move: Ring 3, then Ring 1 back ON, Ring 2 OFF…`)!',
        followUp: {
          prompt: 'Toggling Ring 2 raised the Gray-Code counter from `21` up to `22` (moving away from solved!). Only two rings were legal (`Ring 1` and `Ring 2`); toggle **Ring 1** instead!',
          options: ['Click **Ring 1**', 'Click Ring 2 again'],
          correctIndex: 0,
          correctFeedback: 'Click **Ring 1** (`leftmost highlighted ring`) to step cleanly `21 → 20`!',
        },
        directExplanation:
          'Starting from `[true, true, true, true, true]` (`odd = 21`), Ring 1 decrements to `20` (`optimal`), whereas Ring 2 increments to `22`.',
        discoveredTakeaway: 'Simple parity rule from ALL-ON: always toggle **Ring 1** on odd-numbered steps and the OTHER legal ring on even-numbered steps!',
      },
    },
  ],

  'game-of-life': [
    {
      id: 'gl-s1',
      title: '1. Glider Streams as Bits (`Wire + Clock Signals`)',
      body: 'Chapter 25 ("What Is Life?") proves Conway’s `B3/S23` cellular automaton is **Turing-Complete**! Inspect `Eater-1 + Glider`: a 5-cell Glider heading down-right toward a 7-cell `Eater-1`.',
      preset: { patternId: 'eater' },
      socratic: {
        question: 'Why does the **Gosper Glider Gun** (`firing 1 glider every 30 generations`) + **Glider** (`1 = present, 0 = missing`) act as a universal digital wire in Conway’s Life?',
        options: [
          'Still-lifes move diagonally across the grid',
          'Life has built-in integer memory cells in grids',
          'Gliders carry bits at `c/4` and cancel at `90°`',
        ],
        correctIndex: 2,
        correctExplanation:
          'A steady Glider Gun acts as a digital clock (`1, 1, 1, …`), while `90°` head-on collisions cleanly annihilate both gliders (`turning 1 + 1 → 0`), giving ALL primitives needed for digital logic gates!',
        followUp: {
          prompt: 'How fast and in what direction does a Conway Glider translate across empty space every `4` generations (`repeating its shape shifted`)?',
          options: ['1 cell diagonally (`speed c/4`)', 'It stays stationary like a Blinker'],
          correctIndex: 0,
          correctFeedback: 'Diagonal propagation at `c/4` lets distant guns wire signals across arbitrarily large Logic Gates!',
        },
        directExplanation:
          'Periodic Glider Guns emit clock trains of `c/4` gliders (`bits`) whose destructive collisions build Boolean NOT, AND, OR gates.',
        discoveredTakeaway: 'Logic Bit Encoding: Clock stream (`Glider Gun`) = `1,1,1…`; Data stream (`glider vs gap`) = `1/0` traveling at `c/4`!',
      },
    },
    {
      id: 'gl-s2',
      title: '2. Why `Eater-1` Acts as a Self-Healing Signal Sink',
      body: 'Trace `Eater-1 + Glider` frame by frame: the Glider collides cleanly into the nose of the 7-cell Eater-1 still life.',
      preset: { patternId: 'eater' },
      socratic: {
        question: 'If you collided TWO gliders cleanly without an Eater, one stray output might leave debris or block later signals! Why is **Eater-1** (`a 7-cell still life`) essential inside Life Logic Gates and Turing Registers?',
        options: [
          'Eater-1 explodes into a Glider Gun',
          'Eater-1 swallows incoming gliders completely and **REPAIRS ITSELF BACK TO IDENTICAL FORM** within 4 generations',
          'Eater-1 reflects gliders at `180°`',
        ],
        correctIndex: 1,
        correctExplanation:
          'An Eater acts as a clean terminator / garbage sink (`preventing unused true-clock gliders from wandering forever and colliding with wires elsewhere`)!',
        followUp: {
          prompt: 'Look closely at what happens to the `7`-cell Eater-1 `4` generations after swallowing an incoming Glider (`try Step`!): does Eater-1 die or return cleanly to its original 7 cells?',
          options: ['It reforms cleanly back into the EXACT 7-cell Eater-1!', 'It vanishes completely'],
          correctIndex: 0,
          correctFeedback: 'Self-healing Eaters allow endless clock cycles inside Conway’s Turing Machine circuits!',
        },
        directExplanation:
          'Eater-1 temporarily sparks upon glider impact and restores its exact 7-cell still-life structure in 4 steps, silently terminating spare signal streams.',
        postCheck: { prompt: 'How many cells make up a restored Eater-1 still life after digesting a glider?', numeric: { answer: 7, unit: 'cells' }, explanation: 'Eater-1 repairs itself cleanly back to its original 7 cells.' },
        discoveredTakeaway: 'Eater-1 = Self-Healing Digital Sink (`absorbs gliders in 4 ticks with zero debris`).',
      },
    },
    {
      id: 'gl-s3',
      title: '3. Checkpoint: Constructing a `NOT` Gate by Annihilation',
      body: 'Put Clock Glider Gun + Collision Annihilation + Eater together to invert boolean input `A` (`output ¬A`).',
      preset: { patternId: 'eater' },
      socratic: {
        question: 'To build **`NOT A` (`output a glider iff input stream A has NO glider`)**: aim a steady Glider Gun clock stream (`1, 1, 1…`) perpendicular (`90°`) across Input Stream `A`. When `A` sends a glider (`1`), it hits the clock glider (`vanishing into empty space → output 0!`); when `A` sends a gap (`0`), the clock glider passes untouched (`output 1!`)! Now how do you make an **`AND` gate (`output 1 iff A=1 AND B=1`)**?',
        options: [
          'Invert `A` to `¬A`, then crash `¬A` across `B`',
          'Add 3 blinkers together in a row',
          'AND gates require `B36/S23` HighLife ruleset',
        ],
        correctIndex: 0,
        correctExplanation:
          '`B ∧ ¬(¬A) = A ∧ B`! Inverting `A` via Gun #1 to get `¬A`, then crashing `¬A` at 90° across `B` wipes out `B` unless `A` arrived first to wipe `¬A` — giving clean `AND` (`+ NOT = Universal NAND`, plus `Eaters` to swallow leftover `A`s)!',
        followUp: {
          prompt: 'In that `AND` circuit: if Input `A` sends a `1` (glider), it crashes and DESTROYS `Gun #1`’s glider (`so ¬A = 0!`), letting Input `B` (`if 1`) travel unobstructed to Output! What if `A = 0` (`no glider in A`)?',
          options: ['`Gun #1`’s glider survives cleanly (`¬A = 1`) and crashes into `B`, blocking `B`', 'Output is `1`'],
          correctIndex: 0,
          correctFeedback: 'Universal `NOT + AND` (`NAND`) + sliding-block glider counters (`register machine`) prove Conway’s Life is Turing-Complete!',
        },
        directExplanation:
          'Universal Boolean logic comes purely from Gun clock streams (`NOT`) + `90°` mutual glider annihilation (`A ∧ ¬(¬B)`), while Eaters terminate exhausted gliders and distant sliding blocks encode memory registers (`Ch. 25`).',
        discoveredTakeaway: 'Chapter 25 Turing Completeness: `Glider Gun` (`clock 1`) + `90° Collision` (`NOT`) + `Eater` (`sink`) + `Pushing Block` (`tape memory`)!',
      },
    },
    {
      id: 'gl-s4',
      title: '4. Observe Self-Healing Eater-1 Absorption Live',
      body: 'Confirm how a `90°` glider vanishes inside `Eater-1` (`preserving zero debris!`), then click **Step** or **Run** to watch Eater-1 digest the incoming glider cleanly!',
      preset: { patternId: 'eater' },
      acceptAnyValidMove: true,
      taskPrompt: 'Answer why Eater-1 cleanly terminates stray clock signals, then Step or Run the Eater-1 simulation!',
      targetHint: 'First answer the question below, then click **Step** (or **Run**) above the canvas to watch the collision live!',
      socratic: {
        question: 'Right before stepping `Eater-1 + Glider`: suppose this Eater sits downstream of a `NOT` gate’s discarded clock pulse. After absorbing the Glider, what will remain in the grid forever?',
        options: [
          'A permanent expanding explosion (`Methuselah`)',
          'Empty vacuum (`Eater destroys itself`)',
          'ONLY the intact `7`-cell **Eater-1** itself',
        ],
        correctIndex: 2,
        correctExplanation:
          'Unlike fragile blocks or blinkers (`which explode when struck`), Eater-1 repairs itself cleanly back to 7 live cells! Click Step or Run to observe it tick-by-tick!',
        followUp: {
          prompt: 'If a Glider hit an ordinary `2×2` Block instead, it often turns into clutter or gets pushed (`counter`) or blows up. What special property makes `Eater-1` behave as an ideal logic wire sink?',
          options: ['Eater-1 returns to its exact initial 7-cell shape (`self-healing`) with zero permanent damage!', 'It launches a new glider backward'],
          correctIndex: 0,
          correctFeedback: 'Step or Run the simulation on the canvas now and watch Eater-1 repair in 4 generations!',
        },
        directExplanation:
          'Eater-1 eats the diagonal `c/4` glider and heals back to its exact 7-cell still life in 4 generations (`preventing logic-gate explosions`).',
        discoveredTakeaway: 'Step through ticks on Game Maker (`Try custom grid sizes or random soups!`) to spot gliders, oscillators, and self-healing eaters.',
      },
    },
  ],
};
