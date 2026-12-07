import { TutorialStep } from '../../types/game';

const HB_PAIR_PRESET = {
  nodes: [
    { id: 'g1', x: 140, y: 230, grounded: true },
    { id: 'g2', x: 280, y: 230, grounded: true },
    { id: 'a', x: 140, y: 150 },
    { id: 'b', x: 280, y: 150 },
  ],
  edges: [
    { id: 'e1', u: 'g1', v: 'a', color: 'B' },
    { id: 'e2', u: 'g2', v: 'b', color: 'R' },
  ],
};

const HB_HALF_PRESET = {
  nodes: [
    { id: 'g', x: 210, y: 230, grounded: true },
    { id: 'a', x: 210, y: 150 },
    { id: 'b', x: 210, y: 75 },
  ],
  edges: [
    { id: 'e1', u: 'g', v: 'a', color: 'B' },
    { id: 'e2', u: 'a', v: 'b', color: 'R' },
  ],
};

const HB_SINGLE_BLUE_PRESET = {
  nodes: [
    { id: 'g', x: 210, y: 230, grounded: true },
    { id: 'a', x: 210, y: 150 },
  ],
  edges: [{ id: 'e1', u: 'g', v: 'a', color: 'B' }],
};

const HB_NET_VALUE_PRESET = {
  nodes: [
    { id: 'g1', x: 120, y: 230, grounded: true },
    { id: 'g2', x: 210, y: 230, grounded: true },
    { id: 'g3', x: 300, y: 230, grounded: true },
    { id: 'a', x: 120, y: 150 },
    { id: 'b', x: 210, y: 150 },
    { id: 'c', x: 300, y: 150 },
  ],
  edges: [
    { id: 'e1', u: 'g1', v: 'a', color: 'B' },
    { id: 'e2', u: 'g2', v: 'b', color: 'B' },
    { id: 'e3', u: 'g3', v: 'c', color: 'R' },
  ],
};

const HB_HALF_PLUS_RED_PRESET = {
  nodes: [
    { id: 'g1', x: 145, y: 230, grounded: true },
    { id: 'g2', x: 275, y: 230, grounded: true },
    { id: 'a', x: 145, y: 150 },
    { id: 'b', x: 145, y: 75 },
    { id: 'c', x: 275, y: 150 },
  ],
  edges: [
    { id: 'e1', u: 'g1', v: 'a', color: 'B' },
    { id: 'e2', u: 'a', v: 'b', color: 'R' },
    { id: 'e3', u: 'g2', v: 'c', color: 'R' },
  ],
};

const HB_TWO_HALVES_VS_RED_PRESET = {
  nodes: [
    { id: 'g1', x: 120, y: 230, grounded: true },
    { id: 'g2', x: 210, y: 230, grounded: true },
    { id: 'g3', x: 300, y: 230, grounded: true },
    { id: 'a1', x: 120, y: 150 },
    { id: 'b1', x: 120, y: 75 },
    { id: 'a2', x: 210, y: 150 },
    { id: 'b2', x: 210, y: 75 },
    { id: 'c', x: 300, y: 150 },
  ],
  edges: [
    { id: 'e1', u: 'g1', v: 'a1', color: 'B' },
    { id: 'e2', u: 'a1', v: 'b1', color: 'R' },
    { id: 'e3', u: 'g2', v: 'a2', color: 'B' },
    { id: 'e4', u: 'a2', v: 'b2', color: 'R' },
    { id: 'e5', u: 'g3', v: 'c', color: 'R' },
  ],
};

const HB_QUARTER_PRESET = {
  nodes: [
    { id: 'g', x: 210, y: 230, grounded: true },
    { id: 'a', x: 210, y: 170 },
    { id: 'b', x: 210, y: 110 },
    { id: 'c', x: 210, y: 55 },
  ],
  edges: [
    { id: 'e1', u: 'g', v: 'a', color: 'B' },
    { id: 'e2', u: 'a', v: 'b', color: 'R' },
    { id: 'e3', u: 'b', v: 'c', color: 'R' },
  ],
};

const HB_BRB_PRESET = {
  nodes: [
    { id: 'g', x: 210, y: 230, grounded: true },
    { id: 'a', x: 210, y: 170 },
    { id: 'b', x: 210, y: 110 },
    { id: 'c', x: 210, y: 55 },
  ],
  edges: [
    { id: 'e1', u: 'g', v: 'a', color: 'B' },
    { id: 'e2', u: 'a', v: 'b', color: 'R' },
    { id: 'e3', u: 'b', v: 'c', color: 'B' },
  ],
};

const HB_BRB_BALANCED_PRESET = {
  nodes: [
    { id: 'g1', x: 115, y: 230, grounded: true },
    { id: 'a1', x: 115, y: 170 },
    { id: 'b1', x: 115, y: 110 },
    { id: 'c1', x: 115, y: 55 },
    { id: 'g2', x: 210, y: 230, grounded: true },
    { id: 'a2', x: 210, y: 170 },
    { id: 'b2', x: 210, y: 110 },
    { id: 'c2', x: 210, y: 55 },
    { id: 'g3', x: 305, y: 230, grounded: true },
    { id: 'a3', x: 305, y: 150 },
  ],
  edges: [
    { id: 'e1', u: 'g1', v: 'a1', color: 'B' },
    { id: 'e2', u: 'a1', v: 'b1', color: 'R' },
    { id: 'e3', u: 'b1', v: 'c1', color: 'B' },
    { id: 'e4', u: 'g2', v: 'a2', color: 'B' },
    { id: 'e5', u: 'a2', v: 'b2', color: 'R' },
    { id: 'e6', u: 'b2', v: 'c2', color: 'R' },
    { id: 'e7', u: 'g3', v: 'a3', color: 'R' },
  ],
};

const HB_FORK_RR_PRESET = {
  nodes: [
    { id: 'g', x: 210, y: 230, grounded: true },
    { id: 'a', x: 210, y: 150 },
    { id: 'b1', x: 160, y: 85 },
    { id: 'b2', x: 260, y: 85 },
  ],
  edges: [
    { id: 'e1', u: 'g', v: 'a', color: 'B' },
    { id: 'e2', u: 'a', v: 'b1', color: 'R' },
    { id: 'e3', u: 'a', v: 'b2', color: 'R' },
  ],
};

const HB_FORK_RR_BALANCED_PRESET = {
  nodes: [
    { id: 'g1', x: 145, y: 230, grounded: true },
    { id: 'a1', x: 145, y: 150 },
    { id: 'b1', x: 105, y: 85 },
    { id: 'b2', x: 185, y: 85 },
    { id: 'g2', x: 280, y: 230, grounded: true },
    { id: 'a2', x: 280, y: 170 },
    { id: 'b3', x: 280, y: 110 },
    { id: 'c2', x: 280, y: 55 },
  ],
  edges: [
    { id: 'e1', u: 'g1', v: 'a1', color: 'B' },
    { id: 'e2', u: 'a1', v: 'b1', color: 'R' },
    { id: 'e3', u: 'a1', v: 'b2', color: 'R' },
    { id: 'e4', u: 'g2', v: 'a2', color: 'R' },
    { id: 'e5', u: 'a2', v: 'b3', color: 'B' },
    { id: 'e6', u: 'b3', v: 'c2', color: 'B' },
  ],
};

const HB_FORK_BR_PRESET = {
  nodes: [
    { id: 'g', x: 210, y: 230, grounded: true },
    { id: 'a', x: 210, y: 150 },
    { id: 'b1', x: 160, y: 85 },
    { id: 'b2', x: 260, y: 85 },
  ],
  edges: [
    { id: 'e1', u: 'g', v: 'a', color: 'B' },
    { id: 'e2', u: 'a', v: 'b1', color: 'B' },
    { id: 'e3', u: 'a', v: 'b2', color: 'R' },
  ],
};

const HB_FORK_BR_BALANCED_PRESET = {
  nodes: [
    { id: 'g1', x: 145, y: 230, grounded: true },
    { id: 'a1', x: 145, y: 150 },
    { id: 'b1', x: 105, y: 85 },
    { id: 'b2', x: 185, y: 85 },
    { id: 'g2', x: 280, y: 230, grounded: true },
    { id: 'c1', x: 280, y: 150 },
  ],
  edges: [
    { id: 'e1', u: 'g1', v: 'a1', color: 'B' },
    { id: 'e2', u: 'a1', v: 'b1', color: 'B' },
    { id: 'e3', u: 'a1', v: 'b2', color: 'R' },
    { id: 'e4', u: 'g2', v: 'c1', color: 'R' },
  ],
};

const GH_LOLLIPOP_ODD_PRESET = {
  nodes: [
    { id: 'g', x: 210, y: 230, grounded: true },
    { id: 'a', x: 210, y: 160 },
    { id: 'b', x: 165, y: 95 },
    { id: 'c', x: 255, y: 95 },
  ],
  edges: [
    { id: 'e1', u: 'g', v: 'a', color: 'G' },
    { id: 'e2', u: 'a', v: 'b', color: 'G' },
    { id: 'e3', u: 'b', v: 'c', color: 'G' },
    { id: 'e4', u: 'c', v: 'a', color: 'G' },
  ],
};

export const SOCRATIC_VOL1: Record<string, TutorialStep[]> = {
  'hackenbush-br': [
    {
      id: 'hb-s1',
      title: '1. Balancing Opposite Edges',
      body: 'Here stand two single grounded stalks: one Blue (moves only for Left) and one Red (moves only for Right). Play it out mentally: whoever moves first, what should the other player do?',
      preset: HB_PAIR_PRESET,
      socratic: {
        question: 'In Blue + Red, who wins under best play regardless of who goes first?',
        options: [
          'Whoever moves SECOND always wins',
          'Left always wins because Blue is listed first',
          'Whoever moves FIRST always wins',
        ],
        correctIndex: 0,
        correctExplanation:
          'Whatever edge the first player chops, the second player mirrors on the opposite color. After every pair of moves the board is symmetric again, so the second player always has a reply and the first player runs out of moves first. This copy-the-opponent idea is the Tweedledum–Tweedledee principle. A game where the second player wins is called a `P-position` (`P` for previous-player win).',
        followUp: {
          prompt: 'Suppose Left goes first and chops the Blue edge. What remains on the ground?',
          options: [
            'One Blue edge',
            'One grounded Red edge, which Right chops to leave Left with no moves',
            'Nothing — chopping Blue drops the Red stalk too',
          ],
          correctIndex: 1,
          correctFeedback: 'Separate grounded stalks are independent, so Right takes the last move and wins!',
          wrongFeedback: 'Chopping a grounded Blue edge never affects a separate grounded Red stalk.',
        },
        directExplanation:
          'A single grounded Blue edge gives Left one free move and a single grounded Red edge gives Right one free move; together they balance exactly. In a balanced game the second player wins by copying: a P-position.',
        discoveredTakeaway:
          'Blue + Red is balanced (a P-position): after your opponent moves, copy them in the mirrored component.',
      },
    },
    {
      id: 'hb-value',
      title: '2. What Is a Game’s Value?',
      body: 'Every Hackenbush position has a numerical **value** measuring Left’s net advantage in free moves:\n• `0` means the game is balanced (`P-position`, second player wins — like the empty board with no moves left, or one Blue edge plus one Red edge).\n• Positive numbers count net free moves for Left: one grounded Blue edge = `+1`, two Blue edges = `+2`.\n• Negative numbers count net free moves for Right: one grounded Red edge = `−1`, two Red edges = `−2`.\n\nSeparate grounded stalks played side by side simply **add** their values, and a position balances to `0` (`P-position`) precisely when its values sum to `0`. Count the stalks on this board: two Blue (`+1` each) and one Red (`−1`).',
      preset: HB_NET_VALUE_PRESET,
      socratic: {
        question: 'What is the value of `2 Blue + 1 Red` on the board, and what single grounded stalk would balance it to `0`?',
        options: [
          'Value `+3`, balanced by adding one Red stalk (`−1`)',
          'Value `+1`, balanced by one Red stalk',
          'Value `0`, because both players have edges to chop',
        ],
        correctIndex: 1,
        correctExplanation:
          'One Blue (`+1`) and one Red (`−1`) cancel to `0` by Tweedledum–Tweedledee, leaving one extra Blue stalk (`+1`). Adding a single Red stalk (`−1`) makes `(+1) + (−1) = 0`, returning a balanced `P-position`.',
        followUp: {
          prompt: 'Pair up one Blue edge with the one Red edge — they cancel to `0`. What remains uncancelled on the board?',
          options: ['One Blue stalk (`+1` for Left)', 'Two Blue stalks plus one Red stalk'],
          correctIndex: 0,
          correctFeedback: 'Canceling equal pairs leaves one extra Blue (`+1`), which one Red (`−1`) balances to `0`!',
        },
        followUpsByOption: {
          0: {
            prompt: 'If one Blue stalk (`+1`) pairs up and cancels one Red stalk (`−1`) by mirroring, do they add to `+2` or cancel to `0`?',
            options: ['Cancel to `0`', 'Add up to `+2` moves'],
            correctIndex: 0,
            correctFeedback: 'Opposite colors cancel: `(+1) + (−1) = 0`, leaving just the one remaining Blue stalk (`+1`).',
          },
          2: {
            prompt: 'Recall Step 1: in a `0` game, the second player always wins. On `2 Blue + 1 Red`, who wins if Right moves first?',
            options: ['Right wins by chopping the lone Red edge', 'Left wins after `1B + 1R` cancels'],
            correctIndex: 1,
            correctFeedback: 'Left wins whether moving first (chopping one Blue to leave `1B + 1R = 0`) or second, so the value must be strictly positive (`+1`), not `0`.',
          },
        },
        directExplanation:
          'Each grounded Blue edge contributes `+1` and each Red edge contributes `−1`. Side by side they add: `(+1) + (+1) + (−1) = +1`, and adding one Red stalk (`−1`) cancels that remaining `+1` down to `0`.',
        postCheck: {
          prompt: 'What is the value of a board with 1 grounded Blue edge and 3 grounded Red edges?',
          numeric: { answer: -2 },
          explanation: 'One Blue (+1) cancels one Red (−1), leaving two free moves for Right: (+1) + 3×(−1) = −2.',
        },
        discoveredTakeaway:
          'A game’s value measures Left’s net free moves (`+` for Left, `−` for Right, `0` = balanced `P-position`), and separate stalks add their values.',
      },
    },
    {
      id: 'hb-notation',
      title: '3. Writing a Position as `{ ℒ | ℛ }`',
      body: 'Now we can record any board using Conway’s game notation `{ ℒ | ℛ }`, using the values (`0`, `+1`, `−1`, …) from Step 2:\n• **Left’s options (`ℒ`)** — “the positions Left can move to” — list the game values of all boards Left can reach in one legal chop (removing one Blue edge plus anything that falls off with it).\n• **Right’s options (`ℛ`)** — “the positions Right can move to” — list the game values of all boards Right can reach in one legal chop (removing one Red edge).\n\nWhenever a player has no legal move from the current board, their side of `|` stays blank. On the empty board (value `0`), neither player has an edge to chop, so `0 = { | }`. On this single grounded Blue edge (value `+1`), Left can chop it to leave the empty board (`0`), while Right has no Red edge to chop.',
      preset: HB_SINGLE_BLUE_PRESET,
      socratic: {
        question: 'Type this single Blue edge (`+1`) in `{ ℒ | ℛ }` form.',
        text: {
          accepted: ['{0 | }', '{0|}'],
          placeholder: '{ … | … }',
          hint: 'Put the game value left after Left’s chop (`0`) on the left of `|`, and leave the right side blank because Right has no Red edge to chop.',
        },
        correctExplanation:
          '`+1 = {0 | }` records Left’s only option (value `0`, the empty board) and Right’s empty option list. Notice `+1 = {0 | }` is not `0`: the zero game itself is `0 = { | }`, with no options for either player.',
        followUp: {
          prompt: 'In `{ | 0}`, the left side is blank (Left has no legal move) and the right side lists `0` (Right can make one move leaving the empty board of value `0`). Which board is `{ | 0}`?',
          options: [
            'A single grounded Red edge',
            'The empty board',
            'A single grounded Blue edge',
          ],
          correctIndex: 0,
          correctFeedback:
            'Yes: Left has no moves and Right moves to `0`, so `{ | 0} = −1` (the mirror single Red edge).',
          wrongFeedback:
            'Read the sides in order: the left side lists Left’s options and the right side lists Right’s.',
        },
        directExplanation:
          'Here Left’s only chop leaves the empty board (`0`) and Right has no move, giving `{0 | } = +1`. The mirror `{ | 0} = −1` describes a single Red edge, while `{ | } = 0` is the empty board.',
        discoveredTakeaway:
          'In `{ ℒ | ℛ }`, each side lists the game values reachable in one move (or stays blank with no moves): `0 = { | }`, `+1 = {0 | }`, and `−1 = { | 0}`.',
      },
    },
    {
      id: 'hb-s2',
      title: '4. Discovering Half a Move',
      body: 'Because separate stalks add their values and balance to `0` (`P-position`) when their total is `0`, we can measure an unfamiliar stalk by seeing what balances it.\n\nInspect this grounded Blue–Red stalk (`B–R`): Left chopping Blue drops Red along with it (`0`), whereas Right can chop only the Red top (leaving one Blue edge, `+1`).',
      preset: HB_HALF_PRESET,
      socratic: {
        question: 'What value does one `B–R` stalk carry?',
        options: ['+1 (same as a lone Blue edge)', '0', '+1/2'],
        correctIndex: 2,
        explainedPreset: HB_TWO_HALVES_VS_RED_PRESET,
        correctExplanation:
          'Look at the board now: two `B–R` stalks plus one grounded Red stalk (`−1`). Whoever moves first loses — if Left chops a `B–R` base, Right chops the other Red top leaving balanced `B + R = 0`; if Right chops a Red top, Left chops the other `B–R` base leaving `B + R = 0`; and if Right chops the lone Red, Left wins on two `B–R` stalks. Since `(B–R) + (B–R) + (−1) = 0`, `B–R = +1/2` (and by Conway’s Simplicity Rule, `{0 | 1} = +1/2`)!',
        followUp: {
          prompt: 'Look at the two immediate outcomes of B–R: what does Left leave after chopping Blue, and what does Right leave after chopping Red?',
          options: [
            'Left leaves 0; Right leaves +1',
            'Both leave +1',
            'Left leaves −1; Right leaves +1',
          ],
          correctIndex: 0,
          correctFeedback: 'Yes! You just formed {0 | 1} — a positive fraction strictly smaller than +1.',
        },
        followUpsByOption: {
          0: {
            preset: HB_HALF_PLUS_RED_PRESET,
            prompt: 'If `B–R` equaled `+1`, adding a single grounded Red stalk (`−1`) would balance the board to `0` (second player wins). Look at `(B–R) + R` on the board now — is it balanced, or does one player win going first?',
            options: ['Balanced (`0`) — whoever moves second wins', 'Not balanced — Right wins going first'],
            correctIndex: 1,
            correctFeedback: 'Right! On `(B–R) + R`, if Right goes first, Right chops the Red top of `B–R` to leave balanced `B + R = 0` and wins — and if Left goes first, chopping `B` leaves a lone Red edge for Right. Since `(B–R) + (−1) < 0`, `B–R` must be strictly less than `+1`!',
            wrongFeedback: 'Test Right moving first on `(B–R) + R`: chopping the Red top of `B–R` leaves `B + R = 0`, handing Left a losing turn — so Right wins going first and `(B–R) + R` is not balanced.',
          },
          1: {
            prompt: 'If B–R equaled 0, the second player would win. On B–R alone, who wins regardless of who moves first?',
            options: ['Second player wins whoever starts on B–R', 'Left wins B–R moving first or second'],
            correctIndex: 1,
            correctFeedback: 'If Left starts, chopping Blue leaves `0` (Left wins); if Right starts, chopping Red leaves `+1` (Left still wins). Because Left wins going 1st OR 2nd, `B–R > 0`!',
          },
        },
        directExplanation:
          'Look at the board now: two `B–R` stalks alongside one grounded Red stalk (`−1`). Every Left move is countered to a balanced position and every Right cut leaves Left a win, so `(B–R) + (B–R) + (−1) = 0`, making `B–R = {0 | 1} = +1/2`.',
        postCheck: { prompt: 'What is {0 | 1}?', numeric: { answer: 0.5, tolerance: 0.001 }, explanation: 'The simplest number strictly between 0 and 1 is 1/2.' },
        discoveredTakeaway: 'B–R = {0 | 1} = +1/2;   after the first color change, higher edges contribute ±1/2^k.',
      },
    },
    {
      id: 'hb-s3',
      title: '5. Extending to Quarter Moves',
      body: 'Now imagine stacking one more Red edge atop B–R to form B–R–R. Let us deduce its surreal value directly from Left and Right’s options.',
      preset: HB_QUARTER_PRESET,
      socratic: {
        question: 'In B–R–R, Left chopping the base leaves 0, while Right’s sharpest cut (top Red) leaves B–R (+1/2). What is {0 | 1/2}?',
        options: ['+1/4', '+3/4', '−1/4', '+1/2'],
        correctIndex: 0,
        correctExplanation:
          'Cutting the middle Red would leave +1 (a gift to Left compared to +1/2), so {0 | 1/2} simplifies to the dyadic rational +1/4.',
        followUp: {
          prompt: 'Which dyadic fraction sits strictly between 0 and +1/2 with the smallest power-of-2 denominator?',
          options: ['+3/4 (larger than 1/2)', '−1/4 (negative)', '+1/4'],
          correctIndex: 2,
          correctFeedback: 'Right: 0 < 1/4 < 1/2, using denominator 4.',
        },
        directExplanation:
          'Base B contributes +1, the first Red subtracts 1/2 (→ 1/2), and the second Red gives −1/4 (→ 1/4), verifying {0 | 1/2} = +1/4.',
        discoveredTakeaway: 'Berlekamp’s Rule: base color gives ±1 integers; after the first sign flip, edge k adds ±1/2^k.',
      },
    },
    {
      id: 'hb-brb',
      title: '6. Blue on Top of Red (B–R–B)',
      body: 'Adding a Red edge atop `B–R` halved the value to `+1/4`, because Right gained a new move. Now place a **Blue** edge atop `B–R` instead (`B–R–B` from ground to tip).\n\nLeft can chop the bottom Blue (`→ 0`) or the top Blue (`→ B–R = +1/2`), while Right chops the middle Red (dropping the top Blue with it to leave `B = +1`).',
      preset: HB_BRB_PRESET,
      socratic: {
        question: 'With Left’s best option at `+1/2` (`B–R`) and Right’s option at `+1` (`B`), what value does `B–R–B` carry?',
        options: [
          '+1/4 (every upper edge halves the value)',
          '+3/4',
          '+1/2 (Blue and Red on top cancel each other)',
        ],
        correctIndex: 1,
        explainedPreset: HB_BRB_BALANCED_PRESET,
        correctExplanation:
          'Because Left can play to `+1/2` (`{0, 1/2 | 1} = {1/2 | 1}`), the simplest number strictly between `+1/2` and `+1` is `+3/4` (`+1 − 1/2 + 1/4 = +3/4`)! Look at the board now: `(B–R–B) + (B–R–R) + R` (`3/4 + 1/4 − 1 = 0`) is completely balanced.',
        followUp: {
          prompt: 'When Left chops ONLY the top Blue edge of `B–R–B`, what stalk remains for Left’s better option?',
          options: ['`B–R` (`+1/2`)', 'Nothing left on the ground (`0`)'],
          correctIndex: 0,
          correctFeedback: 'Left already holds a move to `+1/2`, so `B–R–B` must sit strictly between `+1/2` and `+1` (`= +3/4`)!',
        },
        followUpsByOption: {
          0: {
            prompt: 'Look at the top Blue edge of `B–R–B`: Left can chop it to leave `B–R` (`+1/2`). Can a position where Left can move directly to `+1/2` be worth `+1/4`?',
            options: ['Yes — adding an edge shrinks the total to +1/4', 'No — it must exceed +1/2'],
            correctIndex: 1,
            correctFeedback: 'Since Left has an option equal to `+1/2` and Right’s option is `+1`, `B–R–B = {1/2 | 1} = +3/4`!',
          },
          2: {
            prompt: 'When Right chops the middle Red edge of `B–R–B` (dropping the top Blue edge with it), what remains on the ground?',
            options: ['One Blue edge (`+1`)', 'Empty ground (`0` for both players)'],
            correctIndex: 0,
            correctFeedback: 'Because Right’s option is `+1` while Left’s sharper option is `+1/2`, `{1/2 | 1}` lies strictly above `+1/2` at `+3/4`!',
          },
        },
        directExplanation:
          '`B–R–B = {0, 1/2 | 1} = {1/2 | 1} = +3/4`: an upper Blue edge adds `+1/4` (`+1 − 1/2 + 1/4`). The live board confirms `(+3/4) + (+1/4) + (−1) = 0`.',
        discoveredTakeaway: 'After the first sign flip, Blue tips ADD `+1/2^k` and Red tips SUBTRACT `−1/2^k`: `B–R–B = +3/4`.',
      },
    },
    {
      id: 'hb-parallel-red',
      title: '7. Parallel Red Branches on a Blue Stalk',
      body: 'Stacking `B–R–R` vertically gave `+1/4`. What happens if we branch instead — attaching **two parallel Red twigs** side by side directly onto the top of the grounded Blue base (`B–(R, R)`)?',
      preset: HB_FORK_RR_PRESET,
      socratic: {
        question: 'In `B–(R, R)`, chopping the grounded Blue drops BOTH Red twigs (`→ 0`), while Right chopping either Red twig leaves one Red twig on Blue (`→ B–R = +1/2`). What value does this fork carry?',
        options: [
          '0 (two Red edges cancel one Blue edge)',
          '+1/2 (parallel Red edges do not stack)',
          '+1/4',
          '−1 (Right holds one extra Red edge)',
        ],
        correctIndex: 2,
        explainedPreset: HB_FORK_RR_BALANCED_PRESET,
        correctExplanation:
          'Left’s sole move is `0`, and either Red chop by Right leaves one `B–R` (`+1/2`), giving `{0 | 1/2} = +1/4`! Attaching `k` Red twigs in parallel on Blue halves the value each time (`1/2, 1/4, 1/8…`), just like vertical `B–R–R`. Check the live board: `B–(R, R)` (`+1/4`) balances vertical `R–B–B` (`−1/4`) to `0`!',
        followUp: {
          prompt: 'On `B–(R, R)`, Right chops one Red branch (leaving the other Red branch on top of Blue). What value remains?',
          options: ['`+1` (a single grounded Blue edge)', '`B–R` (`+1/2`)'],
          correctIndex: 1,
          correctFeedback: 'Right leaves `B–R = +1/2`, so `B–(R, R) = {0 | 1/2} = +1/4`!',
        },
        followUpsByOption: {
          0: {
            prompt: 'On `B–(R, R)` alone, Left chopping Blue leaves `0` (winning) and Right chopping one Red twig leaves `B–R = +1/2` (so Left still wins). Is `B–(R, R)` balanced (`0`)?',
            options: ['Balanced (`0`, second player wins)', 'No — Left always wins'],
            correctIndex: 1,
            correctFeedback: 'Because Left wins going 1st or 2nd, `B–(R, R) > 0`: `{0 | 1/2} = +1/4`!',
          },
          1: {
            prompt: 'When Right chops ONE Red branch off `B–(R, R)`, the OTHER Red branch stays attached to Blue. What is `{0 | 1/2}`?',
            options: ['`+1/4`', '`+1/2` (no smaller value fits)'],
            correctIndex: 0,
            correctFeedback: 'Both parallel Red branches must be chopped individually, pinning `B–(R, R) = {0 | 1/2} = +1/4`!',
          },
          3: {
            prompt: 'Why can’t Right win first on `B–(R, R)` by chopping the bottom Blue edge?',
            options: ['Red branches stay floating on their own', 'Only Left chops Blue'],
            correctIndex: 1,
            correctFeedback: 'Only Left can chop Blue (`→ 0`), and Right’s moves still leave positive `B–R = +1/2`, so `B–(R, R) = +1/4 > 0`!',
          },
        },
        directExplanation:
          'Right has two symmetric moves on `B–(R, R)`, both leaving `B–R = +1/2`. Thus `{0 | 1/2} = +1/4`, balancing vertical `R–B–B` (`−1/4`) to `0` on the board now.',
        discoveredTakeaway: 'Adding `k` parallel Red branches atop Blue creates `{0 | 1/2^{k−1}} = +1/2^k`, matching a chain of `k` stacked Reds.',
      },
    },
    {
      id: 'hb-fork-br',
      title: '8. Mixed Branches & Conway’s Simplicity Rule',
      body: 'Now attach one **Blue** branch and one **Red** branch atop a grounded Blue base (`B–(B, R)`). Notice Berlekamp’s vertical-chain rule no longer covers a Y-fork directly — instead we compute options `{ ℒ | ℛ }`!\n\nOn `B–(B, R)`, Left chops the upper Blue branch leaving `B–R = +1/2` (dominating chopping the base `→ 0`), while Right chops the Red branch leaving `B–B = +2`.',
      preset: HB_FORK_BR_PRESET,
      socratic: {
        question: 'By Conway’s Simplicity Rule, what is the simplest number strictly between `1/2` and `2`, giving the exact value of `{1/2 | 2}` (`B–(B, R)`)?',
        numeric: { answer: 1, unit: 'value' },
        explainedPreset: HB_FORK_BR_BALANCED_PRESET,
        correctExplanation:
          'Even though `B–(B, R)` has two Blue edges and one Red edge in a fork, the simplest number strictly inside `(1/2, 2)` is the integer `+1` — NOT `(1/2 + 2)/2 = 5/4`! Look at the live board now: `B–(B, R)` alongside a single grounded Red stalk (`−1`) is balanced (`0`)!',
        followUp: {
          prompt: 'Conway’s Simplicity Rule picks the earliest-born number strictly between `1/2` and `2`: an **integer** always beats any fraction! Which integer sits strictly between `1/2` and `2`?',
          options: ['`+1`', '`+5/4` (average of `1/2` and `2`)'],
          correctIndex: 0,
          correctFeedback: 'Yes: `+1` is the unique integer inside `(1/2, 2)`, so `{1/2 | 2} = +1`!',
        },
        directExplanation:
          'On `B–(B, R)`, Left moves to `B–R = 1/2` and Right moves to `B–B = 2`. Since `+1` is the simplest integer strictly between `1/2` and `2`, `B–(B, R) = +1`, balancing one Red stalk (`−1`) to `0` on the board now.',
        discoveredTakeaway: 'Integers always out-simplify fractions: `{1/2 | 2} = +1` (Simplicity picks the simplest value between `ℒ` and `ℛ`, never the midpoint).',
      },
    },
    {
      id: 'hb-s4',
      title: '9. Find the Winning Chop',
      body: 'Here stand three Bamboo stalks totaling (+1/2) + (+1/4) + (−1/2) = +1/4. Left moves first, and two of Left’s three legal chops actually lose!',
      preset: { presetId: 'bamboo' },
      requireOptimalMove: true,
      taskPrompt: 'Play Left’s ONLY winning Blue chop across the Bamboo stalks.',
      targetHint: 'Only one Blue cut leaves the remaining stalks summing to ≥ 0 (in fact exactly 0)!',
      socratic: {
        question: 'Chop the unique winning Blue edge.',
        correctExplanation:
          'Cutting the grounded Blue base of B–R–R (+1/4) leaves B–R (+1/2) and R–B (−1/2), whose sum is exactly 0 (a losing P-position for Right)!',
        followUp: {
          prompt: 'Your chop pushed the total below 0 so Right can win! Look at the three stalk values (+1/2, +1/4, −1/2): which stalk should Left delete to leave 0?',
          options: [
            'Delete the middle +1/4 stalk',
            'Delete the top Blue of R–B (leaving −1)',
            'Delete the +1/2 stalk (leaving −1/4)',
          ],
          correctIndex: 0,
          correctFeedback: 'Chopping the base of the +1/4 stalk removes it cleanly and leaves (+1/2) + (−1/2) = 0!',
        },
        directExplanation:
          'Cutting the +1/2 base leaves −1/4 and cutting R–B’s top leaves −1/4, both losing. Cutting the grounded Blue base of the middle B–R–R (+1/4) stalk leaves +1/2 + (−1/2) = 0, winning.',
        discoveredTakeaway: 'Compare post-chop totals against 0: giving away −1/4 makes Right win unless you zero the sum.',
      },
    },
  ],

  'ski-jumps': [
    {
      id: 'sj-s1',
      title: '1. Unblocked Distance on the Slope',
      body: 'One lone Blue skier (L) rests at index 2 on [·, ·, L, ·, ·] and can stop at index 3, index 4, or exit off the right edge.',
      preset: { cells: ['.', '.', 'L', '.', '.'] },
      socratic: {
        question: 'With no Red skiers on the slope, what surreal value does L at index 2 hold?',
        options: ['+1', '+3', '+2'],
        correctIndex: 1,
        correctExplanation:
          'Left can reach distance 2, 1, or 0 moves from the edge with zero Right replies, so {0, 1, 2 | } = +3.',
        followUp: {
          prompt: 'Count step-by-step from index 2 to exiting off a 5-square strip [0..4]: how many maximum single-step slides can Left stretch it into?',
          options: ['2 moves', '1 move', '3 moves'],
          correctIndex: 2,
          correctFeedback: 'Three uncontested moves correspond directly to +3.',
        },
        directExplanation:
          'An unblocked Left skier k squares from exiting (counting the exit itself) equals the positive integer +k (+3 here).',
        discoveredTakeaway: 'Unblocked Left skier at distance k from the exit = +k.',
      },
    },
    {
      id: 'sj-s2',
      title: '2. Symmetrical Opponents Facing Each Other',
      body: 'Place Blue and Red across two open squares: [L, ·, ·, R]. Remember: skiers cannot jump over each other.',
      preset: { cells: ['L', '.', '.', 'R'] },
      socratic: {
        question: 'If Left and Right face across the empty gap in [L, ·, ·, R], who wins under optimal play?',
        options: [
          'Second player wins (value = 0)',
          'First player wins',
          'Left wins because L can jump R',
        ],
        correctIndex: 0,
        correctExplanation:
          'Because skiers cannot pass through one another, whatever slide or exit the first player picks can be symmetrically copied, giving [L, ·, ·, R] = 0.',
        followUp: {
          prompt: 'Suppose Left slides from index 0 to index 1 ([·, L, ·, R]). Can Right still mirror that symmetrically?',
          options: [
            'Yes',
            'No — Right has no moves left',
          ],
          correctIndex: 0,
          correctFeedback: 'Sliding to [·, L, R, ·] blocks both skiers immediately (0 moves left!).',
        },
        directExplanation:
          'Symmetric facing configurations like [L, ·, ·, R] have mirrored Left and Right option trees and evaluate canonically to 0.',
        discoveredTakeaway: 'Mirror symmetry with blocked forward exits evaluates to 0 (2nd player win).',
      },
    },
    {
      id: 'sj-s3',
      title: '3. When Skiers Collide Head-On',
      body: 'Inspect [·, L, R, ·]. Blue faces East directly into Red, while Red faces West directly into Blue.',
      preset: { cells: ['.', 'L', 'R', '.'] },
      socratic: {
        question: 'How many legal moves exist for Left or Right in [·, L, R, ·]?',
        options: [
          'Two moves (one backward slide each)',
          'One jump each',
          'Zero moves for either player',
        ],
        correctIndex: 2,
        correctExplanation:
          'Skiers never retreat or jump: adjacent [L, R] locks both skiers completely, leaving { | } = 0.',
        followUp: {
          prompt: 'Are Ski-Jumps pieces allowed to move backward or hop over opponents?',
          options: [
            'No — only forward into contiguous empty squares',
            'Yes — forward or backward',
          ],
          correctIndex: 0,
          correctFeedback: 'Without jumps or retreats, head-on [L, R] has no moves at all (= 0).',
        },
        directExplanation:
          'Because jumping over opponents is forbidden in Ski-Jumps, [·, L, R, ·] deadlocks both pieces immediately at value 0.',
        discoveredTakeaway: 'Adjacent [L, R] deadlocks forever (= 0); locking an enemy preserves free edge skiers behind them.',
      },
    },
    {
      id: 'sj-s4',
      title: '4. Tactical Block vs. Exit Challenge',
      body: 'Play Left on [L, ·, R, ·, L]. Notice you can either exit the outside skier (index 4) or slide the left skier (index 0). Which keeps a winning edge?',
      preset: { cells: ['L', '.', 'R', '.', 'L'] },
      requireOptimalMove: true,
      taskPrompt: 'Play Left’s winning slide on [L, ·, R, ·, L].',
      targetHint: 'Think about jamming R at index 2 before touching your unblocked skier at index 4!',
      socratic: {
        question: 'Execute the winning Blue slide.',
        correctExplanation:
          'Sliding L(0→1) creates a deadlocked [L, R] pair at indices 1–2 while keeping your outside L at index 4 worth +1!',
        followUp: {
          prompt: 'Exiting at index 4 let Right break through! Look instead at L(0) vs R(2): what happens if Left slides L(0) → 1?',
          options: [
            'R jumps over L',
            'L(1) and R(2) deadlock to 0',
          ],
          correctIndex: 1,
          correctFeedback: 'Locking R at index 2 freezes Right’s only skier while preserving +1 at index 4!',
        },
        directExplanation:
          'Sliding L(0→1) traps R at index 2 ([·, L, R, ·, L] = +1), whereas exiting index 4 early lets R escape West.',
        discoveredTakeaway: 'Block opponents to freeze them at 0 before spending uncontested edge tempo.',
      },
    },
  ],

  'toads-and-frogs': [
    {
      id: 'tf-s1',
      title: '1. Jumps Change Who Holds Tempo',
      body: 'Look closely at [L, R, ·, ·]. Right’s Frog is at index 1 blocked by L at 0, while Left’s Toad can hop over R onto index 2.',
      preset: { cells: ['L', 'R', '.', '.'] },
      socratic: {
        question: 'Because Right has zero legal moves in [L, R, ·, ·], Left holds an uncontested Right set (`{ … | }`). What is the exact surreal value of [L, R, ·, ·]?',
        options: ['0', '−1/2', '+1'],
        correctIndex: 2,
        correctExplanation:
          'Right has NO moves in [L, R, ·, ·], while Left hops 0 → 2 leaving [·, R, L, ·] (where any reply keeps ≥ 0). Thus { [·, R, L, ·] | } simplifies to +1!',
        followUp: {
          prompt: 'Check the simplest question first: in [L, R, ·, ·], how many legal moves does Right (R at index 1) have right now?',
          options: [
            'One — R jumps over L onto empty space',
            'Zero',
          ],
          correctIndex: 1,
          correctFeedback: 'Empty Right set `{ … | }` means Left holds a strictly positive integer advantage (+1)!',
        },
        directExplanation:
          'Because Right has zero legal moves in [L, R, ·, ·] while Left’s hop leaves a position ≥ 0, [L, R, ·, ·] = +1.',
        postCheck: {
          prompt: 'By symmetry, what is the value of [·, ·, L, R] (where Left has 0 moves and Right jumps 3 → 1)?',
          numeric: { answer: -1 },
          explanation: 'Left has 0 moves and Right jumps to symmetric [·, R, L, ·] = 0, giving { | 0 } = −1.',
        },
        discoveredTakeaway: '[L, R, ·, ·] = +1 (empty Right options whenever all Left options are ≥ 0).',
      },
    },
    {
      id: 'tf-s2',
      title: '2. Why [L, ·, ·, R] Punishes Stepping First',
      body: 'Here is symmetric [L, ·, ·, R]. Stepping into an empty square might feel like gaining territory — test whether moving first helps or backfires.',
      preset: { cells: ['L', '.', '.', 'R'] },
      socratic: {
        question: 'Suppose Left steps 0 → 1 ([·, L, ·, R]). Right replies 3 → 2 ([·, L, R, ·]). What happens next, and who wins [L, ·, ·, R]?',
        options: [
          'First player wins (+1)',
          'Left is forced to hop L over R to [·, ·, R, L], handing Right 2 free trailing steps',
          'Left chooses not to move',
        ],
        correctIndex: 1,
        correctExplanation:
          'Moving first walks into R’s range: R approaches to [·, L, R, ·], forcing Left to hop 1→3 and give Right two free steps (−2)! Symmetrically Right moving first gives +2, so {−2 | +2} = 0.',
        followUp: {
          prompt: 'In [·, L, R, ·], Left sits at 1 behind R at 2. What is Left’s only legal move?',
          options: [
            'Slide back 1 → 0',
            'Must hop 1 → 3 leaving [·, ·, R, L], which gives Right steps to 1 and 0',
          ],
          correctIndex: 1,
          correctFeedback: 'Normal Toads cannot retreat, so Left must jump R and surrender both left-side spaces!',
        },
        directExplanation:
          'In [L, ·, ·, R], whoever moves first gets counter-approached and forced into a jump yielding −2 or +2, so value = {−2 | +2} = 0.',
        discoveredTakeaway: '[L, ·, ·, R] = 0: symmetrical starting distance rewards patience so your opponent steps into jump tempo first.',
      },
    },
    {
      id: 'tf-s3',
      title: '3. The Subtle 3-Square [L, ·, R]',
      body: 'Trace ALL moves from [L, ·, R] carefully! Remember to check EVERY piece left on the strip after an opponent jumps over you.',
      preset: { cells: ['L', '.', 'R'] },
      socratic: {
        question: 'If Left plays 0 → 1 in [L, ·, R] ([·, L, R]), Right jumps to [R, L, ·] — check who STILL moves in [R, L, ·], and evaluate [L, ·, R]!',
        options: [
          'L can still slide 1→2 from [R, L, ·]',
          'Both end in 0 moves, so [L, ·, R] = 0',
          'Left always wins regardless of turn',
        ],
        correctIndex: 0,
        correctExplanation:
          'From [R, L, ·], Left slides L(1→2)→[R, ·, L] (= 0), so [R, L, ·] = +1! Therefore [·, L, R] = { | 1} = 0 by Conway’s Simplicity Rule, giving [L, ·, R] = {0 | 0} = *! The star `* = {0 | 0}` is a first-player win: either player moves to `0`, leaving the other with no move.',
        followUp: {
          prompt: 'Look at [R, L, ·]: R at index 0 is stuck against the left wall, and square 2 is empty in front of L(1). What is [R, L, ·] worth?',
          options: ['0 (nobody can move)', '+1'],
          correctIndex: 1,
          correctFeedback: 'Because [R, L, ·] = +1, Right’s move in [·, L, R] leaves +1 — making [·, L, R] = { | 1} = 0!',
        },
        directExplanation:
          '[·, L, R] = { | 1} = 0 and symmetrically [L, R, ·] = {−1 | } = 0. Thus [L, ·, R] = {0 | 0} = * (1st player win).',
        discoveredTakeaway: '[L, ·, R] = {0 | 0} = * because jumping into [R, L, ·] leaves +1 for the jumped Toad!',
      },
    },
    {
      id: 'tf-star-sum',
      title: '4. Combining Stars: `* + *` vs. `* + 1`',
      body: 'Now test how the fuzzy game `* = {0 | 0}` behaves when added to other positions. Imagine two separate `[L, ·, R]` lanes (`* + *`) versus one `[L, ·, R]` lane alongside an extra free Toad move (`* + 1`).',
      preset: { cells: ['L', '.', 'R'] },
      socratic: {
        question: 'Compare `* + *` (two identical stars) with `* + 1` (`*` plus `+1`). Who wins each game under optimal play?',
        options: [
          'Both `* + *` and `* + 1` equal `0` because `*` flips winners',
          '`* + * = 0`, while `* + 1 > 0`',
          'Both favor the next player to move first',
        ],
        correctIndex: 1,
        correctExplanation:
          'On `* + *`, whichever player takes one `*` leaves `*` for the opponent to finish (`* + * = 0`, P-position). On `* + 1`, Left always wins: moving 1st turns `* + 1 → 0 + 1 = +1`; moving 2nd after Right clears `*` leaves `+1`, or after Right passes doesn’t exist since Right only clears `*`!',
        followUp: {
          prompt: 'Suppose you play `* + *` and Player 1 resolves the first `*` (`→ 0`). Player 2 immediately takes the second `*` (`→ 0`). What is `* + *` equal to?',
          options: ['`0` (twin `*`s cancel)', 'Player 1 still wins in two moves'],
          correctIndex: 0,
          correctFeedback: 'Two copies of `*` cancel (`* + * = 0`), whereas `*` cannot cancel `+1` (`* + 1 > 0`)!',
        },
        directExplanation:
          '`*` is its own negative (`* + * = 0`), while adding any positive number (`* + 1`) lets Left force a win whether moving first or second.',
        discoveredTakeaway: '`* + * = 0` (second player wins), while `* + 1 > 0` (Left always wins because `+1` outweighs `*`).',
      },
    },
    {
      id: 'tf-s4',
      title: '5. Find the Winning Half-Move on [L, ·, R, ·, L]',
      body: 'Now face [L, ·, R, ·, L] (value +1/2!). Notice L at index 4 sits against the right wall, while L at index 0 controls the center.',
      preset: { cells: ['L', '.', 'R', '.', 'L'] },
      requireOptimalMove: true,
      taskPrompt: 'Play Left’s winning step on [L, ·, R, ·, L]!',
      targetHint: 'Step L(0→1) to challenge R at index 2 — check what happens after R jumps over L(1)!',
      socratic: {
        question: 'Play Left’s winning Toad move on the board.',
        correctExplanation:
          'Stepping L(0→1) leaves [·, L, R, ·, L]. Whether R steps right to 3 ([·, L, ·, R, L] → Left jumps!) or stays, Left secures +1/2 and wins!',
        followUp: {
          prompt: 'In [L, ·, R, ·, L], look at index 1 in front of L(0): is it open for L to advance?',
          options: ['Yes', 'No, blocked'],
          correctIndex: 0,
          correctFeedback: 'Stepping 0 → 1 puts Left right in front of R with a protected back-rank L at 4!',
        },
        directExplanation:
          'In [L, ·, R, ·, L] (= +1/2), advancing L(0→1) keeps Left winning (> 0).',
        discoveredTakeaway: '[L, ·, R, ·, L] = +1/2 — symmetric anchor Toads at the back turn lost 4-strips into clean fractional wins!',
      },
    },
  ],

  domineering: [
    {
      id: 'dom-s1',
      title: '1. The 2×2 Hot Switch',
      body: 'Consider an isolated 2×2 square of empty grid cells. Left plays vertical 2×1 dominoes; Right plays horizontal 1×2 dominoes.',
      preset: { rows: 2, cols: 2 },
      socratic: {
        question: 'If Left claims either vertical column of a 2×2 board, what remains — and what is the exact canonical form of 2×2?',
        options: [
          'Left leaves +1 (one vertical spot) and Right leaves −1',
          'Left leaves 0 and Right leaves 0, so 2×2 = *',
          'It equals 0 because the board is square',
        ],
        correctIndex: 0,
        correctExplanation:
          'Taking column 0 vertically leaves column 1 empty (+1 for Left). Symmetrically Right leaves −1, producing the archetype hot switch {1 | −1} = ±1!',
        followUp: {
          prompt: 'When Left places a vertical 2×1 domino on column 0 of a 2×2 grid, how many cells remain in column 1, and who can move in them?',
          options: [
            'Only Right can play there (−1)',
            'Two vertically stacked cells',
            'Zero cells remain',
          ],
          correctIndex: 1,
          correctFeedback: 'Right! Column 1 is a 2×1 strip playable only by Left (+1).',
        },
        followUpsByOption: {
          1: {
            prompt: 'After Left places one vertical 2×1 domino on 2×2, what remains in the other column?',
            options: ['Zero empty squares remain', 'Two vertical squares'],
            correctIndex: 1,
            correctFeedback: 'Those two vertical squares form a spare +1 move exclusively for Left!',
          },
          2: {
            prompt: 'If 2×2 equaled 0, the first player to move would lose. On an empty 2×2 board, who wins?',
            options: ['Second player always wins 2×2', 'Whoever moves first wins 2×2'],
            correctIndex: 1,
            correctFeedback: 'Because whoever moves first claims the 2-cell strip and wins, 2×2 = ±1 is hot, not 0!',
          },
        },
        directExplanation:
          'On 2×2, Left’s move leaves a spare 2×1 (+1) and Right’s leaves a spare 1×2 (−1), so 2×2 = {1 | −1}. In switch notation `±n = {n | −n}` this is `±1`: whoever plays first gains a 1-move swing.',
        postCheck: { prompt: 'Write the hot switch {3 | −3} in `±n` form: what integer is `n`?', numeric: { answer: 3 }, explanation: 'A symmetric switch {n | −n} is written ±n, so {3 | −3} = ±3.' },
        discoveredTakeaway: '2×2 Domineering = {1 | −1} = ±1 (strong urge to play first!).',
      },
    },
    {
      id: 'dom-s2',
      title: '2. Half-Moves & 3×2 Boards',
      body: 'Expand to a 3×2 board (3 rows high, 2 columns wide). Left’s vertical dominoes align naturally with its 3-cell height, shifting its **mean value** `m(G)` (its average value per copy once urgent moves cool down) strictly above zero.',
      preset: { rows: 3, cols: 2 },
      socratic: {
        question: 'Why does a vertical 3×2 rectangle strictly favor Left compared to a 2×2 square?',
        options: [
          'Because 3×2 is worth 0',
          'Right has more moves than Left on 3×2',
          'Vertical height 3 fits isolated 3×1 strips (+1 for Left, 0 for Right), pushing 3×2 strictly > 0!',
        ],
        correctIndex: 2,
        correctExplanation:
          'On 3×2, claiming one column vertically leaves the second 3×1 column open (+1) or playing across row 1 leaves two disjoint horizontal pairs while splitting column parity cleanly in Left’s favor!',
        followUp: {
          prompt: 'How many moves fit in an isolated 3×1 vertical strip for Left vs. for Right?',
          options: ['Left fits 1 domino', 'Both players fit 1 domino'],
          correctIndex: 0,
          correctFeedback: 'A 3×1 strip blocks Right completely while guaranteeing Left 1 move (+1)!',
        },
        directExplanation:
          'Odd height 3 aligns with vertical 2×1 dominoes against 1-wide gaps, giving Left a strict positive surplus (> 0) and positive average value `m(3×2) > 0`.',
        discoveredTakeaway: '3×1 = +1 (Right blocked); cutting across columns breaks the opponent’s horizontal alignment.',
      },
    },
    {
      id: 'dom-s3',
      title: '3. Checking the Remaining L-Tromino',
      body: 'Imagine a 2×2 corner has ONE cell blocked, leaving a 3-cell L-tromino. Contrast cold shapes with hot switches `{L | R}`, where temperature is the urgency bonus swing the first player gains by playing right away (`t(±1) = 1`, while cold `*` has `t(*) = 0`).',
      preset: { rows: 2, cols: 2, blocked: ['0,1'] },
      socratic: {
        question: 'What is the canonical game value of an L-shaped 3-square region?',
        options: ['+1', '* = {0 | 0}', '0 (Second player wins)'],
        correctIndex: 1,
        correctExplanation:
          'Only one vertical domino and one horizontal domino fit inside an L-tromino, overlapping at the corner! Whichever player claims the corner leaves zero moves: {0 | 0} = *.',
        followUp: {
          prompt: 'Once ANY domino (2 squares) is placed inside a 3-square shape, how many empty squares remain?',
          options: ['1 single isolated square', '2 empty squares'],
          correctIndex: 0,
          correctFeedback: '1 move leaves 1 dead cell (= 0) for either side → {0 | 0} = *!',
        },
        directExplanation:
          'Both Left and Right have 1 move in an L-tromino, each leaving a single dead square (= 0), yielding {0 | 0} = *.',
        postCheck: { prompt: 'What is the temperature of the switch {3 | −1}?', numeric: { answer: 2, unit: 'points' }, explanation: 'Temperature is half the spread: (3 − (−1)) / 2 = 2.' },
        discoveredTakeaway: '3-cell L-tromino = {0 | 0} = *.',
      },
    },
    {
      id: 'dom-hot-compare',
      title: '4. Asymmetric Switches: Mean & Temperature of `{5 | 1}`',
      body: 'Not every hot switch is symmetric around `0`! Compare `{5 | 1}` (Left leaves `+5`, Right leaves `+1`) against cold `{1 | 5} = +2` (where `1 < 5`, so Conway’s Simplicity Rule applies directly).',
      preset: { rows: 2, cols: 2 },
      socratic: {
        question: 'Is `{5 | 1}` hot or cold, and what are its Mean value `m` and Temperature `t`?',
        options: [
          'Cold number `+3`, because `{5 | 1}` averages `5` and `1`',
          'Hot switch with mean `m = 2` and temperature `t = 3`',
          'Hot switch `3 + ±2` (`m = 3, t = 2`)',
        ],
        correctIndex: 2,
        correctExplanation:
          'Because `5 > 1`, `{5 | 1}` is still a hot switch! Shifting its midpoint `m = (5 + 1)/2 = 3` out from `0` leaves symmetric `±2`, so `{5 | 1} = 3 + ±2` (`m = 3`, `t = (5 − 1)/2 = 2`). Contrast cold `{1 | 5} = 2`.',
        followUp: {
          prompt: 'For `{5 | 1}`, what is the midpoint `(5 + 1)/2` (`Mean`) and half-spread `(5 − 1)/2` (`Temperature`)?',
          options: ['Mean `2`, Temperature `3`', 'Mean `3`, Temp `2`'],
          correctIndex: 1,
          correctFeedback: 'Even with both options positive, `5 > 1` creates a hot `2`-point urgency around mean `+3`!',
        },
        directExplanation:
          'Since `5 > 1`, `{5 | 1}` stays hot with Mean `(5 + 1)/2 = 3` and Temperature `(5 − 1)/2 = 2` (`= 3 + ±2`), whereas reversed `{1 | 5} = 2` is a cold number.',
        discoveredTakeaway: 'Check `L vs R` order carefully: `L > R` is hot (`m ± t`), while `L < R` simplifies to a cold number!',
      },
    },
    {
      id: 'dom-s4',
      title: '5. Claim the Winning Opening on 3×3',
      body: 'Face a clean 3×3 Domineering board (Left moves first). Placing vertically along an edge column vs. the center column changes everything!',
      preset: { rows: 3, cols: 3 },
      requireOptimalMove: true,
      taskPrompt: 'Play Left’s winning vertical opening on the 3×3 board!',
      targetHint: 'Play vertically in the CENTER column (col 1) to sever ALL horizontal 1×2 bridges across columns!',
      socratic: {
        question: 'Place Left’s winning vertical domino on 3×3.',
        correctExplanation:
          'Occupying the center column `(0,1)–(1,1)` or `(1,1)–(2,1)` breaks every horizontal 3-wide bridge and isolates 3×1 vertical columns where Right has 0 moves!',
        followUp: {
          prompt: 'That edge column left Right room for a 2×2 switch! What happens if Left plays vertically in Column 1 (the middle column)?',
          options: [
            'It leaves 2×2 intact for Right',
            'It blocks horizontal dominoes across columns 0 and 2, splitting 3×3 into isolated vertical strips!',
          ],
          correctIndex: 1,
          correctFeedback: 'Vertical center walls shatter horizontal connectivity across 3×3!',
        },
        directExplanation:
          'On 3×3, placing vertically in the center column (col 1) splits the remaining open grid into isolated vertical strips that win easily for Left.',
        discoveredTakeaway: 'Domineering walls: orient dominoes across the narrowest bridge to partition the board into favorable strips.',
      },
    },
  ],

  cutcake: [
    {
      id: 'cc-s1',
      title: '1. Why Cutcake Is Always an Integer',
      body: 'Look at this 3×2 cake: Left slices vertically along columns; Right slices horizontally along rows. Notice a 1×h strip gives Left 0 cuts!',
      preset: { cakes: [{ id: 'c1', w: 3, h: 2 }] },
      socratic: {
        question: 'Test a 2×2 cake first: Left cuts 1×2 + 1×2 (−1 + −1 = −2), while Right cuts 2×1 + 2×1 (+1 + +1 = +2). By Conway’s Simplicity Rule, what is {−2 | +2}?',
        numeric: { answer: 0, unit: 'value' },
        correctExplanation:
          'Since Left’s option (−2) < Right’s option (+2), the game is cold: the simplest integer strictly between −2 and +2 is 0!',
        followUp: {
          prompt: 'On a 1×2 cake (width 1, height 2), Left has zero vertical cuts while Right slices it into two 1×1 crumbs. What value does 1×2 carry?',
          options: ['+1', '0', '−1'],
          correctIndex: 2,
          correctFeedback: 'One 1×2 piece = −1, so Left’s 2×2 cut into 1×2 + 1×2 equals −2!',
        },
        directExplanation:
          'In Cutcake, Left’s vertical cuts create tall strips favoring Right (−2 on 2×2) while Right’s cuts create wide strips favoring Left (+2), yielding {−2 | +2} = 0.',
        discoveredTakeaway: 'Every w×h Cutcake rectangle is strictly an integer (never hot, never fractional!).',
      },
    },
    {
      id: 'cc-s2',
      title: '2. Why Balanced Halving Minimizes Damage',
      body: 'Compare cuts on a 4×2 cake: Left can split width 4 evenly (2×2 + 2×2) or unevenly (1×2 + 3×2). Right’s horizontal cut yields 4×1 + 4×1 (+3 + +3 = +6!).',
      preset: { cakes: [{ id: 'c1', w: 4, h: 2 }] },
      socratic: {
        question: 'Which vertical cut preserves the HIGHEST score for Left on 4×2, and what does 4×2 equal?',
        options: [
          'Cutting evenly into 2×2 + 2×2 leaves 0 + 0 = 0',
          'Cutting 1+3 gives +3',
          '4×2 = 0',
        ],
        correctIndex: 0,
        correctExplanation:
          'Cutting evenly 2+2 gives 0 + 0 = 0 (better than 1×2 + 3×2 = −1 + 0 = −1!), while Right gives +6. By the Simplicity Rule, {0 | 6} = +1!',
        followUp: {
          prompt: 'Consider a single 4×1 horizontal strip alone (width 4, height 1: Left gets 3 vertical cuts, Right gets 0): what is its value?',
          options: ['+1', '+3', '−3'],
          correctIndex: 1,
          correctFeedback: 'Two 4×1 pieces equal +6, so Left only needs ≥ 0 from cutting vertically to win +1!',
        },
        directExplanation:
          'On 4×2, Left’s best vertical cut 2+2 yields 0 while Right’s horizontal cut yields +6, so {0 | 6} = +1.',
        discoveredTakeaway: 'Cutcake Simplicity: {0 | 6} = +1 (always cut equal/balanced widths to avoid leaving thin opponent strips!).',
      },
    },
    {
      id: 'cc-s3',
      title: '3. Simplicity Rule Checkpoint on {−2 | +2}',
      body: 'Notice why Cutcake defies naive intuition: cutting gives your opponent MORE rectangles along their preferred axis.',
      preset: { cakes: [{ id: 'c1', w: 3, h: 2 }] },
      socratic: {
        question: 'In G = {x | y} with integers x < y, which rule defines the exact surreal value of {x | y}?',
        options: [
          'The arithmetic average `(x + y)/2`',
          'Symmetric switch `±(y − x)/2`',
          'Simplest integer in `(x, y)`',
        ],
        correctIndex: 2,
        correctExplanation:
          'Whenever max(G^L) < min(G^R), Conway’s Simplicity Rule picks the earliest-born dyadic in the open interval (x, y) — integers first, and 0 before ±1!',
        followUp: {
          prompt: 'Is {−2 | +2} cold (Left option −2 < Right option +2) or hot (Left > Right)?',
          options: ['Hot', 'Cold'],
          correctIndex: 1,
          correctFeedback: 'Because Left’s option (−2) < Right’s (+2), 0 sits cleanly in between!',
        },
        directExplanation:
          'Because −2 < 0 < +2, the integer 0 lies strictly inside (−2, 2) and wins by the Simplicity Rule.',
        discoveredTakeaway: 'When G^L < G^R, Conway’s Simplicity Rule collapses {G^L | G^R} to the simplest integer strictly between them!',
      },
    },
    {
      id: 'cc-asymmetric',
      title: '4. Why `3×2` Still Equals `0`',
      body: 'A `2×2` Cutcake square is symmetric (`= 0`). Does giving Left wider width (`3×2`) automatically make `3×2 > 0`?\n\nCompute both sides: Left’s vertical cut `(1 | 2)` leaves `1×2 (−1) + 2×2 (0) = −1`, while Right’s horizontal cut leaves `3×1 (+2) + 3×1 (+2) = +4`.',
      preset: { cakes: [{ id: 'c1', w: 3, h: 2 }] },
      socratic: {
        question: 'Using `G^L = −1` and `G^R = +4`, what is the exact value of `3×2 = {−1 | +4}` by Conway’s Simplicity Rule?',
        numeric: { answer: 0, unit: 'value' },
        correctExplanation:
          'Even though `3×2` is wider than tall and Right’s `+4` looks generous, `-1 < 0 < 4` puts `0` strictly between them, forcing `{−1 | +4} = 0` (`3×2` is a 2nd-player win)!',
        followUp: {
          prompt: 'When Left slices `3×2` vertically into `1×2 + 2×2`, remember `1×2 = −1` and `2×2 = 0`. What is Left’s option `G^L`?',
          options: ['`−1` (`1×2 + 2×2`)', '`+1` because Left still has `2` squares'],
          correctIndex: 0,
          correctFeedback: 'Because `G^L = −1 < 0` and `G^R = +4 > 0`, `0` sits strictly in `(-1, 4)` so `3×2 = 0`!',
        },
        directExplanation:
          'Since Left’s sole distinct cut gives `1×2 + 2×2 = −1 < 0` and Right’s cut gives `+4 > 0`, the simplest integer strictly inside `(−1, 4)` is `0`.',
        discoveredTakeaway: 'Shape asymmetry does not guarantee a nonzero value: whenever `max(G^L) < 0 < min(G^R)`, the game equals `0`!',
      },
    },
    {
      id: 'cc-s4',
      title: '5. Slice the 3×2 Cake',
      body: 'Evaluate 3×2 on the live board. Left cuts vertically `(1 | 2)` → `1×2 (−1) + 2×2 (0) = −1`, while Right cuts horizontally → `3×1 + 3×1 = +4`.',
      preset: { cakes: [{ id: 'c1', w: 3, h: 2 }] },
      requireOptimalMove: true,
      taskPrompt: 'Play Left’s vertical cut on the 3×2 cake to verify that it leaves −1 (so 3×2 = {−1 | 4} = 0!).',
      targetHint: 'Both vertical cuts on 3×2 produce 1×2 + 2×2 — click either vertical cut button.',
      socratic: {
        question: 'Make a vertical cut on the 3×2 cake.',
        correctExplanation:
          'Either cut produces 1×2 (−1) + 2×2 (0) = −1, confirming 3×2 = {−1 | +4} = 0 (2nd player win)!',
        followUp: {
          prompt: 'In `1×2 + 2×2`, what are the exact values of `1×2` and `2×2`?',
          options: ['1×2 = −1 and 2×2 = 0', 'Both equal +1'],
          correctIndex: 0,
          correctFeedback: 'Yes — so Left cannot escape leaving −1 on 3×2 (= 0)!',
        },
        directExplanation:
          'Vertical cuts on 3×2 always yield 1×2 + 2×2 = −1, proving 3×2 = {−1 | 4} = 0.',
        discoveredTakeaway: 'Cutcake closed form divides out common powers of 2 from ⌊(w)/2^k⌋ vs ⌊(h)/2^k⌋ parity — 2×2 = 3×2 = 0!',
      },
    },
  ],

  'atomic-weights-arena': [
    {
      id: 'aw-s1',
      title: '1. Counting Infinitesimals Below Every Number',
      body: 'All-Small games have moves for BOTH players whenever non-zero, making every non-zero position infinitesimal (smaller than 1/2^n for every n).',
      preset: { presetId: 'up-vs-star' },
      socratic: {
        question: 'Given `↑ = {0 | *}` (atomic weight +1) and `* = {0 | 0}` (atomic weight 0), compare `↑ + *` vs `↑ + ↑ + *`: which one is STRICTLY > 0?',
        options: [
          'Both are > 0',
          '`↑ + * > 0`, whereas `2↑ + *` loses to Right',
          'Only `2↑ + *`',
        ],
        correctIndex: 2,
        correctExplanation:
          'Right going first in `↑ + *` moves ↑ → *, creating `* + * = 0` and winning! Yet with `2↑ + *` (aw = +2), Right can at best reduce to `↑ + *` or `↑` — both allowing Left to win!',
        followUp: {
          prompt: 'If Right moves first in `↑ + *` (remember `↑ = {0 | *}`), what happens when Right replaces `↑` with its Right option `*`?',
          options: ['Total equals `* + * = 0`', 'Left guarantees +1 overall'],
          correctIndex: 0,
          correctFeedback: 'Right neutralizes `↑ + *` via `↑ → *`, proving Next player wins `↑ + *` (unless Left holds `2↑`)!',
        },
        directExplanation:
          'Conway’s Atomic Weight Theorem states that for all-small G, aw(G) ≥ 2 guarantees G > 0 even when clouded by *, whereas aw(G) = 1 only beats 0 if no * is nearby.',
        discoveredTakeaway: 'Atomic Weight Theorem (Ch. 8): aw(↑) = +1, aw(*) = 0;  ↑ + * lets Next win, while 2↑ + * > 0!',
      },
    },
    {
      id: 'aw-s2',
      title: '2. Evaluating Parallel Red & Green Stalks',
      body: 'Inspect the three stalks on the board (`up-vs-star`): `(B–G)`, `(B–G)`, and `(R ∥ G)` anchored at `g3–e`.',
      preset: { presetId: 'up-vs-star' },
      socratic: {
        question: 'First evaluate the parallel loop `R ∥ G`: Left chopping G leaves `R (−1)`. Right can chop R (leaving `G = *`) OR chop G (leaving `R = −1 < *`). So `R ∥ G = {−1 | −1} = −1 + *`. Add `(1+*) + (1+*) + (−1+*)`!',
        options: [
          '`−1`',
          '`1 + *`!',
          '`*`',
        ],
        correctIndex: 1,
        correctExplanation:
          'Because `(1+*) + (1+*) = 2` and parallel `R ∥ G = −1+*`, the entire board simplifies cleanly to `1 + *`, strictly positive!',
        followUp: {
          prompt: 'Which option on `R ∥ G` is better for Right: leaving `G = *` or leaving `R = −1`?',
          options: ['`−1` is better (more negative!) for Right than `*`', '`*` is better for Right'],
          correctIndex: 0,
          correctFeedback: 'Chopping G to leave R = −1 dominates chopping R, making `R ∥ G = {−1 | −1} = −1 + *`!',
        },
        directExplanation:
          'Summing (1+*) + (1+*) + (−1+*) yields 1 + *, strictly favoring Left.',
        discoveredTakeaway: 'Parallel edges G ∥ R = {−1 | −1} = −1 + *; two * terms cancel (`1+* + 1+* = 2`).',
      },
    },
    {
      id: 'aw-s3',
      title: '3. Checkpoint: Comparing Tiny (+_x) and Up (↑)',
      body: 'Winning Ways Chapter 8 ranks infinitesimals by atomic weight — from ↑ (aw = 1) down to Tiny `+_1 = {0 | {0 | -1}}` (aw = 0).',
      preset: { presetId: 'up-vs-star' },
      socratic: {
        question: 'Why does Tiny `+_1 = {0 | {0 | −1}}` have Atomic Weight 0 (strictly smaller than ↑ = {0 | *})?',
        options: [
          'If Right plays in `+_1`, Right lands on `{0 | −1}`',
          '`+_1` is negative (< 0)',
          '`+_1` equals *',
        ],
        correctIndex: 0,
        correctExplanation:
          'Right’s threat `{0 | −1}` in `+_1` carries −1 penalty if unanswered — pinning `0 < +_1 ≪ ↑` far below any number of ↑s (aw = 0)!',
        followUp: {
          prompt: 'Is Tiny `+_1` positive (`> 0`) or negative (`< 0`) when played alone against 0?',
          options: [
            'Positive',
            'Negative (< 0)',
          ],
          correctIndex: 0,
          correctFeedback: '`+_1 > 0`, yet `n·(+_1) < ↑` for every integer n!',
        },
        directExplanation:
          'Because `+_1 = {0 | {0 | −1}}` is > 0 yet crushed by any ↑ due to Right’s `{0 | −1}` threat, aw(+_1) = 0.',
        discoveredTakeaway: '0 < +_x ≪ ↑ ≪ all dyadics 1/2^k (test sums in CGT Lab Tab 1!).',
      },
    },
    {
      id: 'aw-sum-check',
      title: '4. Adding Atomic Weights: When Do Ups Beat Star?',
      body: 'Atomic weight is additive (`aw(G + H) = aw(G) + aw(H)`), with `aw(↑) = +1`, `aw(↓) = −1`, and `aw(*) = 0`. Compare **fuzzy** games (`G || 0`, meaning incomparable with `0` so whoever moves first wins) against strictly positive combinations (`G > 0`).',
      preset: { presetId: 'up-vs-star' },
      socratic: {
        question: 'Evaluate `↑ + ↑ + ↓ + *` vs. `↑ + ↑ + ↑ + ↓ + *`. Which sum is fuzzy (`|| 0`), and which is strictly `> 0`?',
        options: [
          'Only `↑ + ↑ + ↑ + ↓ + *` is fuzzy (`|| 0`), while `↑ + ↑ + ↓ + * > 0`',
          '`↑ + ↑ + ↓ + * = ↑ + *` (`|| 0`), while `2↑ + * > 0`',
          'Both sums are strictly positive (`> 0`) because `↑ > *`',
        ],
        correctIndex: 1,
        correctExplanation:
          'Canceling `↑ + ↓ = 0` reduces `↑ + ↑ + ↓ + *` to `↑ + *` (`aw = +1`), which is fuzzy with `0` (`|| 0`, Right plays `↑ → *` leaving `* + * = 0`). Meanwhile `↑ + ↑ + ↑ + ↓ + *` reduces to `2↑ + *` (`aw = +2 > 1`), guaranteeing Left wins even going second (`> 0`)!',
        followUp: {
          prompt: 'Since `↓ = −↑`, what does one pair `↑ + ↓` simplify to inside an All-Small sum?',
          options: ['They cancel (`↑ + ↓ = 0`)', 'They double together (`2↑`)'],
          correctIndex: 0,
          correctFeedback: 'Subtracting `aw(↓) = −1` cancels one `↑`, leaving `↑ + *` (fuzzy `|| 0`) vs `2↑ + *` (`> 0`)!',
        },
        directExplanation:
          'Using `↑ + ↓ = 0`, `↑ + ↑ + ↓ + * = ↑ + * || 0` (`aw = +1`, fuzzy/Next wins) while `↑ + ↑ + ↑ + ↓ + * = 2↑ + * > 0` (`aw = +2`, Left always wins).',
        discoveredTakeaway: 'Atomic weights add (`aw(↑ + ↓) = 0`): you need net `aw ≥ 2` to overpower a stray `*` cloud.',
      },
    },
    {
      id: 'aw-s4',
      title: '5. Find Left’s Clean Winning Chop',
      body: 'Unlike **fuzzy** games (`↑ + * || 0`, written `G || H` when incomparable with 0 so the next player wins), here stands `1 + *` (`(1+*) + (1+*) + (−1+*)`). Play Left’s optimal chop leaving the highest positive control without losing!',
      preset: { presetId: 'up-vs-star' },
      requireOptimalMove: true,
      taskPrompt: 'Play Left’s optimal chop on the Up-vs-Star board!',
      targetHint: 'Trim a Green petal on Stalk 1 or Stalk 2 (`1+* → +1`, leaving `1 + 1+* - 1+* = +1`)!',
      socratic: {
        question: 'Chop a winning Blue or Green edge.',
        correctExplanation:
          'Chopping a Green edge atop Stalk 1 or 2 trims off `*`, turning total `1 + *` cleanly into `+1` (while chopping Stalk 1’s Blue base leaves `0`, also winning!).',
        followUp: {
          prompt: 'If total is `1 + *`, what does removing ONE `*` (by chopping the top Green petal of a `B–G` stalk) turn the sum into?',
          options: ['0', 'Pure `+1`'],
          correctIndex: 1,
          correctFeedback: 'Clearing `*` turns `1 + *` into the pure integer `+1`!',
        },
        directExplanation:
          'Cutting a top Green petal on Stalk 1 or 2 cancels `*` and leaves total +1, locking out all Right threats.',
        discoveredTakeaway: 'Clear stray *s from positive integer sums `n + *` when easy to lock in pure `+n` control!',
      },
    },
  ],

  'maundy-cake': [
    {
      id: 'mc-s1',
      title: '1. Prime vs. Composite Widths',
      body: 'In Maundy Cake, Left divides width w by any divisor d ≥ 2 into d equal pieces of width w/d. Compare a 4×2 cake with a 5×2 cake.',
      preset: { cakes: [{ id: 'c1', w: 4, h: 2 }] },
      socratic: {
        question: 'How many vertical divisor moves does Left have on a 4×2 cake versus a prime-width 5×2 cake?',
        options: [
          'Two choices on w = 4',
          'Same number of cuts (w − 1) as in Cutcake',
          'Zero moves on prime widths',
        ],
        correctIndex: 0,
        correctExplanation:
          'Composite widths give choices (d=2 saves moves for later!), whereas prime widths force splitting all the way to width 1 immediately!',
        followUp: {
          prompt: 'Which integers d ≥ 2 divide 5 evenly?',
          options: ['d = 2 and d = 5', 'Only d = 5'],
          correctIndex: 1,
          correctFeedback: 'Prime width 5 leaves Left only the drastic d=5 split into five thin 1×2 strips.',
        },
        directExplanation:
          'Legal vertical splits match divisors d ≥ 2 of w: w=4 permits d=2 or d=4, whereas prime w=5 permits only d=5.',
        discoveredTakeaway: 'Legal moves in Maundy Cake depend on the divisors d ≥ 2 of w (Left) and h (Right).',
      },
    },
    {
      id: 'mc-s2',
      title: '2. Why Odd Heights Punish Right',
      body: 'Examine a 4×3 cake. Right can divide height 3 only by d = 3, leaving three flat pieces of height 1.',
      preset: { cakes: [{ id: 'c1', w: 4, h: 3 }] },
      socratic: {
        question: 'On 4×3, after Right divides height 3 by 3 into three 4×1 cakes, what moves remain on each 4×1 piece?',
        options: [
          'Both players get 1 move per piece',
          'Three 4×1 cakes sum to 0',
          'Right has 0 moves per piece',
        ],
        correctIndex: 2,
        correctExplanation:
          'Height 1 gives Right zero divisors, while width 4 gives Left two future splits (4→2×2→four 1×1s) per piece—making Right’s move disastrous!',
        followUp: {
          prompt: 'If a Maundy cake has height h = 1 (a 4×1 horizontal strip), can Right slice it horizontally any further?',
          options: ['Yes — Right can split h = 1 in half', 'No, height 1 has no divisors'],
          correctIndex: 1,
          correctFeedback: 'A height-1 piece is pure +Left value because Right is completely locked out.',
        },
        directExplanation:
          'Three 4×1 pieces give Left uncontested splits while leaving Right zero moves, making height 3 very weak against even widths.',
        discoveredTakeaway: 'Avoid dividing by your entire odd prime factor if it creates multiple 1-thick opponent strips.',
      },
    },
    {
      id: 'mc-s3',
      title: '3. Checkpoint: The Smallest Divisor Rule',
      body: 'Suppose both dimensions share factors of 2 on a 4×4 square cake.',
      preset: { cakes: [{ id: 'c1', w: 4, h: 4 }] },
      socratic: {
        question: 'Between d = 2 and d = 4 on a 4×4 cake, why does splitting by the SMALLEST prime factor (d = 2) strictly dominate d = 4?',
        options: [
          'd = 4 scores higher points',
          'd = 2 leaves playable 2×4s',
          'd = 4 is illegal on square cakes',
        ],
        correctIndex: 1,
        correctExplanation:
          'Splitting by d = 4 skips intermediate states and immediately hands Right four 1×4 strips!',
        followUp: {
          prompt: 'How many vertical moves remain on two 2×4 pieces vs. four 1×4 pieces?',
          options: ['Four 1×4s have more moves', 'Two 2×4s still have vertical moves'],
          correctIndex: 1,
          correctFeedback: 'Always pick the smallest prime divisor d=2 to avoid manufacturing width-1 strips for Right!',
        },
        directExplanation:
          'Splitting by d = 2 leaves two playable 2×4 cakes, whereas d = 4 immediately hands Right four helpless 1×4 pieces.',
        discoveredTakeaway: 'Divide by the smallest divisor (typically 2) rather than jumping straight to width-1 strips.',
      },
    },
    {
      id: 'mc-s4',
      title: '4. Choose Your Best Split on 6×4',
      body: 'Face a 6×4 Maundy Cake. You can split width 6 into 2 pieces (3×4), 3 pieces (2×4), or 6 pieces (1×4). Decide which best limits Right’s height-4 advantage, then test it!',
      preset: { cakes: [{ id: 'c1', w: 6, h: 4 }] },
      taskPrompt: 'Play your chosen split on the 6×4 cake!',
      targetHint: 'Think: which split gives Left playable widths without handing Right dead width-1 strips?',
      socratic: {
        question: 'Which vertical divisor of 6 gives Left the best continuation on 6×4?',
        options: [
          'd = 2',
          'd = 6 (six 1×4 strips)',
          'Width 6 cannot be divided',
        ],
        correctIndex: 0,
        correctExplanation:
          'Splitting by 2 avoids 1-wide strips (unlike d=6) and leaves two 3×4 cakes—remember in Maundy Cake, small divisor splits outperform greedy 1-stripping!',
        followUp: {
          prompt: 'What happens to Left’s future vertical moves if Left immediately picks d = 6 on 6×4?',
          options: ['Left gets 6 extra moves', 'Six pieces become 1×4'],
          correctIndex: 1,
          correctFeedback: 'Yes! Rule out d=6 right away and choose a small prime factor like d=2 or d=3.',
        },
        directExplanation:
          'Dividing by small divisors (especially d=2) avoids creating multiple width-1 strips favoring Right.',
        discoveredTakeaway: 'Maundy Cake evaluation tracks prime-divisor parity; small divisors preserve tempo.',
      },
    },
  ],

  col: [
    {
      id: 'col-s1',
      title: '1. Why Same-Color Neighbors Are Poison',
      body: 'In Col, Left (Blue) may never color two adjacent vertices Blue, and Right (Red) may never color two adjacent vertices Red. Look at Path-4: A–B–C–D.',
      preset: { presetId: 'path4' },
      socratic: {
        question: 'Once Left colors vertex A Blue, what happens to its uncolored neighbor B?',
        options: [
          'Blue locks B for Left (+1)',
          'Neither player can ever color B',
          'Blue is banned from B forever',
        ],
        correctIndex: 2,
        correctExplanation:
          'Because only Left is banned from A’s neighbor B, B turns into a Red-only region! Helping your opponent like this keeps moves cool (never hot).',
        followUp: {
          prompt: 'On Path-4 [A–B–C–D], if vertex A is Blue, who is allowed to color vertex B next?',
          options: ['Only Red', 'Only Blue', 'Both players'],
          correctIndex: 0,
          correctFeedback: 'Every Blue node shields its neighbors against Blue while leaving them open for Red!',
        },
        followUpsByOption: {
          0: {
            prompt: 'After A is colored Blue, can Left later color neighbor B Blue too?',
            options: ['Yes, adjacent colors can match', 'No — same color is banned'],
            correctIndex: 1,
            correctFeedback: 'Exactly — neighboring A=Blue blocks Blue from B, leaving B exclusively for Red!',
          },
          1: {
            prompt: 'If A is Blue, is Red forbidden from coloring B in Col?',
            options: ['Yes, Red cannot touch Blue', 'No — unlike colors touch'],
            correctIndex: 1,
            correctFeedback: 'Opposite colors CAN be neighbors in Col — only adjacent identical colors are banned!',
          },
        },
        directExplanation:
          'Coloring A Blue blocks Blue from A’s neighbors while leaving them open to Red, creating Red-tinted regions.',
        postCheck: {
          prompt: 'If a 4-leaf Star-5 has its center Hub colored Blue in Col, how many of the 4 outer leaves may Red still color?',
          numeric: { answer: 4, unit: 'leaves' },
          explanation: 'In Col only same-color neighbors are banned, so all 4 outer leaves remain legal for Red.',
        },
        discoveredTakeaway: 'In Col, coloring a region blocks YOUR OWN color on neighbors—never the opponent’s!',
      },
    },
    {
      id: 'col-s2',
      title: '2. Tracing [L, ·, ·, ·] on Path-4',
      body: 'Notice vertex A is already Blue on A–B–C–D (`[L, ·, ·, ·]`). Let us compute the exact remaining value from B, C, and D.',
      preset: { presetId: 'path4', colors: ['L', null, null, null] },
      socratic: {
        question: 'In `[L, ·, ·, ·]`, Right can play at B (leaving `[L, R, ·, ·]`) or D (`[L, ·, ·, R]`). Meanwhile Left can only play C (`-2`) or D (`-1`). What number does `[L, ·, ·, ·]` settle to?',
        options: ['−1/2', '+1', '0', '±2 (hot switch)'],
        correctIndex: 0,
        correctExplanation:
          'Left’s best option is D (leaving `[L, ·, ·, L]`, value −1 since B & C turn Red-only!). Right playing B leaves `C–D` with B=R blocking Red at C (`value = 0`), giving `{-1 | 0} = −1/2`!',
        followUp: {
          prompt: 'Check the simplest benchmark first: since A is already Blue, is `[L, ·, ·, ·]` positive (`> 0`), negative (`< 0`), or `0`?',
          options: ['Positive (> 0)', 'Negative (< 0)'],
          correctIndex: 1,
          correctFeedback: 'Right owns an extra Red-tinted neighbor B, pulling `[L, ·, ·, ·]` to −1/2!',
        },
        directExplanation:
          'On `[L, ·, ·, ·]`, Left at D leaves −1 and Right at B leaves 0, so `{-1 | 0} = -1/2` by the Simplicity Rule.',
        discoveredTakeaway: 'Col values are ALWAYS cold numbers `x` or `x + *` — for Path-4, `[L, ·, ·, ·] = −1/2`!',
      },
    },
    {
      id: 'col-s3',
      title: '3. Checkpoint: Col Theorem (Ch. 2)',
      body: 'Compare the legal move structure of Col with general Hackenbush or Domineering.',
      preset: { presetId: 'path4' },
      socratic: {
        question: 'Which kind of value can NEVER appear in ANY Col graph?',
        options: ['−1/2', 'x + *', 'A hot switch like ±2 = {2 | −2}', '0'],
        correctIndex: 2,
        correctExplanation:
          'Conway proved every Col position equals `x` or `x + *` (a number or number plus Star), because blocking your own color ensures temperature never exceeds 0!',
        followUp: {
          prompt: 'Does coloring a node in Col increase or decrease your options relative to your opponent’s on adjacent empty nodes?',
          options: ['It reserves them exclusively for you (hot!)', 'It decreases your options (cool!)'],
          correctIndex: 1,
          correctFeedback: 'Because moves cool down rather than heat up the board, hot switches can never form in Col!',
        },
        directExplanation:
          'All Col positions lie at temperature 0: canonical values can only take the form `x` or `x + *`.',
        discoveredTakeaway: 'Col Theorem (Ch. 2): Every Col position equals a number `x` or `x + *`.',
      },
    },
    {
      id: 'col-s4',
      title: '4. Avoid the Hub Trap on Star-5',
      body: 'Here stands the 5-node Star with Red already occupying NW! It is Left’s turn. One open spot hands Right 3 free leaves (−3); the other three open spots leave a balanced 0!',
      preset: { presetId: 'star5', colors: [null, 'R', null, null, null] },
      requireOptimalMove: true,
      taskPrompt: 'Color an open Blue node that avoids gifting leaves to Red (leaving 0 instead of −3)!',
      targetHint: 'Look at the central Hub: if Left colors Hub Blue, what happens to NE, SW, and SE?',
      socratic: {
        question: 'Play Left’s winning Blue move on this partial Star-5.',
        correctExplanation:
          'Coloring an outer leaf (NE, SW, or SE) Blue leaves Hub bordered by BOTH Blue and Red (unplayable by either!), isolating two isolated open leaves (`* + * = 0`) where Right loses going next!',
        followUp: {
          prompt: 'Coloring the Hub Blue blocked Blue from ALL THREE remaining outer leaves (−3!). What happens to Hub instead if Left claims an open OUTER leaf (NE, SW, or SE)?',
          options: [
            'Hub touches both Red (NW) and Blue, freezing Hub and leaving two isolated leaves',
            'Right gets 4 extra moves',
          ],
          correctIndex: 0,
          correctFeedback: 'Claiming an outer leaf locks Hub out for BOTH sides (`* + * = 0`)!',
        },
        directExplanation:
          'Coloring Hub Blue reserves NE, SW, SE exclusively for Red (−3). Claiming NE, SW, or SE locks Hub out for both colors, leaving two isolated vertices `0` so Left wins!',
        discoveredTakeaway: 'In Col, never color high-degree hubs prematurely — let hubs become poisoned by both colors!',
      },
    },
  ],

  snort: [
    {
      id: 'sn-s1',
      title: '1. Reserving Territory Aggressively',
      body: 'In Snort, opposite colors CANNOT touch across an edge — so claiming a node locks ALL its uncolored neighbors exclusively for YOUR OWN color! Examine Star-5.',
      preset: { presetId: 'star5' },
      socratic: {
        question: 'If Left claims the center Hub on an empty 5-node Star in Snort, what happens to the 4 outer leaves — and what is Star-5’s canonical value?',
        options: [
          'All 4 leaves become Left-only (`+4`)',
          'All 4 leaves become Red-only (`−4`), same as Col',
          'Star-5 = 0',
        ],
        correctIndex: 0,
        correctExplanation:
          'Once Hub is Blue, Red cannot enter any of its 4 neighbors! Left gets 4 free moves (`+4`) and Right symmetrically gets `−4`, giving `{4 | −4}`!',
        followUp: {
          prompt: 'After Blue claims Hub in Snort, can Red claim NE (connected to Hub)?',
          options: ['No — Red cannot touch Blue across an edge!', 'Yes — same as Col'],
          correctIndex: 0,
          correctFeedback: 'Because Red is fenced out of all 4 neighbors, Left collects +4 free moves!',
        },
        directExplanation:
          'Claiming Star-5’s Hub reserves all 4 leaves exclusively for your color, evaluating to `{4 | −4}` (Temperature 4).',
        postCheck: {
          prompt: 'If Left claims the center Hub of Star-5 (4 leaves) in Snort, how many leaves become exclusive free moves for Left?',
          numeric: { answer: 4, unit: 'leaves' },
          explanation: 'Red cannot border Blue across an edge, so all 4 outer leaves belong exclusively to Left (+4).',
        },
        discoveredTakeaway: 'Snort reverses Col: claiming nodes RESERVES empty neighbors for you, creating huge hot switches!',
      },
    },
    {
      id: 'sn-s2',
      title: '2. Exploring Path-4 Temperatures',
      body: 'Inspect Path-4 `[A–B–C–D]` in Snort. Compare claiming an inner node (B or C) versus claiming an end node (A or D).',
      preset: { presetId: 'path4' },
      socratic: {
        question: 'If Left plays inner vertex B on Path-4 `[A–B–C–D]`, Left gets A (blocked from Right!) while C is blocked from Right too! What does `[B=L]` simplify to?',
        options: [
          '0 (both sides remain symmetric)',
          '−1/2 (favors Right)',
          '`{2 | 1}`',
        ],
        correctIndex: 2,
        correctExplanation:
          'Claiming center B leaves `{2 | 1}` (Mean = `3/2`, strictly positive — since A becomes Left-only `+1` and `[C–D]` is `+1` after R plays D), dominating leaf A (`{2 | −1}`)!',
        followUp: {
          prompt: 'How many empty neighbors does B touch on `[A–B–C–D]` versus end node A?',
          options: ['B reserves two neighbors', 'Both touch only one neighbor'],
          correctIndex: 0,
          correctFeedback: 'Higher-degree inner nodes guard two borders at once, beating leaf moves!',
        },
        directExplanation:
          'In Path-4 Snort, claiming inner B/C leaves `{2 | 1}`, strictly beating leaf A/D (`{2 | −1}`). Thus Path-4 = `{{2 | 1} | {−1 | −2}}`!',
        discoveredTakeaway: 'Snort Path-4 = `{{2 | 1} | {−1 | −2}}` — claim higher-degree inner regions first!',
      },
    },
    {
      id: 'sn-s3',
      title: '3. Checkpoint: Temperature Urgency',
      body: 'Consider playing a sum of Star-5 and Path-4 in Snort.',
      preset: { presetId: 'star5' },
      socratic: {
        question: 'In a sum of Snort Path-4 (`{{2|1}|{−1|−2}}`, temperature ≈ 3/2) and Star-5 (`{4 | −4}`, temperature = 4), which component must you move in first?',
        options: [
          'Either one gives the exact same score',
          'Star-5',
          'Path-4 because it has more nodes linearly',
        ],
        correctIndex: 1,
        correctExplanation:
          'Playing first where temperature is highest (`t = 4`) captures the biggest stop swing before any opponent steals it!',
        followUp: {
          prompt: 'How much does Left lose in `{4 | −4}` if Left ignores Star-5 and lets Right grab Hub?',
          options: ['A full 8-point swing', 'Only 1 point'],
          correctIndex: 0,
          correctFeedback: 'Higher temperature directly measures half that urgent swing — always prioritize hottest components!',
        },
        directExplanation:
          'Because Star-5 has Temperature 4 (`{4 | −4}`), ignoring it lets Right swing 8 moves; Thermograph rules require playing hottest first.',
        discoveredTakeaway: 'Thermography ranks urgent hot components: play largest `t(G)` first!',
      },
    },
    {
      id: 'sn-s4',
      title: '4. Claim the Winning Hub on Star-5',
      body: 'Examine the 5-node Star Pasture (`{4 | −4}`): only one Blue claim locks out Red and secures an immediate +4 lead!',
      preset: { presetId: 'star5' },
      requireOptimalMove: true,
      taskPrompt: 'Seize the unique winning Blue claim on the 5-node Star Pasture!',
      targetHint: 'Only ONE vertex in Star-5 locks all 4 leaves for Blue (+4)!',
      socratic: {
        question: 'Click the winning node on Star-5.',
        correctExplanation:
          'Claiming Hub turns Star-5 (`{4 | −4}`) into `+4`, locking out Red completely! Any leaf instead leaves `{3 | −3}` or `{1 | −1}` where Red wins!',
        followUp: {
          prompt: 'If Left settles for an outer leaf (like NW) instead of Hub, what can Red do immediately on its turn?',
          options: [
            'All 4 other nodes lock for Blue',
            'Red claims nothing at Hub, wait',
          ],
          correctIndex: 1,
          correctFeedback: 'Only Hub neighbors all four leaves — take Hub first to fence off the whole pasture!',
        },
        directExplanation:
          'On Star-5 (`{4 | −4}`), Hub is the unique optimal move yielding `+4` and immediate blockade.',
        discoveredTakeaway: 'In Snort, seize central high-degree hubs immediately to reserve maximum degree.',
      },
    },
  ],

  'seating-boys-girls': [
    {
      id: 'sbg-s1',
      title: '1. From Chairs to Snort on a Path',
      body: 'In Seating Boys & Girls, Boys (`L`) and Girls (`R`) cannot sit in adjacent chairs. Look at `[L, ·, ·, ·, ·, ·, R]`.',
      preset: { cells: ['L', '.', '.', '.', '.', '.', 'R'] },
      socratic: {
        question: 'Compare Chair #1 (next to L) and Chair #5 (next to R) on `[L, ·, ·, ·, ·, ·, R]`: who is allowed to sit in Chair #1, and who in Chair #5?',
        options: [
          'Boys can sit next to Girls if an edge chair is empty',
          'Only Boys (`L`) can ever sit at Chair #1 (next to L)',
          'Both sides can sit in any empty chair',
        ],
        correctIndex: 1,
        correctExplanation:
          'Because opposites cannot touch, sitting boundaries act identically to Snort on paths! `[L, 5-empty, R]` reduces symmetrically around its center.',
        followUp: {
          prompt: 'Why is Chair #1 illegal for Right (R) in `[L, ·, ·, ·, ·, ·, R]`?',
          options: ['Because Chair #1 is off the bench', 'Because Chair #0 already holds L (a Boy), and L–R adjacency is forbidden!'],
          correctIndex: 1,
          correctFeedback: 'L at 0 blocks R from 1, and R at 6 blocks L from 5!',
        },
        directExplanation:
          'Seating Boys & Girls IS Snort on a path graph: each `L` blocks `R` in adjacent chairs and vice versa.',
        discoveredTakeaway: 'Seating Boys & Girls ≅ Snort on intervals `L[n]R`, `L[n]L`, `R[n]R`.',
      },
    },
    {
      id: 'sbg-s2',
      title: '2. Why Symmetric Intervals Simplify',
      body: 'Look at `[L, ·, ·, R]` (two empty chairs between L and R). Chair 1 is reserved for L; Chair 2 is reserved for R.',
      preset: { cells: ['.', '.', '.', '.', '.'] },
      socratic: {
        question: 'In `[L, ·, ·, R]`, if Left takes Chair 1, neither Left (blocked by R at 3) nor Right (adjacent to L at 1) can take Chair 2 (`= 0`)! Symmetrically Right leaves `0`. What is `[L, ·, ·, R]`?',
        options: ['* = {0 | 0}', '0 (balanced symmetry)', '+1 (Left advantage)'],
        correctIndex: 0,
        correctExplanation:
          'Taking your reserved chair simultaneously poisons the remaining neighbor for your opponent, leaving `{0 | 0} = *`!',
        followUp: {
          prompt: 'When `[L, ·, ·, R]` changes to `[L, L, ·, R]`, who can legally sit in the lone gap between L and R?',
          options: ['Left', 'Neither player'],
          correctIndex: 1,
          correctFeedback: 'One gap between L and R is worth 0, so `[L, ·, ·, R] = {0 | 0} = *`!',
        },
        directExplanation:
          'Both players have 1 move in `[L, ·, ·, R]` leading directly to poisoned `[L, L, ·, R] = 0`, giving `*`.',
        discoveredTakeaway: '`L[2]R = *`,   `L[1]R = 0`,   and `L[n]R` decomposes every bench cleanly!',
      },
    },
    {
      id: 'sbg-s3',
      title: '3. Checkpoint: Pure Single-Side Intervals',
      body: 'Now compare `[L, ·, ·, ·, L]` (3 chairs flanked by TWO Boys). Check who can move at all vs. what happens when Left plays.',
      preset: { cells: ['.', '.', '.', '.', '.'] },
      socratic: {
        question: 'In `[L, ·, ·, ·, L]`, Chair 1 and Chair 3 touch L, so Right can ONLY move in the middle Chair 2! How strong is `[L, ·, ·, ·, L]`?',
        options: [
          'Worth 0',
          'Worth −2 (favors Right)',
          'Strictly POSITIVE',
        ],
        correctIndex: 2,
        correctExplanation:
          'Left playing center Chair 2 (`[L, ·, L, ·, L]`) reserves BOTH open seats for Left (`+2`), while Right playing Chair 2 leaves `[L, ·, R, ·, L] = 0`. By Simplicity, `{2 | 0} = +1`!',
        followUp: {
          prompt: 'If Left plays Chair 2 (center) in `[L, ·, ·, ·, L]` leaving `[L, ·, L, ·, L]`, can Right occupy either remaining gap?',
          options: ['Yes — Right takes both', 'No — both gaps touch L only, giving Left +2 free moves!'],
          correctIndex: 1,
          correctFeedback: 'Placing L between two L-walls turns the interval purely Blue (`+2`)!',
        },
        directExplanation:
          'Because `L[3]L` blocks Right on outer chairs and leaves `{2 | 0}` (or `{2 | 2}` vs 0), same-side walls generate positive moves.',
        discoveredTakeaway: 'Connect same-color flanks (`L…L`) through the middle to lock out opposite intrusions!',
      },
    },
    {
      id: 'sbg-s4',
      title: '4. Claim the Center on the 5-Seat Bench',
      body: 'Face an empty 5-chair bench (`[·, ·, ·, ·, ·]`). Its value is hot (`{{3 | 0}, 1 | {0 | −3}, −1}` — an `N-position`, meaning the next player has a winning move, and here Left moving first wins)! Only ONE chair maximizes Left’s dominance!',
      preset: { cells: ['.', '.', '.', '.', '.'] },
      requireOptimalMove: true,
      taskPrompt: 'Seat Left’s winning Blue guest on the 5-chair bench!',
      targetHint: 'Look at the middle chair (#2) vs. ends (#0/#4): which splits cleanly with maximum symmetry?',
      socratic: {
        question: 'Click Left’s optimal opening chair on the 5-chair bench.',
        correctExplanation:
          'Seating L at Chair 2 (`[·, ·, L, ·, ·]`) yields `{3 | 0}`, or Chair 1/3 leaves `+1`: either splits the bench so Right cannot break symmetry!',
        followUp: {
          prompt: 'Which opening seat on `[·, ·, ·, ·, ·]` avoids leaving an unblocked 4-chair open flank for Right to dominate?',
          options: ['The center (#2) or inner seats (#1/#3), breaking the long open span!', 'Only Chair #0 (outermost corner)'],
          correctIndex: 0,
          correctFeedback: 'Controlling inner seats splits the bench before Right can wall off 3 chairs!',
        },
        directExplanation:
          'Seating inner chairs (especially Center #2 leaving `{3 | 0}` or #1/#3 leaving `+1`) keeps Left in N-position win.',
        discoveredTakeaway: 'On open benches, claim central positions so the opponent cannot reserve large contiguous ends.',
      },
    },
  ],

  'seating-couples': [
    {
      id: 'sc-s1',
      title: '1. Oriented Couples `(L, R)` vs `(R, L)`',
      body: 'Left seats `(L, R)` into two adjacent empty chairs; Right seats `(R, L)`. Same-color guests CAN touch across adjacent couples, while opposite-color neighbors CANNOT!',
      preset: { cells: ['.', '.', '.', '.', '.', '.'] },
      socratic: {
        question: 'Because placing `(L, R)` creates a Left edge facing west and a Right edge facing east, what happens on `[L, ·, ·, ·, ·, R]` if Right seats `(R, L)` in the center `[2, 3]`?',
        options: [
          'Left gets two bonus couples',
          'Placing `(R, L)` there is always illegal',
          'Putting `[L, ·, R, L, ·, R]` isolates two dead single gaps',
        ],
        correctIndex: 2,
        correctExplanation:
          'Any single gap `L[1]R` between L and R holds zero couples (`2` chairs needed!). So `[L, ·, ·, ·, ·, R]` lets either player split into two dead `L[1]R` gaps = `{0 | 0} = *`!',
        followUp: {
          prompt: 'If 6 chairs sit `[L, R, ·, R, L, R]`, wait — how many adjacent empty chairs are needed to seat ANY couple?',
          options: ['At least 2 adjacent empty chairs!', 'Just 1 empty chair'],
          correctIndex: 0,
          correctFeedback: 'A single isolated empty gap `·` is completely dead (cannot seat a 2-chair couple)!',
        },
        directExplanation:
          'Splitting `[L, ·, ·, ·, ·, R]` symmetrically in the center leaves two dead 1-chair pockets, making `[L, 4-empty, R] = {0 | 0} = *`.',
        discoveredTakeaway: '1-chair isolated gaps carry 0 moves; parity depends on matching `L…L`, `R…R`, and `L…R` flanks!',
      },
    },
    {
      id: 'sc-s2',
      title: '2. Why Dominated Options Collapse',
      body: 'Examine `[L, ·, ·, ·, ·, R]`. Even in short strips, Seating Couples displays lots of positions where one placement leaves strictly fewer opponent moves than another.',
      preset: { cells: ['L', '.', '.', '.', '.', 'R'] },
      socratic: {
        question: 'In `[L, ·, ·, ·, ·, R]`, compare Left seating `(L, R)` at `[1, 2]` (`[L, L, R, ·, ·, R]` → `R[2]R`) vs seating `(L, R)` at `[2, 3]` (`L[1]R + L[1]R = 0`) vs `[3, 4]`! Why is Left placing `(L, R)` at `[1, 2]` worse than `[2, 3]`?',
        options: [
          '`R[2]R` is positive for Left',
          'At `[1, 2]`, Chair 3’s neighbor to the left is `R`',
          'Both leave `+1`',
        ],
        correctIndex: 1,
        correctExplanation:
          '`L` playing `[1, 2]` puts the R half toward the open gap (`R[2]R = −1`), giving Right a free couple! Playing `[2, 3]` gives `0`, strictly dominating `−1`!',
        followUp: {
          prompt: 'Which side of Left’s `(L, R)` couple (Left-edge or Right-edge) allows Right to continue adjacent to it without touching L?',
          options: ['Right (`R`) edge', 'The Left (`L`) side'],
          correctIndex: 0,
          correctFeedback: 'Matching flanks permit adjacent couples, so facing your opponent’s color toward wide gaps hands them free moves!',
        },
        directExplanation:
          'Option `[1, 2]` leaves `R[2]R` (`−1`) which is dominated by option `[2, 3]` (`0`), illustrating Ch. 3 dominated-option pruning.',
        discoveredTakeaway: 'Ch. 3 Deletion of Dominated Options: never hand open space (`R[2]R`) to Right when `0` is available!',
      },
    },
    {
      id: 'sc-s3',
      title: '3. Checkpoint: Reversible Moves in {G^L | G^R}',
      body: 'Recall how Conway defines canonical reduction in Chapter 3 of Winning Ways. We write `G^L` for a typical Left option and `G^R` for a typical Right option, so `G = {G^L | G^R}` lists them.',
      preset: { cells: ['.', '.', '.', '.', '.', '.'] },
      socratic: {
        question: 'When simplifying `{G^L | G^R}`, when may we bypass (reverse) a Left option `A ∈ G^L`?',
        options: [
          'Whenever `A` has some Right option `A^R ≤ G`',
          'Whenever `A` is smaller than another Left option',
          'Whenever `A = 0`',
        ],
        correctIndex: 0,
        correctExplanation:
          'A smaller Left option is *dominated*; a Left option whose immediate Right reply drops at or below `G` is *reversible* and gets bypassed directly to `(A^R)^L`!',
        followUp: {
          prompt: 'What is the OTHER simplification rule alongside Bypassing Reversible Options when pruning `{G^L | G^R}`?',
          options: ['Pruning Dominated Options', 'Doubling all dyadic fractions'],
          correctIndex: 0,
          correctFeedback: 'Dominance (delete `A` if `A ≤ B`) + Reversibility (bypass if `A^R ≤ G`) uniquely produce the canonical form!',
        },
        directExplanation:
          'Dominated options compare within `G^L` (`A ≤ B`), while reversible options compare a reply `A^R` back against `G` (`A^R ≤ G`).',
        discoveredTakeaway: 'Canonical Form = repeat (Delete Dominated + Bypass Reversible) until neither applies.',
      },
    },
    {
      id: 'sc-s4',
      title: '4. Find Left’s Best Couple on 6 Empty Chairs',
      body: 'Test the empty 6-chair bench (`value = 0`) OR `[L, ·, ·, ·, ·, R]` (`value = *`)! On `[L, ·, ·, ·, ·, R]`, two moves lose (`−1`) and ONE move wins (`0`)!',
      preset: { cells: ['L', '.', '.', '.', '.', 'R'] },
      requireOptimalMove: true,
      taskPrompt: 'Seat Left’s unique winning `(L, R)` couple inside `[L, ·, ·, ·, ·, R]`!',
      targetHint: 'Remember Step 2: only ONE pair splits `[L, 4-empty, R]` cleanly into two dead 1-chair gaps (`0`)!',
      socratic: {
        question: 'Place Left’s winning couple on `[L, ·, ·, ·, ·, R]`.',
        correctExplanation:
          'Seating `(L, R)` at `[2, 3]` creates `[L, ·, L, R, ·, R]` — leaving two single empty chairs `[L, ·, L]` and `[R, ·, R]`, neither fitting a 2-chair couple (`= 0`)!',
        followUp: {
          prompt: 'That left a 2-chair open space for Right! Look at `[L, ·, ·, ·, ·, R]` (indices 1,2,3,4 empty): which adjacent pair `(L, R)` leaves NO two adjacent empty chairs anywhere?',
          options: ['Indices [1, 2]', 'Indices [2, 3]'],
          correctIndex: 1,
          correctFeedback: 'Indices [2, 3] isolate Chair 1 and Chair 4 cleanly so neither player can move again!',
        },
        directExplanation:
          'Placing `(L, R)` at `[2, 3]` splits 4 empty chairs into `[L, ·, L, R, ·, R] = 0`, whereas `[1, 2]` leaves `[R, ·, ·, R] = −1` (and `[3, 4]` isn’t legal adjacent to R).',
        discoveredTakeaway: 'Seat couples centrally across gaps to split 4+ open chairs into useless singletons (`< 2` chairs).',
      },
    },
  ],

  'toppling-dominoes': [
    {
      id: 'td-s1',
      title: '1. Pure Monochrome Rows = Integers',
      body: 'Recall: toppling a domino removes it AND every domino in your chosen direction (left or right). Inspect how a single Blue domino moves on `[L, R, L]`.',
      preset: { cells: ['L', 'R', 'L'] },
      socratic: {
        question: 'First note a pure `[L, L, L]` row equals `+3` (`nibble 1 outward at a time`). Now inspect `[L, R, L]`: Left knocking outer `L(2)` right leaves `[L, R] = 0`, while Right knocking `R` leaves `[L] = +1`. What is `{0 | +1}`?',
        options: [
          '+1/2!',
          '0 (Second player wins)',
          '±1 (Hot switch)',
        ],
        correctIndex: 0,
        correctExplanation:
          'In symmetric `[L, R]`, Left leaves `[R] = −1` and Right leaves `[L] = +1`, giving `{−1 | +1} = 0`. Therefore on `[L, R, L]`, Left knocking an outer L outward leaves `0`, while Right knocking middle `R` leaves `[L] = +1` — yielding `{0 | 1} = +1/2`!',
          followUp: {
          prompt: 'Evaluate symmetric `[L, R]` first: Left topples L outward left (`→ [R] = −1`), Right topples R outward right (`→ [L] = +1`). What is `{−1 | +1}`?',
          options: ['±1 (hot switch)', '`0`'],
          correctIndex: 1,
          correctFeedback: '`[L, R] = 0`, making `[L, R, L] = {0 | +1} = +1/2`!',
        },
        directExplanation:
          'Since `[L, R] = {-1 | +1} = 0`, on `[L, R, L]` Left can tip outer `L` outward to leave `[L, R] = 0` while Right tipping `R` leaves `[L] = +1`, yielding `{0 | 1} = +1/2`.',
        discoveredTakeaway: '`[L, R] = 0`,   `[L, R, L] = +1/2` — always knock outer dominoes OUTWARD to preserve friendly dominoes!',
      },
    },
    {
      id: 'td-s2',
      title: '2. Quarter Tempo on `[L, R, L, R, L]`',
      body: 'Extend the alternating chain to 5 dominoes: `[L, R, L, R, L]`. Notice it still ends with `L` at both ends!',
      preset: { cells: ['L', 'R', 'L', 'R', 'L'] },
      socratic: {
        question: 'In `[L, R, L, R, L]`, what happens if Left topples the middle `L(2)` all the way LEFT (`→ [R, L]`, wait no: leaves `[R, L] = 0`) vs. toppling the rightmost `L(4)` OUTWARD right (`→ [L, R, L, R] = ?`)?',
        options: [
          'Value is −1/4',
          'Value is +3',
          'Toppling outer `L(4)` right leaves symmetric `[L, R, L, R] = 0`',
        ],
        correctIndex: 2,
        correctExplanation:
          'With alternating lengths `[L, R, L, …]`, each extra `R–L` pair halves the dyadic advantage (`1, 1/2, 1/4, …`) when knocking from the inside or trimming!',
        followUp: {
          prompt: 'Which side has the 3-to-2 domino count majority in `[L, R, L, R, L]`: Left or Right?',
          options: ['Right', 'Left'],
          correctIndex: 1,
          correctFeedback: 'Left holds the extra end domino, keeping `[L, R, L, R, L] = +1/4 > 0`!',
        },
        directExplanation:
          'Alternating strips ending in `L` at both ends follow the binary progression `+1, +1/2, +1/4, …` — giving `[L, R, L, R, L] = +1/4`.',
        discoveredTakeaway: 'Alternating `(LR)^k L` chains evaluate to `+1/2^k` (`+1, +1/2, +1/4…`)!',
      },
    },
    {
      id: 'td-s3',
      title: '3. Checkpoint: Sweeping vs. Nibbling',
      body: 'Verify why pure monochrome domino strips behave identically to pure Hackenbush stalks.',
      preset: { cells: ['L', 'R', 'L'] },
      socratic: {
        question: 'In `[L, L, L]` (3 Blue dominoes), what is the maximum number of moves Left can extract?',
        numeric: { answer: 3, unit: 'moves' },
        correctExplanation:
          'Knocking inward wastes multiple dominoes in one fell swoop, whereas knocking the end domino outward nibbles just 1 per turn (= +3)!',
        followUp: {
          prompt: 'If Left knocks the leftmost `L` of `[L, L, L]` to the RIGHT, how many dominoes remain?',
          options: ['Two dominoes', 'Zero'],
          correctIndex: 1,
          correctFeedback: 'Always nibble from the outer edge outward when preserving friendly moves!',
        },
        directExplanation:
          'Toppling the end domino outward peels 1 domino per move, proving a row of k Blue dominoes equals `+k`.',
        discoveredTakeaway: 'Monochrome domino rows `[L^k] = +k`: nibble outward from the end, never inward!',
      },
    },
    {
      id: 'td-s4',
      title: '4. Preserve the Quarter Advantage on `[L, R, L, R, L]`',
      body: 'Left moves first on `[L, R, L, R, L]` (value `+1/4`). Two inward sweeps lose immediately to `−1/2` or `0` — ONLY moves leaving `0` (or better) keep Left winning!',
      preset: { cells: ['L', 'R', 'L', 'R', 'L'] },
      requireOptimalMove: true,
      taskPrompt: 'Topple a Blue domino in `[L, R, L, R, L]` without giving away a negative position!',
      targetHint: 'Compare outward nibbles (leaving balanced `[R, L, R, L] = 0`) vs. sweeping inward into a losing `R` tail!',
      socratic: {
        question: 'Execute Left’s winning topple on `[L, R, L, R, L]`.',
        correctExplanation:
          'Either knocking an outer `L` outward (leaving symmetric `[R, L, R, L]` or `[L, R, L, R]`, which evaluate to `0` so Right loses moving next!) or clearing `[L(2) → R]` / `[L(2) → L]` cleanly leaves `0`!',
        followUp: {
          prompt: 'If you knocked an inner Blue domino INWARD and left an isolated `[R]` (`−1`) or `[R, L, R]` (`−1/2`), Right wins! What should you aim to leave after Left’s move in a `+1/4` game?',
          options: ['Symmetric `[L, R, L, R]` or `[R, L]`', 'Leaves `-1`'],
          correctIndex: 0,
          correctFeedback: 'A symmetric alternating even-length row (`[L, R, L, R]` or `[R, L]`) equals 0 — handing Right a lost P-position!',
        },
        directExplanation:
          'Leaving symmetric alternating `0` (`[R, L, R, L]` by outer nibble, or `[R, L]` by center topple) turns `+1/4` into a crisp P-position win.',
        discoveredTakeaway: 'Symmetric alternating `(LR)^k` strips equal `0` (`P`-position) — hand an even alternating block to your opponent!',
      },
    },
  ],

  'childish-hackenbush': [
    {
      id: 'ch-s1',
      title: '1. Why Locks Reverse Value',
      body: 'In Childish Hackenbush, you CANNOT chop an edge if doing so drops ANY other edge from the ground. Examine a single stalk with Blue at bottom and Red on top (opposite of regular Hackenbush!).',
      preset: { presetId: 'childish-arch' },
      socratic: {
        question: 'Look at the RIGHT stalk of the Arch & Tree board (`g3–d` Blue bottom, `d–e` Red top). In Childish Hackenbush, who can chop FIRST on that isolated stalk, and what is `{ | +1}`?',
        options: [
          'Value is +1/2 just like normal Hackenbush',
          'Only Right can chop the Red top',
          'Left chops Blue to leave 0 (+1/2)',
        ],
        correctIndex: 1,
        correctExplanation:
          'Left CANNOT chop the Blue base because Red top `e` would fall! Only Right can unlock it by chopping Red, handing `+1` to Left—so `{ | +1} = 0`!',
        followUp: {
          prompt: 'Why is Left forbidden from chopping the bottom Blue edge of `g3–d–e` in Childish Hackenbush?',
          options: ['Because edge `d–e` above it would drop disconnected from the ground!', 'Because Blue edges can never touch the ground'],
          correctIndex: 0,
          correctFeedback: 'With zero Left moves and Right leaving +1, `{ | 1} = 0` by Conway’s Simplicity Rule!',
        },
        directExplanation:
          'Locking the Blue base beneath a Red tip denies Left any move until Right removes the tip, reducing B–R from +1/2 down to `{ | 1} = 0`.',
        discoveredTakeaway: 'A Red leaf sitting atop a Blue stem locks the stem: Childish `B–R = { | 1} = 0`!',
      },
    },
    {
      id: 'ch-s2',
      title: '2. Why Cycles Unlock Bridges!',
      body: 'Now inspect the 4-edge Arch on the left (`g1–B–a–R–c–B–b–R–g2`). Every edge lies inside a double-grounded arch loop!',
      preset: { presetId: 'childish-arch' },
      socratic: {
        question: 'Can Left chop `g1–a` (bottom-left Blue leg) in Childish Hackenbush WITHOUT dropping anything?',
        options: [
          'YES',
          'No — because `a–c` sits above `a`',
          'Only if `c` is chopped first',
        ],
        correctIndex: 0,
        correctExplanation:
          'Double-grounded cycles protect connectivity through the OTHER leg, so EVERY edge of the symmetric arch (`g1–a`, `a–c`, `c–b`, `b–g2`) is legal right away!',
        followUp: {
          prompt: 'If `g1–a` is removed from the arch `g1–a–c–b–g2`, trace a path from node `c` and node `a` back to the ground `g2`. Do any edges lose connection to the ground?',
          options: ['No — `g2–b–c–a` still connects every node to `g2`!', 'Node `a` falls to the ground'],
          correctIndex: 0,
          correctFeedback: 'Two ground anchors turn a path into a loop with the ground so ANY single edge can be chopped!',
        },
        directExplanation:
          'Arches anchored at both feet remain fully connected after any 1 chop — AND note symmetrically balanced arch `(B–R–B–R)` equals 0!',
        discoveredTakeaway: 'Double-grounded arches remain legal to chop until broken into a single tree, where leaves lock bases!',
      },
    },
    {
      id: 'ch-s3',
      title: '3. Checkpoint: Symmetric Arch + Locked Tree Sum',
      body: 'Put the two components of Childish Arch (`arch` + `B–R stalk`) together.',
      preset: { presetId: 'childish-arch' },
      socratic: {
        question: 'The locked `B–R` stalk equals `0` (Step 1), and the symmetric arch has Left/Right mirror edges around the top (`c1` Blue leg + `c4` Blue roof vs `c2` Red leg + `c3` Red roof). What happens if Right chops `d–e` on the stalk?',
        options: [
          'Chopping `d–e` immediately wins for Right',
          'Both components freeze',
          'Chopping `d–e` gifts Left a free grounded Blue edge (`+1`) on the stalk, letting Left win!',
        ],
        correctIndex: 2,
        correctExplanation:
          'Even though `B–R` has value `0` overall, touching `d–e` activates `+1` for Left, so both sides compete on the arch while refusing to unlock the stalk!',
        followUp: {
          prompt: 'Before Right unlocks `d–e`, what is the value of the `B–R` stalk alone?',
          options: ['0', '+1'],
          correctIndex: 0,
          correctFeedback: 'Unlocking your opponent’s base creates a +1 gift, so players avoid the stalk as long as the arch stays alive!',
        },
        directExplanation:
          'Unlocking an opponent’s Childish stalk turns `0` into `+1`, so rational play concentrates inside the arch (`Childish Arch total = 0`!).',
        discoveredTakeaway: 'Never unlock an opponent’s trapped base edge (`0 → +1`) unless forced!',
      },
    },
    {
      id: 'ch-s4',
      title: '4. Find Left’s Strongest Arch Chop',
      body: 'Play Left on the Childish Arch & Tree! One Blue chop in the arch keeps Left winning (`+` control) while the other leaves an unfavorable trap — inspect carefully before chopping!',
      preset: { presetId: 'childish-arch' },
      requireOptimalMove: true,
      taskPrompt: 'Chop the optimal Blue edge on the Childish Arch!',
      targetHint: 'Compare chopping the lower-left Blue leg `c1` (`g1–a`) vs. the upper-right Blue roof `c4` (`b–c`) — which unlocks vs. leaves an isolated stalk?',
      socratic: {
        question: 'Chop Left’s optimal Blue edge on the board.',
        correctExplanation:
          'Chopping `g1–a` (`c1`) breaks the arch into a single stalk rooted at `g2` (`R–B–R–B`!) whose top Blue edge locks Red below, keeping the optimal minimax line!',
        followUp: {
          prompt: 'When Left chops `g1–a` vs `b–c`, look at what gets anchored at `g1`: if Left chops `b–c`, `g1–a–c` leaves Red `a–c` at the tip (safe) AND Red `g2–b` alone (`-1`); wait — check `g1–a` instead!',
          options: [
            'Always unlock Red edges early',
            'Chopping `g1–a` (`c1`) avoids splitting off a free grounded `-1` Red stalk at `g2`!',
          ],
          correctIndex: 1,
          correctFeedback: 'Keep the arch single-rooted with Red trapped beneath your Blue edge (`c1` chop)!',
        },
        directExplanation:
          'Chopping `c1` (`g1–a`) leaves a single stalk rooted at `g2` (`R–B–R` with `a–c–b`) matching optimal Childish play (`0`), whereas `c4` breaks off a standalone `-1` Red edge!',
        discoveredTakeaway: 'Avoid breaking a multi-grounded arch into separate opponent-only grounded stalks.',
      },
    },
  ],

  nim: [
    {
      id: 'nim-s1',
      title: '1. Why Equal Twin Heaps Cancel',
      body: 'Start with Bouton’s simplest case: imagine TWO equal Nim heaps `[4, 4]` and a third heap `[3, 4, 4]`. We write `*n` for a Nim heap of size `n` (a **nimber**), so `*0 = 0` and `*1 = *`.',
      preset: { heaps: [3, 4, 5] },
      socratic: {
        question: 'Suppose you face `[3, 4, 5]`. Why does removing heap `3` to leave `[4, 4]` turn the game into `*0` (guaranteed second-player win)?',
        options: [
          'Equal heaps add up (`4 + 4 = 8`)',
          'The first player loses on `[4, 4]` only when `k` is odd',
          'Any two equal heaps `[k, k]` pair off completely',
        ],
        correctIndex: 2,
        correctExplanation:
          'Identical twin heaps cancel cleanly to zero! Physically, copying your opponent’s exact move on the twin heap (Tweedledum–Tweedledee) guarantees you take the final counter!',
        followUp: {
          prompt: 'If the board is `[4, 4]` and your opponent reduces the first heap from 4 to 1, what guarantees you win?',
          options: ['Clear the second heap completely to 0', 'Mirror heap 2 down from 4 to 1'],
          correctIndex: 1,
          correctFeedback: 'Mirroring leaves `[1, 1]`, and equal pairs always cancel identically to `*0`!',
        },
        followUpsByOption: {
          0: {
            prompt: 'If you have `[4, 4]` and Player 1 takes all 4 from the first heap, how does Player 2 immediately win?',
            options: ['Take 2 from the other heap', 'Take all 4 counters'],
            correctIndex: 1,
            correctFeedback: 'Copying the exact move leaves [0, 0], so [4, 4] behaves like zero counters, not 8!',
          },
          1: {
            prompt: 'Does the mirroring strategy on `[3, 3]` require the heap size `k = 3` to be even?',
            options: ['Yes, only even heaps work', 'No, mirror any parity'],
            correctIndex: 1,
            correctFeedback: 'Whether k is odd or even, repeating the opponent’s move on the twin heap always wins!',
          },
        },
        directExplanation:
          'Twin heaps `[k, k]` cancel completely (`*0`), forming the atomic building block of Bouton’s Nim theory.',
        postCheck: { prompt: 'Twin equal heaps `[k, k]` evaluate to `*n`. What is `n` for `[4, 4]`?', numeric: { answer: 0 }, explanation: 'Mirroring makes every equal pair `[k, k]` equivalent to `*0`.' },
        discoveredTakeaway: 'Bouton’s strategy works because equal powers of 2 pair off cleanly to `*0`.',
      },
    },
    {
      id: 'nim-s2',
      title: '2. Decomposing `[3, 4, 5]` Into Powers of 2',
      body: 'Look at `[3, 4, 5]` on the board. Split every heap into powers of 2: `3 = 2 + 1`, `4 = 4`, `5 = 4 + 1`. Combine heaps with the **nim-sum** `⊕` (bitwise **XOR** / exclusive-or), where identical bits cancel (`k ⊕ k = 0`).',
      preset: { heaps: [3, 4, 5] },
      socratic: {
        question: 'Pair off matching powers of 2 across `[3 (2+1), 4 (4), 5 (4+1)]`: the two `4`s cancel, and the two `1`s cancel! Which single unpaired power of 2 remains (the Nim-sum)?',
        numeric: { answer: 2, unit: 'Nim-sum' },
        correctExplanation:
          '`3 ⊕ 4 ⊕ 5 = 011 ⊕ 100 ⊕ 101 = 010₂ = 2`! Because only one `2`-coin is unpaired, toggling the 2-bit on heap 3 (`3 → 3 ⊕ 2 = 1`) pairs everything off!',
        followUp: {
          prompt: 'Count how many times each power of 2 appears in `3 = 2 + 1`, `4 = 4`, `5 = 4 + 1`: which power (`4`, `2`, or `1`) appears an ODD number of times?',
          options: ['Both `4` and `2` appear once', 'Only `2` appears once'],
          correctIndex: 1,
          correctFeedback: 'Since `2` appears once (`3 ⊕ 4 ⊕ 5 = 2`), removing that unpaired `2` from heap 3 (`3 → 1`) balances every bit!',
        },
        directExplanation:
          'In binary, `3 = 011`, `4 = 100`, `5 = 101`. Only the 2s column has an odd count, giving Nim-sum `2`, zeroed by `3 → 1`.',
        discoveredTakeaway: 'Break heaps into powers of 2 (`1, 2, 4, 8…`): a P-position has EVEN counts of every power of 2 (`XOR = 0`)!',
      },
    },
    {
      id: 'nim-s3',
      title: '3. Checkpoint: Why You Must Pick a Heap With Highest Bit Set',
      body: 'Test your Bouton Nim-sum recipe on `[3, 5, 7]`.',
      preset: { heaps: [3, 5, 7] },
      socratic: {
        question: 'On `[3, 5, 7]`, what is `3 ⊕ 5 ⊕ 7`, and which single move reduces the Nim-sum to `*0`?',
        options: [
          'Nim-sum = `1`',
          'Nim-sum = `0` already',
          'Reduce `5 → 3` (`[3, 3, 7]`)',
        ],
        correctIndex: 0,
        correctExplanation:
          '`3 ⊕ 5 ⊕ 7 = 011 ⊕ 101 ⊕ 111 = 001 = 1`! Because bit `1` is set in ALL three heaps (`3, 5, 7`), dropping ANY of them by 1 (`2`, `4`, or `6`) yields `XOR = 0`!',
        followUp: {
          prompt: 'Check the binary XOR of `3 (011)`, `5 (101)`, and `7 (111)`: `4`-bit count is 2 (even), `2`-bit count is 2 (even), `1`-bit count is 3 (odd!). So what is `3 ⊕ 5 ⊕ 7`?',
          options: ['3', '1'],
          correctIndex: 1,
          correctFeedback: 'With Nim-sum `1`, subtracting `1` from any odd heap leaves even counts everywhere!',
        },
        directExplanation:
          '`3 ⊕ 5 ⊕ 7 = 1`, and since `7 ⊕ 1 = 6 < 7` (as well as `5→4`, `3→2`), flipping the `1`-bit wins immediately.',
        discoveredTakeaway: 'Algorithm: Compute `S = XOR(heaps)`, find ANY heap `h` with `(h ⊕ S) < h`, and shrink `h → h ⊕ S`!',
      },
    },
    {
      id: 'nim-bit-trap',
      title: '4. Why You Can’t Pick Just Any Heap on `[5, 4, 2]`',
      body: 'In Nim you may ONLY reduce a heap, never grow one! Test Bouton’s formula on `[5, 4, 2]`: here `5 ⊕ 4 ⊕ 2 = 101₂ ⊕ 100₂ ⊕ 010₂ = 011₂ = 3` (`highest set bit = 2`).',
      preset: { heaps: [5, 4, 2] },
      socratic: {
        question: 'On `[5, 4, 2]` (`Nim-sum S = 3`), why is shrinking Heap `2` the ONLY legal move reaching `*0`?',
        options: [
          'Shrink Heap 2 (`2 → 1`) since `5 ⊕ 3 = 6 > 5`',
          'Raise Heap 5 to `6` or Heap 4 to `7` so every bit column pairs up evenly',
          'Clear Heap 2 (`2 → 0`) to leave twin-free `[5, 4]`',
        ],
        correctIndex: 0,
        correctExplanation:
          'Toggling `S = 3` in Heaps `5` or `4` would require increasing them (`5 ⊕ 3 = 6 > 5`, `4 ⊕ 3 = 7 > 4` — illegal!). Because Heap `2` (`010₂`) holds the highest bit `2` of `S`, `2 ⊕ 3 = 1 < 2` is guaranteed smaller, leaving `[5, 4, 1]` (`5 ⊕ 4 ⊕ 1 = 0`)!',
        followUp: {
          prompt: 'Which heap in `[5 (101₂), 4 (100₂), 2 (010₂)]` contains the `2`s bit (the highest set bit of `S = 3 = 011₂`)?',
          options: ['Heap `5` (`101₂`) has the `2`s bit', 'Only Heap `2` (`2 ⊕ 3 = 1 < 2`)'],
          correctIndex: 1,
          correctFeedback: 'Always pick a heap whose binary form has a `1` at the highest bit of `S` — that guarantees `(h ⊕ S) < h`!',
        },
        directExplanation:
          '`5 ⊕ 3 = 6` and `4 ⊕ 3 = 7` both exceed their heaps; only Heap `2` carries the leading `2`s bit of `S = 3`, giving `2 → 2 ⊕ 3 = 1` (`[5, 4, 1]`, XOR `0`).',
        discoveredTakeaway: 'Never ignore `(h ⊕ S) < h`: only heaps holding the leading `1`-bit of `S` shrink validly.',
      },
    },
    {
      id: 'nim-s4',
      title: '5. Zero the Nim-Sum on `[3, 4, 5]`',
      body: 'Put Bouton’s Theorem into action on the classic `[3, 4, 5]` position!',
      preset: { heaps: [3, 4, 5] },
      requireOptimalMove: true,
      taskPrompt: 'Make the unique winning move on `[3, 4, 5]` that leaves Nim-sum `*0`!',
      targetHint: 'Remember Step 2: only ONE heap shrinks to `(h ⊕ 2) < h` (`4 ⊕ 2 = 6 > 4`, `5 ⊕ 2 = 7 > 5` — check Heap 3!).',
      socratic: {
        question: 'Play the winning move on `[3, 4, 5]`.',
        correctExplanation:
          'Reducing Heap #1 from `3 → 1` leaves `[1, 4, 5]` (`1 ⊕ 4 ⊕ 5 = 0`), a losing P-position for Player 2!',
        followUp: {
          prompt: 'That move left a non-zero Nim-sum! Check `h ⊕ 2` for each heap: `4 ⊕ 2 = 6` (too big!), `5 ⊕ 2 = 7` (too big!). What is `3 ⊕ 2`?',
          options: ['1', '5'],
          correctIndex: 0,
          correctFeedback: 'Now shrink Heap #1 from 3 down to 1 on the board!',
        },
        directExplanation:
          'With `S = 3 ⊕ 4 ⊕ 5 = 2`, only `h = 3` satisfies `(h ⊕ 2) = 1 < h`. Reducing `3 → 1` wins!',
        discoveredTakeaway: 'Why `(h ⊕ S) < h` always exists when `S ≠ 0`: pick ANY heap containing the highest set bit of `S`!',
      },
    },
  ],

  'poker-nim': [
    {
      id: 'pn-s1',
      title: '1. Why Pocket Adds Never Break Nim-Sum',
      body: 'In Poker-Nim, players may either remove counters like Nim OR add pocket counters back onto any heap. Suppose you just reduced `[3, 4, 5]` to `[1, 4, 5]` (`XOR = 0`), and your opponent spends a pocket chip to push `1 → 2` (`[2, 4, 5]`).',
      preset: { heaps: [3, 4, 5] },
      socratic: {
        question: 'Your opponent pushed `[1, 4, 5] → [2, 4, 5]` using a pocket chip. How should you reply?',
        options: [
          'Take that 1 chip right back',
          'Add 1 pocket chip to Heap 4 too',
          'Clear Heap 5 completely to 0',
        ],
        correctIndex: 0,
        correctExplanation:
          'Adding chips is a strictly REVERSIBLE move! Every time your opponent increases a heap, simply remove the added chips right back — their pocket chips are finite, so they must eventually drop downward!',
        followUp: {
          prompt: 'If the opponent added 3 chips onto Heap 1, can they do that infinitely forever?',
          options: ['No — their pocket chips are finite', 'Yes — infinite loops occur'],
          correctIndex: 0,
          correctFeedback: 'Reversing every addition wastes their finite chips without ever altering the underlying Nim outcome!',
        },
        directExplanation:
          'Adding k chips is reversed immediately by taking k back; because pocket chips are finite, Poker-Nim has the exact same winning positions as ordinary Nim!',
        discoveredTakeaway: 'Reversible Moves (Poker-Nim): adding to a heap adds a reversible move that never changes the Nim value `*n`.',
      },
    },
    {
      id: 'pn-s2',
      title: '2. Would Adding Pocket Chips Ever Help YOU Win?',
      body: 'Think carefully: suppose you already sit on a losing `XOR = 0` position like `[4, 4]`. Can adding pocket chips turn a loss into a win?',
      preset: { heaps: [3, 4, 5] },
      socratic: {
        question: 'If you are facing `[4, 4]` (`XOR = 0`) with 3 pocket chips left, can spending a pocket chip ever force a win against an optimal opponent?',
        options: [
          'Yes — turning `[4, 4]` into `[5, 4]` wins',
          'Only if you add to all heaps',
          'Never',
        ],
        correctIndex: 2,
        correctExplanation:
          'Against a sharp opponent who immediately reverses additions, a `P`-position remains lost no matter how many pocket chips you hold!',
        followUp: {
          prompt: 'If you turn `[4, 4]` into `[6, 4]` by adding 2 pocket chips, what happens on the opponent’s very next move?',
          options: ['The opponent removes those 2 chips to hand `[4, 4]` right back to you!', 'Opponent loses immediately'],
          correctIndex: 0,
          correctFeedback: 'Adding only delays defeat by the exact number of pocket chips you burn!',
        },
        directExplanation:
          'Pocket chips are pure delay tokens: they cannot flip a P-position into an N-position.',
        discoveredTakeaway: 'Poker-Nim[heaps] ≡ Nim[heaps]: ignore pocket chips when computing winning moves!',
      },
    },
    {
      id: 'pn-s3',
      title: '3. Checkpoint: Bogus Moves Principle',
      body: 'Generalize this insight across all combinatorial games (Northcott’s Game, Poker-Nim, etc.).',
      preset: { heaps: [3, 4, 5] },
      socratic: {
        question: 'What is the Winning Ways Bogus Move Principle?',
        options: [
          'Bogus moves double the Nim-sum',
          'Backward reversible moves never alter value',
          'Extra backward moves always create draws',
        ],
        correctIndex: 1,
        correctExplanation:
          'So long as the game stays finite (no endless cycle, like finite pocket chips or finite board width in Northcott), reversible backward moves collapse cleanly!',
        followUp: {
          prompt: 'Why doesn’t Poker-Nim turn into an infinite loopy draw even though chips can go UP?',
          options: ['Because each player starts with FINITELY many pocket chips', 'Because taking downward moves is banned'],
          correctIndex: 0,
          correctFeedback: 'Finite pocket reserve guarantees termination while keeping XOR identical to Nim!',
        },
        directExplanation:
          'Finite backward (bogus) moves never affect normal-play canonical values because any opponent can neutralize them instantaneously.',
        discoveredTakeaway: 'Bogus Moves: finite reversible increases (`Poker-Nim`, `Northcott`) leave value unchanged.',
      },
    },
    {
      id: 'pn-s4',
      title: '4. Find the Exact Nim Move on `[3, 4, 5]`',
      body: 'Ignore the pocket chips in `[3, 4, 5]` and zero the XOR Nim-sum directly!',
      preset: { heaps: [3, 4, 5] },
      requireOptimalMove: true,
      taskPrompt: 'Play the optimal Poker-Nim move on `[3, 4, 5]` leaving XOR = *0!',
      targetHint: 'Compute `3 ⊕ 4 ⊕ 5 = 2` and shrink the heap with bit `2`!',
      socratic: {
        question: 'Zero the Nim-sum on `[3, 4, 5]`.',
        correctExplanation:
          'Reducing `3 → 1` leaves `[1, 4, 5]` with Nim-sum `0` — even if the AI adds a pocket chip, simply remove it back!',
        followUp: {
          prompt: 'Adding a pocket chip (`+1`) just hands control away! What XOR should `[3, 4, 5]` leave after your move?',
          options: ['`7`', '`0`'],
          correctIndex: 1,
          correctFeedback: 'Reduce Heap #1 (`3`) down to `1` to leave `[1, 4, 5]` (`*0`)!',
        },
        directExplanation:
          'Ignoring pocket chips, `3 ⊕ 4 ⊕ 5 = 2`, so reducing `3 → 1` secures `XOR = 0`.',
        discoveredTakeaway: 'Treat Poker-Nim purely as Nim — only spend takes toward `XOR = 0`!',
      },
    },
  ],

  'subtraction-games': [
    {
      id: 'sub-s1',
      title: '1. Discovering Periodicity Under `{1, 2, 3}`',
      body: 'When moves are restricted to removing `{1, 2, 3}` counters per turn, compute the **Grundy value** `g(n)` (the heap’s Nim-value) from small heaps up: `g(n)` is the smallest nonnegative integer NOT appearing among reachable next heaps `g(n − s)` in one move, and a heap is a loss exactly when `g(n) = 0`.',
      preset: { heaps: [10, 7], subSet: [1, 2, 3] },
      socratic: {
        question: 'For single heap subtraction `{1, 2, 3}`: `g(0)=0, g(1)=1, g(2)=2, g(3)=3`. From heap 4 you reach `3, 2, 1` (`*3, *2, *1`). What is `g(4)` and `g(n)` in general?',
        options: [
          '`g(n) = n mod 3`',
          '`g(4) = 0`, repeating with Period 4',
          '`g(4) = 4`, always `g(n) = n`',
        ],
        correctIndex: 1,
        correctExplanation:
          'From 4 you cannot reach 0 directly (max take is 3!), so the smallest missing value from `{1, 2, 3}` is `0`, starting the clean Period-4 cycle `0, 1, 2, 3, 0, 1, 2, 3…`!',
        followUp: {
          prompt: 'Which heap sizes can you move to in 1 turn from heap 4 when the subtraction set is `{1, 2, 3}`?',
          options: ['4, 3, 2, 1, and 0', '3, 2, and 1'],
          correctIndex: 1,
          correctFeedback: 'Since 0 is missing from `{g(3)=1, g(2)=2, g(1)=3}`, `g(4) = 0`!',
        },
        followUpsByOption: {
          0: {
            prompt: 'Test n = 3 directly: starting at heap 3 with subtraction set {1, 2, 3}, can you empty the heap to 0 in one move?',
            options: ['No, heap 0 stays unreachable', 'Yes, take 3 to hit 0'],
            correctIndex: 1,
            correctFeedback: 'Because heap 3 CAN reach 0, g(3) = 3 ≠ 0 — so the cycle period must be 4, not 3!',
          },
          2: {
            prompt: 'From heap 4 taking at most 3 counters, can you reach heap 0 in a single move?',
            options: ['No, smallest is heap 1', 'Yes, take all 4 at once'],
            correctIndex: 0,
            correctFeedback: 'Since 0 is unreachable from heap 4, 0 is missing among next positions — giving g(4) = 0, not 4!',
          },
        },
        directExplanation:
          'Max take `k = 3` forces period `k + 1 = 4`: `g(n) = n mod 4`!',
        discoveredTakeaway: 'Take-1-to-k (`S = {1,…,k}`) always yields `g(n) = n mod (k + 1)`!',
      },
    },
    {
      id: 'sub-s2',
      title: '2. Computing Non-Contiguous Subtraction `{1, 3, 4}`',
      body: 'Change the subtraction set to `{1, 3, 4}` (`2` is illegal!). Write **`mex`** for the **minimum excluded value** of a set — the smallest nonnegative integer missing from `{g(n − s)}` — so `g(n) = mex{ g(n − s) }`.',
      preset: { heaps: [9], subSet: [1, 3, 4] },
      socratic: {
        question: 'Under `{1, 3, 4}`: `g(0)=0`, `g(1)=1` (moves to 0), `g(2)=0` (moves ONLY to 1!). Now check `g(3)` (moves to `2, 0`) and `g(4)` (moves to `3, 1, 0`) — what are `(g(3), g(4))`?',
        options: ['`g(3) = 1`, `g(4) = 2`', '`g(3) = 2`, `g(4) = 3`', '`g(3) = 0`, `g(4) = 1`'],
        correctIndex: 0,
        correctExplanation:
          'From 3 you reach `2` (`*0`) and `0` (`*0`) → `mex{0} = 1`. From 4 you reach `3` (`*1`), `1` (`*1`), `0` (`*0`) → `mex{0, 1} = 2`! Continuing gives Period 7: `0, 1, 0, 1, 2, 3, 2…`!',
        followUp: {
          prompt: 'Check `n = 2` first: subtracting `2` is NOT allowed in `{1, 3, 4}`, so from 2 you can ONLY take 1 (leaving heap `1` with `g(1)=1`). What is `mex{1}`?',
          options: ['`2`', '`0`'],
          correctIndex: 1,
          correctFeedback: 'Because `2` is a P-position (`g(2)=0`), the full sequence twists to `0, 1, 0, 1, 2, 3, 2` (Period 7)!',
        },
        directExplanation:
          'Computing `mex{g(n−1), g(n−3), g(n−4)}` yields the Period-7 Grundy cycle `[0, 1, 0, 1, 2, 3, 2]`.',
        discoveredTakeaway: 'Every finite subtraction set produces an ultimately periodic Grundy sequence via `mex`!',
      },
    },
    {
      id: 'sub-s3',
      title: '3. Checkpoint: Multi-Heap Sprague–Grundy XOR',
      body: 'Combine two independent subtraction heaps using Sprague–Grundy! The Sprague–Grundy Theorem says every impartial game equals a Nim heap `*n`, where `n = g(position)`, and sums combine by XOR (`⊕`).',
      preset: { heaps: [10, 7], subSet: [1, 2, 3] },
      socratic: {
        question: 'Why does `[10, 7]` under `{1, 2, 3}` reduce cleanly to two standard Nim heaps `[2, 3]`?',
        options: [
          'You add `10 + 7 = 17` first',
          'Heaps over 4 split in half',
          'Every impartial heap equals `*(g(h))` by Sprague–Grundy',
        ],
        correctIndex: 2,
        correctExplanation:
          'Independent impartial components ALWAYS compose by XORing their individual Grundy nimbers: `g(10) ⊕ g(7) = 2 ⊕ 3 = 1 ≠ 0`!',
        followUp: {
          prompt: 'Under `{1, 2, 3}` (`g(n) = n mod 4`), what are `g(10)` and `g(7)`?',
          options: ['`g(10) = 1` and `g(7) = 3`', '`g(10) = 2` and `g(7) = 3`'],
          correctIndex: 1,
          correctFeedback: '`*2 + *3` shrinks to `*2 + *2 = *0` when you drop `7 → 6`!',
        },
        directExplanation:
          'Since `g(10) = 2` and `g(7) = 3`, reducing heap 7 by 1 (`→ 6`) turns `*3 → *2`, zeroing `2 ⊕ 2 = 0`.',
        discoveredTakeaway: 'For multi-heap subtraction games, look up each heap’s `g(h)` separately and XOR them!',
      },
    },
    {
      id: 'sub-mex-edge',
      title: '4. Testing `mex` With Gaps & Drops Under `{1, 3, 4}`',
      body: 'Grundy sequences do NOT always go `0, 1, 2, 3, 4…` upward — a heap can jump DOWN in value when a gap excludes an earlier number!\n\nContinue `{1, 3, 4}` past Step 2: `g(0)=0, g(1)=1, g(2)=0, g(3)=1, g(4)=2, g(5)=3`. Now check heap `6` (`take 1 → 5`, `take 3 → 3`, `take 4 → 2`).',
      preset: { heaps: [6], subSet: [1, 3, 4] },
      socratic: {
        question: 'Under `{1, 3, 4}`, heap `6` moves to `5` (`g=3`), `3` (`g=1`), and `2` (`g=0`). Compute `g(6) = mex{g(5), g(3), g(2)}`!',
        numeric: { answer: 2, unit: 'Grundy value' },
        correctExplanation:
          'Because `4` is reachable only by subtracting `2` (illegal!), heap `6` skips value `2`, so `mex{3, 1, 0} = 2`! Even though `g(5) = 3`, `g(6)` drops back down to `2` (`and g(7) = mex{2, 2, 1} = 0`), completing the period-7 cycle `[0, 1, 0, 1, 2, 3, 2]`.',
        followUp: {
          prompt: 'Which set of reachable Grundy values do moves from heap `6` (`→ 5, 3, 2`) produce under `{1, 3, 4}`?',
          options: ['`{0, 1, 2}` (giving `g(6) = 3`)', '`{3, 1, 0}` (`mex = 2`)'],
          correctIndex: 1,
          correctFeedback: 'Since `2` is missing from `{0, 1, 3}`, `g(6) = 2` (smaller than `g(5) = 3`)!',
        },
        directExplanation:
          'From `6` under `{1, 3, 4}`, legal destinations `5 (3), 3 (1), 2 (0)` miss `2`, giving `g(6) = mex{0, 1, 3} = 2`.',
        discoveredTakeaway: '`g(n)` can rise or drop (`3 → 2 → 0`): always compute `mex` over the exact legal destination heaps.',
      },
    },
    {
      id: 'sub-s4',
      title: '5. Drop `[10, 7]` to Nim-Sum `*0` Under `{1, 2, 3}`',
      body: 'Put your calculation into practice on `[10, 7]` with subtraction set `{1, 2, 3}`.',
      preset: { heaps: [10, 7], subSet: [1, 2, 3] },
      requireOptimalMove: true,
      taskPrompt: 'Make the unique winning subtraction move on `[10, 7]` under `{1, 2, 3}`!',
      targetHint: 'You need `g(10) ⊕ g(new) = 0`. Since `g(10) = 2`, change Heap 7 (`g=3`) to a heap with `g = 2`!',
      socratic: {
        question: 'Play the optimal move on `[10, 7]`.',
        correctExplanation:
          'Subtracting 1 from Heap 7 (`7 → 6`) gives `g(6) = 6 mod 4 = 2`, leaving `*2 ⊕ *2 = *0`!',
        followUp: {
          prompt: 'That left a nonzero Nim-sum! Recall `10 mod 4 = 2` and `7 mod 4 = 3`. Both `7 → 6` (`-1`, leaving `*2 ⊕ *2`) AND `10 → 7` (`-3`, leaving `*3 ⊕ *3`) drop to `*0` — pick either winning take!',
          options: [
            'Yes',
            'Only taking 2 from Heap 7 works',
          ],
          correctIndex: 0,
          correctFeedback: 'Either take `1` from Heap `7` (`→ 6`) OR take `3` from Heap `10` (`→ 7`)!',
        },
        directExplanation:
          'Since `g(10)=2` and `g(7)=3`, both `7 → 6` (`[10, 6]`, `2⊕2=0`) and `10 → 7` (`[7, 7]`, `3⊕3=0`) win!',
        discoveredTakeaway: 'Compute `target = g(other)` and check whether `g(h) > target` OR `target` lies within allowed `{1,2,3}` steps below `h`!',
      },
    },
  ],

  kayles: [
    {
      id: 'kay-s1',
      title: '1. Why Kayles Splits Rows Into Two Piles',
      body: 'In Kayles, knocking 1 pin OR 2 adjacent pins out of the middle splits 1 row into 2 independent smaller rows. Explore a 9-pin row (`g(0..8) = [0,1,2,3,1,4,3,2,1]`).',
      preset: { heaps: [9] },
      socratic: {
        question: 'Why does Kayles receive the Guy–Smith Octal Code `.77`?',
        options: [
          'Because rows start with 7 or 77 pins',
          'Because period = 77',
          'Digit `7 = 1 + 2 + 4` allows leaving `0`, `1`, or `2` piles when taking 1 pin (first `7`) AND when taking 2 adjacent pins',
        ],
        correctIndex: 2,
        correctExplanation:
          'In octal coding, digit position `k` encodes taking `k` pins, and `7 = 1 + 2 + 4` permits 0 heaps (clearing), 1 heap (end take), or 2 heaps (middle split)!',
        followUp: {
          prompt: 'When you knock 1 pin out of the middle of `[5]`, how many separate pin rows remain?',
          options: ['2 smaller rows', 'Still 1 continuous row'],
          correctIndex: 0,
          correctFeedback: 'Splitting creates 2 independent components whose Grundy nimbers combine by XOR!',
        },
        followUpsByOption: {
          0: {
            prompt: 'Does Kayles restrict starting rows to lengths of 7 or 77 pins?',
            options: ['Yes, only 7-pin multiples work', 'No, rows can have any length n'],
            correctIndex: 1,
            correctFeedback: 'Octal code `.77` describes legal moves (taking 1 or 2 pins), never board size!',
          },
          1: {
            prompt: 'In Guy–Smith octal notation, what does the 1st digit vs 2nd digit after the decimal point specify?',
            options: ['Taking 1 pin, then taking 2', 'Period lengths of the sequence'],
            correctIndex: 0,
            correctFeedback: 'Digit position k encodes removing k counters (1st digit = take 1, 2nd = take 2)!',
          },
        },
        directExplanation:
          'Removing 1 or 2 adjacent pins can leave 0, 1, or 2 remaining piles (`1+2+4 = 7`), encoding Kayles as `.77`.',
        discoveredTakeaway: 'Kayles = Octal `.77`; middle splits turn one row into `g(a) ⊕ g(b)`!',
      },
    },
    {
      id: 'kay-s2',
      title: '2. Lasker–Symmetry on ANY Single Kayles Row',
      body: 'Notice a single row of 8 pins on the alley (`[8]`). What happens if Player 1 knocks out the middle 2 pins (#4 and #5)?',
      preset: { heaps: [8] },
      socratic: {
        question: 'Knocking #4 and #5 out of `[8]` leaves `[3, 3]`. Why does THAT trick guarantee Player 1 wins EVERY non-empty single row `n ≥ 1` of Kayles (even if `n = 1,000,000`)?',
        options: [
          'Because `g(3) = 0`',
          'Twin `[k, k]` lets Player 1 mirror moves',
          'Because symmetry only works on even rows',
        ],
        correctIndex: 1,
        correctExplanation:
          'Knocking center 1 pin (for odd `n`) or center 2 pins (for even `n`) leaves `[k, k]` (`*0`), letting Player 1 win ANY single row by pure mirror pairing!',
        followUp: {
          prompt: 'Splitting `[8] → [3, 3]` works for even `n = 8`. What does removing the single center pin of an ODD row `n = 7` leave?',
          options: ['Twins `[3, 3]`', 'Unequal `[3, 4]`'],
          correctIndex: 0,
          correctFeedback: 'Because you can choose 1 OR 2 center pins, EVERY `n ≥ 1` splits symmetrically into `[k, k]`!',
        },
        directExplanation:
          'Symmetry Pairing proves `g_{.77}(n) > 0` for ALL `n ≥ 1` (`0` never occurs for `n ≥ 1`!): take 1 (odd) or 2 (even) center pins to leave `[k, k]` (`*0`).',
        discoveredTakeaway: 'Every non-empty Kayles single row is an N-position (`g(n) > 0` for all `n ≥ 1`) by center-mirroring!',
      },
    },
    {
      id: 'kay-s3',
      title: '3. Checkpoint: Periodicity Beyond Mirroring',
      body: 'Symmetry solves 1 row effortlessly, yet multi-row endgames (like `[3, 5, 6]`) still need exact nimbers `g_{.77}(n)`.',
      preset: { heaps: [8] },
      socratic: {
        question: 'From what heap size does Kayles (`.77`) become strictly periodic (repeating every 12 values forever)?',
        options: [
          'Preperiod `n = 72`, Period `12`!',
          'Period 12 starting immediately at n = 0',
          'Kayles is never periodic',
        ],
        correctIndex: 0,
        correctExplanation:
          'Up to `n = 71`, occasional anomalies appear (making the last exception at 71), after which `.77` locks permanently into a 12-number cycle!',
        followUp: {
          prompt: 'Remember `g(0..8) = [0, 1, 2, 3, 1, 4, 3, 2, 1]`! Does `g(n)` equal `g(n + 4)` right from `n = 1`, or is there a long preperiod before Period 12 settles in?',
          options: ['Preperiod up to `n = 71`', 'Period 4 from the very start'],
          correctIndex: 0,
          correctFeedback: 'Guy and Smith discovered Kayles locks into Period 12 starting at `n = 72`!',
        },
        directExplanation:
          'Guy & Smith showed Kayles `.77` stabilizes at `n = 72` with period `12` (`14` values < `72` violate the periodic tail).',
        discoveredTakeaway: 'Kayles `.77`: preperiod `72`, period `12` (testable live in CGT Lab!).',
      },
    },
    {
      id: 'kay-octal-decode',
      title: '4. Decoding Other Octal Codes (`.07` & `.6`)',
      body: 'Once you know how `.77` works, ANY Guy–Smith octal digit `d_k` decodes by powers of 2 (`1` = 0 heaps, `2` = 1 heap, `4` = 2 heaps): you sum the allowed outcomes when removing `k` counters.',
      preset: { heaps: [6] },
      socratic: {
        question: 'In Dawson’s Kayles (`.07`) and `.6` (Take-or-Split 1 counter), what do the `0` in `.07` and the `6` (`2 + 4`) in `.6` allow?',
        options: [
          'Digit `0` flips who wins, while `6` caps rows to length 6',
          '`0` bans taking `1`; `6` leaves `1` or `2` heaps',
          'Both `.07` and `.6` allow removing `0` counters to pass',
        ],
        correctIndex: 1,
        correctExplanation:
          'In `.07`, digit `1` (`k=1`) is `0`, forbidding taking 1 counter alone, while digit `2` (`7 = 1+2+4`) allows clearing, trimming ends, or splitting when taking 2 adjacent counters! In `.6`, `6 = 2 + 4` (`no 1!`) lets you leave 1 or 2 heaps on a take-1 move, never clearing the whole heap (`no taking the last single counter`)!',
        followUp: {
          prompt: 'Which bit-weights sum to octal digit `6` (`6 = ?`), telling us how many non-empty heaps may remain?',
          options: ['`2` and `4` (`1` or `2` heaps)', '`1`, `2`, and `4` (including `0` heaps)'],
          correctIndex: 0,
          correctFeedback: 'Because bit `1` (`0` heaps left) is missing from `6 = 2 + 4`, clearing the final counter in one go is illegal in `.6`!',
        },
        directExplanation:
          'Position `k` counts counters removed and bits `1, 2, 4` count `0, 1, 2` remaining heaps: `.07` bans `k=1`; `.6` (`2+4`) bans leaving `0` heaps.',
        discoveredTakeaway: 'Read octal digits via `1 (0 heaps) + 2 (1 heap) + 4 (2 heaps)` — missing bits forbid that move outcome!',
      },
    },
    {
      id: 'kay-s4',
      title: '5. Execute the Symmetry Split on 7 Pins',
      body: 'Face a 7-pin alley (`[7]`). Use Kayles’s symmetry (or other `*0` splits in `.77`) to leave a P-position!',
      preset: { heaps: [7] },
      requireOptimalMove: true,
      taskPrompt: 'Knock down pin(s) on the 7-pin row to leave `*0`!',
      targetHint: 'Look at the middle of 7 pins: removing pin #4 alone leaves `[3, 3]` (`*0`)!',
      socratic: {
        question: 'Bowl the winning Kayles move on `[7]`.',
        correctExplanation:
          'Knocking the single center pin #4 leaves `[3, 3]` (`*3 ⊕ *3 = *0`) — mirror every opponent move in the twin row to win!',
        followUp: {
          prompt: 'That didn’t leave `*0`! Since `n = 7` is odd, which pin lies symmetrically in the middle?',
          options: ['Pins #3 and #4 together (leaving `[2, 3]`)', 'Pin #4 alone'],
          correctIndex: 1,
          correctFeedback: 'Center pin #4 leaves twin 3-pin rows `[3, 3]` (`*0`)!',
        },
        directExplanation:
          'Knocking center pin #4 leaves `[3, 3]` (`g(3) ⊕ g(3) = 0`), winning immediately by symmetry.',
        discoveredTakeaway: 'Center-split `[n] → [k, k]` always solves any single Kayles row without lookup tables!',
      },
    },
  ],

  'dawsons-kayles': [
    {
      id: 'dk-s1',
      title: '1. Why `.07` Breaks Center Mirroring',
      body: 'In Dawson’s Kayles (`.07`), single pins CANNOT be knocked down — you MUST bowl 2 adjacent pins every turn. Test what happens on a 5-pin row!',
      preset: { heaps: [9] },
      socratic: {
        question: 'Look at `[5]`: can Player 1 knock the middle 1 pin? NO (`1`-pin moves are banned!). If Player 1 knocks pins #2–#3 (`[1, 2]`) or #1–#2 (`[3]`), what happens?',
        options: [
          '`[1]` is dead (`*0`)',
          '`[5]` is an N-position like Kayles',
          '`[5]` can still leave `[2, 2]`',
        ],
        correctIndex: 0,
        correctExplanation:
          'Unlike Kayles, odd lengths cannot drop 1 center pin! Every pair cut on `[5]` leaves either `[3]` (`*1`) or `[1, 2]` (`*0 ⊕ *1 = *1`), so `g_{.07}(5) = mex{1} = 0`!',
        followUp: {
          prompt: 'What is `g(1)` in Dawson’s Kayles when 1 isolated pin cannot be knocked by itself?',
          options: ['`1`', '`0`'],
          correctIndex: 1,
          correctFeedback: 'Because `g(1) = 0` and `[5]` only moves to `[3]` or `[1, 2]`, `g(5)` becomes `0` too!',
        },
        directExplanation:
          'Without 1-pin moves, `[5]` has only moves to `[3]` (`*1`) and `[1, 2]` (`0 ⊕ 1 = *1`), forcing `g_{.07}(5) = 0`!',
        discoveredTakeaway: 'Octal `.07`: digit `0` disables single-pin moves, turning isolated `1`-pins into `*0` and creating many `g(n) = 0` P-rows (`n=5, 9, 15…`)!',
      },
    },
    {
      id: 'dk-s2',
      title: '2. Compute `g(0..6)` for `.07`',
      body: 'Inspect the live sequence from `n = 0` up to `n = 6`: `g(0)=0, g(1)=0, g(2)=1, g(3)=1, g(4)=2, g(5)=0`.',
      preset: { heaps: [5] },
      socratic: {
        question: 'Compute `g(6)` in `.07`: from `6` pins, taking pairs at ends leaves `[4]` (`*2`), at 2–3 leaves `[1, 3]` (`0⊕1=1`), and at center 3–4 leaves `[2, 2]` (`1⊕1=0`). What is `g(6)`?',
        options: ['`*0`', '`*1`', '`*3`'],
        correctIndex: 2,
        correctExplanation:
          'Knocking `[6]` reaches `*2` (`[4]`), `*1` (`[1, 3]`), and `*0` (`[2, 2]`), hitting 0, 1, 2 — so `g_{.07}(6) = mex{0, 1, 2} = *3`!',
        followUp: {
          prompt: 'Which pair move out of `[6]` creates two symmetric `[2, 2]` rows (worth `*1 ⊕ *1 = *0`)?',
          options: ['End pair #1 and #2 (`6 → [4]`)', 'Middle pair #3 and #4'],
          correctIndex: 1,
          correctFeedback: 'Right: center pair #3–#4 leaves `[2, 2]` (`*0`), while `[1,3]` gives `*1` and `[4]` gives `*2`, yielding `g(6)=*3`!',
        },
        directExplanation:
          'Options `[4] (*2)`, `[1,3] (*1)`, `[2,2] (*0)` imply `g_{.07}(6) = mex{0, 1, 2} = *3`.',
        discoveredTakeaway: '`g_{.07}(0..9) = [0, 0, 1, 1, 2, 0, 3, 1, 1, 0]` — famous Period-34 sequence settling at `n = 52`!',
      },
    },
    {
      id: 'dk-s3',
      title: '3. Checkpoint: Counting P-Positions',
      body: 'Spot where `0`s fall inside `.07` vs. `.77`.',
      preset: { heaps: [5] },
      socratic: {
        question: 'Why does EVEN-row center-mirroring (`[2k] → [k−1, k−1]`) STILL guarantee Player 1 wins EVERY even row `n ≥ 2` in Dawson’s Kayles (even though odd rows like `n=5, 9` can lose)?',
        options: [
          'Because `g(n) = n mod 2`',
          'Removing 2 adjacent center pins ALWAYS splits any even row `2k` into twin halves `[k−1, k−1]`',
          'Odd rows are the ones that always win',
        ],
        correctIndex: 1,
        correctExplanation:
          'Even rows split symmetrically by a pair! Only ODD rows (`5, 9, …`) lack a legal single-pin center cut, letting Player 2 trap Player 1!',
        followUp: {
          prompt: 'Can you remove 2 adjacent pins cleanly from the exact middle of an EVEN row `n = 2k` to leave two equal segments?',
          options: ['No — only 1 pin sits in the center', 'Yes — `[k−1, k−1]` (`*0`)!'],
          correctIndex: 1,
          correctFeedback: 'Even rows always succumb to center-pair mirroring in `.07`, whereas odd rows need exact octal tables!',
        },
        directExplanation:
          'Removing the central 2 pins leaves `[k−1, k−1]`, forcing `g_{.07}(2k) > 0` for all `k ≥ 1`, while odd rows like `5, 9` hit `0`!',
        discoveredTakeaway: 'Even rows always win by center-pair mirroring in `.07`; odd rows can be P-positions (`n = 5, 9, …`)!',
      },
    },
    {
      id: 'dk-s4',
      title: '4. Find the Winning Pair on 6 Pins',
      body: 'Demonstrate the winning move on `[6]` (`g(6) = *3`)!',
      preset: { heaps: [6] },
      requireOptimalMove: true,
      taskPrompt: 'Knock down the pair on `[6]` that leaves Nim-sum `*0`!',
      targetHint: 'Remember Step 2: only knocking pins #3 and #4 leaves `[2, 2]` (`*0`)!',
      socratic: {
        question: 'Bowl the winning pair on the 6-pin row.',
        correctExplanation:
          'Knocking the center pair `#3–#4` splits `[6]` cleanly into twin rows `[2, 2]` (`*1 ⊕ *1 = *0`), guaranteeing victory!',
        followUp: {
          prompt: 'That left a non-zero nimber! Compare `[4]` (`g(4)=2`), `[1,3]` (`0⊕1=1`), and `[2,2]` (`1⊕1=0`). Which pair produces `[2, 2]`?',
          options: ['Pair #3–#4', 'Pair #1–#2 (end pins)'],
          correctIndex: 0,
          correctFeedback: 'Center pair #3–#4 creates twin 2-pin rows `[2, 2]` (`*0`)!',
        },
        directExplanation:
          'Knocking pair `#3–#4` leaves `[2, 2]` (`*1 ⊕ *1 = *0`), which wins by pairing.',
        discoveredTakeaway: 'In `.07`, center-pair splits on even rows `[2k] → [k−1, k−1]` always win without tables!',
      },
    },
  ],

  'dawsons-chess': [
    {
      id: 'dc-s1',
      title: '1. From Forced Pawn Captures to Octal `.07`',
      body: 'In Dawson’s 3×n Pawn Chess, captures are MANDATORY. Whenever a player advances or captures on a column, the mutual pawn skirmish permanently removes two adjacent active files.',
      preset: { heaps: [7] },
      socratic: {
        question: 'Why does a 3×n board of opposing pawns reduce identically to Dawson’s Kayles (`.07`, removing pairs of adjacent pins)?',
        options: [
          'Each column acts independently like Nim',
          'Every opening pawn advance forces a capture chain wiping out BOTH that file and an adjacent file',
          'Pawns can jump backward',
        ],
        correctIndex: 1,
        correctExplanation:
          'Mandatory diagonal captures force two adjacent files to eliminate each other, leaving exact Octal `.07` behavior!',
        followUp: {
          prompt: 'What happens if an isolated single file stands alone with no neighbors to capture diagonally?',
          options: ['Zero captures remain once opposing pawns lock head-on (`*0`), matching `g(1) = 0` in `.07`!', 'White promotes to Queen'],
          correctIndex: 0,
          correctFeedback: 'Because isolated single files freeze (`g=0`) while active clashes eliminate pairs, the game tree matches `.07`!',
        },
        directExplanation:
          'Mandatory diagonal pawn captures convert Dawson’s 3×n Chess isomorphically onto Octal `.07` (with shift `n + 1` or pair correspondence).',
        discoveredTakeaway: 'Dawson’s Chess (Ch. 4) ≅ Dawson’s Kayles (`.07`)!',
      },
    },
    {
      id: 'dc-s2',
      title: '2. Why Winning Ways Translates Games Across Themes',
      body: 'Look at `[6]` active skirmish columns (`g_{.07}(6) = *3`). Notice how the exact same `.07` Period-34 sequence solves a chess-looking puzzle instantaneously.',
      preset: { heaps: [6] },
      socratic: {
        question: 'On `6` active columns (`[6]`), removing a central skirmish pair leaves `6 − 2 = 4` columns partitioned across left and right wings (`[4]`, `[1, 3]`, or `[2, 2]`). Which split evaluates to `*0`?',
        options: ['`[2, 2]`', '`[4]` (`g=2`)', '`[1, 3]`'],
        correctIndex: 0,
        correctExplanation:
          'Because `g(2) ⊕ g(2) = 1 ⊕ 1 = 0`, knocking the central pair (`3–4`) wins cleanly by mirroring left and right flanks!',
        followUp: {
          prompt: 'If 6 columns lose 2 columns right out of the middle (`3–4`), what lengths remain on the left and right wings?',
          options: ['`[2, 2]`', '`[3, 1]`'],
          correctIndex: 0,
          correctFeedback: 'Symmetric wings `[2, 2]` cancel to `*0`, guaranteeing a win by copycat moves!',
        },
        directExplanation:
          'Because `.07` satisfies `g(n) = g_{.07}(n)`, middle-pair symmetry on `[6] → [2, 2]` leaves `*0`.',
        discoveredTakeaway: 'Isomorphism lets one Period-34 table solve BOTH bowling pins and forced-capture chess!',
      },
    },
    {
      id: 'dc-s3',
      title: '3. Checkpoint: Recognizing Dawson’s Isomorphism',
      body: 'Distinguish mandatory-capture chess variants from other octal rules.',
      preset: { heaps: [7] },
      socratic: {
        question: 'Which octal rule matches Dawson’s 3×n Pawn Chess?',
        options: ['Octal `.77` (Kayles)', 'Octal `.6` (Officers)', 'Octal `.07`'],
        correctIndex: 2,
        correctExplanation:
          'Dawson originally invented this chess variant in 1934; Guy and Smith later cataloged its pair-deletion rule as `.07`!',
        followUp: {
          prompt: 'Are isolated single-pin (`k=1`) removals allowed directly in Dawson’s rule?',
          options: ['No', 'Yes (digit `7`, making `.77`)'],
          correctIndex: 0,
          correctFeedback: 'First digit `0` (forbid isolated 1-removals) + second digit `7` = Octal `.07`!',
        },
        directExplanation:
          'Dawson’s Chess is isomorphic to Octal `.07` (period 34 from `n = 52`).',
        discoveredTakeaway: 'Whenever a rule eliminates adjacent pairs only (0 single moves), look for `.07`!',
      },
    },
    {
      id: 'dc-s4',
      title: '4. Play the Symmetric Center Push on 6 Columns',
      body: 'Demonstrate the winning `.07` move on the 6-column Dawson’s Chess board!',
      preset: { heaps: [6] },
      requireOptimalMove: true,
      taskPrompt: 'Remove the center pair (`3–4`) on the 6-column board to leave `[2, 2]` (`*0`)!',
      targetHint: 'Click the center Pair button splitting `[6]` into two equal wings `[2, 2]`!',
      socratic: {
        question: 'Play the optimal pair move on the 6-column board.',
        correctExplanation:
          'Removing the central pair `#3–#4` leaves two equal flanks `[2, 2]` (`*1 ⊕ *1 = *0`) — mirror your opponent on the opposite wing to win!',
        followUp: {
          prompt: 'Check the remaining lengths after your move: we want two identical wings `[2, 2]`. Which two adjacent columns lie in the dead center of `[1, 2, 3, 4, 5, 6]`?',
          options: ['Columns 1 and 2', 'Columns 3 and 4'],
          correctIndex: 1,
          correctFeedback: 'Removing 3–4 leaves columns `[1, 2]` and `[5, 6]` — twin 2-column wings (`*0`)!',
        },
        directExplanation:
          'Knocking pair `#3–#4` splits `[6]` into `[2, 2]` (`*0`), winning by symmetry.',
        discoveredTakeaway: 'On any even Dawson’s board, play the center pair first and mirror!',
      },
    },
  ],

  'grundys-game': [
    {
      id: 'gr-s1',
      title: '1. Computing `g(1)` Through `g(5)` From Scratch',
      body: 'In Grundy’s Game, NOTHING is removed — you split one heap `n ≥ 3` into TWO STRICTLY UNEQUAL non-empty parts `a + b = n` (`a ≠ b`). Notice `1` and `2` cannot be split.',
      preset: { heaps: [8] },
      socratic: {
        question: 'Since `g(1)=0`, `g(2)=0`: `3 → 1+2` gives `0⊕0 = 0`, so `g(3) = 1`! And `4 → 1+3` gives `0⊕1 = 1`, so `g(4) = 0`! Now check `5`: what unequal splits exist for `5`, and what is `g(5)`?',
        options: [
          '`g(5) = *0`',
          '`g(5) = *1`',
          '`5 → 1+4 (0⊕0 = 0)` and `5 → 2+3 (0⊕1 = 1)`',
        ],
        correctIndex: 2,
        correctExplanation:
          '`1+4` gives `*0` and `2+3` gives `*1`; with 0 and 1 both reachable, `mex{0, 1} = *2`!',
        followUp: {
          prompt: 'Why is splitting `4 → 2 + 2` illegal in Grundy’s Game?',
          options: ['Because 2 is even', 'Because the two halves must be STRICTLY UNEQUAL'],
          correctIndex: 1,
          correctFeedback: 'Equal splits are forbidden, leaving `4` with only `1+3` (`*1`), so `g(4) = 0`!',
        },
        directExplanation:
          'Starting from `g(1)=0, g(2)=0, g(3)=1, g(4)=0`, heap 5 reaches `1+4 (*0)` and `2+3 (*1)`, giving `g(5) = *2`.',
        discoveredTakeaway: 'Grundy’s Game starts `g(1..8) = [0, 0, 1, 0, 2, 1, 0, 2]` — small heaps of size 1, 2, 4, 7 are `0`!',
      },
    },
    {
      id: 'gr-s2',
      title: '2. Why Heap 7 Loses (`g(7) = 0`)',
      body: 'Trace EVERY legal unequal split of Heap `7` using `g(1..6) = [0, 0, 1, 0, 2, 1]`.',
      preset: { heaps: [7] },
      socratic: {
        question: 'Check all three unequal splits of `7`: `1+6`, `2+5`, and `3+4`. What are their XOR nimbers, and why is `g(7) = 0`?',
        options: [
          'Heap 7 has `g(7) = *3`',
          '`1+6` (`0⊕1=1`), `2+5` (`0⊕2=2`), `3+4`',
          '`3+4` equals `*0`',
        ],
        correctIndex: 1,
        correctExplanation:
          'All three moves land on `*1` or `*2` (`0` is completely unreachable!), making Heap 7 a famous P-position (`g(7) = 0`)!',
        followUp: {
          prompt: 'Check `3 + 4` in Grundy’s Game: recall `g(3) = 1` and `g(4) = 0`. What is `1 ⊕ 0`?',
          options: ['`*0`', '`*1`'],
          correctIndex: 1,
          correctFeedback: 'Neither `1+6 (*1)`, `2+5 (*2)`, nor `3+4 (*1)` hits `*0` — so `7` loses!',
        },
        directExplanation:
          'Every legal split of 7 produces `*1` or `*2`, missing `*0`, so `g(7) = 0`.',
        discoveredTakeaway: 'P-positions of Grundy’s Game start at `1, 2, 4, 7, 10, 20, 23, 26…` (still unproved whether ultimately periodic!).',
      },
    },
    {
      id: 'gr-s3',
      title: '3. Checkpoint: Computing `g(6)`',
      body: 'Practice applying `mex` to one more small heap (`n = 6`).',
      preset: { heaps: [8] },
      socratic: {
        question: 'Using `g(1..5) = [0, 0, 1, 0, 2]`, what is `g(6)`?',
        options: [
          '`*2`',
          '`*3` (you forgot `3+3` is banned!)',
          '`*1`',
          '`*0`',
        ],
        correctIndex: 2,
        correctExplanation:
          'Remember `3+3` is illegal (`a = b`!), so only `1+5 (*2)` and `2+4 (*0)` exist, giving `mex{0, 2} = *1`!',
        followUp: {
          prompt: 'Why is splitting `6 → 3 + 3` forbidden before computing `mex`?',
          options: ['Equal splits are allowed', 'Equal splits are banned in Grundy’s Game'],
          correctIndex: 1,
          correctFeedback: 'Now check `g(1)⊕g(5) = 2` and `g(2)⊕g(4) = 0` — what smallest integer is missing from `{0, 2}`?',
        },
        directExplanation:
          'Only `1+5` (`*2`) and `2+4` (`*0`) are legal unequal splits of 6, so `g(6) = mex{0, 2} = *1`.',
        discoveredTakeaway: 'Equal splits `n/2 + n/2` NEVER enter `mex` in Grundy’s Game!',
      },
    },
    {
      id: 'gr-s4',
      title: '4. Find a Winning Split of Heap 8',
      body: 'On `[8]`, check `g(1..7) = [0, 0, 1, 0, 2, 1, 0]`. Notice `8` itself is NOT `0` (`g(8) = *2`), so winning splits reaching `*0` MUST exist!',
      preset: { heaps: [8] },
      requireOptimalMove: true,
      taskPrompt: 'Split Heap 8 into two unequal heaps whose Grundy nimbers XOR to `*0`!',
      targetHint: 'Look at `1+7`, `2+6`, and `3+5`: which pair `(a, b)` has `g(a) = g(b)`?',
      socratic: {
        question: 'Play a winning unequal split on Heap 8.',
        correctExplanation:
          'Splitting `8 → 1 + 7` gives `g(1) ⊕ g(7) = 0 ⊕ 0 = 0` (leaving `[1, 7]`, where `1` is dead and `7` is a P-position)!',
        followUp: {
          prompt: 'Your split left a nonzero Nim-sum (`2+6` leaves `0⊕1=1`, `3+5` leaves `1⊕2=3`)! Try `1 + 7`: remember `g(1)=0` and `g(7)=0` — what is `0 ⊕ 0`?',
          options: ['`0`', '`1`'],
          correctIndex: 0,
          correctFeedback: 'Since BOTH `1` and `7` are P-positions (`g=0`), `8 → 1 + 7` leaves `*0`!',
        },
        directExplanation:
          'Only `8 → 1 + 7` (`0 ⊕ 0 = 0`) leaves Nim-sum `*0` (`2+6 → *1`, `3+5 → *3`).',
        discoveredTakeaway: 'When splitting a single heap into `*0`, pair two subheaps with IDENTICAL Grundy values (`g(a) = g(b)`)!',
      },
    },
  ],

  'laskers-nim': [
    {
      id: 'ln-s1',
      title: '1. Why Equal Splits Jump `g(3)` Past `*3`',
      body: 'In Lasker’s Nim you may EITHER take ≥ 1 counters like Nim OR split a heap into two non-empty heaps (equal IS allowed!). Look at `n = 1, 2, 3, 4`.',
      preset: { heaps: [8] },
      socratic: {
        question: 'From `n = 3`, takes reach `0, 1 (*1), 2 (*2)`, AND splitting `3 → 1 + 2` gives `*1 ⊕ *2 = *3`! So `g(3) = *4`! What then does splitting `4 → 2 + 2` vs taking give for `g(4)`?',
        options: [
          'From `4`, options are `0, *1, *2, *4` (heap 3!), `1+3 (*1⊕*4 = *5)`, and `2+2 (*2⊕*2 = *0)`',
          '`g(4) = *5`',
          '`g(4) = *4`',
        ],
        correctIndex: 0,
        correctExplanation:
          'Because `3` leaped up to `*4`, heap `4` skips `*3` and lands at `*3`! That swaps `4k+3 ↔ 4k+4` across the entire integers!',
        followUp: {
          prompt: 'Check `3` first: what nim-value does splitting `3 → 1 + 2` create (`g(1)=1`, `g(2)=2`)?',
          options: ['`1 ⊕ 2 = *3`', '`*0`'],
          correctIndex: 0,
          correctFeedback: 'Because `g(3) = *4`, heap `4` has options `{0, 1, 2, 4, 5}` — skipping `*3`!',
        },
        directExplanation:
          'Splitting `3 → 1+2` introduces `*3` early, pushing `g(3) = *4` and leaving `g(4) = *3` — creating the iconic mod-4 swap!',
        discoveredTakeaway: 'Lasker’s Nim (`4k` swap rule): `g(4k+3) = 4k+4` and `g(4k+4) = 4k+3`!',
      },
    },
    {
      id: 'ln-s2',
      title: '2. Checking Multi-Heap `[3, 4]`',
      body: 'Examine `[3, 4]`. Under ordinary Nim, `[3, 4]` has `3 ⊕ 4 = 7`. Check how Lasker’s values change `[3, 4]`!',
      preset: { heaps: [3, 4] },
      socratic: {
        question: 'With `g(3) = *4` and `g(4) = *3` in Lasker’s Nim, what is the total Nim-sum of `[3, 4]`?',
        numeric: { answer: 7, unit: 'Nim-sum' },
        correctExplanation:
          'Heap 3 acts as `*4` and Heap 4 acts as `*3` — their XOR is STILL `*7 ≠ 0`, so Player 1 has a winning move!',
        followUp: {
          prompt: 'Using Lasker’s swap rule (`4k+3 ↔ 4k+4`), what are `g(3)` and `g(4)` individually?',
          options: ['`g(3) = 4` and `g(4) = 3`', 'Both are `3`'],
          correctIndex: 0,
          correctFeedback: 'Unlike equal heaps `[3, 3]`, `[3, 4]` holds distinct nimbers `*4` and `*3`!',
        },
        directExplanation:
          'Because `g(3)=4` and `g(4)=3`, `[3, 4]` evaluates to `4 ⊕ 3 = *7` (winning!).',
        discoveredTakeaway: 'Watch for `4k+3` and `4k+4`! `[3, 4]` is NOT `[3, 3]` and has Nim-sum `*7`.',
      },
    },
    {
      id: 'ln-s3',
      title: '3. Checkpoint: Lasker Formula at Higher Sizes',
      body: 'Predict larger Lasker nimbers without computing splits by hand.',
      preset: { heaps: [8] },
      socratic: {
        question: 'By Lasker’s 4-periodic swap theorem, what are `g(7)` and `g(8)`?',
        options: ['`g(7) = *6` and `g(8) = *9`', '`g(7) = *8` and `g(8) = *7`', '`g(7) = *7` and `g(8) = *8`'],
        correctIndex: 1,
        correctExplanation:
          '`7 = 4(1) + 3` swaps with `8 = 4(1) + 4`, giving `g(7) = *8` and `g(8) = *7`!',
        followUp: {
          prompt: 'Which two remainders modulo 4 get swapped by Lasker’s Theorem (`0, 1, 2, 3`)?',
          options: ['Remainders `3` and `0`', 'Remainders `1` and `2`'],
          correctIndex: 0,
          correctFeedback: 'Each pair `(4k+3, 4k+4)` swaps: `(3,4), (7,8), (11,12)…`!',
        },
        directExplanation:
          'Every positive integer has `g(n) = n` EXCEPT `(4k+3) ↔ (4k+4)`, so `g(7) = *8` and `g(8) = *7`.',
        discoveredTakeaway: '`g(4k+1)=4k+1, g(4k+2)=4k+2, g(4k+3)=4k+4, g(4k+4)=4k+3`.',
      },
    },
    {
      id: 'ln-s4',
      title: '4. Find Winning Move(s) on `[3, 4]`',
      body: 'Look closely at `[3, 4]` (`*4 ⊕ *3 = *7`). Can you reduce ONE heap (or split one!) to leave `*0`?',
      preset: { heaps: [3, 4] },
      requireOptimalMove: true,
      taskPrompt: 'Make a move on `[3, 4]` in Lasker’s Nim leaving Nim-sum `*0`!',
      targetHint: 'Look at `[3, 4]` (`*4` and `*3`): reducing `4 → 3` matches `*4 ⊕ *4 = 0`, OR does a split like `4 → 2 + 2` (`*2 ⊕ *2 = 0`?) wait — `[3, 2, 2]` = `*4`!',
      socratic: {
        question: 'Play a move on `[3, 4]` leaving `*0`.',
        correctExplanation:
          'Reducing `4 → 3` leaves `[3, 3]` (`*4 ⊕ *4 = *0`) — or splitting `3 → 1 + 2` leaves `[1, 2, 4]` (`*1 ⊕ *2 ⊕ *3 = *0`!) — BOTH leave `*0`!!',
        followUp: {
          prompt: 'What simpler take move equalizes both heaps `[3, 4]` right away so Tweedledum–Tweedledee pairing takes over?',
          options: ['Reduce `3 → 0` (leaving `[4] = *3`)', 'Reduce Heap `4 → 3`'],
          correctIndex: 1,
          correctFeedback: 'Leaving equal twin heaps `[3, 3]` ALWAYS cancels to `*0` in any heap game!',
        },
        directExplanation:
          'On `[3, 4]`, reducing `4 → 3` (`[3, 3]`) OR splitting `3 → 1+2` (`*1 ⊕ *2 ⊕ *3 = 0`) leaves Nim-sum `*0`!',
        discoveredTakeaway: 'Notice how splitting `3 → 1+2` gives `*3`, matching `g(4) = *3` (`[1, 2, 4] = *0`)!',
      },
    },
  ],

  guiles: [
    {
      id: 'gu-s1',
      title: '1. Reading Guy–Smith’s Octal `.15`',
      body: 'Richard Guy’s Kayles variant ("Guiles") has octal code `.15`: digit `1` for removing 1 pin, digit `5` for removing 2 adjacent pins.',
      preset: { heaps: [9] },
      socratic: {
        question: 'Decode `.15`: bit `1` = 0 heaps, bit `2` = 1 heap, bit `4` = 2 heaps. What moves are legal in Guiles (`.15`)?',
        options: [
          'Take 1 or 5 pins',
          'Take `1` ONLY if it leaves `0` heaps (isolated 1-pin!), and take `2` adjacent ONLY to leave `0` or split into `2` heaps',
          'Take 1 or 2 pins anywhere freely like `.77`',
        ],
        correctIndex: 1,
        correctExplanation:
          'Digit `1 = 1` forbids leaving 1 or 2 heaps when taking 1 pin; digit `5 = 1 + 4` allows 0 or 2 heaps (banning bit `2` = 1 heap!) when taking 2 pins!',
        followUp: {
          prompt: 'Why is bit `2` missing in BOTH digits of `.15` (`1 = 1`, `5 = 1 + 4`)?',
          options: ['Bit 2 means 0 heaps', 'Neither taking 1 nor taking 2 is allowed to trim off an END leaving 1 shorter row!'],
          correctIndex: 1,
          correctFeedback: 'No end-trimming! Every non-terminal move in `.15` MUST knock an interior 2-pin pair to split the row into TWO!',
        },
        directExplanation:
          'Digit 1 (0 piles only) + digit 5 (0 or 2 piles) defines Guiles (`.15`), forcing interior 2-pin splits on rows ≥ 3.',
        discoveredTakeaway: 'Guiles (`.15`): isolated `1` (`*1`), isolated `2` (`*1`), rows `≥ 3` MUST split by knocking interior pairs!',
      },
    },
    {
      id: 'gu-s2',
      title: '2. Computing Small Values of `.15`',
      body: 'Trace `g(0)=0, g(1)=1, g(2)=1`. Look at Heap `3` (`g(3)`) and Heap `6`.',
      preset: { heaps: [6] },
      socratic: {
        question: 'Can you make ANY legal move on Heap `3` in Guiles (`.15`)? Look carefully: taking 1 leaves `2` (1 heap — banned by digit `1`!), taking 2 leaves `1` (1 heap — banned by digit `5`!)!',
        options: [
          'ZERO legal moves on `[3]`',
          '`g(3) = *1`',
          '`g(3) = *2`',
        ],
        correctIndex: 0,
        correctExplanation:
          'With `3` pins, neither taking 1 (`→[2]`, 1 heap) nor taking 2 (`→[1]`, 1 heap) is legal — `[3]` is completely dead (`g(3) = *0`)!',
        followUp: {
          prompt: 'Try every candidate move on `[3]` under `.15`: taking 1 cannot leave 1 heap, and taking 2 cannot leave 1 heap. How many pairs exist INSIDE `[3]` that leave TWO non-empty heaps?',
          options: ['One split', 'Zero'],
          correctIndex: 1,
          correctFeedback: 'Since you need ≥ 4 pins (`1 + pair + 1`) to leave 2 heaps, `[3]` has ZERO moves (`g(3) = *0`)!',
        },
        directExplanation:
          'In `.15`, rows of size 3 have no interior splits (`a + b = 1` impossible with `a,b ≥ 1`), so `g(3) = *0`!',
        discoveredTakeaway: '`g_{.15}(0..9) = [0, 1, 1, 0, 1, 1, 2, 2, 1, 2]` — Period 10 right from the start!',
      },
    },
    {
      id: 'gu-s3',
      title: '3. Checkpoint: Period-10 Symmetry in `.15`',
      body: 'Inspect the Period-10 cycle `[0, 1, 1, 0, 1, 1, 2, 2, 1, 2]`. Notice `g(1)=1`, `g(2)=1`, `g(4)=1`, `g(5)=1`.',
      preset: { heaps: [6] },
      socratic: {
        question: 'In `[0, 1, 1, 0, 1, 1, 2, 2, 1, 2]`, why can a heap of `6` NOT reach `*2` (so `g(6) = *2`)? Check its ONLY legal moves: `[1, 3]` and `[2, 2]`!',
        options: [
          '`g(6) = *3`',
          '`6` splits into `[1, 4]`',
          '`1+3` gives `g(1)⊕g(3) = 1⊕0 = *1`, and `2+2` gives `1⊕1 = *0`',
        ],
        correctIndex: 2,
        correctExplanation:
          '`6` only splits `6 − 2 = 4` into `1+3` (`1⊕0 = 1`) or `2+2` (`1⊕1 = 0`), hitting `{0, 1}` → `g(6) = *2`!',
        followUp: {
          prompt: 'When you knock an interior pair out of `6`, the two remaining piles sum to `6 − 2 = 4`. What are the distinct splits of `4` into two non-empty piles?',
          options: ['`0 + 4`', '`1 + 3` (`*1`) and `2 + 2`'],
          correctIndex: 1,
          correctFeedback: 'Hitting `*0` and `*1` yields `mex{0, 1} = *2` for `g(6)`!',
        },
        directExplanation:
          '`g(6)` checks `[1,3]` (`1⊕0=1`) and `[2,2]` (`1⊕1=0`), proving `g(6) = *2`.',
        discoveredTakeaway: 'Guiles (`.15`) has pure Period 10 (`[0, 1, 1, 0, 1, 1, 2, 2, 1, 2]`) with zero preperiod!',
      },
    },
    {
      id: 'gu-s4',
      title: '4. Find the Winning Split of 9 Pins in `.15`',
      body: 'Examine `[9]` (`g(9) = *2`, winning!). Check which interior 2-pin cut of `[9]` (`a + b = 7`) yields `g(a) ⊕ g(b) = 0`!',
      preset: { heaps: [9] },
      requireOptimalMove: true,
      taskPrompt: 'Knock down an interior pair on the 9-pin row to leave Nim-sum `*0`!',
      targetHint: 'Test `1+6`, `2+5`, and `3+4` using `g(1..6) = [1, 1, 0, 1, 1, 2]`!',
      socratic: {
        question: 'Bowl the winning `.15` split on `[9]`.',
        correctExplanation:
          'Knocking pair `#3–#4` (or symmetric `#6–#7`) leaves `[2, 5]`: since `g(2) = *1` and `g(5) = *1`, `1 ⊕ 1 = *0`!',
        followUp: {
          prompt: 'Not `0`! Using `g(1..6) = [1, 1, 0, 1, 1, 2]`: check `1+6` (`1⊕2=3`), `2+5` (`1⊕1=0`!), and `3+4` (`0⊕1=1`). Which split hits `*0`?',
          options: ['`2 + 5`', '`1 + 6`'],
          correctIndex: 0,
          correctFeedback: 'Now bowl `#3–#4` (or `#6–#7`) on the 9-pin row to leave `[2, 5]` (`*0`)!',
        },
        directExplanation:
          'On `[9]`, splits give `[1,6] (*3)`, `[2,5] (*0)`, `[3,4] (*1)`; thus knocking `#3–#4` (`[2, 5]`) is optimal.',
        discoveredTakeaway: 'Compare splits `a + b = n − 2` directly against `[0, 1, 1, 0, 1, 1, 2, 2, 1, 2]` mod 10!',
      },
    },
  ],

  treblecross: [
    {
      id: 'tc-s1',
      title: '1. Why Near-Squares Create Invisible Barriers',
      body: 'In Treblecross, whoever completes `XXX` wins immediately. Therefore, playing adjacent to or 1 empty cell from an existing `X` hands your opponent an immediate winning `XXX` on the next turn.',
      preset: { cells: ['.', '.', '.', '.', '.', '.', '.'] },
      socratic: {
        question: 'Once you write an `X` safely inside a strip, how many total safe squares get knocked out (`X` plus its 2-cell hazard buffer on each side), and what Octal game matches a strip shifted by `+2`?',
        options: [
          'Only the 1 square containing `X` (`Nim`)',
          'Three squares blocked total (`Octal .07`)',
          'Five interior cells (`X` ± 2), which under `n = r + 2` removes 3 virtual counters per move',
        ],
        correctIndex: 2,
        correctExplanation:
          'When a safe strip of length `r` splits after removing 5 squares (`l + r_2 = r − 5`), shifting every safe run to `n = r + 2` makes `(l + 2) + (r_2 + 2) = (r + 2) − 3` — exact Octal `.007`!',
        followUp: {
          prompt: 'Suppose an `X` stands at square 3 (`[·, ·, ·, X, ·, ·, ·]`). Which squares allow the opponent to reply immediately with `XXX` if you touch them?',
          options: ['Squares 1, 2, 4, 5', 'Only adjacent squares 2 and 4'],
          correctIndex: 0,
          correctFeedback: '`X · X` (distance 2) also loses immediately because the opponent fills the middle square to complete `XXX`!',
        },
        directExplanation:
          'Avoiding immediate `XXX` traps within distance 2 turns each safe move into blocking a 5-square radius, which under `n = safeRun + 2` reduces cleanly to Octal `.007`.',
        discoveredTakeaway: 'Treblecross without suicidal moves maps every safe strip of length `r` to Octal `.007(r + 2)`!',
      },
    },
    {
      id: 'tc-s2',
      title: '2. Why `1×7` Splits Into Symmetric Singletons',
      body: 'Examine the 7-square empty strip `[0, 1, 2, 3, 4, 5, 6]`. Trace what happens if Player 1 writes `X` at the dead center `index 3`.',
      preset: { cells: ['.', '.', '.', '.', '.', '.', '.'] },
      socratic: {
        question: 'After `X` is placed at center index `3` (`[·, ·, ·, X, ·, ·, ·]`), which squares remain at safe distance `|i − 3| ≥ 3`?',
        options: [
          'Both `[0, 1]` and `[5, 6]` stay safe',
          'Twin isolated endpoints `{0}` and `{6}`',
          'No safe squares remain anywhere on `[0..6]`',
        ],
        correctIndex: 1,
        correctExplanation:
          'Because `|0 − 3| = 3` and `|6 − 3| = 3`, playing center `#3` knocks out `{1, 2, 3, 4, 5}` and leaves two symmetric `1`-square safe islands `{0}` and `{6}` (`*1 ⊕ *1 = *0`)!',
        followUp: {
          prompt: 'Check distances from center index `3`: `|0 − 3| = 3` (leaving two dots `1, 2` between `0` and `3`). If Opponent plays `X` at safe square `0`, what is your winning symmetric reply?',
          options: ['Play `X` at safe square `6`', 'Play at square `1` immediately'],
          correctIndex: 0,
          correctFeedback: 'Mirroring `0 ↔ 6` forces your opponent into the four hazardous gap cells `{1, 2, 4, 5}`, guaranteeing your win!',
        },
        directExplanation:
          'Placing `X` at center index `3` of `1×7` leaves `[0]` and `[6]` as symmetric single safe squares (`*1 ⊕ *1 = *0`), winning by copycat symmetry.',
        discoveredTakeaway: 'Safe distance is `|i − j| ≥ 3` (`X · · X` is safe!). On `1×7`, center `#3` leaves twin safe singletons `#0` and `#6` (`*0`).',
      },
    },
    {
      id: 'tc-s3',
      title: '3. Checkpoint: `.007` P-Positions on Strips',
      body: 'Use `g_Treblecross(r) = g_.007(r + 2)` (`g_.007(0..8) = [0, 0, 0, 1, 1, 1, 2, 2, 0]`) to classify empty strips.',
      preset: { cells: ['.', '.', '.', '.', '.', '.', '.'] },
      socratic: {
        question: 'Which empty strip length `m` maps to the first non-trivial zero `.007(8) = 0` under `n = m + 2`, making `1×m` a `P`-position where Player 2 wins?',
        numeric: { answer: 6, unit: 'squares' },
        correctExplanation:
          'On `1×6`, every move leaves one remaining safe segment of length `3` (from corner `0`), `2` (from `1`), or `1` (from `2`) — all having Grundy value `*1` (`g_.007(3..5) = 1`), so Player 2 wins every reply!',
        followUp: {
          prompt: 'Verify `1×6` (`[0, 1, 2, 3, 4, 5]`) explicitly: if Player 1 plays center-left at `index 2`, which safe squares remain at distance `≥ 3` from `2`?',
          options: ['Only square `5`', 'No safe squares remain'],
          correctIndex: 0,
          correctFeedback: 'Whether Player 1 starts at `0`, `1`, or `2` on `1×6`, exactly one non-empty safe run (`length 3, 2, or 1`, all value `*1`) remains for Player 2 to claim!',
        },
        directExplanation:
          'Under `Treblecross(r) = g_.007(r + 2)`, empty `1×6` maps to `g_.007(8) = 0` (P-position), because opening at `0/1/2` always leaves a single winning `*1` segment on the opposite side.',
        discoveredTakeaway: 'Empty `1×6` (`r = 6`, `.007(8) = 0`) is the first nontrivial P-strip; `1×5` (`*2`) and `1×7` (`*3`) are both N-positions!',
      },
    },
    {
      id: 'tc-s4',
      title: '4. Mirror-Win on the 7-Square Strip',
      body: 'Face `[·, ·, ·, ·, ·, ·, ·]` (7 squares). Notice only one opening square leaves symmetric `*1 ⊕ *1 = *0` components.',
      preset: { cells: ['.', '.', '.', '.', '.', '.', '.'] },
      requireOptimalMove: true,
      taskPrompt: 'Place the unique winning opening X on the 7-square Treblecross strip!',
      targetHint: 'Look at the dead-center square (index 3), which balances `{0}` and `{6}`!',
      socratic: {
        question: 'Click the winning square on the 7-strip.',
        correctExplanation:
          'Index `3` (`center`) splits `[0..6]` into twin safe points `[0]` and `[6]` (`*1 ⊕ *1 = *0`). Whichever endpoint your opponent picks, you mirror the other to win!',
        followUp: {
          prompt: 'That opening breaks left-right symmetry and leaves a non-zero nimber! On a 7-strip `[0, 1, 2, 3, 4, 5, 6]`, which square sits dead in the middle?',
          options: ['Index 2', 'Index 3'],
          correctIndex: 1,
          correctFeedback: 'Click the dead-center square `#3` on the strip!',
        },
        directExplanation:
          'Playing center index `3` on `1×7` leaves `[0]` and `[6]` symmetric (`*0`), winning by copycat or capturing any trap into `XXX`.',
        discoveredTakeaway: 'Center-mirroring wins `1×7` (`X` at `#3`, then copy `#0 ↔ #6`) without any lookup table!',
      },
    },
  ],

  'rims-and-rayles': [
    {
      id: 'rr-s1',
      title: '1. Planar Curves Partition Dots Into Heaps',
      body: 'In Rayles (and Rims), each closed loop passing through 1 or 2 dots (Rayles) splits remaining unvisited dots into INSIDE vs. OUTSIDE regions.',
      preset: { heaps: [5, 4] },
      socratic: {
        question: 'By the Jordan Curve Theorem, once you draw a closed loop dividing dots Inside vs. Outside (with future crossings banned), what happens to dots inside vs. outside?',
        options: [
          'They become two completely independent heaps',
          'Dots outside the loop are immediately eliminated',
          'Loops create cycles in C.A.B. Smith graphs',
        ],
        correctIndex: 0,
        correctExplanation:
          'A non-intersecting curve partitions unvisited regions into independent interior/exterior components — mapping Rayles directly onto Octal `.77` and Rims onto Nim!',
        followUp: {
          prompt: 'In Rims, a loop can pass through ANY number ≥ 1 of dots in one region (leaving 1 region, or splitting? Actually Rims reduces directly to taking 1..k from Nim heaps!). In Rayles, loops pass through how many adjacent dots?',
          options: ['Up to 7 dots', '1 or 2 adjacent dots'],
          correctIndex: 1,
          correctFeedback: 'Taking 1 or 2 dots and partitioning the ring matches Kayles (`.77`) identically!',
        },
        directExplanation:
          'Because non-crossing closed curves partition dots across inside/outside boundaries, Rims ≡ Nim and Rayles ≡ Kayles (`.77`).',
        discoveredTakeaway: 'Topological loops partition plane dots identically to linear pin rows: Rims = Nim, Rayles = `.77`!',
      },
    },
    {
      id: 'rr-s2',
      title: '2. Zeroing `[4, 4]` vs `[5, 4]`',
      body: 'Look at `[4, 4]` in Rayles vs. `[5, 4]`. Compute with Kayles `.77` values: `g(4) = *1`, `g(5) = *4`.',
      preset: { heaps: [4, 4] },
      socratic: {
        question: 'On `[4, 4]`, why does Player 2 always win even though `4` alone is non-zero (`g(4) = 1`)?',
        options: [
          '`g(4) = 0`',
          'In Rayles you can take from both regions at once',
          'Two identical regions always cancel',
        ],
        correctIndex: 2,
        correctExplanation:
          'Equal independent regions ALWAYS sum to `*0` under normal play by Tweedledum–Tweedledee pairing!',
        followUp: {
          prompt: 'In two identical 4-dot regions `[4, 4]`, if Player 1 encloses 2 dots inside one region, how can Player 2 stay completely even?',
          options: ['Leave it alone', 'Make the EXACT same enclosure inside the other 4-dot region!'],
          correctIndex: 1,
          correctFeedback: 'Mirroring equal regions guarantees `*0` (`P`-position win)!',
        },
        directExplanation:
          'Twin components `[k, k]` sum to `*0` in any impartial disjoint game.',
        discoveredTakeaway: '`[5, 4]` has `g(5) ⊕ g(4) = 4 ⊕ 1 = 5 ≠ 0`, so matching `[4, 4]` wins immediately!',
      },
    },
    {
      id: 'rr-s3',
      title: '3. Checkpoint: Rims vs. Rayles Nimbers',
      body: 'Test whether `[2, 5]` behaves differently in Rims (Nim) vs. Rayles (Kayles).',
      preset: { heaps: [5, 4] },
      socratic: {
        question: 'In `[5, 4]`: in RIMS (Nim) you clear 1 dot off `5` (`5 → 4`). What happens in RAYLES (`.77`, where `g(4)=1`, `g(5)=4`) if you instead knock 1 dot out of the MIDDLE of `5` (`→ [2, 2]`)?',
        options: [
          'Removing middle splits always win in Kayles',
          '`[2, 2, 4]` gives `g(2) ⊕ g(2) ⊕ g(4) = 2 ⊕ 2 ⊕ 1 = *1 ≠ 0`',
          'Both moves leave `*0`',
        ],
        correctIndex: 1,
        correctExplanation:
          '`[2, 2]` cancels with ITSELF (`*0`), leaving the remaining `4`-region (`*1`) unmatched for your opponent to win!',
        followUp: {
          prompt: 'Since `[2, 2, 4]` leaves `[2, 2]` (`0`) plus `[4]` (`g(4)=1`), what is the Nim-sum of `0 ⊕ 1`?',
          options: ['`0`', '`*1 ≠ 0`'],
          correctIndex: 1,
          correctFeedback: 'That proves why `5 → [2, 2]` loses on `[5, 4]`: ONLY `5 → 4` leaves `[4, 4]` (`*0`)!',
        },
        directExplanation:
          'Because `g_.77(5) = 4` (requiring `g=1` to match `g(4)=1`), only knocking 1 end pin (`5 → 4`) hits `*0` (`g(4) = 1`), whereas `[2,2]` hits `0⊕0 = 0`!',
        discoveredTakeaway: 'Never confuse `[2, 2]` (`*0`) with `4` (`*1`)! On `[5, 4]`, drop `5 → 4` rather than splitting.',
      },
    },
    {
      id: 'rr-s4',
      title: '4. Leave `[4, 4]` on `[5, 4]`',
      body: 'You checked `[5, 4]` carefully in Step 3 (`g(5) = *4`, `g(4) = *1`). Now demonstrate the unique winning Rayles move on `[5, 4]`!',
      preset: { heaps: [5, 4] },
      requireOptimalMove: true,
      taskPrompt: 'Make the unique winning Rayles move on `[5, 4]` leaving Nim-sum `*0`!',
      targetHint: 'Remove `1` dot from an END of the `5`-dot region (`5 → 4`) so twin `[4, 4]` remains!',
      socratic: {
        question: 'Play the optimal Rayles move on `[5, 4]`.',
        correctExplanation:
          'Trimming 1 end dot off `5` leaves `[4, 4]` (`g(4) ⊕ g(4) = 1 ⊕ 1 = *0`) — mirror everything the AI does in the twin 4-dot region to win!',
        followUp: {
          prompt: 'Remember Step 3: splitting `[5] → [2, 2]` left `*1`, and clearing `5` leaves `[4]` (`*1`)! Which move turns `[5, 4]` into symmetric `[4, 4]`?',
          options: ['Knock `1` end pin off Heap #1', 'Take 2 from Heap #2'],
          correctIndex: 0,
          correctFeedback: 'Click pin #1 (or #5) of the 5-dot heap to trim it down to `[4, 4]`!',
        },
        directExplanation:
          'On `[5, 4]` in Rayles (`.77`), `5 → 4` (`1` end pin) is the unique move reaching `*0` (`[4, 4]`).',
        discoveredTakeaway: 'Look for `[k, k]` symmetries FIRST before splitting into asymmetric subheaps!',
      },
    },
  ],

  'octal-games': [
    {
      id: 'oc-s1',
      title: '1. Translating Bitmasks Into Legal Moves',
      body: 'In Guy & Smith’s Octal notation `.d₁d₂d₃…`, digit `d_k` (in position `k = 1, 2, …`) controls what remains after taking `k` counters: `bit 1 (+1) = 0 piles`, `bit 2 (+2) = 1 pile`, `bit 4 (+4) = 2 piles`.',
      preset: { heaps: [9], octalCode: '.6' },
      socratic: {
        question: 'Look at `.6` (Officers) and `.33`: what does `.6` permit when removing 1 counter, and what does `.33` permit when removing 1 or 2 counters?',
        options: [
          '`.33` forces splitting into 3 piles',
          '`.6` (`6 = 2 + 4`)',
          '`.6` lets you remove 6 counters at once',
        ],
        correctIndex: 1,
        correctExplanation:
          'Position `1` has digit `6 = 2 + 4` (leave 1 or 2 piles — impossible on heap `1`!), while `.33` only sets bits `1 + 2 = 3` (ordinary Subtraction `{1, 2}` with no splits)!',
        followUp: {
          prompt: 'Which bits sum to `6` using weights `{1 (0 piles), 2 (1 pile), 4 (2 piles)}`?',
          options: ['`2 + 4`', '`1 + 4`'],
          correctIndex: 0,
          correctFeedback: 'Because bit `1` (`0` piles) is missing in `6 = 2+4`, taking the last counter of a `1`-heap is ILLEGAL in Officers (`.6`)!',
        },
        directExplanation:
          'Octal bits add `1 (0 piles) + 2 (1 pile) + 4 (2 piles)`: so `.6` allows `1` or `2` piles after taking 1 (`g(1)=0`), while `.33` is Subtraction `{1, 2}`.',
        discoveredTakeaway: 'Octal Bitmask: `1 = empty`, `2 = shrink`, `4 = split`; check CGT Lab Tab 2 to explore any octal code!',
      },
    },
    {
      id: 'oc-s2',
      title: '2. Tracing Officers `.6` From `n = 0..8`',
      body: 'Compute Officers (`.6`) step by step: `g(0)=0, g(1)=0`. Now trace `2` (shrinks to `1` → `*0`), `3` (shrinks to `2` or splits `1+1`), up to `n = 8`.',
      preset: { heaps: [11], octalCode: '.6' },
      socratic: {
        question: 'In Officers (`.6`), check `g(2)=1, g(3)=2`. What does `n = 4` reach: `3 (*2)` or `1+2 (0⊕1 = *1)` — why is `g(4) = *0`?!',
        options: [
          'Every move from `4` reaches ONLY `*2` (`[3]`) or `*1` (`[1, 2]`), missing `*0`',
          '`4` splits to `2+2` in `.6` (impossible: `4−1 = 3`!)',
          '`g_.6(4) = *3`',
        ],
        correctIndex: 0,
        correctExplanation:
          'When taking `1` counter from `4`, the remaining sum is `4 − 1 = 3` (`[3]` = `*2` or `[1, 2]` = `*1`). Since `0` is unreachable, `g_.6(4) = 0`!',
        followUp: {
          prompt: 'When you take `1` from `4` in Officers (`.6`), what do the remaining piles sum to? Can you get `[2, 2]` (`sum = 4`)?',
          options: ['They sum to `4 − 1 = 3`', 'They sum to `4`'],
          correctIndex: 0,
          correctFeedback: 'Always remember to subtract `1` first! From `3` remaining counters, no move reaches `*0`, so `g(4) = 0`!',
        },
        directExplanation:
          'From `4` in `.6`, `4−1=3` yields `[3] (*2)` or `[1,2] (*1)`, forcing `g_.6(4) = 0`. Full sequence starts `[0,0,1,2,0,1,2,3,1,2,3,4,0]`.',
        discoveredTakeaway: 'Always subtract `k` BEFORE counting remaining partition sums `a + b = n − k`!',
      },
    },
    {
      id: 'oc-s3',
      title: '3. Checkpoint: Periodicity & Preperiods in Octals',
      body: 'Why is solving an octal game up to `n = 120` in CGT Lab so insightful?',
      preset: { heaps: [9], octalCode: '.6' },
      socratic: {
        question: 'What does it mean when CGT Lab detects `Preperiod = 72, Period = 12` (Kayles) or `Preperiod = 53, Period = 26` (Officers `.6`)?',
        options: [
          'The game always ends in `period` turns',
          'All heaps smaller than `period` are `0`',
          'Once `n ≥ preperiod`, `g(n + period) = g(n)` repeats identically forever',
        ],
        correctIndex: 2,
        correctExplanation:
          'Periodicity proves the finite table (`0 .. preperiod + period`) determines optimal moves for arbitrary million-pin heaps instantly!',
        followUp: {
          prompt: 'If `g(n)` repeats every `P` steps once `n ≥ N₀`, how can you find `g(10,000,005)` without a computer?',
          options: ['Reduce `(10,000,005 − N₀) mod P` and look up `g(N₀ + remainder)`!', 'Compute 10 million `mex` entries'],
          correctIndex: 0,
          correctFeedback: 'Exact arithmetic mod Period solves astronomical heap sizes in seconds!',
        },
        directExplanation:
          'After `preperiod`, `g(n)` cycles endlessly every `period` entries, reducing all large `n` via modular arithmetic.',
        discoveredTakeaway: 'Once Guy–Smith periodicity locks in (`n ≥ preperiod`), `g(n)` is O(1) via `mod period`!',
      },
    },
    {
      id: 'oc-s4',
      title: '4. Find the Winning Split on `8` in Officers (`.6`)',
      body: 'Using `g_.6(0..8) = [0, 0, 1, 2, 0, 1, 2, 3, 1]`, inspect Heap `8` (`g = *1`). Split `8` into two piles summing to `7` whose nimbers cancel to `*0`!',
      preset: { heaps: [8], octalCode: '.6' },
      requireOptimalMove: true,
      taskPrompt: 'Make the winning split on Heap `8` under `.6` leaving `*0`!',
      targetHint: 'Check `a + b = 7` with `g_.6(1..6) = [0, 1, 2, 0, 1, 2]`: which pair gives `g(a) = g(b)`?',
      socratic: {
        question: 'Split Heap `8` optimally under Officers (`.6`).',
        correctExplanation:
          'Splitting `8 → 2 + 5` gives `g(2) ⊕ g(5) = 1 ⊕ 1 = *0`! (Whereas `[7]` gives `*3`, `[1,6]` gives `0⊕2=2`, and `[3,4]` gives `2⊕0=2`!)',
        followUp: {
          prompt: 'Using `g_.6(1..6) = [0, 1, 2, 0, 1, 2]`, compare `[1, 6]` (`0⊕2=2`), `[2, 5]` (`1⊕1=0`!), `[3, 4]` (`2⊕0=2`), and `[7]` (`3`). Which leaves `*0`?',
          options: ['Take 1 end pin (`[7]`)', 'Split `8 → 2 + 5`!'],
          correctIndex: 1,
          correctFeedback: 'Since BOTH `2` and `5` carry nimber `*1` in `.6`, `8 → [2, 5]` leaves `*0`!',
        },
        directExplanation:
          'Because `g_.6(2) = *1` and `g_.6(5) = *1`, splitting `8 → 2 + 5` is the unique winning `.6` move leaving `*0`.',
        discoveredTakeaway: 'Use `g_.6` table `[0,0,1,2,0,1,2,3,1…]`: matching `g(a) = g(b)` finds winning splits at a glance!',
      },
    },
  ],

  'green-hackenbush': [
    {
      id: 'gh-s1',
      title: '1. Pruning Trees With the Colon Principle',
      body: 'In Green Hackenbush, EVERY edge is impartial (chopped by either player). Any stalk of `h` single edges behaves like Nim heap `*h`. Examine how branches join at a vertex!',
      preset: { presetId: 'trees' },
      socratic: {
        question: 'If a trunk splits at vertex `a` into two twigs of length `1` (`*1` and `*1` above `a`), what single equivalent stalk above `a` replaces BOTH twigs under the Colon Principle?',
        options: [
          'A stalk of length `1 + 1 = 2` (`*2`)',
          'Length `max(1, 1) = 1` (`*1`)',
          'A single twig of length `1 ⊕ 1 = 0`',
        ],
        correctIndex: 2,
        correctExplanation:
          'By Conway’s Colon Principle, replace branches `b₁, b₂, …` meeting at any node by a single twig of length `b₁ ⊕ b₂ ⊕ …`! Two 1-twigs satisfy `1 ⊕ 1 = 0`, leaving ONLY the base trunk (`1`)!',
        followUp: {
          prompt: 'Check the simplest tree at Tree 1 (`1`-trunk topped by TWO `1`-twigs): if you chop the trunk, you leave 0; chopping a twig leaves 1 trunk + 1 twig (= stalk of length `2`!). What is `mex` of reaching `*0` and `*2`?',
          options: ['`*3`', '`*1`'],
          correctIndex: 1,
          correctFeedback: 'Colon Principle turns tree evaluation into instant bottom-up `1 + (child₁ ⊕ child₂ ⊕ …)` arithmetic!',
        },
        directExplanation:
          'Conway’s Colon Principle: replace subtrees `G₁, G₂,…` above node `v` by a single twig `g₁ ⊕ g₂ ⊕ …`, then add `+1` down through `v`’s stem!',
        discoveredTakeaway: 'Colon Principle (Trees): subtree at vertex `v` above trunk = `(branch₁ ⊕ branch₂ ⊕ …)`!',
      },
    },
    {
      id: 'gh-s2',
      title: '2. Collapsing Cycles With Conway’s Fusion Principle',
      body: 'Inspect `Odd & Even Cycles (Fusion)`: a 3-edge Green Triangle on the left and a 4-edge Green Square on the right.',
      preset: { presetId: 'fusion-cycles' },
      socratic: {
        question: 'Conway’s Fusion Principle lets you contract ANY cycle of vertices into one single vertex (leaving `1` self-loop = `*1` if the cycle is ODD, and `0` self-loops if EVEN!). What is `Triangle + Square` equal to?',
        options: [
          'Both equal `*0`',
          'Triangle = `*1` (3 edges = odd → 1 loop!), Square = `*0` (4 edges = even → 0 loops!), total = `*1 ⊕ *0 = *1`!',
          'Triangle = `*3`, Square = `*4`, total = `*7`',
        ],
        correctIndex: 1,
        correctExplanation:
          'Even cycles contract to empty (`*0`), while odd cycles leave 1 uncancelled self-loop (`*1`) because cycle edges pair off except for the odd parity remainder.',
        followUp: {
          prompt: 'Test the 3-edge grounded triangle alone: chopping a side leg leaves a 2-stalk (`*2`), while chopping the top crossbar (`t1–t2`) leaves two separate 1-edges (`*1 ⊕ *1 = *0`) — so `mex{0, 2} = *1`. What does chopping ANY 1 edge of the 4-square reach?',
          options: ['A `*0` position', 'A 3-edge path anchored at both ends'],
          correctIndex: 1,
          correctFeedback: 'Every chop on a 4-square splits into lengths whose XOR is odd (`3` or `1⊕2=3`), missing `*0` — proving Even Cycle = `*0`!',
        },
        directExplanation:
          'Fusion Principle fuses 3-triangle → 1 loop (`*1`) and 4-square → 0 loops (`*0`), so Triangle + Square = `*1`.',
        discoveredTakeaway: 'Fusion Principle (Cycles): contract any cycle; ODD cycle leaves 1 self-loop (`*1`), EVEN leaves `0`!',
      },
    },
    {
      id: 'gh-s3',
      title: '3. Checkpoint: Computing `Three Green Trees` Nimber',
      body: 'Apply the Colon Principle + Fusion Principle together on `Three Green Trees`: Tree 1 (Y-fork: trunk + 2 twigs), Tree 2 (bamboo of height 3), Tree 3 (trunk + triangle!).',
      preset: { presetId: 'trees' },
      socratic: {
        question: 'Combine Tree 1 (`1`), Tree 2 (`3`), and Tree 3 (a `1`-trunk supporting a `3`-triangle `*1` above it → `1 + 1 = *2`!). What is `1 ⊕ 3 ⊕ 2`?',
        options: ['`*0`', '`*6`', '`*1`'],
        correctIndex: 0,
        correctExplanation:
          'Tree 1 = `1 + (1⊕1) = 1`; Tree 2 = `3`; Tree 3 = `1`-trunk + fused triangle (`*1`) = `2`! And `1 ⊕ 3 ⊕ 2 = 0`!',
        followUp: {
          prompt: 'Look at Tree 3: a `1`-edge trunk raises a fused `1`-loop triangle one step above the ground! Just like raising a `1`-twig on a `1`-trunk gives `1 + 1 = 2`, what is Tree 3’s value?',
          options: ['`*1`', '`*2`'],
          correctIndex: 1,
          correctFeedback: 'Raising `*1` atop a trunk adds 1 (`→ *2`), balancing Tree 1 (`*1`) and Tree 2 (`*3`) to `*0`!',
        },
        directExplanation:
          'By Colon + Fusion: Tree 1 = `*1`, Tree 2 = `*3`, Tree 3 = `*2`, summing to `1 ⊕ 3 ⊕ 2 = *0`.',
        discoveredTakeaway: 'Any Green graph reduces in linear time: fuse all cycles first, then apply Colon XOR bottom-up!',
      },
    },
    {
      id: 'gh-lollypop',
      title: '4. Combining Fusion & Colon: Elevated Cycles',
      body: 'What if an odd cycle does NOT sit directly on the ground, but perches atop a 1-edge Green stem `g–a` (a "lollipop": stem `g–a` + odd triangle `a–b–c–a`)?\n\nThe Fusion Principle collapses the odd triangle AT vertex `a` into a `1`-edge petal `p` attached to `a` (on top of stem `g–a`) — NOT down onto the ground!',
      preset: GH_LOLLIPOP_ODD_PRESET,
      socratic: {
        question: 'Because fusing the odd triangle leaves a `1`-edge petal attached AT `a` (atop stem `g–a`), what is the total Green Hackenbush nimber `*n` of this lollipop?',
        numeric: { answer: 2, unit: 'nimber (*n)' },
        correctExplanation:
          'A `1`-edge petal `*1` attached to `a` atop a `1`-edge stem reduces by the Colon Principle to a straight stalk of length `1 + 1 = 2`, giving `*2` (NOT `1 ⊕ 1 = *0`)! Contrast a stem `g–a` topped by an even 4-cycle: the even cycle fuses away (`0` edges at `a`), leaving only the `1`-edge stem `*1`.',
        followUp: {
          prompt: 'After Conway’s Fusion Principle collapses the odd `3`-cycle attached at `a` (even though `a` is above the ground!), what remains attached at `a`?',
          options: ['Nothing (`0`, the triangle vanishes completely)', 'A `*1` petal attached at `a`'],
          correctIndex: 1,
          correctFeedback: 'That `*1` petal sits atop stem `g–a`, so Colon Principle raises `1` (`*1`) to `1 + 1 = 2` (`*2`)!',
        },
        directExplanation:
          'Fusion preserves the attachment vertex `a`: the odd 3-cycle collapses to a 1-edge loop at `a`, turning `g–a` + petal into a 2-edge stalk `*2` (whereas an even cycle atop `g–a` gives `*1`).',
        discoveredTakeaway: 'Fuse cycles onto their local attachment vertex, then raise nimbers down any supporting stem (`*1` on 1-stem → `*2`).',
      },
    },
    {
      id: 'gh-s4',
      title: '5. Collapse `Triangle + Square` to `*0`',
      body: 'Apply the Fusion Principle live on `Odd & Even Cycles (Fusion)`: Triangle (`*1`) + Square (`*0`) = `*1`!',
      preset: { presetId: 'fusion-cycles' },
      requireOptimalMove: true,
      taskPrompt: 'Chop the edge that destroys the odd Triangle’s `*1` advantage and leaves `*0`!',
      targetHint: 'Look at the Triangle on the left (`f1, f2, f3`): which SINGLE edge of the triangle drops `*1` to `*0`?',
      socratic: {
        question: 'Chop a winning Green edge.',
        correctExplanation:
          'Chopping the top crossbar `t1–t2` (`f2`) of the Triangle leaves TWO separate grounded 1-twigs (`*1 ⊕ *1 = *0`) alongside the `*0` Square (`total = *0`)!',
        followUp: {
          prompt: 'That left a non-zero nimber! Remember chopping a grounded LEG (`f1` or `f3`) leaves a `2`-edge bent stalk (`*2`), which fails against the Square (`*0`)! What edge splits the Triangle into TWO separate `1`-twigs (`*1 ⊕ *1 = *0`)?',
          options: ['The top horizontal edge', 'Either ground leg'],
          correctIndex: 0,
          correctFeedback: 'Chopping `t1–t2` leaves two unlinked ground twigs (`*1 ⊕ *1 = *0`)!',
        },
        directExplanation:
          'Only chopping the top horizontal bridge `t1–t2` breaks the Triangle into twin grounded 1-twigs (`*1 ⊕ *1 = *0`)!',
        discoveredTakeaway: 'Break an odd grounded cycle at the edge OPPOSITE the ground so both grounded legs cancel (`*1 ⊕ *1 = *0`)!',
      },
    },
  ],

  'hackenbush-hotchpotch': [
    {
      id: 'hh-s1',
      title: '1. Stalks Mixing Color and Green',
      body: 'Hotchpotch mixes Blue (Left), Red (Right), and Green (both players!) edges. Examine Stalk 1 (`g1–a` Blue + `a–b` Green) and Stalk 3 (`g3–f` Red + `f–h` Green).',
      preset: { presetId: 'jungle' },
      socratic: {
        question: 'First evaluate Stalk 1 (`B` at base, `G` on top): Left chops `G → +1` (or `B → 0`, dominated); Right can ONLY chop `G → +1`! What is `{+1 | +1}`, and what about its mirror Red–Green Stalk 3?',
        options: [
          'Stalk 1 (`B–G`) = `1 + *`, and Stalk 3 (`R–G`) = `−1 + *`',
          'Stalk 1 = `+1/2`, Stalk 3 = `−1/2`',
          'Both equal `0` separately',
        ],
        correctIndex: 0,
        correctExplanation:
          'Cutting the Green petal atop `B` leaves `+1` for BOTH players (`{1 | 1} = 1 + *`), and cutting the Green petal atop `R` leaves `−1` (`−1 + *`). Their sum `(1+*) + (−1+*)` cancels BOTH the integer and the `*` to `0`!',
        followUp: {
          prompt: 'If EITHER Left or Right chops the top Green edge of `B–G`, what single edge remains on the ground?',
          options: ['One grounded Blue edge', 'Nothing (`0`)'],
          correctIndex: 0,
          correctFeedback: '`{1 | 1}` is simply shifted Star `1 + *`, which cancels `R–G = −1 + *` cleanly to `0`!',
        },
        directExplanation:
          'Because `B–G = 1 + *` and `R–G = −1 + *`, the outside two stalks in the Jungle cancel identically to `0`!',
        discoveredTakeaway: '`B–G = 1 + *` and `R–G = −1 + *`; opposite colored-base flowers cancel integer AND star parity!',
      },
    },
    {
      id: 'hh-s2',
      title: '2. Now Evaluate the Center Green-Rooted Fork!',
      body: 'Focus on the middle stalk (`g2–c` Green base, branching into `c–d` Blue and `c–e` Red). Remember `j1+j2` and `j6+j7` already canceled to `0`!\n\nRecall the infinitesimal notation `↑ = {0 | *}` (“up”: a Left advantage smaller than every positive number), while its mirror negative `−↑ = {* | 0}` belongs symmetrically to Right.',
      preset: { presetId: 'jungle' },
      socratic: {
        question: 'Consider the middle `G`-base topped by Blue (`c–d`) and Red (`c–e`). When Left chops `G` (`→ 0`) vs Blue (`→ G–R`), and Right chops `G` (`→ 0`) vs Red (`→ G–B`), what happens to the branch cuts?',
        options: [
          'Middle stalk = `±1`',
          'Middle stalk = `+1`',
          'Chopping your own colored branch leaves `G–R = −↑ < 0` (worse for Left than `0`!) or `G–B = ↑ > 0`',
        ],
        correctIndex: 2,
        correctExplanation:
          'Since `G–R = {0 | *, 0} = −↑ < 0` is strictly worse for Left than `0` (and `G–B = ↑ > 0` hurts Right), chopping the base `G → 0` dominates both branch cuts, yielding `{0 | 0} = *`!',
        followUp: {
          prompt: 'Look closely at what Left leaves if Left cuts Blue branch `c–d` (`G` base + `R` top): is `G–R` better or worse for Left than `0` (chopping the `G` base)?',
          options: ['Worse', 'Better (`> 0`)'],
          correctIndex: 0,
          correctFeedback: 'Cutting your own Blue branch atop `G` just leaves `G–R = −↑ < 0`! Chopping `G → 0` dominates it completely!',
        },
        directExplanation:
          'Because `G–R = −↑ < 0` and `G–B = ↑ > 0`, cutting your own upper colored branch is strictly dominated by chopping `G → 0`, leaving Center = `*` and total Jungle = `*`.',
        discoveredTakeaway: '`G–B = {0, * | 0} = ↑`,   `G–R = −↑`; in Hotchpotch, never prune your own branch off a Green base (`< 0`)!',
      },
    },
    {
      id: 'hh-s3',
      title: '3. Checkpoint: Mixing Green Bases With Colored Twigs',
      body: 'Verify the exact distinction between `B–G` (Blue bottom, Green top) and `G–B` (Green bottom, Blue top). Also write **`↓ = −↑`** (“down”) for the negative mirror stalk `G–R = {* | 0}`.',
      preset: { presetId: 'jungle' },
      socratic: {
        question: 'Compare `B–G` (Blue base, Green tip) with `G–B` (Green base, Blue tip). Which one equals `1 + *`, and which equals `↑ + *` (`{0, * | 0}`)?',
        options: [
          'Both equal `*`',
          '`B–G = {1 | 1} = 1 + *`',
          '`B–G` = `↑`, `G–B` = `1 + *`',
        ],
        correctIndex: 1,
        correctExplanation:
          'In `G–B`, Left chops `B → G = *` (or `G → 0`) while Right only chops `G → 0`, giving `{0, * | 0} = ↑ + *` (`↑*` in Winning Ways shorthand — Left wins regardless of who starts!).',
        followUp: {
          prompt: 'In `G–B` (Green at ground, Blue on top), what happens when Left chops the top Blue edge?',
          options: ['A single Green edge `*` remains', '`+1` remains'],
          correctIndex: 0,
          correctFeedback: 'A Green trunk supports Blue (`↑*`), whereas a Blue trunk supports Green (`1 + *`)!',
        },
        directExplanation:
          '`B–G = {1 | 1} = 1 + *`, whereas `G–B = {0, * | 0} = ↑*` (since Left cutting Blue leaves `G = *`).',
        discoveredTakeaway: '`B` base + `G` tip = `1 + *`;  `G` base + `B` tip = `{0, * | 0} = ↑*` (only Right loses moving to `0`!).',
      },
    },
    {
      id: 'hh-up-compare',
      title: '4. How Tiny Is Up? Comparing `↑` Against `1/64` and `↓`',
      body: 'How big is `↑ = {0 | *}`? Left wins moving first OR second (`↑ > 0`), yet Right can threaten `*`, pinning `↑` smaller than EVERY positive number `1/2^k` — even `1/64`!',
      preset: { presetId: 'jungle' },
      socratic: {
        question: 'Which ordering correctly compares `↑`, multiple copies `n·↑`, `↓`, and `1/64`?',
        options: [
          '`↑ = 1/2`, so two copies already equal `1`',
          '`100·↑` overtakes small fractions like `1/64`',
          'Always `0 < n·↑ < 1/64`, and `↑ + ↓ = 0`',
        ],
        correctIndex: 2,
        correctExplanation:
          '`↑` is a true **infinitesimal**: `↑ > 0`, `↑ + ↓ = 0` (mirror symmetry), and even `100·↑ < 1/64`! No finite number of ups can ever reach any positive dyadic fraction `1/2^k`.',
        followUp: {
          prompt: 'Since `↓ = −↑` is the exact color-mirror of `↑` (`G–R` vs `G–B`), who wins `↑ + ↓` moving second?',
          options: ['The second player (`↑ + ↓ = 0`)', 'Right wins because `↓` has a Red top'],
          correctIndex: 0,
          correctFeedback: '`↓` is literally `−↑`, so `↑ + ↓ = 0`, while every `n·↑` remains strictly between `0` and `1/64`!',
        },
        directExplanation:
          '`↑` is strictly positive (`↑ > 0`) yet infinitesimal (`n·↑ < 1/2^k` for every positive integer `n` and `k`), and mirrors cleanly with `↓ = −↑` so `↑ + ↓ = 0`.',
        discoveredTakeaway: '`0 < n·↑ ≪ 1/2^k` for all `n, k` (infinitesimal), and opposite infinitesimals cancel (`↑ + ↓ = 0`).',
      },
    },
    {
      id: 'hh-s4',
      title: '5. Find Left’s Winning Chop in the Jungle',
      body: 'The Jungle totals `*` (`*`), so Left moving first wins! Yet TWO legal Left chops actually LOSE! Inspect before chopping.',
      preset: { presetId: 'jungle' },
      requireOptimalMove: true,
      taskPrompt: 'Play a winning Blue or Green chop in the Hotchpotch Jungle leaving `0`!',
      targetHint: 'Look at our analysis in Steps 1–2: chopping `j1` (Blue base) leaves `−1` (`R` wins!), and chopping `j4` (upper Blue `c–d`) leaves `↓*` (`R` wins!). Chop any GREEN edge instead!',
      socratic: {
        question: 'Chop a winning edge in the Jungle.',
        correctExplanation:
          'Chopping ANY Green edge (`j2` atop Stalk 1, `j3` base of Center, or `j7` atop Stalk 3) drops the remaining graph to value `0` (winning P-position)!',
        followUp: {
          prompt: 'Whoa — that chop lost! Look: you cut a BLUE edge (`j1` or `j4`), which left `−1` or `↓*`! Which color edge eliminates `*` cleanly to leave `0`?',
          options: ['Only the center Blue edge `j4`', 'Any of the three GREEN edges'],
          correctIndex: 1,
          correctFeedback: 'Every Green edge removes one `*` (leaving `0`), whereas both Blue chops lose!',
        },
        directExplanation:
          'Jungle = `*`: chopping any Green edge (`j2, j3, j7`) leaves `0` (win), whereas chopping `j1` leaves `−1` and chopping `j4` leaves `↓*` (both lose).',
        discoveredTakeaway: 'When a Hotchpotch sum evaluates to `*`, clear a `*`-carrying Green edge rather than surrendering a colored anchor!',
      },
    },
  ],

  'wythoffs-nim': [
    {
      id: 'wy-s1',
      title: '1. From Queen Coordinates to Cold P-Pairs',
      body: 'In Wythoff’s Nim, sliding the Queen West (left), South (down), or SW (diagonal) reduces `(r, c)`. Because diagonal moves shrink BOTH coordinates equally, equal pairs `(k, k)` are NO LONGER P-positions!',
      preset: { queen: { r: 5, c: 5 } },
      socratic: {
        question: 'Why does `(1, 1)` lose immediately for Player 2? Now check `(1, 2)` and `(2, 1)`: from `(1, 2)`, can ANY move reach `(0, 0)` in 1 turn?',
        options: [
          '`(2, 2)` is the first P-position',
          'No! Moves from `(1, 2)` hit `(0, 2)`, `(1, 1)`, `(1, 0)`, or `(0, 1)`',
          '`(1, 2)` moves SW straight to `(0, 0)`',
        ],
        correctIndex: 1,
        correctExplanation:
          'Since `(1, 2)` cannot reach `(0, 0)` and every single move out of `(1, 2)` lands on row 0, col 0, or diagonal `r = c` (`(1, 1)`), Player 2 always reaches `(0, 0)` next turn!',
        followUp: {
          prompt: 'Can a Queen move diagonally from `(1, 2)` to `(0, 0)` in a single straight diagonal step?',
          options: ['Yes — diagonal reaches any corner', 'No — diagonal moves must subtract the EXACT SAME amount `d` from both `r` and `c`'],
          correctIndex: 1,
          correctFeedback: 'Every move from `(1, 2)` hands `(0, 2)`, `(0, 1)`, `(1, 1)`, or `(1, 0)` — and all 4 lose in 1 move to `(0, 0)`!',
        },
        followUpsByOption: {
          0: {
            prompt: 'From (2, 2), can a single diagonal Queen move jump directly to (0, 0)?',
            options: ['No — only unequal moves work', 'Yes — subtract 2 from both'],
            correctIndex: 1,
            correctFeedback: 'Because (2, 2) reaches (0, 0) in 1 diagonal move, (2, 2) is an N-position, not a P-position!',
          },
          2: {
            prompt: 'In Wythoff’s Nim, a diagonal step subtracts the SAME d from both coordinates. What does (1, 2) − (d, d) give for d = 1?',
            options: ['Gives (0, 0)', 'Gives (0, 1)'],
            correctIndex: 1,
            correctFeedback: 'Since 1 ≠ 2, no single diagonal step can zero both coordinates simultaneously!',
          },
        },
        directExplanation:
          'After `(0, 0)`, every move from `(1, 2)` or `(2, 1)` lands on row `0`, col `0`, or diagonal `r = c`, all 1-move wins to `(0, 0)`, establishing `(1, 2)` as P₁!',
        discoveredTakeaway: 'Diagonal equality allows `(k, k) → (0, 0)`, shifting P-positions to asymmetric Wythoff pairs: `(0,0), (1,2), (3,5), (4,7)…`!',
      },
    },
    {
      id: 'wy-s2',
      title: '2. Discovering the Mexican Construction (`a_n = mex`, `b_n = a_n + n`)',
      body: 'Generate every Wythoff P-pair `(a_n, b_n)` (with `a_n ≤ b_n`) recursively: why MUST `b_n − a_n = n` never repeat?!',
      preset: { queen: { r: 6, c: 4 } },
      socratic: {
        question: 'If two Cold pairs `(a, b)` and `(a′, b′)` ever shared the same difference `b − a = b′ − a′`, then a diagonal move could go from one P-pair straight to another P-pair (contradiction!). How do we build the `n`-th pair `(a_n, b_n)`?',
        options: [
          'Set `a_n = smallest positive integer not yet used`, and `b_n = a_n + n`',
          'Double each previous pair: `(1,2), (2,4), (4,8)`',
          'Use prime numbers only',
        ],
        correctIndex: 0,
        correctExplanation:
          'Picking `a_n = mex(previous a_i, b_i)` forbids row/col collisions, and `b_n = a_n + n` forbids diagonal collisions — producing Beatty pairs `⌊nφ⌋, ⌊nφ²⌋` where `φ = (1 + √5)/2`!',
        followUp: {
          prompt: 'In `(0,0), (1,2), (3,5)`: the integers `{0, 1, 2, 3, 5}` have been used as coordinates. What is the SMALLEST unused integer for `a_3`, and what is `b_3 = a_3 + 3`?',
          options: ['`a_3 = 5`, so `(5, 8)`', '`a_3 = 4`'],
          correctIndex: 1,
          correctFeedback: 'That greedy `mex` rule builds the entire Golden Ratio Wythoff sequence without square roots!',
        },
        directExplanation:
          '`a_n = mex{a_i, b_i : i < n}` and `b_n = a_n + n`, which equals `(⌊nφ⌋, ⌊nφ²⌋)` by Beatty’s Theorem (`1/φ + 1/φ² = 1`).',
        discoveredTakeaway: 'Beatty / Wythoff Formula: `a_n = ⌊nφ⌋, b_n = ⌊nφ²⌋ = a_n + n` (`0,0; 1,2; 3,5; 4,7; 6,10…`).',
      },
    },
    {
      id: 'wy-s3',
      title: '3. Checkpoint: Golden Ratio Beatty Identity',
      body: 'Connect Beatty’s Theorem (`1/α + 1/β = 1`) directly to Wythoff’s Nim.',
      preset: { queen: { r: 5, c: 5 } },
      socratic: {
        question: 'Why does EVERY positive integer appear EXACTLY ONCE among `{⌊nφ⌋}` and `{⌊nφ²⌋}`?',
        options: [
          'Because `φ` is rational',
          'Because only even integers appear in `b_n`',
          'Because `φ` is irrational and `1/φ + 1/φ² = 1` (since `φ² = φ + 1`), Beatty’s Theorem guarantees the two sequences partition ℕ!',
        ],
        correctIndex: 2,
        correctExplanation:
          'Dividing `φ + 1 = φ²` by `φ²` yields `1/φ + 1/φ² = 1` — the exact hypothesis of Beatty’s Complementary Sequences Theorem!',
        followUp: {
          prompt: 'Which quadratic equation defines the Golden Ratio `φ = (1 + √5)/2`?',
          options: ['`φ² = 2`', '`φ² = φ + 1`'],
          correctIndex: 1,
          correctFeedback: 'Dividing `φ² = φ + 1` by `φ²` gives Beatty’s `1/φ + 1/φ² = 1` immediately!',
        },
        directExplanation:
          '`φ² = φ + 1 ⇒ 1/φ + 1/φ² = 1`: Beatty’s Theorem implies every integer `≥ 1` occurs once as `a_n` or `b_n`.',
        postCheck: { prompt: 'What is b_4 = a_4 + 4 for the 4th Wythoff P-pair (6, b_4)?', numeric: { answer: 10 }, explanation: 'b_4 = a_4 + 4 = 6 + 4 = 10, matching (6, 10).' },
        discoveredTakeaway: 'Beatty + Golden Ratio: `1/φ + 1/φ² = 1` prevents any coordinate overlap among Wythoff P-positions!',
      },
    },
    {
      id: 'wy-s4',
      title: '4. Find the Unique Wythoff P-Move From `(6, 4)`',
      body: 'The Queen sits at `(6, 4)` (difference `6 − 4 = 2`). Can you adjust one coordinate (W/S) OR slide diagonally SW to land on one of `{ (1,2), (3,5), (4,7) }` (or symmetric flip)?',
      preset: { queen: { r: 6, c: 4 } },
      requireOptimalMove: true,
      taskPrompt: 'Move the Queen from `(6, 4)` onto the unique reachable Wythoff P-cell!',
      targetHint: 'Remember diagonal moves keep the difference `6 − 4 = 2` constant! Which P-pair `(b_n, a_n)` has difference `b_n − a_n = 2`?',
      socratic: {
        question: 'Click the Cold P-position square for `(6, 4)`.',
        correctExplanation:
          'Sliding diagonally SW by `1` keeps difference `2` and lands squarely on `(5, 3)` (symmetric partner of `(3, 5)`, `n = 2`)!',
        followUp: {
          prompt: 'That square is NOT a Wythoff P-pair! Check `(b_2, a_2) = (5, 3)`: its difference `5 − 3 = 2` matches `6 − 4 = 2`! How do you reach `(5, 3)` from `(6, 4)`?',
          options: ['Slide diagonally Southwest by 1 square `(6, 4) → (5, 3)`!', 'Move straight South to `(2, 4)`'],
          correctIndex: 0,
          correctFeedback: 'Equal-difference coordinates always link via diagonal SW! Click `(5, 3)`!',
        },
        directExplanation:
          'Because `6 − 4 = 2 = 5 − 3`, only the SW diagonal step `(6, 4) → (5, 3)` lands on a Wythoff Cold P-position.',
        discoveredTakeaway: 'Check THREE searches from `(b, a)`: same `a` → `(b_a, a)`? same `b`? or same diff `k = b − a` → `(b_k, a_k)`!',
      },
    },
  ],

  'hot-switches': [
    {
      id: 'hs-s1',
      title: '1. Reading Hot Switch Temperatures',
      body: 'On a disjunctive sum `{3 | −3} + {2 | −1} + {{4 | 0} | −2}`, each component moves only ONCE per turn. To choose wisely, measure its Mean `m` and Temperature `t`.',
      preset: { exprs: ['{3 | -3}', '{2 | -1}', '{{4 | 0} | -2}'] },
      socratic: {
        question: 'For a simple switch `{a | b}` (`a > b`), moving first grabs `a` instead of letting Right grab `b` — half that total spread `t = (a − b)/2` is its Temperature! Compare `{3 | −3}` (`t=3`) vs `{2 | −1}` (`t=3/2`). Which must you seize first?',
        options: [
          '`{2 | −1}` because Mean `(2 + (−1))/2 = +1/2 > 0`',
          'Move randomly between them',
          '`{3 | −3}` (`t = 3`)',
        ],
        correctIndex: 2,
        correctExplanation:
          'Even though `{2 | −1}` has a positive Mean (`+1/2`), `{3 | −3}` is HOTTER (`t = 3 > 1.5`) — letting Right grab `−3` costs 6 points!',
        followUp: {
          prompt: 'How many points total does Left gain by playing `{3 | −3}` first (`+3`) instead of letting Right take it (`−3`), versus doing the same on `{2 | −1}` (`+2` vs `−1`)?',
          options: ['6-point swing on `{3 | −3}` vs. 3-point swing on `{2 | −1}`!', '3-point swing on `{3 | −3}`'],
          correctIndex: 0,
          correctFeedback: 'Larger spread (`6 > 3`) means higher Temperature (`t = 3 > 1.5`) — always play hottest first!',
        },
        directExplanation:
          'Switch `{a | b}` has Mean `(a + b)/2` and Temperature `(a − b)/2`. High temperature (`t = 3`) dictates urgency regardless of Mean.',
        discoveredTakeaway: 'Thermography Rule (Ch. 6): always move inside a component attaining MAXIMUM Temperature `t`!',
      },
    },
    {
      id: 'hs-s2',
      title: '2. Why Winning Ways Thermographs Tilt Left & Right',
      body: 'Look at `{3 | −3} + {2 | −1} + {1 | −1}` and inspect its Thermograph chart (open CGT Lab Tab 1 if you’d like to test cooling!). Notice Winning Ways draws POSITIVE values on the LEFT (`+` Left, `−` Right).',
      preset: { exprs: ['{3 | -3}', '{2 | -1}', '{1 | -1}'] },
      socratic: {
        question: 'In a thermograph with vertical temperature `t` (bottom `t = 0` up to `t = top`), what happens to Left-wall `L(t)` and Right-wall `R(t)` as cooling tax `t` rises?',
        options: [
          'Cooling multiplies `a` and `b` by `t`',
          'Tax `t` cools `{a | b}` to `{a − t | b + t}`',
          'Both wall slopes diverge outward forever at 45°',
        ],
        correctIndex: 1,
        correctExplanation:
          'Charging `t` to whoever moves cools `{3 | −3} → {3−t | −3+t}`: both walls converge inward until meeting at Mean `0`, Height `t = 3`!',
        followUp: {
          prompt: 'If moving in `{3 | −3}` carries a penalty tax of `t = 1`, what do Left’s net score `3 − 1` and Right’s net score `−3 + 1` become?',
          options: ['Left gets `+2`, Right gets `−2`', '`+4` and `−4`'],
          correctIndex: 0,
          correctFeedback: 'Tax `t` shrinks `{a | b}` linearly to `{a − t | b + t}` until both walls freeze onto the Mean Mast at `t = (a−b)/2`!',
        },
        directExplanation:
          'Cooling `G` by tax `t` narrows switches at slope ±1 until `L(t) ≤ R(t)`, pinching onto the vertical Mean line above `t = Temp(G)`.',
        discoveredTakeaway: 'Thermograph height = Temperature `t`; vertical stem (Mast) = Mean value `m`; Winning Ways axis has `+` LEFT, `−` RIGHT!',
      },
    },
    {
      id: 'hs-s3',
      title: '3. Checkpoint: Computing Mean & Temperature Together',
      body: 'Compute both invariants cleanly on `{5 | 1}`.',
      preset: { exprs: ['{3 | -3}', '{2 | -1}', '{1 | -1}'] },
      socratic: {
        question: 'What are the Mean `m` and Temperature `t` of the asymmetric switch `{5 | 1}`?',
        options: ['Mean = `3`, Temperature = `2`', 'Mean = `2`, Temperature = `3`', 'Mean = `4`, Temperature = `1`'],
        correctIndex: 0,
        correctExplanation:
          'Mean = `(5 + 1)/2 = 3`, Temperature = `(5 − 1)/2 = 2`: so `{5 | 1}` decomposes exactly into integer `3` plus symmetric hot switch `±2`!',
        followUp: {
          prompt: 'Check `{5 | 1} = m + {t | −t}`: what center number `m` sits halfway between `5` and `1`?',
          options: ['`3`', '`2`'],
          correctIndex: 0,
          correctFeedback: 'Midpoint = `3` (Mean), half-width = `2` (Temperature)!',
        },
        directExplanation:
          '`{5 | 1} = 3 + ±2`: midpoint `(5+1)/2 = 3` is Mean; half-gap `(5−1)/2 = 2` is Temperature.',
        discoveredTakeaway: 'Every simple switch splits orthogonally: `{a | b} = m + ±t`, where `m = (a+b)/2`, `t = (a−b)/2`.',
      },
    },
    {
      id: 'hs-shift-thermo',
      title: '4. Shifting Thermographs by Pure Numbers',
      body: 'Adding a pure number (`m = 3`) to a switch (`±1`) translates BOTH Left and Right options by `+3`: `3 + {1 | −1} = {4 | 2}`. How does translating by a pure number affect the thermograph shape?',
      preset: { exprs: ['{4 | 2}', '{1 | -1}'] },
      socratic: {
        question: 'Compare `{4 | 2}` (`3 + {1 | −1}`) and `{1 | −1}` (`±1`). What changes on the thermograph, and what stays identical?',
        options: [
          '`{4 | 2} = 3 + ±1`: mast shifts to `3`, `t = 1`',
          'Mast stays at `0`, while temperature stretches out to `t = 3`',
          'Mean drops to `1` and temperature rises to `t = 3`',
        ],
        correctIndex: 0,
        correctExplanation:
          'Adding a pure cold number `m = 3` (which has `t(3) = 0`!) shifts the vertical Mast horizontally from `0` to `3`, keeping Temperature `(4 − 2)/2 = 1` completely unchanged! Both `{4 | 2}` and `{1 | −1}` carry identical urgency (`t = 1`).',
        followUp: {
          prompt: 'When you add `+3` to a switch `{1 | −1}` to get `{4 | 2}`, why does Temperature `(a − b)/2` stay `1` instead of increasing?',
          options: ['Because `+3` shifts only the average `(a+b)/2`', 'Because the difference `L − R = 4 − 2` triples when `+3` is added'],
          correctIndex: 0,
          correctFeedback: 'Pure numbers have Temperature `0`: adding `x` adds `x` to the Mean without touching the Temperature!',
        },
        directExplanation:
          'Numbers have Temperature `0`: `{4 | 2} = 3 + {1 | −1}` translates the thermograph horizontally to Mean `3` while keeping height `t = 1` identical to `±1`.',
        discoveredTakeaway: 'Number Shift Rule: adding pure number `x` shifts Mean by `+x` (`m → m + x`) and leaves Temperature `t` unchanged!',
      },
    },
    {
      id: 'hs-s4',
      title: '5. Grab the Hottest Switch in `{1 | −1} + {4 | −2} + {0 | −1}`',
      body: 'Compare the three switches `[ {1 | -1}, {4 | -2}, {0 | -1} ]` carefully before touching the controls!',
      preset: { exprs: ['{1 | -1}', '{4 | -2}', '{0 | -1}'] },
      requireOptimalMove: true,
      taskPrompt: 'Claim Left’s option inside the component with HIGHEST Temperature!',
      targetHint: 'Compute `(a − b)/2` for all three: `(1−(−1))/2 = 1`, `(4−(−2))/2 = ?`, `(0−(−1))/2 = 1/2`!',
      socratic: {
        question: 'Play inside the hottest switch component.',
        correctExplanation:
          '`{4 | −2}` has Temperature `(4 − (−2))/2 = 3` (`m = 1`), dwarfing `t = 1` and `t = 1/2`! Claiming `→ 4` locks in the winning lead!',
        followUp: {
          prompt: 'That component wasn’t the hottest! Compare the three spreads: `1 − (−1) = 2`, `4 − (−2) = 6`, `0 − (−1) = 1`. Which component has spread `6` (Temperature `3`)?',
          options: ['Component 1: `{1 | −1}`', 'Component 2'],
          correctIndex: 1,
          correctFeedback: 'Click `→ 4` inside Component 2 (`{4 | −2}`)!',
        },
        directExplanation:
          'Temperatures are `1`, `3`, and `0.5`: thermostrat demands clicking `→ 4` inside `{4 | −2}` (`t = 3`).',
        discoveredTakeaway: 'In sums of hot components, temperature beats mean every single time (`Thermostrat`).',
      },
    },
  ],

  cram: [
    {
      id: 'cr-s1',
      title: '1. Why `2m × 2n` Cram Is Always `*0`',
      body: 'In Cram, BOTH players may place EITHER `2×1` vertical or `1×2` horizontal dominoes. Test `4×4` by imagining its center crosshairs (corner intersection between rows 1–2 and cols 1–2).',
      preset: { rows: 4, cols: 4 },
      socratic: {
        question: 'How does Player 2 ALWAYS win `4×4` Cram (and ANY `2m × 2n` empty rectangle) without calculating a single Nimber?',
        options: [
          'Rotate every Player 1 domino 180° around the exact center intersection',
          'Always place horizontal dominoes on top row',
          'Player 1 wins `4×4` by playing in the corner',
        ],
        correctIndex: 0,
        correctExplanation:
          'Rotating `(r, c)` to `(rows−1−r, cols−1−c)` maps any domino to an identical disjoint domino because even×even boards have no center square — giving `*0`!',
        followUp: {
          prompt: 'Can ANY `1×2` or `2×1` domino simultaneously occupy a square AND its 180°-rotated twin on an empty `4×4` board?',
          options: ['Yes — in the middle row', 'No — 180° rotation fixes only the intersection point between 4 squares, never a grid cell!'],
          correctIndex: 1,
          correctFeedback: 'Disjoint 180° pairing proves every `2m × 2n` Cram board has Grundy value `*0` (`P`-position)!',
        },
        directExplanation:
          '180° rotational pairing proves `2m × 2n` Cram = `*0` (second player wins).',
        discoveredTakeaway: 'Even × Even Cram (`2m × 2n`) = `*0` by 180° central inversion symmetry!',
      },
    },
    {
      id: 'cr-s2',
      title: '2. Rotational Symmetry on `3×4` vs `3×3`',
      body: 'Compare `Odd × Even` (`3×4`, Grundy value `*1`) against `Odd × Odd` (`3×3`, Grundy value `*0`): notice where 180° rotational symmetry lands on each board!',
      preset: { rows: 3, cols: 4 },
      socratic: {
        question: 'Look at `3×4`: it has no single center square — instead cells `(1,1)` and `(1,2)` form a horizontal `1×2` center bridge! If Player 1 covers `(1,1)–(1,2)` horizontally across the exact center of `3×4`, what remains?',
        options: [
          '`3×4` is a P-position (`*0`)',
          'Vertical center moves also leave exact twins on `3×4`',
          'Every remaining cell pairs with its 180° twin',
        ],
        correctIndex: 2,
        correctExplanation:
          'Covering the 180°-invariant center domino `(1,1)–(1,2)` leaves two rotationally symmetric 5-cell halves — Player 1 pairs all remaining moves and wins!',
        followUp: {
          prompt: 'On `3×3`, a 2-square domino cannot stay centered on the lone middle square `(1,1)`! Which board size holds a 180°-invariant 2-cell center domino allowing Player 1 to win on move 1?',
          options: ['`3×3`', '`3×4`'],
          correctIndex: 1,
          correctFeedback: 'Odd × Even rectangles (`2m+1 × 2n`) have an exact invariant center domino — Player 1 wins on move 1!',
        },
        directExplanation:
          '`Odd × Even` rectangles always hold a symmetric 2-cell center domino allowing Player 1 to win by 180° symmetry (though `3×3` is `*0`!).',
        discoveredTakeaway: 'Even×Even = `*0`;  Odd×Even = N-pos (seize symmetric center domino!);  Odd×Odd (`3×3`) = `*0`!',
      },
    },
    {
      id: 'cr-s3',
      title: '3. Checkpoint: Disconnecting Components in `2×3`',
      body: 'Examine `2×3` (2 rows, 3 cols). Earlier in Step 2 we saw Odd×Even wins by symmetry — let us verify `2×3`!',
      preset: { rows: 2, cols: 3 },
      socratic: {
        question: 'On `2×3`, compare placing a VERTICAL domino in the center column `(0,1)–(1,1)` versus placing ANY horizontal domino `(0,0)–(0,1)`:',
        options: [
          '`2×3` equals `*0`',
          'Center VERTICAL splits `2×3` cleanly into twin `2×1` regions',
          'Horizontal `(0,0)–(0,1)` leaves `*0`',
        ],
        correctIndex: 1,
        correctExplanation:
          'Center vertical leaves two isolated `2×1` strips (`*1 ⊕ *1 = 0`), whereas every horizontal move leaves an L-shaped 4-cell piece (`*2`) where Player 2 wins!',
        followUp: {
          prompt: 'When you place a vertical `2×1` domino down the middle column of `2×3`, what sits on the left and on the right?',
          options: ['A `2×2` block', 'Two identical `2×1` strips'],
          correctIndex: 1,
          correctFeedback: 'Symmetric twin `2×1` strips cancel to `*0` (`g(2×3) = *` or higher N-pos)!',
        },
        directExplanation:
          'Center vertical splits `2×3` into twin `2×1` strips (`*0`), while horizontal moves leave an L-tetromino of value `*2` (winning for Player 2).',
        discoveredTakeaway: 'Even 1 center vertical tile breaks `2×3` into twin `2×1` `*1` components (`*0` total)!',
      },
    },
    {
      id: 'cr-s4',
      title: '4. Find the Winning Orientation on `2×3`',
      body: 'Test your deduction on a `2×3` Cram board! Placing Horizontally leaves `*2` (loss!), while Vertical placements leave `*0` (win!). Toggle orientation above and play!',
      preset: { rows: 2, cols: 3 },
      requireOptimalMove: true,
      taskPrompt: 'Switch to Vertical orientation and place a winning domino on `2×3`!',
      targetHint: 'Horizontal leaves an L-tetromino (`*2`), whereas placing Vertically (at col 1 — or col 0/2 leaving `2×2 = *0`!) leaves `*0`!',
      socratic: {
        question: 'Place a winning domino on the `2×3` Cram board.',
        correctExplanation:
          'Vertical placement in `2×3` either splits into `[2×1, 2×1]` (`*1 ⊕ *1 = 0`) or leaves a `2×2` square (`= *0`!) — winning completely!',
        followUp: {
          prompt: 'Horizontal placement leaves `*2` so the AI wins! Switch the orientation toggle above from Horizontal to **Vertical** — why do ALL vertical placements win on `2×3`?',
          options: [
            'Middle vertical leaves `[2×1, 2×1] = *0`, and edge verticals leave `2×2 = *0`!',
            'Horizontal leaves `2×2`',
          ],
          correctIndex: 0,
          correctFeedback: 'Both `[2×1, 2×1]` AND `2×2` are `*0`! Switch to Vertical and place a tile!',
        },
        directExplanation:
          'On `2×3` Cram (value `*`), every vertical placement yields either `[2×1, 2×1]` or `2×2` (both `*0`), whereas every horizontal placement yields `*2` (loss).',
        discoveredTakeaway: '`2×2` Cram = `*0`, `[2×1, 2×1]` = `*0`: spot shapes whose remaining subboards cancel to `*0`!',
      },
    },
  ],

  'hackenbush-flowers': [
    {
      id: 'hf-s1',
      title: '1. Twin Petals Cancel on Every Flower',
      body: 'A Hackenbush Flower is 1 grounded colored stem (`B` or `R`) topped by `k` Green petals (`G`). Look closely at `R + 2G` on the right side of the Garden (`g2–s2` Red with 2 Green petals).',
      preset: { presetId: 'garden' },
      socratic: {
        question: 'If a Red stem holds TWO Green petals (`R + 2G`), whenever one player chops a petal the other chops its twin right back, leaving pure `R = −1`. What happens for general `k` Green petals on a colored stem?',
        options: [
          '`R + 2G = 0`',
          '`R + 2G = −1`',
          '`R + 2G = −1 − 2↑`',
        ],
        correctIndex: 1,
        correctExplanation:
          'Because petals don’t disconnect each other, twin Green petals form a `* + * = 0` copycat pair atop the stem! Thus `B + (even)G = +1` and `B + (odd)G = 1 + *` — NO `*` survives when `k` is even!',
        followUp: {
          prompt: 'Look at `R + 2G` when `−1 + 1` plays against `B` (`+1`): if Right touches a Green petal (`→ R + 1G`), Left chops the SECOND Green petal (`→ R = −1`) to match `+1` (`0`)! What if Left chops a petal first (`→ R + 1G`)?',
          options: ['Right chops the 2nd petal back to `R = −1`', 'Left gets +2'],
          correctIndex: 0,
          correctFeedback: 'Paired Green petals neutralize each other completely, keeping `R + 2G = −1`!',
        },
        directExplanation:
          'Parallel Green petals on a Blue/Red stem cancel mod 2: `B + kG = +1` (k even) or `1 + *` (k odd), and symmetrically for Red (`−1` or `−1 + *`).',
        discoveredTakeaway: 'Flower Parity Law: parallel Green petals above a colored stem evaluate mod 2 (`+1` or `1 + *`)!',
      },
    },
    {
      id: 'hf-s2',
      title: '2. Evaluating the Whole Flower Garden',
      body: 'Now combine BOTH flowers on the Garden board: left flower (`B + 3G`) and right flower (`R + 2G`).',
      preset: { presetId: 'garden' },
      socratic: {
        question: 'Using `k mod 2`: Left flower `B + 3G` = `1 + *` (`3` is odd!), and Right flower `R + 2G` = `−1` (`2` is even!). What is `(1 + *) + (−1)`?',
        options: ['`*`', '`+1`', '`0`'],
        correctIndex: 0,
        correctExplanation:
          '`(1 + *) + (−1) = *`: 5 Green petals total (odd!) leave a lone uncancelled `*` atop `+1 − 1 = 0`!',
        followUp: {
          prompt: 'Check the two components separately first: `B + 3G = 1 + *` and `R + 2G = −1`. What happens when you add `(1 + *) + (−1)`?',
          options: ['`+1` and `−1` cancel out', '`+2 + *`'],
          correctIndex: 0,
          correctFeedback: 'Only parity of total Green petals (`3 + 2 = 5` odd → `*`) survives!',
        },
        directExplanation:
          'Left `(1 + *)` + Right `(−1)` simplifies to `*`, making the Garden an N-position won in 1 careful chop!',
        discoveredTakeaway: 'Sum of opposite flowers `B+aG + R+bG = (a ⊕_1 b)*` — purely depends on `(a + b) mod 2` (`0` or `*`)!',
      },
    },
    {
      id: 'hf-s3',
      title: '3. Checkpoint: Canceling Opposite Flowers',
      body: 'Test your Flower Parity Law quickly.',
      preset: { presetId: 'garden' },
      socratic: {
        question: 'What is the canonical value of `(1 Blue stem + 4 Green petals)` + `(1 Red stem + 4 Green petals)`?',
        numeric: { answer: 0, unit: 'value' },
        correctExplanation:
          'Both `(1 Blue + even G) = +1` and `(1 Red + even G) = −1`, summing directly to `0` — regardless of mirror symmetry too (`4 + 4 = 8` even)!',
        followUp: {
          prompt: 'Check each flower with even petal count `k = 4`: `B + 4G = ?` and `R + 4G = ?`',
          options: ['`+1` and `−1`, summing to `0`!', '`+4` and `−4`'],
          correctIndex: 0,
          correctFeedback: 'Even petals cancel cleanly back to `+1` and `−1` (`sum = 0`)!',
        },
        directExplanation:
          '`B + 4G = +1` and `R + 4G = −1`, so their sum equals `0`.',
        discoveredTakeaway: 'Equal numbers of opposing stems cancel integer stems whenever total Green petals are even (`(a+b)` even → `0`)!',
      },
    },
    {
      id: 'hf-s4',
      title: '4. Find Left’s Winning Chop in the Flower Garden',
      body: 'Garden = `(B+3G) + (R+2G) = *`. Chopping one edge loses `-1`, while chopping any other legal edge leaves `0`!',
      preset: { presetId: 'garden' },
      requireOptimalMove: true,
      taskPrompt: 'Play Left’s winning chop in the Garden leaving value `0`!',
      targetHint: 'Compare chopping the Blue stem (`B → 0`, dropping 3 petals!) vs. chopping ANY Green petal (`3+2 = 5` becomes `4` even!).',
      socratic: {
        question: 'Chop a winning Green or Blue edge in the Garden.',
        correctExplanation:
          'Chopping ANY Green petal (`fl2, fl3, fl4, fl6, fl7`) makes total petals even (`4`), leaving `(B+even G) + (R+even G) = (+1) + (−1) = 0` (winning!), whereas cutting the Blue stem (`fl1`) drops all 3 petals and leaves `−1`!',
        followUp: {
          prompt: 'Cutting the Blue stem (`fl1`) dropped your whole flower and left `R + 2G = −1`! Instead, leave `(+1) + (−1) = 0` by chopping ONE edge that changes `5` total Green petals to `4` (even):',
          options: ['Chop the Blue stem faster', 'Chop ANY Green petal on either flower!'],
          correctIndex: 1,
          correctFeedback: 'Any Green petal chop leaves `+1 + (−1) = 0` (`P`-position win)!',
        },
        directExplanation:
          'Chopping any Green petal turns `Garden = *` into `0`, whereas chopping the Blue stem leaves `R + 2G = −1`.',
        discoveredTakeaway: 'Never chop your own colored flower stem while opponent stems remain — trim a Green petal to zero `*`!',
      },
    },
  ],
};

