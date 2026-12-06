import { useEffect, useMemo, useRef, useState } from 'react';
import { GameEngineProps } from '../types/game';
import { canonicalize, formatGame, outcomeClass, ShortGame } from '../math/cgt';
import {
  findWelterWinningMove,
  nimSum,
  solveLoopyImpartial,
  solveOctal,
  welterValue,
} from '../math/impartial';
import { MathNotation, OutcomeBadge } from '../components/MathNotation';
import { EngineToolbar } from './EngineToolbar';

type StripCell = 'L' | 'R' | '.' | 'X';

interface StripPreset {
  id: string;
  label: string;
  cells?: StripCell[];
  coins?: number[]; // Silver dollar / Welter / Nimble positions (0-indexed)
  dollarIdx?: number;
  rows?: Array<{ l: number; r: number }>; // Northcott
  stairs?: number[]; // Staircase Nim
  trafficNode?: number; // Traffic Jams
}

const PRESETS: Record<string, StripPreset[]> = {
  'toads-and-frogs': [
    { id: 'tf-4', label: 'T · · F (Classic 4)', cells: ['L', '.', '.', 'R'] },
    { id: 'tf-6', label: 'T T · · F F (6-Strip)', cells: ['L', 'L', '.', '.', 'R', 'R'] },
    { id: 'tf-up', label: 'T F · · (Infinitesimal)', cells: ['L', 'R', '.', '.'] },
  ],
  'backsliding-toads': [
    { id: 'bt-4', label: 'T · F · (Loopy 4)', cells: ['L', '.', 'R', '.'] },
    { id: 'bt-5', label: 'T · · F · (Loopy 5)', cells: ['L', '.', '.', 'R', '.'] },
  ],
  'ski-jumps': [
    { id: 'sj-5', label: 'Slope: [L, ·, R, ·, L]', cells: ['L', '.', 'R', '.', 'L'] },
    { id: 'sj-6', label: 'Jump Battle: [·, L, ·, R, R, ·]', cells: ['.', 'L', '.', 'R', 'R', '.'] },
  ],
  'toppling-dominoes': [
    { id: 'td-5', label: 'L R L R L', cells: ['L', 'R', 'L', 'R', 'L'] },
    { id: 'td-6', label: 'L L R · R L', cells: ['L', 'L', 'R', '.', 'R', 'L'] },
  ],
  'seating-boys-girls': [
    { id: 'sbg-5', label: 'Bench of 5 (Empty)', cells: ['.', '.', '.', '.', '.'] },
    { id: 'sbg-7', label: 'Bench of 7 (L _ _ _ _ _ R)', cells: ['L', '.', '.', '.', '.', '.', 'R'] },
  ],
  'seating-couples': [
    { id: 'sc-6', label: '6 Chairs (Empty)', cells: ['.', '.', '.', '.', '.', '.'] },
    { id: 'sc-8', label: '8 Chairs (L … R)', cells: ['L', '.', '.', '.', '.', '.', '.', 'R'] },
  ],
  treblecross: [
    { id: 'tc-7', label: 'Strip of 7 (Octal .007)', cells: ['.', '.', '.', '.', '.', '.', '.'] },
    { id: 'tc-9', label: 'Strip of 9', cells: ['.', '.', '.', '.', '.', '.', '.', '.', '.'] },
  ],
  'push-shove': [
    { id: 'ps-6', label: '[·, L, ·, R, L, R]', cells: ['.', 'L', '.', 'R', 'L', 'R'] },
  ],
  'silver-dollar': [
    { id: 'sd-1', label: 'Coins [2, 5, 7, $10]', coins: [2, 5, 7, 10], dollarIdx: 3 },
    { id: 'sd-2', label: 'Coins [1, 3, 6, 8, $11]', coins: [1, 3, 6, 8, 11], dollarIdx: 4 },
  ],
  welter: [
    { id: 'wt-1', label: 'Coins at [1, 2, 3, 6]', coins: [1, 2, 3, 6] },
    { id: 'wt-2', label: 'Coins at [0, 2, 5, 7]', coins: [0, 2, 5, 7] },
  ],
  nimble: [
    { id: 'nb-1', label: 'Coins at [1, 3, 5, 6]', coins: [1, 3, 5, 6] },
    { id: 'nb-2', label: 'Coins at [2, 2, 4, 7]', coins: [2, 2, 4, 7] },
  ],
  northcott: [
    {
      id: 'nc-1',
      label: '3-Row Board',
      rows: [
        { l: 1, r: 5 },
        { l: 0, r: 6 },
        { l: 2, r: 4 },
      ],
    },
  ],
  'staircase-nim': [
    { id: 'st-1', label: 'Steps [2, 3, 1, 4, 2]', stairs: [2, 3, 1, 4, 2] },
    { id: 'st-2', label: 'Steps [1, 5, 2, 3]', stairs: [1, 5, 2, 3] },
  ],
  'traffic-jams': [
    { id: 'tj-1', label: 'Loopy Freeway (Node 0)', trafficNode: 0 },
  ],
};

// Directed graph for Traffic Jams (Ch. 12)
const TRAFFIC_NODES = [
  { id: 0, x: 70, y: 120, label: 'A' },
  { id: 1, x: 165, y: 60, label: 'B' },
  { id: 2, x: 165, y: 180, label: 'C' },
  { id: 3, x: 265, y: 60, label: 'D' },
  { id: 4, x: 265, y: 180, label: 'E' },
  { id: 5, x: 350, y: 120, label: 'Exit' },
];
const TRAFFIC_EDGES: Array<[number, number]> = [
  [0, 1],
  [1, 0],
  [1, 2],
  [2, 1],
  [2, 4],
  [1, 3],
  [3, 5],
  [4, 3],
];

export function StripGamesEngine({
  game,
  tutorialPreset,
  showAnalysis,
  onMoveMade,
  demoTrigger = 0,
}: GameEngineProps) {
  const variant = game.variant;
  const presets = PRESETS[variant] ?? PRESETS['toads-and-frogs'];
  const isImpartial = game.gameClass === 'impartial' || variant === 'traffic-jams';

  const [presetId, setPresetId] = useState(presets[0].id);
  const [cells, setCells] = useState<StripCell[]>(presets[0].cells ?? []);
  const [coins, setCoins] = useState<number[]>(presets[0].coins ?? []);
  const [dollarIdx, setDollarIdx] = useState<number>(presets[0].dollarIdx ?? -1);
  const [rows, setRows] = useState<Array<{ l: number; r: number }>>(presets[0].rows ?? []);
  const [stairs, setStairs] = useState<number[]>(presets[0].stairs ?? []);
  const [trafficNode, setTrafficNode] = useState<number>(presets[0].trafficNode ?? 0);

  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [turn, setTurn] = useState<'L' | 'R'>('L');
  const [vsAI, setVsAI] = useState(true);
  const [history, setHistory] = useState<string[]>([]);
  const [winner, setWinner] = useState<string | null>(null);
  const [visitedStates, setVisitedStates] = useState<Map<string, number>>(new Map());
  const [coinAnim, setCoinAnim] = useState<{ from: number; to: number; isJump: boolean; seq: number } | null>(null);
  const [northcottAnim, setNorthcottAnim] = useState<{
    rIdx: number;
    fromX: number;
    toX: number;
    player: 'L' | 'R';
    seq: number;
  } | null>(null);
  const [stairAnim, setStairAnim] = useState<{ fromIdx: number; toIdx: number; delta: number; seq: number } | null>(
    null
  );
  const [stripAnim, setStripAnim] = useState<{
    seq: number;
    kind: 'hop' | 'slide-l' | 'slide-r' | 'place' | 'topple';
    fromIdx?: number;
    toIdx?: number;
    fromCell?: StripCell;
    placedIndices?: number[];
    toppled?: Array<{ idx: number; cell: StripCell; dir: 'L' | 'R'; order: number }>;
  } | null>(null);

  const lastDemoRef = useRef(demoTrigger);
  const animTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleAnimClear = (fn: () => void, ms = 480) => {
    if (animTimerRef.current) clearTimeout(animTimerRef.current);
    animTimerRef.current = setTimeout(fn, ms);
  };

  const loadPreset = (p: StripPreset) => {
    setPresetId(p.id);
    setCells(p.cells ? [...p.cells] : []);
    setCoins(p.coins ? [...p.coins] : []);
    setDollarIdx(p.dollarIdx ?? -1);
    setRows(p.rows ? p.rows.map((r) => ({ ...r })) : []);
    setStairs(p.stairs ? [...p.stairs] : []);
    setTrafficNode(p.trafficNode ?? 0);
    setSelectedIdx(null);
    setTurn('L');
    setHistory([]);
    setWinner(null);
    setVisitedStates(new Map());
    setCoinAnim(null);
    setNorthcottAnim(null);
    setStairAnim(null);
    setStripAnim(null);
  };

  useEffect(() => {
    if (tutorialPreset) {
      loadPreset({
        id: 'tutorial',
        label: 'Tutorial',
        cells: (tutorialPreset.cells as StripCell[]) ?? presets[0].cells,
        coins: (tutorialPreset.coins as number[]) ?? presets[0].coins,
        dollarIdx: (tutorialPreset.dollarIdx as number) ?? presets[0].dollarIdx,
        rows: (tutorialPreset.rows as Array<{ l: number; r: number }>) ?? presets[0].rows,
        stairs: (tutorialPreset.stairs as number[]) ?? presets[0].stairs,
        trafficNode: (tutorialPreset.trafficNode as number) ?? presets[0].trafficNode,
      });
    } else {
      loadPreset(presets[0]);
    }
  }, [game.id, tutorialPreset]);

  // Move generation per variant for exact CGT & AI
  interface MoveOption {
    label: string;
    apply: () => void;
    nextCells?: StripCell[];
  }

  const getStripMovesFor = (
    board: StripCell[],
    player: 'L' | 'R'
  ): Array<{ idx: number; target?: number; label: string; next: StripCell[] }> => {
    const out: Array<{ idx: number; target?: number; label: string; next: StripCell[] }> = [];
    if (variant === 'toads-and-frogs' || variant === 'backsliding-toads') {
      for (let i = 0; i < board.length; i++) {
        if (player === 'L' && board[i] === 'L') {
          if (i + 1 < board.length && board[i + 1] === '.') {
            const nxt = [...board];
            nxt[i] = '.';
            nxt[i + 1] = 'L';
            out.push({ idx: i, target: i + 1, label: `Toad ${i}→${i + 1}`, next: nxt });
          } else if (i + 2 < board.length && board[i + 1] === 'R' && board[i + 2] === '.') {
            const nxt = [...board];
            nxt[i] = '.';
            nxt[i + 2] = 'L';
            out.push({ idx: i, target: i + 2, label: `Toad hops ${i}→${i + 2}`, next: nxt });
          }
          if (variant === 'backsliding-toads' && i - 1 >= 0 && board[i - 1] === '.') {
            const nxt = [...board];
            nxt[i] = '.';
            nxt[i - 1] = 'L';
            out.push({ idx: i, target: i - 1, label: `Toad slides back ${i}→${i - 1}`, next: nxt });
          }
        }
        if (player === 'R' && board[i] === 'R') {
          if (i - 1 >= 0 && board[i - 1] === '.') {
            const nxt = [...board];
            nxt[i] = '.';
            nxt[i - 1] = 'R';
            out.push({ idx: i, target: i - 1, label: `Frog ${i}→${i - 1}`, next: nxt });
          } else if (i - 2 >= 0 && board[i - 1] === 'L' && board[i - 2] === '.') {
            const nxt = [...board];
            nxt[i] = '.';
            nxt[i - 2] = 'R';
            out.push({ idx: i, target: i - 2, label: `Frog hops ${i}→${i - 2}`, next: nxt });
          }
          if (variant === 'backsliding-toads' && i + 1 < board.length && board[i + 1] === '.') {
            const nxt = [...board];
            nxt[i] = '.';
            nxt[i + 1] = 'R';
            out.push({ idx: i, target: i + 1, label: `Frog slides back ${i}→${i + 1}`, next: nxt });
          }
        }
      }
    } else if (variant === 'ski-jumps') {
      for (let i = 0; i < board.length; i++) {
        if (board[i] !== player) continue;
        const dir = player === 'L' ? 1 : -1;
        let k = i + dir;
        while (k >= 0 && k < board.length && board[k] === '.') {
          const nxt = [...board];
          nxt[i] = '.';
          nxt[k] = player;
          out.push({ idx: i, target: k, label: `Skier ${i}→${k}`, next: nxt });
          k += dir;
        }
        if (k < 0 || k >= board.length) {
          const nxt = [...board];
          nxt[i] = '.';
          out.push({ idx: i, target: -1, label: `Skier ${i} exits slope`, next: nxt });
        }
      }
    } else if (variant === 'toppling-dominoes') {
      for (let i = 0; i < board.length; i++) {
        if (board[i] !== player) continue;
        // Topple left
        const nxtL = [...board];
        for (let k = 0; k <= i; k++) nxtL[k] = '.';
        out.push({ idx: i, target: 0, label: `Topple ${player}@${i} left`, next: nxtL });
        // Topple right
        const nxtR = [...board];
        for (let k = i; k < board.length; k++) nxtR[k] = '.';
        out.push({ idx: i, target: board.length - 1, label: `Topple ${player}@${i} right`, next: nxtR });
      }
    } else if (variant === 'seating-boys-girls') {
      const opp = player === 'L' ? 'R' : 'L';
      for (let i = 0; i < board.length; i++) {
        if (board[i] !== '.') continue;
        if ((i > 0 && board[i - 1] === opp) || (i + 1 < board.length && board[i + 1] === opp)) continue;
        const nxt = [...board];
        nxt[i] = player;
        out.push({ idx: i, label: `Seat ${player} at ${i}`, next: nxt });
      }
    } else if (variant === 'seating-couples') {
      for (let i = 0; i < board.length - 1; i++) {
        if (board[i] !== '.' || board[i + 1] !== '.') continue;
        const first = player === 'L' ? 'L' : 'R';
        const second = player === 'L' ? 'R' : 'L';
        if (i > 0 && board[i - 1] !== '.' && board[i - 1] !== first) continue;
        if (i + 2 < board.length && board[i + 2] !== '.' && board[i + 2] !== second) continue;
        const nxt = [...board];
        nxt[i] = first;
        nxt[i + 1] = second;
        out.push({ idx: i, label: `Seat couple (${first}${second}) at ${i}-${i + 1}`, next: nxt });
      }
    } else if (variant === 'treblecross') {
      for (let i = 0; i < board.length; i++) {
        if (board[i] !== '.') continue;
        const nxt = [...board];
        nxt[i] = 'X';
        out.push({ idx: i, label: `Mark X at ${i}`, next: nxt });
      }
    } else if (variant === 'push-shove') {
      for (let i = 0; i < board.length; i++) {
        if (board[i] !== player) continue;
        // Move left (Push if L, Shove entire contiguous block left!)
        const nxt = [...board];
        if (i === 0) {
          nxt[0] = '.';
          out.push({ idx: i, target: -1, label: `Push ${player}@0 off left`, next: nxt });
        } else {
          // Push all adjacent pieces on the left by 1
          let start = i;
          while (start > 0 && nxt[start - 1] !== '.') start--;
          for (let k = start; k <= i; k++) {
            if (k - 1 >= 0) nxt[k - 1] = board[k];
          }
          nxt[i] = '.';
          out.push({ idx: i, target: i - 1, label: `Shove ${player}@${i} left`, next: nxt });
        }
      }
    }
    return out;
  };

  // Check Treblecross 3-in-a-row win
  const hasThreeX = (b: StripCell[]) => {
    for (let i = 0; i + 2 < b.length; i++) {
      if (b[i] === 'X' && b[i + 1] === 'X' && b[i + 2] === 'X') return true;
    }
    return false;
  };

  // Evaluate small strip CGT value
  const stripCgtValue = useMemo(() => {
    if (
      variant === 'toads-and-frogs' ||
      variant === 'ski-jumps' ||
      variant === 'toppling-dominoes' ||
      variant === 'seating-boys-girls' ||
      variant === 'seating-couples' ||
      variant === 'push-shove'
    ) {
      if (cells.length > 8) return null;
      const memo = new Map<string, ShortGame>();
      let count = 0;
      const solve = (b: StripCell[]): ShortGame | null => {
        const k = b.join('');
        if (memo.has(k)) return memo.get(k)!;
        if (++count > 700) return null;
        const ls = getStripMovesFor(b, 'L');
        const rs = getStripMovesFor(b, 'R');
        const L: ShortGame[] = [];
        const R: ShortGame[] = [];
        for (const m of ls) {
          const v = solve(m.next);
          if (!v) return null;
          L.push(v);
        }
        for (const m of rs) {
          const v = solve(m.next);
          if (!v) return null;
          R.push(v);
        }
        const c = canonicalize({ L, R });
        memo.set(k, c);
        return c;
      };
      return solve(cells);
    }
    return null;
  }, [cells, variant]);

  const treblecrossAnalysis = useMemo(() => {
    if (variant !== 'treblecross') return null;
    // Empty segments between X's at distance >= 2 from any X correspond to .007 heaps!
    const sol = solveOctal('.007', Math.max(16, cells.length + 2));
    // Check immediate winning move (making XXX)
    for (let i = 0; i < cells.length; i++) {
      if (cells[i] === '.') {
        const nxt = [...cells];
        nxt[i] = 'X';
        if (hasThreeX(nxt)) return { nimber: 1, winIdx: i, grundy: sol.grundy };
      }
    }
    // Count safe gaps (at least 2 away from any X on sides where X exists)
    const blocked = cells.map((_, i) => {
      if (cells[i] === 'X') return true;
      for (let d = -2; d <= 2; d++) {
        if (i + d >= 0 && i + d < cells.length && cells[i + d] === 'X') return true;
      }
      return false;
    });
    const safeRuns: number[] = [];
    let run = 0;
    for (const b of blocked) {
      if (!b) run++;
      else if (run > 0) {
        safeRuns.push(run);
        run = 0;
      }
    }
    if (run > 0) safeRuns.push(run);
    const totalG = nimSum(safeRuns.map((r) => sol.grundy[r] ?? 0));
    return { nimber: totalG, winIdx: null as number | null, grundy: sol.grundy };
  }, [cells, variant]);

  const coinAnalysis = useMemo(() => {
    if (variant === 'silver-dollar') {
      // Alternate gaps from right (dollar) to left!
      // Sorted coins c_0 < c_1 < ... < c_{m-1}
      const sorted = [...coins].sort((a, b) => a - b);
      // Pair adjacent coins from right to left: gaps (c_{k}-c_{k-1}-1)
      const heaps: number[] = [];
      for (let i = sorted.length - 1; i >= 0; i -= 2) {
        const prev = i - 1 >= 0 ? sorted[i - 1] : -1;
        heaps.push(sorted[i] - prev - 1);
      }
      const xr = nimSum(heaps);
      return { label: `Nim-sum = ${xr}`, isWin: xr !== 0, detail: `Pair gaps: [${heaps.join(', ')}]` };
    }
    if (variant === 'welter') {
      const w = welterValue(coins);
      const wm = findWelterWinningMove(coins);
      return {
        label: `Welter [*${w}]`,
        isWin: w !== 0,
        detail: wm ? `Winning move: ${wm.from} → ${wm.to}` : 'P-position (*0): any move loses with best reply.',
      };
    }
    if (variant === 'nimble') {
      const xr = nimSum(coins);
      return { label: `Nim-sum = *${xr}`, isWin: xr !== 0, detail: `Coin squares act directly as Nim heaps: [${coins.join(', ')}]` };
    }
    if (variant === 'northcott') {
      const gaps = rows.map((r) => Math.abs(r.r - r.l) - 1);
      const xr = nimSum(gaps);
      return { label: `Nim-sum = *${xr}`, isWin: xr !== 0, detail: `Row gaps: [${gaps.join(', ')}]` };
    }
    if (variant === 'staircase-nim') {
      const oddSteps = stairs.filter((_, idx) => idx % 2 === 0); // 1-indexed odd steps (idx 0, 2, 4...)
      const xr = nimSum(oddSteps);
      return { label: `Odd-step XOR = *${xr}`, isWin: xr !== 0, detail: `Odd steps (1,3,5…): [${oddSteps.join(', ')}]` };
    }
    if (variant === 'traffic-jams') {
      const loopy = solveLoopyImpartial(TRAFFIC_NODES.length, TRAFFIC_EDGES);
      const st = loopy[trafficNode];
      return {
        label: `${st.label}-position${st.remoteness !== null ? ` (rem ${st.remoteness})` : ' (Draw cycle)'}`,
        isWin: st.label === 'N',
        detail: TRAFFIC_NODES.map((n, i) => `${n.label}:${loopy[i].label}${loopy[i].remoteness ?? '∞'}`).join(' · '),
      };
    }
    return null;
  }, [variant, coins, rows, stairs, trafficNode]);

  const triggerStripAnim = (prevBoard: StripCell[], nextBoard: StripCell[], mv: { idx: number; target?: number }) => {
    const seq = Date.now();
    if (variant === 'toppling-dominoes') {
      const dir: 'L' | 'R' = mv.target === 0 ? 'L' : 'R';
      const toppled: Array<{ idx: number; cell: StripCell; dir: 'L' | 'R'; order: number }> = [];
      if (dir === 'L') {
        for (let k = mv.idx; k >= 0; k--) {
          if (prevBoard[k] !== '.') toppled.push({ idx: k, cell: prevBoard[k], dir: 'L', order: mv.idx - k });
        }
      } else {
        for (let k = mv.idx; k < prevBoard.length; k++) {
          if (prevBoard[k] !== '.') toppled.push({ idx: k, cell: prevBoard[k], dir: 'R', order: k - mv.idx });
        }
      }
      setStripAnim({ seq, kind: 'topple', toppled });
      scheduleAnimClear(() => setStripAnim(null), 540);
      return;
    }
    if (variant === 'seating-boys-girls' || variant === 'seating-couples' || variant === 'treblecross') {
      const placedIndices: number[] = [];
      for (let i = 0; i < nextBoard.length; i++) {
        if (prevBoard[i] !== nextBoard[i]) placedIndices.push(i);
      }
      setStripAnim({ seq, kind: 'place', placedIndices });
      scheduleAnimClear(() => setStripAnim(null), 350);
      return;
    }
    if (mv.target !== undefined && mv.target >= 0) {
      const isHop =
        (variant === 'toads-and-frogs' || variant === 'backsliding-toads') &&
        Math.abs(mv.target - mv.idx) >= 2;
      const kind = isHop ? 'hop' : mv.target > mv.idx ? 'slide-r' : 'slide-l';
      setStripAnim({
        seq,
        kind,
        fromIdx: mv.idx,
        toIdx: mv.target,
        fromCell: prevBoard[mv.idx],
      });
      scheduleAnimClear(() => setStripAnim(null), 420);
    }
  };

  const commitState = (nextFn: () => void, stateKey: string, logText: string, byUser: boolean, isOpt = true, isWin = false) => {
    const count = (visitedStates.get(stateKey) ?? 0) + 1;
    const nextMap = new Map(visitedStates);
    nextMap.set(stateKey, count);
    setVisitedStates(nextMap);
    nextFn();
    setSelectedIdx(null);
    setHistory((h) => [...h, `${turn === 'L' ? 'Left/P1' : 'Right/P2'}: ${logText}`]);

    if (isWin) {
      setWinner(`${turn === 'L' ? (isImpartial ? 'Player 1' : 'Left') : isImpartial ? 'Player 2' : 'Right'} wins!`);
    } else if (count >= 3 && (variant === 'backsliding-toads' || variant === 'traffic-jams')) {
      setWinner('Infinite Loop Detected — Game is a Draw!');
    } else {
      setTurn((t) => (t === 'L' ? 'R' : 'L'));
    }

    if (byUser && onMoveMade) {
      onMoveMade({ action: isWin ? 'win' : 'move', valid: true, isOptimal: isOpt, summary: logText });
    }
  };

  // Detect no-moves-left when turn changes
  const currentLegalMoves = useMemo((): MoveOption[] => {
    if (winner) return [];
    if (variant === 'silver-dollar' || variant === 'welter' || variant === 'nimble') {
      const out: MoveOption[] = [];
      const occ = new Set(coins);
      coins.forEach((pos, idx) => {
        for (let to = pos - 1; to >= 0; to--) {
          if (variant !== 'nimble' && occ.has(to)) {
            if (variant === 'silver-dollar') break; // cannot jump in Silver Dollar
            continue; // can jump in Welter
          }
          const nxt = [...coins];
          nxt[idx] = to;
          // If dollar reaches 0 in Silver Dollar, wait: in Winning Ways Ch. 15 you can also pocket the Silver Dollar when it's at 0, or simply 0 is leftmost square!
          out.push({
            label: `Coin ${pos}→${to}`,
            apply: () => {
              const jumped = variant === 'welter' && coins.some((c) => c > to && c < pos);
              setCoinAnim({ from: pos, to, isJump: jumped, seq: Date.now() });
              scheduleAnimClear(() => setCoinAnim(null), 420);
              commitState(
                () => setCoins(nxt),
                nxt.join(','),
                `Moved coin ${pos} → ${to}`,
                true
              );
            },
          });
        }
      });
      return out;
    }
    if (variant === 'northcott') {
      const out: MoveOption[] = [];
      rows.forEach((row, rIdx) => {
        if (turn === 'L') {
          for (let x = 0; x < row.r; x++) {
            if (x === row.l) continue;
            const nxt = rows.map((rw, i) => (i === rIdx ? { ...rw, l: x } : rw));
            out.push({
              label: `Row ${rIdx + 1}: L ${row.l}→${x}`,
              apply: () => {
                setNorthcottAnim({ rIdx, fromX: row.l, toX: x, player: 'L', seq: Date.now() });
                scheduleAnimClear(() => setNorthcottAnim(null), 420);
                commitState(() => setRows(nxt), JSON.stringify(nxt), `L moved row ${rIdx + 1} to ${x}`, true);
              },
            });
          }
        } else {
          for (let x = row.l + 1; x <= 7; x++) {
            if (x === row.r) continue;
            const nxt = rows.map((rw, i) => (i === rIdx ? { ...rw, r: x } : rw));
            out.push({
              label: `Row ${rIdx + 1}: R ${row.r}→${x}`,
              apply: () => {
                setNorthcottAnim({ rIdx, fromX: row.r, toX: x, player: 'R', seq: Date.now() });
                scheduleAnimClear(() => setNorthcottAnim(null), 420);
                commitState(() => setRows(nxt), JSON.stringify(nxt), `R moved row ${rIdx + 1} to ${x}`, true);
              },
            });
          }
        }
      });
      return out;
    }
    if (variant === 'staircase-nim') {
      const out: MoveOption[] = [];
      stairs.forEach((cnt, sIdx) => {
        for (let k = 1; k <= cnt; k++) {
          const nxt = [...stairs];
          nxt[sIdx] -= k;
          if (sIdx > 0) nxt[sIdx - 1] += k;
          out.push({
            label: `Step ${sIdx + 1}: move ${k} down`,
            apply: () => {
              setStairAnim({ fromIdx: sIdx, toIdx: sIdx - 1, delta: k, seq: Date.now() });
              scheduleAnimClear(() => setStairAnim(null), 540);
              commitState(() => setStairs(nxt), nxt.join(','), `Moved ${k} from step ${sIdx + 1}`, true);
            },
          });
        }
      });
      return out;
    }
    if (variant === 'traffic-jams') {
      return TRAFFIC_EDGES.filter(([u]) => u === trafficNode).map(([, v]) => ({
        label: `Drive to ${TRAFFIC_NODES[v].label}`,
        apply: () =>
          commitState(
            () => setTrafficNode(v),
            `tj-${v}`,
            `Moved to ${TRAFFIC_NODES[v].label}`,
            true,
            true,
            TRAFFIC_EDGES.every(([a]) => a !== v)
          ),
      }));
    }
    const stripMoves = getStripMovesFor(cells, turn);
    return stripMoves.map((m) => ({
      label: m.label,
      nextCells: m.next,
      apply: () => {
        const isWin =
          variant === 'treblecross'
            ? hasThreeX(m.next)
            : getStripMovesFor(m.next, turn === 'L' ? 'R' : 'L').length === 0;
        triggerStripAnim(cells, m.next, m);
        commitState(() => setCells(m.next), m.next.join(''), m.label, true, true, isWin);
      },
    }));
  }, [winner, variant, coins, rows, stairs, trafficNode, cells, turn]);

  // AI move
  useEffect(() => {
    if (!vsAI || turn !== 'R' || winner || currentLegalMoves.length === 0) return;
    const timer = setTimeout(() => {
      if (variant === 'welter') {
        const wm = findWelterWinningMove(coins);
        if (wm) {
          const m = currentLegalMoves.find((opt) => opt.label === `Coin ${wm.from}→${wm.to}`);
          if (m) {
            m.apply();
            return;
          }
        }
      }
      if (variant === 'treblecross' && treblecrossAnalysis?.winIdx !== null && treblecrossAnalysis?.winIdx !== undefined) {
        const idx = treblecrossAnalysis.winIdx;
        const m = currentLegalMoves.find((opt) => opt.label === `Mark X at ${idx}`);
        if (m) {
          m.apply();
          return;
        }
      }
      // Prefer immediate win or P-position move
      const randIdx = Math.floor(Math.random() * Math.min(2, currentLegalMoves.length));
      currentLegalMoves[randIdx].apply();
    }, 380);
    return () => clearTimeout(timer);
  }, [turn, vsAI, winner, currentLegalMoves.length]);

  useEffect(() => {
    if (demoTrigger > lastDemoRef.current) {
      lastDemoRef.current = demoTrigger;
      if (currentLegalMoves.length > 0) currentLegalMoves[0].apply();
    }
  }, [demoTrigger]);

  const noMovesWinner =
    !winner && currentLegalMoves.length === 0
      ? `${turn === 'L' ? (isImpartial ? 'Player 2' : 'Right') : isImpartial ? 'Player 1' : 'Left'} wins (opponent has no legal moves)!`
      : winner;

  return (
    <div className="panel-card p-4 sm:p-5 space-y-4">
      <EngineToolbar
        turnLabel={
          isImpartial
            ? `Turn: Player ${turn === 'L' ? '1' : '2'}`
            : `Turn: ${turn === 'L' ? 'Left (Blue)' : 'Right (Red)'}`
        }
        turnColorClass={
          isImpartial
            ? 'text-emerald-600 dark:text-emerald-400'
            : turn === 'L'
              ? 'text-[var(--left)]'
              : 'text-[var(--right)]'
        }
        winnerText={noMovesWinner}
        vsAI={vsAI}
        onToggleAI={() => setVsAI((v) => !v)}
        onReset={() => {
          const p = presets.find((x) => x.id === presetId) ?? presets[0];
          loadPreset(p);
        }}
        presets={presets.map((p) => ({ id: p.id, label: p.label }))}
        selectedPreset={presetId}
        onSelectPreset={(id) => {
          const p = presets.find((x) => x.id === id) ?? presets[0];
          loadPreset(p);
        }}
      />

      {/* Interactive Variant Boards */}
      {(variant === 'silver-dollar' || variant === 'welter' || variant === 'nimble') && (
        <div className="panel-subtle p-4 space-y-3">
          <div className="text-xs text-[var(--ink-muted)]">
            {selectedIdx === null
              ? 'Click a coin, then click an empty square to its left.'
              : `Selected coin at square ${coins[selectedIdx]}. Click any highlighted target square to its left:`}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: Math.max(12, ...coins) + 1 }, (_, sq) => {
              const coinAtSq = coins
                .map((c, idx) => (c === sq ? idx : -1))
                .filter((i) => i >= 0);
              const isSelected = selectedIdx !== null && coins[selectedIdx] === sq;
              const isTarget =
                selectedIdx !== null &&
                sq < coins[selectedIdx] &&
                (variant === 'nimble' ||
                  (variant === 'welter' && !coins.includes(sq)) ||
                  (variant === 'silver-dollar' &&
                    !coins.some((c) => c >= sq && c < coins[selectedIdx])));

              return (
                <button
                  key={sq}
                  type="button"
                  onClick={() => {
                    if (winner) return;
                    if (isTarget && selectedIdx !== null) {
                      const fromPos = coins[selectedIdx];
                      const nxt = [...coins];
                      nxt[selectedIdx] = sq;
                      const jumped = variant === 'welter' && coins.some((c) => c > sq && c < fromPos);
                      setCoinAnim({ from: fromPos, to: sq, isJump: jumped, seq: Date.now() });
                      scheduleAnimClear(() => setCoinAnim(null), 420);
                      commitState(
                        () => setCoins(nxt),
                        nxt.join(','),
                        `Moved coin ${fromPos} → ${sq}`,
                        true
                      );
                    } else if (coinAtSq.length > 0) {
                      setSelectedIdx(coinAtSq[0]);
                    }
                  }}
                  className={`relative w-11 h-14 rounded-lg border-2 flex flex-col items-center justify-center transition-all ${
                    isSelected
                      ? 'border-amber-500 bg-amber-100 dark:bg-amber-950/60 scale-105'
                      : isTarget
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 cursor-pointer'
                        : 'border-[var(--border)] bg-[var(--surface)]'
                  }`}
                >
                  <span className="text-[10px] font-mono text-[var(--ink-muted)]">{sq}</span>
                  {coinAnim?.from === sq && coinAtSq.length === 0 && (
                    <span
                      key={`ghost-${coinAnim.seq}`}
                      className="w-6 h-6 rounded-full bg-slate-300/60 dark:bg-slate-600/60 animate-ww-trail-fade"
                    />
                  )}
                  {coinAtSq.length > 0 && (
                    <span
                      key={coinAnim?.to === sq ? `coin-${sq}-${coinAnim.seq}` : `coin-${sq}`}
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shadow-sm ${
                        coinAnim?.to === sq
                          ? coinAnim.isJump
                            ? 'animate-ww-hop-arc'
                            : 'animate-ww-slide-in-left'
                          : ''
                      } ${
                        coinAtSq.includes(dollarIdx)
                          ? 'bg-amber-400 text-amber-950 border border-amber-700'
                          : 'bg-slate-300 dark:bg-slate-600 text-[var(--ink)]'
                      }`}
                    >
                      {coinAtSq.includes(dollarIdx)
                        ? '$'
                        : coinAtSq.length > 1
                          ? coinAtSq.length
                          : '●'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {variant === 'northcott' && (
        <div className="panel-subtle p-4 space-y-2.5">
          {rows.map((rw, rIdx) => (
            <div key={rIdx} className="flex items-center gap-1.5">
              <span className="text-xs font-mono w-12 text-[var(--ink-muted)]">Row {rIdx + 1}</span>
              {Array.from({ length: 8 }, (_, x) => {
                const isL = rw.l === x;
                const isR = rw.r === x;
                const canMoveHere =
                  !winner &&
                  ((turn === 'L' && x < rw.r && x !== rw.l) ||
                    (turn === 'R' && x > rw.l && x !== rw.r));
                return (
                  <button
                    key={x}
                    type="button"
                    disabled={!canMoveHere}
                    onClick={() => {
                      const fromX = turn === 'L' ? rw.l : rw.r;
                      setNorthcottAnim({ rIdx, fromX, toX: x, player: turn, seq: Date.now() });
                      scheduleAnimClear(() => setNorthcottAnim(null), 420);
                      const nxt = rows.map((o, i) =>
                        i === rIdx ? (turn === 'L' ? { ...o, l: x } : { ...o, r: x }) : o
                      );
                      commitState(
                        () => setRows(nxt),
                        JSON.stringify(nxt),
                        `${turn} slid to col ${x} on row ${rIdx + 1}`,
                        true
                      );
                    }}
                    className={`w-10 h-10 rounded-md border flex items-center justify-center font-bold text-xs ${
                      isL
                        ? `bg-blue-600 text-white border-blue-800 ${
                            northcottAnim?.rIdx === rIdx && northcottAnim.toX === x && northcottAnim.player === 'L'
                              ? northcottAnim.toX > northcottAnim.fromX
                                ? 'animate-ww-slide-in-right'
                                : 'animate-ww-slide-in-left'
                              : ''
                          }`
                        : isR
                          ? `bg-red-600 text-white border-red-800 ${
                              northcottAnim?.rIdx === rIdx && northcottAnim.toX === x && northcottAnim.player === 'R'
                                ? northcottAnim.toX > northcottAnim.fromX
                                  ? 'animate-ww-slide-in-right'
                                  : 'animate-ww-slide-in-left'
                                : ''
                            }`
                          : canMoveHere
                            ? 'bg-[var(--surface)] border-[var(--border)] hover:border-amber-500 cursor-pointer'
                            : 'bg-[var(--surface)] border-[var(--border)] opacity-50'
                    }`}
                  >
                    {isL ? (
                      'L'
                    ) : isR ? (
                      'R'
                    ) : northcottAnim?.rIdx === rIdx && northcottAnim.fromX === x ? (
                      <span key={`ng-${northcottAnim.seq}`} className="animate-ww-trail-fade opacity-60">
                        {northcottAnim.player}
                      </span>
                    ) : (
                      x
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {variant === 'staircase-nim' && (
        <div className="panel-subtle p-4 space-y-3">
          <div className="flex items-end gap-2 overflow-x-auto pb-2">
            {stairs.map((cnt, idx) => (
              <div key={idx} className="flex flex-col items-center gap-1.5">
                <div
                  className={`relative w-16 rounded-t-lg border border-[var(--border)] bg-[var(--surface)] p-2 flex flex-col items-center gap-1 ${
                    stairAnim?.toIdx === idx ? 'animate-ww-heap-pulse' : ''
                  }`}
                  style={{ minHeight: `${50 + idx * 18}px` }}
                >
                  {stairAnim?.fromIdx === idx && (
                    <span
                      key={`sd-out-${stairAnim.seq}`}
                      className="absolute -top-3 text-[11px] font-mono font-bold text-amber-600 dark:text-amber-400 animate-ww-float-up pointer-events-none"
                    >
                      -{stairAnim.delta}
                    </span>
                  )}
                  {stairAnim?.toIdx === idx && (
                    <span
                      key={`sd-in-${stairAnim.seq}`}
                      className="absolute -top-3 text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400 animate-ww-float-up pointer-events-none"
                    >
                      +{stairAnim.delta}
                    </span>
                  )}
                  <span className="text-[10px] font-mono text-[var(--ink-muted)]">
                    Step {idx + 1} {idx % 2 === 0 ? '(Odd)' : '(Even)'}
                  </span>
                  <div
                    key={stairAnim?.toIdx === idx ? `st-cnt-${idx}-${stairAnim.seq}` : `st-cnt-${idx}`}
                    className={`font-mono font-bold text-lg text-emerald-600 dark:text-emerald-400 ${
                      stairAnim?.toIdx === idx ? 'animate-ww-disk-drop' : ''
                    }`}
                  >
                    {cnt}
                  </div>
                </div>
                {cnt > 0 && !winner && (
                  <div className="flex gap-1">
                    {[1, ...(cnt > 1 ? [cnt] : [])].map((take) => (
                      <button
                        key={take}
                        type="button"
                        onClick={() => {
                          const nxt = [...stairs];
                          nxt[idx] -= take;
                          if (idx > 0) nxt[idx - 1] += take;
                          setStairAnim({ fromIdx: idx, toIdx: idx - 1, delta: take, seq: Date.now() });
                          scheduleAnimClear(() => setStairAnim(null), 540);
                          commitState(
                            () => setStairs(nxt),
                            nxt.join(','),
                            `Moved ${take} from Step ${idx + 1}`,
                            true
                          );
                        }}
                        className="btn-secondary text-[10px] px-1.5 py-0.5"
                      >
                        -{take}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {variant === 'traffic-jams' && (
        <div className="panel-subtle p-3">
          <svg viewBox="0 0 420 230" className="w-full max-h-[260px]">
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink-muted)" />
              </marker>
            </defs>
            {TRAFFIC_EDGES.map(([u, v], i) => {
              const nu = TRAFFIC_NODES[u];
              const nv = TRAFFIC_NODES[v];
              const canTake = !winner && u === trafficNode;
              const dx = nv.x - nu.x;
              const dy = nv.y - nu.y;
              const len = Math.hypot(dx, dy) || 1;
              const sx = nu.x + (dx / len) * 20;
              const sy = nu.y + (dy / len) * 20;
              const ex = nv.x - (dx / len) * 22;
              const ey = nv.y - (dy / len) * 22;
              return (
                <line
                  key={i}
                  x1={sx}
                  y1={sy}
                  x2={ex}
                  y2={ey}
                  stroke={canTake ? 'var(--gold)' : 'var(--border)'}
                  strokeWidth={canTake ? 3.5 : 2}
                  markerEnd="url(#arrow)"
                />
              );
            })}
            {TRAFFIC_NODES.map((n) => {
              const isReachable = !winner && TRAFFIC_EDGES.some(([u, v]) => u === trafficNode && v === n.id);
              return (
                <g
                  key={n.id}
                  onClick={() => {
                    if (!isReachable) return;
                    const isWin = TRAFFIC_EDGES.every(([u]) => u !== n.id);
                    commitState(() => setTrafficNode(n.id), `tj-${n.id}`, `Drove to ${n.label}`, true, true, isWin);
                  }}
                  className={isReachable ? 'cursor-pointer' : ''}
                >
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={18}
                    fill={isReachable ? 'var(--surface-alt)' : 'var(--surface)'}
                    stroke={isReachable ? 'var(--gold)' : 'var(--border)'}
                    strokeWidth={isReachable ? 3 : 2}
                    style={{ transition: 'stroke 200ms ease, fill 200ms ease' }}
                  />
                  <text
                    x={n.x}
                    y={n.y + 4}
                    textAnchor="middle"
                    className="text-xs font-bold fill-[var(--ink)]"
                  >
                    {n.label}
                  </text>
                </g>
              );
            })}
            {/* Smoothly Gliding Token Indicator */}
            <g
              style={{
                transform: `translate(${TRAFFIC_NODES[trafficNode].x}px, ${TRAFFIC_NODES[trafficNode].y}px)`,
                transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="pointer-events-none"
            >
              <circle r={22} fill="none" stroke="var(--left)" strokeWidth={2.5} opacity={0.45} className="animate-pulse" />
              <circle r={17} fill="var(--left)" opacity={0.92} />
              <text y={4} textAnchor="middle" className="text-xs font-bold fill-white">
                {TRAFFIC_NODES[trafficNode].label}
              </text>
            </g>
          </svg>
        </div>
      )}

      {cells.length > 0 && (
        <div className="panel-subtle p-4 space-y-3">
          <div className="flex flex-wrap justify-center gap-2">
            {cells.map((c, idx) => {
              const matchingMoves = currentLegalMoves.filter((_, mIdx) => {
                const stripMoves = getStripMovesFor(cells, turn);
                return stripMoves[mIdx]?.idx === idx;
              });
              const targetMoves = getStripMovesFor(cells, turn).filter((m) => m.idx === idx);
              const isTargetCell =
                selectedIdx !== null &&
                getStripMovesFor(cells, turn).some((m) => m.idx === selectedIdx && m.target === idx);

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (winner) return;
                    if (isTargetCell && selectedIdx !== null) {
                      const mv = getStripMovesFor(cells, turn).find(
                        (m) => m.idx === selectedIdx && m.target === idx
                      );
                      if (mv) {
                        const isWin = getStripMovesFor(mv.next, turn === 'L' ? 'R' : 'L').length === 0;
                        triggerStripAnim(cells, mv.next, mv);
                        commitState(() => setCells(mv.next), mv.next.join(''), mv.label, true, true, isWin);
                      }
                      return;
                    }
                    if (targetMoves.length === 1 && variant !== 'toppling-dominoes') {
                      const mv = targetMoves[0];
                      const isWin =
                        variant === 'treblecross'
                          ? hasThreeX(mv.next)
                          : getStripMovesFor(mv.next, turn === 'L' ? 'R' : 'L').length === 0;
                      triggerStripAnim(cells, mv.next, mv);
                      commitState(() => setCells(mv.next), mv.next.join(''), mv.label, true, true, isWin);
                      return;
                    }
                    if (targetMoves.length >= 1) {
                      setSelectedIdx(idx);
                    }
                  }}
                  className={`relative w-12 h-14 rounded-lg border-2 flex flex-col items-center justify-center font-bold transition-all ${
                    selectedIdx === idx
                      ? 'border-amber-500 scale-105 ring-2 ring-amber-400/50'
                      : isTargetCell
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 cursor-pointer'
                        : matchingMoves.length > 0
                          ? 'border-[var(--border)] hover:border-amber-500 cursor-pointer'
                          : 'border-[var(--border)] opacity-75'
                  } ${
                    c === 'L'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200'
                      : c === 'R'
                        ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200'
                        : c === 'X'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                          : 'bg-[var(--surface)] text-[var(--ink-muted)]'
                  }`}
                >
                  <span className="text-[10px] font-mono opacity-60">{idx}</span>
                  {(() => {
                    const toppleMatch = stripAnim?.kind === 'topple'
                      ? stripAnim.toppled?.find((t) => t.idx === idx)
                      : undefined;
                    if (toppleMatch && c === '.') {
                      return (
                        <span
                          key={`tp-${idx}-${stripAnim?.seq}`}
                          style={{ animationDelay: `${toppleMatch.order * 40}ms` }}
                          className={`text-base ${
                            toppleMatch.dir === 'L'
                              ? 'animate-ww-domino-topple-left'
                              : 'animate-ww-domino-topple-right'
                          } ${toppleMatch.cell === 'L' ? 'text-blue-600' : 'text-red-600'}`}
                        >
                          {toppleMatch.cell}
                        </span>
                      );
                    }
                    if (stripAnim?.fromIdx === idx && c === '.') {
                      return (
                        <span key={`sf-${idx}-${stripAnim.seq}`} className="text-sm opacity-60 animate-ww-trail-fade">
                          {stripAnim.fromCell === 'L' ? (variant.includes('toads') ? '🐸L' : 'L') : 'R'}
                        </span>
                      );
                    }
                    const isLanding = stripAnim?.toIdx === idx && c !== '.';
                    const isPlaced = stripAnim?.kind === 'place' && stripAnim.placedIndices?.includes(idx);
                    const animCls = isLanding
                      ? stripAnim?.kind === 'hop'
                        ? 'animate-ww-hop-arc'
                        : stripAnim?.kind === 'slide-r'
                          ? 'animate-ww-slide-in-right'
                          : 'animate-ww-slide-in-left'
                      : isPlaced
                        ? 'animate-ww-stone-place'
                        : '';
                    return (
                      <span
                        key={isLanding || isPlaced ? `sc-${idx}-${stripAnim?.seq}` : `sc-${idx}`}
                        className={`text-base ${animCls}`}
                      >
                        {c === 'L' ? (variant.includes('toads') ? '🐸L' : 'L→') : c === 'R' ? (variant.includes('toads') ? '←R' : '←R') : c === 'X' ? 'X' : '·'}
                      </span>
                    );
                  })()}
                </button>
              );
            })}
          </div>

          {selectedIdx !== null && (
            <div className="flex flex-wrap justify-center gap-2">
              {getStripMovesFor(cells, turn)
                .filter((m) => m.idx === selectedIdx)
                .map((m, k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      const isWin = getStripMovesFor(m.next, turn === 'L' ? 'R' : 'L').length === 0;
                      triggerStripAnim(cells, m.next, m);
                      commitState(() => setCells(m.next), m.next.join(''), m.label, true, true, isWin);
                    }}
                    className="btn-primary text-xs px-3 py-1"
                  >
                    {m.label}
                  </button>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Analysis HUD */}
      {showAnalysis && (
        <div className="panel-subtle p-3.5 space-y-1.5 border-l-4 border-l-amber-500">
          {stripCgtValue && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-mono flex items-center gap-2">
                <span className="font-semibold">Canonical Value =</span>
                <MathNotation expr={formatGame(stripCgtValue)} />
              </div>
              <OutcomeBadge outcome={outcomeClass(stripCgtValue)} />
            </div>
          )}
          {treblecrossAnalysis && (
            <div className="text-xs font-mono">
              Octal .007 Nim-Value: <strong>*{treblecrossAnalysis.nimber}</strong>{' '}
              {treblecrossAnalysis.winIdx !== null && `— Immediate XXX win at square ${treblecrossAnalysis.winIdx}!`}
            </div>
          )}
          {coinAnalysis && (
            <div className="text-xs font-mono space-y-1">
              <div>
                Position Value: <strong>{coinAnalysis.label}</strong>
              </div>
              <div className="text-[var(--ink-muted)]">{coinAnalysis.detail}</div>
            </div>
          )}
          {variant === 'backsliding-toads' && (
            <div className="text-xs font-mono text-[var(--ink-muted)]">
              Backsliding allows cycles: repeating a board state 3 times registers a Draw!
            </div>
          )}
        </div>
      )}

      {history.length > 0 && (
        <div className="text-[11px] font-mono text-[var(--ink-muted)] max-h-20 overflow-y-auto">
          Last move: {history[history.length - 1]}
        </div>
      )}
    </div>
  );
}
