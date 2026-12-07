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
import { GameMakerPanel } from '../components/GameMakerPanel';
import { EngineToolbar } from './EngineToolbar';
import { playSound } from '../audio/soundEngine';
import { useMakerUndo } from '../hooks/useMakerUndo';

type StripCell = 'L' | 'R' | '.' | 'X';

interface TrafficNodeItem {
  id: number;
  x: number;
  y: number;
  label: string;
}

interface StripPreset {
  id: string;
  label: string;
  cells?: StripCell[];
  coins?: number[]; // Silver dollar / Welter / Nimble positions (0-indexed)
  dollarIdx?: number;
  rows?: Array<{ l: number; r: number }>; // Northcott
  stairs?: number[]; // Staircase Nim
  trafficNode?: number; // Traffic Jams
  tjNodes?: TrafficNodeItem[];
  tjEdges?: Array<[number, number]>;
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
  const [tjNodes, setTjNodes] = useState<TrafficNodeItem[]>(TRAFFIC_NODES);
  const [tjEdges, setTjEdges] = useState<Array<[number, number]>>(TRAFFIC_EDGES);

  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [turn, setTurn] = useState<'L' | 'R'>('L');
  const [vsAI, setVsAI] = useState(true);
  const [history, setHistory] = useState<string[]>([]);
  const [winner, setWinner] = useState<string | null>(null);
  const [visitedStates, setVisitedStates] = useState<Map<string, number>>(new Map());
  const [makerOpen, setMakerOpen] = useState(false);
  const [makerStripLen, setMakerStripLen] = useState(() =>
    presets[0].cells ? presets[0].cells.length : 12
  );
  const [pieceBrush, setPieceBrush] = useState<StripCell>('L');
  const [coinCountGoal, setCoinCountGoal] = useState(4);
  const [northcottLaneLen, setNorthcottLaneLen] = useState(8);
  const [northcottBrush, setNorthcottBrush] = useState<'L' | 'R'>('L');
  const [northcottRowGoal, setNorthcottRowGoal] = useState(3);
  const [stairStepGoal, setStairStepGoal] = useState(5);
  const [stairMaxCoins, setStairMaxCoins] = useState(5);
  const [tjNodeCount, setTjNodeCount] = useState(6);
  const [tjTool, setTjTool] = useState<'toggle-edge' | 'set-start'>('toggle-edge');
  const [tjPendingNode, setTjPendingNode] = useState<number | null>(null);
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
  const customStartRef = useRef<StripPreset | null>(null);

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
    setTjNodes(p.tjNodes ?? TRAFFIC_NODES);
    setTjEdges(p.tjEdges ?? TRAFFIC_EDGES);
    setMakerStripLen(
      p.cells
        ? p.cells.length
        : p.coins
          ? Math.max(12, ...p.coins.map((c) => c + 1))
          : 8
    );
    if (p.rows && p.rows.length > 0) {
      setNorthcottLaneLen(Math.max(8, ...p.rows.map((r) => r.r + 1)));
      setNorthcottRowGoal(p.rows.length);
    }
    if (p.stairs) setStairStepGoal(p.stairs.length);
    setTjPendingNode(null);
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
    setMakerOpen(false);
    customStartRef.current = null;
    setPieceBrush(variant === 'treblecross' ? 'X' : 'L');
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
    isWinMove?: boolean;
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

  // Evaluate small strip CGT value (returns null if state budget exceeded)
  const evaluateStripBoard = (startBoard: StripCell[]): ShortGame | null => {
    if (
      startBoard.length > 8 ||
      (variant !== 'toads-and-frogs' &&
        variant !== 'ski-jumps' &&
        variant !== 'toppling-dominoes' &&
        variant !== 'seating-boys-girls' &&
        variant !== 'seating-couples' &&
        variant !== 'push-shove')
    ) {
      return null;
    }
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
    return solve(startBoard);
  };

  const stripCgtValue = useMemo(() => evaluateStripBoard(cells), [cells, variant]);

  const computeTreblecrossNimber = (b: StripCell[], grundy: number[]): number => {
    const blocked = b.map((_, i) => {
      if (b[i] === 'X') return true;
      for (let d = -2; d <= 2; d++) {
        if (i + d >= 0 && i + d < b.length && b[i + d] === 'X') return true;
      }
      return false;
    });
    const safeRuns: number[] = [];
    let run = 0;
    for (const blk of blocked) {
      if (!blk) run++;
      else if (run > 0) {
        safeRuns.push(run);
        run = 0;
      }
    }
    if (run > 0) safeRuns.push(run);
    return nimSum(safeRuns.map((r) => grundy[r + 2] ?? 0));
  };

  const treblecrossAnalysis = useMemo(() => {
    if (variant !== 'treblecross') return null;
    // Empty segments between X's at distance >= 2 from any X correspond to .007(r + 2)!
    const sol = solveOctal('.007', Math.max(16, cells.length + 4));
    // Check immediate winning move (making XXX)
    for (let i = 0; i < cells.length; i++) {
      if (cells[i] === '.') {
        const nxt = [...cells];
        nxt[i] = 'X';
        if (hasThreeX(nxt)) return { nimber: 1, winIdx: i, grundy: sol.grundy };
      }
    }
    return { nimber: computeTreblecrossNimber(cells, sol.grundy), winIdx: null as number | null, grundy: sol.grundy };
  }, [cells, variant]);

  const silverDollarNimber = (coinPos: number[]) => {
    const sorted = [...coinPos].sort((a, b) => a - b);
    const heaps: number[] = [];
    for (let i = sorted.length - 1; i >= 0; i -= 2) {
      const prev = i - 1 >= 0 ? sorted[i - 1] : -1;
      heaps.push(sorted[i] - prev - 1);
    }
    return { heaps, xr: nimSum(heaps) };
  };

  const isPartizanStripMoveOptimal = (nextBoard: StripCell[], player: 'L' | 'R'): boolean => {
    if (variant === 'treblecross') {
      if (hasThreeX(nextBoard)) return true;
      if (treblecrossAnalysis?.winIdx !== null && treblecrossAnalysis?.winIdx !== undefined) return false;
      if (!treblecrossAnalysis || treblecrossAnalysis.nimber === 0) return true;
      if (cells.some((_, i) => cells[i] !== nextBoard[i] && i > 0 && nextBoard[i - 1] === 'X')) {
        // Creating adjacent XX lets opponent immediately make XXX unless opponent already loses
      }
      for (let i = 0; i < nextBoard.length; i++) {
        if (nextBoard[i] === '.') {
          const opp = [...nextBoard];
          opp[i] = 'X';
          if (hasThreeX(opp)) return false;
        }
      }
      return computeTreblecrossNimber(nextBoard, treblecrossAnalysis.grundy) === 0;
    }
    if (variant === 'backsliding-toads') return true;
    if (cells.length > 8) return true;
    const isWinOc = (oc: 'L' | 'R' | 'N' | 'P') =>
      player === 'L' ? oc === 'L' || oc === 'P' : oc === 'R' || oc === 'P';
    const postVal = evaluateStripBoard(nextBoard);
    if (!postVal) return true;
    if (isWinOc(outcomeClass(postVal))) return true;
    // Check if any winning move existed from current position
    const allMvs = getStripMovesFor(cells, player);
    const anyWinExists = allMvs.some((m) => {
      const v = evaluateStripBoard(m.next);
      return v ? isWinOc(outcomeClass(v)) : false;
    });
    return !anyWinExists;
  };

  const coinAnalysis = useMemo(() => {
    if (variant === 'silver-dollar') {
      const { heaps, xr } = silverDollarNimber(coins);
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
      const loopy = solveLoopyImpartial(tjNodes.length, tjEdges);
      const st = loopy[trafficNode] ?? loopy[0];
      return {
        label: `${st.label}-position${st.remoteness !== null ? ` (rem ${st.remoteness})` : ' (Draw cycle)'}`,
        isWin: st.label === 'N',
        detail: tjNodes.map((n, i) => `${n.label}:${loopy[i]?.label ?? '?'}${loopy[i]?.remoteness ?? '∞'}`).join(' · '),
      };
    }
    return null;
  }, [variant, coins, rows, stairs, trafficNode, tjNodes, tjEdges]);

  const triggerStripAnim = (prevBoard: StripCell[], nextBoard: StripCell[], mv: { idx: number; target?: number }): number => {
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
      return toppled.length;
    }
    if (variant === 'seating-boys-girls' || variant === 'seating-couples' || variant === 'treblecross') {
      const placedIndices: number[] = [];
      for (let i = 0; i < nextBoard.length; i++) {
        if (prevBoard[i] !== nextBoard[i]) placedIndices.push(i);
      }
      setStripAnim({ seq, kind: 'place', placedIndices });
      scheduleAnimClear(() => setStripAnim(null), 350);
      return 0;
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
    return 0;
  };

  const commitState = (
    nextFn: () => void,
    stateKey: string,
    logText: string,
    byUser: boolean,
    isOpt = true,
    isWin = false,
    soundMeta?: { jumped?: boolean; toppledCount?: number }
  ) => {
    const actor = vsAI && turn === 'R' ? 'ai' : 'user';
    if (variant === 'silver-dollar' || variant === 'nimble') {
      playSound('coin', { actor });
    } else if (variant === 'welter') {
      if (soundMeta?.jumped) {
        playSound('hop', { actor, pitch: 1.1 });
        playSound('coin', { actor, delayMs: 45 });
      } else {
        playSound('coin', { actor });
      }
    } else if (variant === 'northcott' || variant === 'staircase-nim' || variant === 'push-shove') {
      playSound('slide', { actor });
    } else if (variant === 'traffic-jams') {
      playSound('switch', { actor });
    } else if (
      variant === 'seating-boys-girls' ||
      variant === 'seating-couples' ||
      variant === 'treblecross'
    ) {
      playSound('stone', { actor, pitch: turn === 'L' ? 1.06 : 0.94 });
    } else if (variant === 'toppling-dominoes') {
      playSound('domino', { actor });
      const toppledCount = soundMeta?.toppledCount ?? 0;
      if (toppledCount > 1) {
        playSound('fall', { actor, count: toppledCount - 1, delayMs: 55 });
      }
    } else {
      playSound('hop', { actor, pitch: logText.toLowerCase().includes('jump') ? 1.15 : 0.96 });
    }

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
            isWinMove:
              variant === 'silver-dollar'
                ? silverDollarNimber(coins).xr === 0 || silverDollarNimber(nxt).xr === 0
                : variant === 'welter'
                  ? welterValue(coins) === 0 || welterValue(nxt) === 0
                  : nimSum(coins) === 0 || nimSum(nxt) === 0,
            apply: () => {
              const jumped = variant === 'welter' && coins.some((c) => c > to && c < pos);
              const isOpt =
                variant === 'silver-dollar'
                  ? silverDollarNimber(coins).xr === 0 || silverDollarNimber(nxt).xr === 0
                  : variant === 'welter'
                    ? welterValue(coins) === 0 || welterValue(nxt) === 0
                    : nimSum(coins) === 0 || nimSum(nxt) === 0;
              setCoinAnim({ from: pos, to, isJump: jumped, seq: Date.now() });
              scheduleAnimClear(() => setCoinAnim(null), 420);
              commitState(
                () => setCoins(nxt),
                nxt.join(','),
                `Moved coin ${pos} → ${to}`,
                true,
                isOpt,
                false,
                { jumped }
              );
            },
          });
        }
      });
      return out;
    }
    if (variant === 'northcott') {
      const prevGapSum = nimSum(rows.map((r) => Math.abs(r.r - r.l) - 1));
      const out: MoveOption[] = [];
      rows.forEach((row, rIdx) => {
        if (turn === 'L') {
          for (let x = 0; x < row.r; x++) {
            if (x === row.l) continue;
            const nxt = rows.map((rw, i) => (i === rIdx ? { ...rw, l: x } : rw));
            const nextGapSum = nimSum(nxt.map((r) => Math.abs(r.r - r.l) - 1));
            const isOpt = prevGapSum === 0 || nextGapSum === 0;
            out.push({
              label: `Row ${rIdx + 1}: L ${row.l}→${x}`,
              isWinMove: isOpt,
              apply: () => {
                setNorthcottAnim({ rIdx, fromX: row.l, toX: x, player: 'L', seq: Date.now() });
                scheduleAnimClear(() => setNorthcottAnim(null), 420);
                commitState(() => setRows(nxt), JSON.stringify(nxt), `L moved row ${rIdx + 1} to ${x}`, true, isOpt);
              },
            });
          }
        } else {
          for (let x = row.l + 1; x <= 7; x++) {
            if (x === row.r) continue;
            const nxt = rows.map((rw, i) => (i === rIdx ? { ...rw, r: x } : rw));
            const nextGapSum = nimSum(nxt.map((r) => Math.abs(r.r - r.l) - 1));
            const isOpt = prevGapSum === 0 || nextGapSum === 0;
            out.push({
              label: `Row ${rIdx + 1}: R ${row.r}→${x}`,
              isWinMove: isOpt,
              apply: () => {
                setNorthcottAnim({ rIdx, fromX: row.r, toX: x, player: 'R', seq: Date.now() });
                scheduleAnimClear(() => setNorthcottAnim(null), 420);
                commitState(() => setRows(nxt), JSON.stringify(nxt), `R moved row ${rIdx + 1} to ${x}`, true, isOpt);
              },
            });
          }
        }
      });
      return out;
    }
    if (variant === 'staircase-nim') {
      const prevOddXor = nimSum(stairs.filter((_, i) => i % 2 === 0));
      const out: MoveOption[] = [];
      stairs.forEach((cnt, sIdx) => {
        for (let k = 1; k <= cnt; k++) {
          const nxt = [...stairs];
          nxt[sIdx] -= k;
          if (sIdx > 0) nxt[sIdx - 1] += k;
          const nextOddXor = nimSum(nxt.filter((_, i) => i % 2 === 0));
          const isOpt = prevOddXor === 0 || nextOddXor === 0;
          out.push({
            label: `Step ${sIdx + 1}: move ${k} down`,
            isWinMove: isOpt,
            apply: () => {
              setStairAnim({ fromIdx: sIdx, toIdx: sIdx - 1, delta: k, seq: Date.now() });
              scheduleAnimClear(() => setStairAnim(null), 540);
              commitState(() => setStairs(nxt), nxt.join(','), `Moved ${k} from step ${sIdx + 1}`, true, isOpt);
            },
          });
        }
      });
      return out;
    }
    if (variant === 'traffic-jams') {
      const loopy = solveLoopyImpartial(tjNodes.length, tjEdges);
      const canWinNow = loopy[trafficNode]?.label === 'N';
      return tjEdges.filter(([u]) => u === trafficNode).map(([, v]) => {
        const isWin = tjEdges.every(([a]) => a !== v);
        const isOpt = !canWinNow || isWin || loopy[v]?.label === 'P';
        return {
          label: `Drive to ${tjNodes[v]?.label ?? v}`,
          isWinMove: isOpt,
          apply: () =>
            commitState(
              () => setTrafficNode(v),
              `tj-${v}`,
              `Moved to ${tjNodes[v]?.label ?? v}`,
              true,
              isOpt,
              isWin
            ),
        };
      });
    }
    const stripMoves = getStripMovesFor(cells, turn);
    return stripMoves.map((m) => ({
      label: m.label,
      nextCells: m.next,
      isWinMove: isPartizanStripMoveOptimal(m.next, turn),
      apply: () => {
        const isWin =
          variant === 'treblecross'
            ? hasThreeX(m.next)
            : getStripMovesFor(m.next, turn === 'L' ? 'R' : 'L').length === 0;
        const isOpt = isWin || isPartizanStripMoveOptimal(m.next, turn);
        const toppledCount = triggerStripAnim(cells, m.next, m);
        commitState(() => setCells(m.next), m.next.join(''), m.label, true, isOpt, isWin, { toppledCount });
      },
    }));
  }, [winner, variant, coins, rows, stairs, trafficNode, cells, turn, tjNodes, tjEdges]);

  // AI move
  useEffect(() => {
    if (!vsAI || turn !== 'R' || winner || currentLegalMoves.length === 0 || makerOpen) return;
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
  }, [turn, vsAI, winner, currentLegalMoves.length, makerOpen]);

  useEffect(() => {
    if (demoTrigger > lastDemoRef.current) {
      lastDemoRef.current = demoTrigger;
      const optMove = currentLegalMoves.find((m) => m.isWinMove) ?? currentLegalMoves[0];
      if (optMove) optMove.apply();
    }
  }, [demoTrigger]);

  const noMovesWinner =
    !winner && currentLegalMoves.length === 0
      ? `${turn === 'L' ? (isImpartial ? 'Player 2' : 'Right') : isImpartial ? 'Player 1' : 'Left'} wins (opponent has no legal moves)!`
      : winner;

  const isCoinStrip = variant === 'silver-dollar' || variant === 'welter' || variant === 'nimble';
  const isPieceStrip = !isCoinStrip && variant !== 'northcott' && variant !== 'staircase-nim' && variant !== 'traffic-jams';

  const cloneStripPreset = (p: StripPreset): StripPreset => ({
    ...p,
    cells: p.cells ? [...p.cells] : undefined,
    coins: p.coins ? [...p.coins] : undefined,
    rows: p.rows ? p.rows.map((r) => ({ ...r })) : undefined,
    stairs: p.stairs ? [...p.stairs] : undefined,
    tjNodes: p.tjNodes ? p.tjNodes.map((n) => ({ ...n })) : undefined,
    tjEdges: p.tjEdges ? p.tjEdges.map(([u, v]) => [u, v] as [number, number]) : undefined,
  });

  const makerUndo = useMakerUndo<{
    presetId: string;
    cells: StripCell[];
    coins: number[];
    dollarIdx: number;
    rows: Array<{ l: number; r: number }>;
    stairs: number[];
    trafficNode: number;
    tjNodes: TrafficNodeItem[];
    tjEdges: Array<[number, number]>;
    makerStripLen: number;
    customStart: StripPreset | null;
  }>({
    active: makerOpen,
    resetKey: `${game.id}:${variant}`,
    snapshotKey: makerOpen
      ? isPieceStrip
        ? cells.join('')
        : isCoinStrip
          ? `${makerStripLen}:${dollarIdx}:${coins.join(',')}`
          : variant === 'northcott'
            ? `${northcottLaneLen}:${JSON.stringify(rows)}`
            : variant === 'staircase-nim'
              ? stairs.join(',')
              : JSON.stringify({ trafficNode, tjNodes, tjEdges })
      : '',
    getSnapshot: () => ({
      presetId,
      cells: [...cells],
      coins: [...coins],
      dollarIdx,
      rows: rows.map((r) => ({ ...r })),
      stairs: [...stairs],
      trafficNode,
      tjNodes: tjNodes.map((n) => ({ ...n })),
      tjEdges: tjEdges.map(([u, v]) => [u, v] as [number, number]),
      makerStripLen,
      customStart: customStartRef.current ? cloneStripPreset(customStartRef.current) : null,
    }),
    applySnapshot: (snap) => {
      customStartRef.current = snap.customStart ? cloneStripPreset(snap.customStart) : null;
      loadPreset({
        id: snap.presetId,
        label: snap.customStart?.label ?? 'Custom',
        cells: isPieceStrip ? [...snap.cells] : undefined,
        coins: isCoinStrip ? [...snap.coins] : undefined,
        dollarIdx: snap.dollarIdx,
        rows: variant === 'northcott' ? snap.rows.map((r) => ({ ...r })) : undefined,
        stairs: variant === 'staircase-nim' ? [...snap.stairs] : undefined,
        trafficNode: snap.trafficNode,
        tjNodes: snap.tjNodes.map((n) => ({ ...n })),
        tjEdges: snap.tjEdges.map(([u, v]) => [u, v] as [number, number]),
      });
      setMakerStripLen(snap.makerStripLen);
    },
  });

  const commitCustomStrip = (p: StripPreset) => {
    customStartRef.current = p;
    loadPreset(p);
  };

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
          if (customStartRef.current) {
            loadPreset(customStartRef.current);
          } else {
            const p = presets.find((x) => x.id === presetId) ?? presets[0];
            loadPreset(p);
          }
        }}
        presets={presets.map((p) => ({ id: p.id, label: p.label }))}
        selectedPreset={presetId}
        onSelectPreset={(id) => {
          customStartRef.current = null;
          setMakerOpen(false);
          const p = presets.find((x) => x.id === id) ?? presets[0];
          loadPreset(p);
        }}
        makerOpen={makerOpen}
        onToggleMaker={() => {
          setTjPendingNode(null);
          setMakerOpen((v) => !v);
        }}
      />

      {makerOpen && isPieceStrip && (
        <GameMakerPanel
          title={variant === 'treblecross' ? 'Treblecross Strip Builder' : 'Strip Position Builder'}
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          hint={
            variant === 'treblecross'
              ? 'Resize the strip and click any square below to toggle X / empty.'
              : 'Select a brush (L / R / ·), resize length, and click strip squares below to place or clear pieces.'
          }
          onRandomize={() => {
            const len = Math.max(3, Math.min(variant === 'treblecross' ? 18 : 14, makerStripLen));
            const next: StripCell[] = Array(len).fill('.');
            if (variant === 'treblecross') {
              for (let i = 0; i < len; i++) {
                if (Math.random() < 0.28) {
                  const hasNearX =
                    (i >= 1 && next[i - 1] === 'X') ||
                    (i >= 2 && next[i - 2] === 'X');
                  if (!hasNearX) next[i] = 'X';
                }
              }
            } else if (variant === 'seating-boys-girls') {
              for (let i = 0; i < len; i++) {
                if (Math.random() < 0.35) {
                  const cand: StripCell = Math.random() < 0.5 ? 'L' : 'R';
                  const opp: StripCell = cand === 'L' ? 'R' : 'L';
                  if (i === 0 || next[i - 1] !== opp) next[i] = cand;
                }
              }
            } else if (variant === 'seating-couples') {
              for (let i = 0; i + 1 < len; i += 2) {
                if (Math.random() < 0.3) {
                  const a: StripCell = Math.random() < 0.5 ? 'L' : 'R';
                  const b: StripCell = a === 'L' ? 'R' : 'L';
                  next[i] = a;
                  next[i + 1] = b;
                }
              }
            } else {
              for (let i = 0; i < len; i++) {
                const r = Math.random();
                next[i] = r < 0.28 ? 'L' : r < 0.56 ? 'R' : '.';
              }
              if (!next.includes('L')) next[0] = 'L';
              if (!next.includes('R')) next[len - 1] = 'R';
            }
            commitCustomStrip({ id: 'custom', label: 'Custom Strip', cells: next });
          }}
          onClear={() => {
            const empty: StripCell[] = Array(makerStripLen).fill('.');
            commitCustomStrip({ id: 'custom', label: 'Custom Empty', cells: empty });
          }}
          onDone={() => setMakerOpen(false)}
        >
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Length ({makerStripLen}):</span>
              <input
                type="range"
                min={3}
                max={variant === 'treblecross' ? 18 : 14}
                value={makerStripLen}
                onChange={(e) => {
                  const nl = Number(e.target.value);
                  setMakerStripLen(nl);
                  const resized: StripCell[] = Array.from({ length: nl }, (_, i) => cells[i] ?? '.');
                  commitCustomStrip({ id: 'custom', label: 'Custom Strip', cells: resized });
                }}
                className="w-28"
              />
            </label>
            {variant !== 'treblecross' && (
              <div className="inline-flex items-center gap-1">
                <span className="text-[var(--ink-muted)]">Brush:</span>
                {(['L', 'R', '.'] as StripCell[]).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setPieceBrush(b)}
                    className={`px-2 py-0.5 rounded border font-mono font-bold ${
                      pieceBrush === b
                        ? 'bg-[var(--ink)] text-[var(--surface)] border-transparent'
                        : 'border-[var(--border)] bg-[var(--surface)]'
                    }`}
                  >
                    {b === '.' ? 'Empty (·)' : b}
                  </button>
                ))}
              </div>
            )}
          </div>
        </GameMakerPanel>
      )}

      {makerOpen && isCoinStrip && (
        <GameMakerPanel
          title="Coin Strip Builder"
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          hint={
            variant === 'nimble'
              ? 'Click strip squares below to add a coin (stacking allowed), or edit coin stacks directly here.'
              : 'Click any square below to toggle a coin on/off, or set the strip length & random coin count.'
          }
          onRandomize={() => {
            const len = Math.max(6, Math.min(20, makerStripLen));
            const cnt = Math.max(2, Math.min(8, Math.min(coinCountGoal, variant === 'nimble' ? 8 : len - 1)));
            let nextCoins: number[] = [];
            if (variant === 'nimble') {
              nextCoins = Array.from({ length: cnt }, () => 1 + Math.floor(Math.random() * (len - 1))).sort(
                (a, b) => a - b
              );
            } else {
              const pool = Array.from({ length: len }, (_, i) => i).sort(() => Math.random() - 0.5);
              nextCoins = pool.slice(0, cnt).sort((a, b) => a - b);
            }
            commitCustomStrip({
              id: 'custom',
              label: 'Custom Coins',
              coins: nextCoins,
              dollarIdx: variant === 'silver-dollar' ? nextCoins.length - 1 : -1,
            });
          }}
          onDone={() => setMakerOpen(false)}
        >
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Strip Length ({makerStripLen}):</span>
              <input
                type="range"
                min={6}
                max={20}
                value={makerStripLen}
                onChange={(e) => {
                  const nl = Number(e.target.value);
                  setMakerStripLen(nl);
                  const clamped = coins.filter((c) => c < nl);
                  commitCustomStrip({
                    id: 'custom',
                    label: 'Custom Coins',
                    coins: clamped,
                    dollarIdx: variant === 'silver-dollar' ? Math.max(0, clamped.length - 1) : -1,
                  });
                }}
                className="w-24"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Random Coins ({coinCountGoal}):</span>
              <input
                type="range"
                min={2}
                max={8}
                value={coinCountGoal}
                onChange={(e) => setCoinCountGoal(Number(e.target.value))}
                className="w-20"
              />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {coins.map((c, idx) => (
              <span
                key={`${c}-${idx}`}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--surface)] font-mono"
              >
                {variant === 'silver-dollar' && idx === dollarIdx ? '$' : ''}@{c}
                {coins.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const nxt = coins.filter((_, i) => i !== idx);
                      commitCustomStrip({
                        id: 'custom',
                        label: 'Custom Coins',
                        coins: nxt,
                        dollarIdx: variant === 'silver-dollar' ? nxt.length - 1 : -1,
                      });
                    }}
                    className="text-red-600 font-bold ml-0.5"
                  >
                    ×
                  </button>
                )}
              </span>
            ))}
          </div>
        </GameMakerPanel>
      )}

      {makerOpen && variant === 'northcott' && (
        <GameMakerPanel
          title="Northcott Checkerboard Builder"
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          hint="Choose piece brush (L or R) and click squares in any row below (keeping L to the left of R), or randomize."
          onRandomize={() => {
            const rc = Math.max(1, Math.min(7, northcottRowGoal));
            const ll = Math.max(5, Math.min(14, northcottLaneLen));
            const nextRows = Array.from({ length: rc }, () => {
              const a = Math.floor(Math.random() * (ll - 1));
              const b = a + 1 + Math.floor(Math.random() * (ll - 1 - a));
              return { l: a, r: b };
            });
            commitCustomStrip({ id: 'custom', label: 'Custom Northcott', rows: nextRows });
          }}
          onDone={() => setMakerOpen(false)}
        >
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Rows ({rows.length}):</span>
              <input
                type="range"
                min={1}
                max={7}
                value={rows.length}
                onChange={(e) => {
                  const nr = Number(e.target.value);
                  setNorthcottRowGoal(nr);
                  const nextRows = Array.from({ length: nr }, (_, i) => rows[i] ?? { l: 1, r: Math.max(3, northcottLaneLen - 2) });
                  commitCustomStrip({ id: 'custom', label: 'Custom Northcott', rows: nextRows });
                }}
                className="w-20"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Lane Length ({northcottLaneLen}):</span>
              <input
                type="range"
                min={5}
                max={14}
                value={northcottLaneLen}
                onChange={(e) => {
                  const ll = Number(e.target.value);
                  setNorthcottLaneLen(ll);
                  const clamped = rows.map((rw) => {
                    const r = Math.min(ll - 1, Math.max(1, rw.r));
                    const l = Math.min(r - 1, Math.max(0, rw.l));
                    return { l, r };
                  });
                  commitCustomStrip({ id: 'custom', label: 'Custom Northcott', rows: clamped });
                }}
                className="w-24"
              />
            </label>
            <div className="inline-flex items-center gap-1">
              <span className="text-[var(--ink-muted)]">Place:</span>
              {(['L', 'R'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setNorthcottBrush(p)}
                  className={`px-2 py-0.5 rounded border font-bold ${
                    northcottBrush === p
                      ? p === 'L'
                        ? 'bg-blue-600 text-white border-transparent'
                        : 'bg-red-600 text-white border-transparent'
                      : 'border-[var(--border)] bg-[var(--surface)]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </GameMakerPanel>
      )}

      {makerOpen && variant === 'staircase-nim' && (
        <GameMakerPanel
          title="Staircase Builder"
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          hint="Adjust step count, set coins directly on each step below, or randomize heights."
          onRandomize={() => {
            const cnt = Math.max(2, Math.min(9, stairStepGoal));
            const nextStairs: number[] = Array.from({ length: cnt }, () =>
              Math.floor(Math.random() * (stairMaxCoins + 1))
            );
            if (Math.max(0, ...nextStairs) === 0) nextStairs[cnt - 1] = 2;
            commitCustomStrip({ id: 'custom', label: 'Custom Staircase', stairs: nextStairs });
          }}
          onClear={() => {
            commitCustomStrip({ id: 'custom', label: 'Empty Steps', stairs: Array(stairStepGoal).fill(0) });
          }}
          onDone={() => setMakerOpen(false)}
        >
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Steps ({stairs.length}):</span>
              <input
                type="range"
                min={2}
                max={9}
                value={stairs.length}
                onChange={(e) => {
                  const sc = Number(e.target.value);
                  setStairStepGoal(sc);
                  const next = Array.from({ length: sc }, (_, i) => stairs[i] ?? 1);
                  commitCustomStrip({ id: 'custom', label: 'Custom Staircase', stairs: next });
                }}
                className="w-24"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Max Coins/Step ({stairMaxCoins}):</span>
              <input
                type="range"
                min={2}
                max={9}
                value={stairMaxCoins}
                onChange={(e) => setStairMaxCoins(Number(e.target.value))}
                className="w-20"
              />
            </label>
          </div>
        </GameMakerPanel>
      )}

      {makerOpen && variant === 'traffic-jams' && (
        <GameMakerPanel
          title="Traffic Graph Builder"
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          hint={
            tjTool === 'set-start'
              ? 'Click any non-Exit node on the graph below to move the starting token there.'
              : tjPendingNode !== null
                ? `Click a destination node to toggle directed road ${tjNodes[tjPendingNode]?.label ?? '?'} → v.`
                : 'Click source node u then target node v to add/remove a one-way road (Exit has 0 outgoing roads).'
          }
          onRandomize={() => {
            const n = Math.max(4, Math.min(8, tjNodeCount));
            const nodes: TrafficNodeItem[] = Array.from({ length: n }, (_, i) => {
              if (i === 0) return { id: 0, x: 56, y: 115, label: 'A' };
              if (i === n - 1) return { id: i, x: 364, y: 115, label: 'Exit' };
              const col = Math.floor((i - 1) / 2);
              const totalCols = Math.ceil((n - 2) / 2);
              const x = Math.round(135 + ((col + 0.3) / Math.max(1, totalCols)) * 180);
              const y = i % 2 === 1 ? 58 : 172;
              return { id: i, x, y, label: String.fromCharCode(65 + i) };
            });
            const edges: Array<[number, number]> = [];
            const addEdge = (u: number, v: number) => {
              if (u === v || u === n - 1) return;
              if (!edges.some(([a, b]) => a === u && b === v)) edges.push([u, v]);
            };
            // Forward backbone toward Exit + cycle among earlier nodes
            for (let i = 0; i < n - 1; i++) addEdge(i, i + 1);
            if (n >= 4) addEdge(1, 0);
            if (n >= 5) {
              addEdge(2, 1);
              addEdge(1, 3);
            }
            for (let i = 0; i < n - 1; i++) {
              for (let j = 0; j < n; j++) {
                if (i !== j && Math.random() < 0.25) addEdge(i, j);
              }
            }
            commitCustomStrip({
              id: 'custom',
              label: `Custom (${n} junctions)`,
              trafficNode: 0,
              tjNodes: nodes,
              tjEdges: edges,
            });
          }}
          onDone={() => {
            setTjPendingNode(null);
            setMakerOpen(false);
          }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1">
              <span className="text-[var(--ink-muted)]">Tool:</span>
              <button
                type="button"
                onClick={() => {
                  setTjPendingNode(null);
                  setTjTool('toggle-edge');
                }}
                className={`px-2 py-1 rounded border ${
                  tjTool === 'toggle-edge'
                    ? 'bg-[var(--ink)] text-[var(--surface)] border-transparent font-medium'
                    : 'border-[var(--border)] bg-[var(--surface)]'
                }`}
              >
                Toggle Road (u → v)
              </button>
              <button
                type="button"
                onClick={() => {
                  setTjPendingNode(null);
                  setTjTool('set-start');
                }}
                className={`px-2 py-1 rounded border ${
                  tjTool === 'set-start'
                    ? 'bg-[var(--ink)] text-[var(--surface)] border-transparent font-medium'
                    : 'border-[var(--border)] bg-[var(--surface)]'
                }`}
              >
                Move Start Token
              </button>
            </div>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Nodes ({tjNodeCount}):</span>
              <input
                type="range"
                min={4}
                max={8}
                value={tjNodeCount}
                onChange={(e) => setTjNodeCount(Number(e.target.value))}
                className="w-24"
              />
            </label>
          </div>
        </GameMakerPanel>
      )}

      {/* Interactive Variant Boards */}
      {isCoinStrip && (
        <div className="panel-subtle p-4 space-y-3">
          <div className="text-xs text-[var(--ink-muted)]">
            {makerOpen
              ? 'Maker mode: click any square below to toggle a coin (or add one in Nimble).'
              : selectedIdx === null
                ? 'Click a coin, then click an empty square to its left.'
                : `Selected coin at square ${coins[selectedIdx]}. Click any highlighted target square to its left:`}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: Math.max(makerStripLen, 12, ...coins.map((c) => c + 1)) }, (_, sq) => {
              const coinAtSq = coins
                .map((c, idx) => (c === sq ? idx : -1))
                .filter((i) => i >= 0);
              const isSelected = !makerOpen && selectedIdx !== null && coins[selectedIdx] === sq;
              const isTarget =
                !makerOpen &&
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
                    if (makerOpen) {
                      let nxt: number[];
                      if (variant === 'nimble') {
                        nxt = [...coins, sq].sort((a, b) => a - b);
                      } else if (coinAtSq.length > 0 && coins.length > 1) {
                        nxt = coins.filter((_, i) => i !== coinAtSq[0]);
                      } else if (coinAtSq.length === 0) {
                        nxt = [...coins, sq].sort((a, b) => a - b);
                      } else {
                        return;
                      }
                      commitCustomStrip({
                        id: 'custom',
                        label: 'Custom Coins',
                        coins: nxt,
                        dollarIdx: variant === 'silver-dollar' ? nxt.length - 1 : -1,
                      });
                      return;
                    }
                    if (winner) return;
                    if (isTarget && selectedIdx !== null) {
                      const fromPos = coins[selectedIdx];
                      const nxt = [...coins];
                      nxt[selectedIdx] = sq;
                      const jumped = variant === 'welter' && coins.some((c) => c > sq && c < fromPos);
                      const coinPrevXor =
                        variant === 'silver-dollar'
                          ? silverDollarNimber(coins).xr
                          : variant === 'welter'
                            ? welterValue(coins)
                            : nimSum(coins);
                      const coinNextXor =
                        variant === 'silver-dollar'
                          ? silverDollarNimber(nxt).xr
                          : variant === 'welter'
                            ? welterValue(nxt)
                            : nimSum(nxt);
                      setCoinAnim({ from: fromPos, to: sq, isJump: jumped, seq: Date.now() });
                      scheduleAnimClear(() => setCoinAnim(null), 420);
                      commitState(
                        () => setCoins(nxt),
                        nxt.join(','),
                        `Moved coin ${fromPos} → ${sq}`,
                        true,
                        coinPrevXor === 0 || coinNextXor === 0,
                        false,
                        { jumped }
                      );
                    } else if (coinAtSq.length > 0) {
                      playSound('select');
                      setSelectedIdx(coinAtSq[0]);
                    }
                  }}
                  className={`relative w-11 h-14 rounded-lg border-2 flex flex-col items-center justify-center transition-all ${
                    isSelected
                      ? 'border-amber-500 bg-amber-100 dark:bg-amber-950/60 scale-105'
                      : isTarget
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 cursor-pointer'
                        : makerOpen
                          ? 'border-amber-300 bg-[var(--surface)] hover:border-amber-500 cursor-pointer'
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
            <div key={rIdx} className="flex items-center gap-1.5 overflow-x-auto">
              <span className="text-xs font-mono w-12 shrink-0 text-[var(--ink-muted)]">Row {rIdx + 1}</span>
              {Array.from({ length: Math.max(northcottLaneLen, ...rows.map((r) => r.r + 1), 8) }, (_, x) => {
                const isL = rw.l === x;
                const isR = rw.r === x;
                const canPlaceInMaker =
                  makerOpen &&
                  ((northcottBrush === 'L' && x < rw.r) || (northcottBrush === 'R' && x > rw.l));
                const canMoveHere =
                  !makerOpen &&
                  !winner &&
                  ((turn === 'L' && x < rw.r && x !== rw.l) ||
                    (turn === 'R' && x > rw.l && x !== rw.r));
                return (
                  <button
                    key={x}
                    type="button"
                    disabled={makerOpen ? !canPlaceInMaker : !canMoveHere}
                    onClick={() => {
                      if (makerOpen) {
                        const nxt = rows.map((o, i) =>
                          i === rIdx ? (northcottBrush === 'L' ? { ...o, l: x } : { ...o, r: x }) : o
                        );
                        commitCustomStrip({ id: 'custom', label: 'Custom Northcott', rows: nxt });
                        return;
                      }
                      const fromX = turn === 'L' ? rw.l : rw.r;
                      setNorthcottAnim({ rIdx, fromX, toX: x, player: turn, seq: Date.now() });
                      scheduleAnimClear(() => setNorthcottAnim(null), 420);
                      const prevGapSum = nimSum(rows.map((r) => Math.abs(r.r - r.l) - 1));
                      const nxt = rows.map((o, i) =>
                        i === rIdx ? (turn === 'L' ? { ...o, l: x } : { ...o, r: x }) : o
                      );
                      const nextGapSum = nimSum(nxt.map((r) => Math.abs(r.r - r.l) - 1));
                      commitState(
                        () => setRows(nxt),
                        JSON.stringify(nxt),
                        `${turn} slid to col ${x} on row ${rIdx + 1}`,
                        true,
                        prevGapSum === 0 || nextGapSum === 0
                      );
                    }}
                    className={`w-10 h-10 shrink-0 rounded-md border flex items-center justify-center font-bold text-xs ${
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
                          : canMoveHere || canPlaceInMaker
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
                {makerOpen ? (
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        const nxt = stairs.map((v, i) => (i === idx ? Math.max(0, v - 1) : v));
                        commitCustomStrip({ id: 'custom', label: 'Custom Staircase', stairs: nxt });
                      }}
                      className="btn-secondary text-[10px] px-1.5 py-0.5"
                    >
                      -1
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const nxt = stairs.map((v, i) => (i === idx ? Math.min(12, v + 1) : v));
                        commitCustomStrip({ id: 'custom', label: 'Custom Staircase', stairs: nxt });
                      }}
                      className="btn-secondary text-[10px] px-1.5 py-0.5"
                    >
                      +1
                    </button>
                  </div>
                ) : (
                  cnt > 0 &&
                  !winner && (
                    <div className="flex gap-1">
                      {[1, ...(cnt > 1 ? [cnt] : [])].map((take) => (
                        <button
                          key={take}
                          type="button"
                          onClick={() => {
                            const prevOdd = nimSum(stairs.filter((_, i) => i % 2 === 0));
                            const nxt = [...stairs];
                            nxt[idx] -= take;
                            if (idx > 0) nxt[idx - 1] += take;
                            const nextOdd = nimSum(nxt.filter((_, i) => i % 2 === 0));
                            setStairAnim({ fromIdx: idx, toIdx: idx - 1, delta: take, seq: Date.now() });
                            scheduleAnimClear(() => setStairAnim(null), 540);
                            commitState(
                              () => setStairs(nxt),
                              nxt.join(','),
                              `Moved ${take} from Step ${idx + 1}`,
                              true,
                              prevOdd === 0 || nextOdd === 0
                            );
                          }}
                          className="btn-secondary text-[10px] px-1.5 py-0.5"
                        >
                          -{take}
                        </button>
                      ))}
                    </div>
                  )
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
            {tjEdges.map(([u, v], i) => {
              const nu = tjNodes[u];
              const nv = tjNodes[v];
              if (!nu || !nv) return null;
              const canTake = !makerOpen && !winner && u === trafficNode;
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
            {tjNodes.map((n) => {
              const isReachable = !makerOpen && !winner && tjEdges.some(([u, v]) => u === trafficNode && v === n.id);
              const isPendingTj = makerOpen && tjPendingNode === n.id;
              return (
                <g
                  key={n.id}
                  onClick={() => {
                    if (makerOpen) {
                      if (tjTool === 'set-start' && n.id !== tjNodes.length - 1) {
                        commitCustomStrip({
                          id: 'custom',
                          label: 'Custom Freeway',
                          trafficNode: n.id,
                          tjNodes,
                          tjEdges,
                        });
                      } else if (tjTool === 'toggle-edge') {
                        if (tjPendingNode === null) {
                          if (n.id !== tjNodes.length - 1) setTjPendingNode(n.id);
                        } else if (tjPendingNode === n.id) {
                          setTjPendingNode(null);
                        } else {
                          const exists = tjEdges.some(([u, v]) => u === tjPendingNode && v === n.id);
                          const nextEdges = exists
                            ? tjEdges.filter(([u, v]) => !(u === tjPendingNode && v === n.id))
                            : [...tjEdges, [tjPendingNode, n.id] as [number, number]];
                          commitCustomStrip({
                            id: 'custom',
                            label: 'Custom Freeway',
                            trafficNode,
                            tjNodes,
                            tjEdges: nextEdges,
                          });
                        }
                      }
                      return;
                    }
                    if (!isReachable) return;
                    const loopy = solveLoopyImpartial(tjNodes.length, tjEdges);
                    const canWinNow = loopy[trafficNode]?.label === 'N';
                    const isWin = tjEdges.every(([u]) => u !== n.id);
                    const isOpt = !canWinNow || isWin || loopy[n.id]?.label === 'P';
                    commitState(() => setTrafficNode(n.id), `tj-${n.id}`, `Drove to ${n.label}`, true, isOpt, isWin);
                  }}
                  className={makerOpen || isReachable ? 'cursor-pointer' : ''}
                >
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={18}
                    fill={isReachable ? 'var(--surface-alt)' : 'var(--surface)'}
                    stroke={isPendingTj ? '#f59e0b' : isReachable ? 'var(--gold)' : 'var(--border)'}
                    strokeWidth={isPendingTj ? 4 : isReachable ? 3 : 2}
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
            {tjNodes[trafficNode] && (
              <g
                style={{
                  transform: `translate(${tjNodes[trafficNode].x}px, ${tjNodes[trafficNode].y}px)`,
                  transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="pointer-events-none"
              >
                <circle r={22} fill="none" stroke="var(--left)" strokeWidth={2.5} opacity={0.45} className="animate-pulse" />
                <circle r={17} fill="var(--left)" opacity={0.92} />
                <text y={4} textAnchor="middle" className="text-xs font-bold fill-white">
                  {tjNodes[trafficNode].label}
                </text>
              </g>
            )}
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
                    if (makerOpen) {
                      const val: StripCell =
                        variant === 'treblecross'
                          ? c === 'X'
                            ? '.'
                            : 'X'
                          : pieceBrush;
                      const nxt = cells.map((old, i) => (i === idx ? val : old));
                      commitCustomStrip({ id: 'custom', label: 'Custom Strip', cells: nxt });
                      return;
                    }
                    if (winner) return;
                    if (isTargetCell && selectedIdx !== null) {
                      const mv = getStripMovesFor(cells, turn).find(
                        (m) => m.idx === selectedIdx && m.target === idx
                      );
                      if (mv) {
                        const isWin = getStripMovesFor(mv.next, turn === 'L' ? 'R' : 'L').length === 0;
                        const isOpt = isWin || isPartizanStripMoveOptimal(mv.next, turn);
                        const toppledCount = triggerStripAnim(cells, mv.next, mv);
                        commitState(() => setCells(mv.next), mv.next.join(''), mv.label, true, isOpt, isWin, { toppledCount });
                      }
                      return;
                    }
                    if (targetMoves.length === 1 && variant !== 'toppling-dominoes') {
                      const mv = targetMoves[0];
                      const isWin =
                        variant === 'treblecross'
                          ? hasThreeX(mv.next)
                          : getStripMovesFor(mv.next, turn === 'L' ? 'R' : 'L').length === 0;
                      const isOpt = isWin || isPartizanStripMoveOptimal(mv.next, turn);
                      const toppledCount = triggerStripAnim(cells, mv.next, mv);
                      commitState(() => setCells(mv.next), mv.next.join(''), mv.label, true, isOpt, isWin, { toppledCount });
                      return;
                    }
                    if (targetMoves.length >= 1) {
                      playSound('select');
                      setSelectedIdx(idx);
                    }
                  }}
                  className={`relative w-12 h-14 rounded-lg border-2 flex flex-col items-center justify-center font-bold transition-all ${
                    !makerOpen && selectedIdx === idx
                      ? 'border-amber-500 scale-105 ring-2 ring-amber-400/50'
                      : !makerOpen && isTargetCell
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 cursor-pointer'
                        : makerOpen
                          ? 'border-amber-300 hover:border-amber-500 cursor-pointer'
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
                      const isOpt = isWin || isPartizanStripMoveOptimal(m.next, turn);
                      const toppledCount = triggerStripAnim(cells, m.next, m);
                      commitState(() => setCells(m.next), m.next.join(''), m.label, true, isOpt, isWin, { toppledCount });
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
