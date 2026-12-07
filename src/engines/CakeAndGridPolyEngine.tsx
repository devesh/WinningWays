import { useEffect, useMemo, useRef, useState } from 'react';
import { GameEngineProps } from '../types/game';
import { addGames, canonicalize, formatGame, GAME_ZERO, outcomeClass, ShortGame } from '../math/cgt';
import { MathNotation, OutcomeBadge } from '../components/MathNotation';
import { GameMakerPanel } from '../components/GameMakerPanel';
import { EngineToolbar } from './EngineToolbar';
import { playSound } from '../audio/soundEngine';
import { useMakerUndo } from '../hooks/useMakerUndo';

interface CakeRect {
  id: string;
  w: number;
  h: number;
}

const GRID_PRESETS = [
  { id: '4x4', label: '4×4 Grid', rows: 4, cols: 4 },
  { id: '3x4', label: '3×4 Grid', rows: 3, cols: 4 },
  { id: '5x5', label: '5×5 Grid', rows: 5, cols: 5 },
  { id: 'cross', label: 'Plus Cross (Ch. 2)', rows: 4, cols: 4, blocked: ['0,0', '0,3', '3,0', '3,3'] },
];

const CAKE_PRESETS: Record<string, Array<{ id: string; label: string; cakes: CakeRect[] }>> = {
  cutcake: [
    { id: 'cc-1', label: '5×3 + 4×2 Cakes', cakes: [{ id: 'c1', w: 5, h: 3 }, { id: 'c2', w: 4, h: 2 }] },
    { id: 'cc-2', label: '6×4 Single Cake', cakes: [{ id: 'c1', w: 6, h: 4 }] },
  ],
  'maundy-cake': [
    { id: 'mc-1', label: '6×4 + 3×3 Cakes', cakes: [{ id: 'c1', w: 6, h: 4 }, { id: 'c2', w: 3, h: 3 }] },
    { id: 'mc-2', label: '8×6 Cake', cakes: [{ id: 'c1', w: 8, h: 6 }] },
  ],
  eatcake: [
    { id: 'ec-1', label: '3×3 + 2×4 Cakes', cakes: [{ id: 'c1', w: 3, h: 3 }, { id: 'c2', w: 2, h: 4 }] },
    { id: 'ec-2', label: '4×5 Cake', cakes: [{ id: 'c1', w: 4, h: 5 }] },
  ],
  'baked-alaska': [
    { id: 'ba-1', label: '4×3 + 3×2 Cakes (Avoid Squares!)', cakes: [{ id: 'c1', w: 4, h: 3 }, { id: 'c2', w: 3, h: 2 }] },
    { id: 'ba-2', label: '5×3 Cake', cakes: [{ id: 'c1', w: 5, h: 3 }] },
  ],
};

export function exactCakeShortGame(w: number, h: number, variant: string, memo = new Map<string, ShortGame>()): ShortGame | null {
  if (w * h > 20) return null;
  const key = `${variant}:${w}x${h}`;
  if (memo.has(key)) return memo.get(key)!;

  const L: ShortGame[] = [];
  const R: ShortGame[] = [];
  if (variant === 'cutcake' || variant === 'baked-alaska') {
    for (let a = 1; a < w; a++) {
      if (variant === 'baked-alaska' && (a === h || w - a === h)) continue;
      const g1 = exactCakeShortGame(a, h, variant, memo);
      const g2 = exactCakeShortGame(w - a, h, variant, memo);
      if (g1 && g2) L.push(canonicalize(addGames(g1, g2)));
    }
    for (let b = 1; b < h; b++) {
      if (variant === 'baked-alaska' && (b === w || h - b === w)) continue;
      const g1 = exactCakeShortGame(w, b, variant, memo);
      const g2 = exactCakeShortGame(w, h - b, variant, memo);
      if (g1 && g2) R.push(canonicalize(addGames(g1, g2)));
    }
  }
  const c = canonicalize({ L, R });
  memo.set(key, c);
  return c;
}

export function CakeAndGridPolyEngine({
  game,
  tutorialPreset,
  showAnalysis,
  onMoveMade,
  demoTrigger = 0,
}: GameEngineProps) {
  const variant = game.variant;
  const isDomino = variant === 'domineering' || variant === 'cram';
  const isImpartial = variant === 'cram';

  // Grid state for Domineering & Cram
  const [gridPresetId, setGridPresetId] = useState(GRID_PRESETS[0].id);
  const [rows, setRows] = useState(4);
  const [cols, setCols] = useState(4);
  const [grid, setGrid] = useState<Array<Array<'L' | 'R' | 'X' | null>>>([]);
  const [cramOrient, setCramOrient] = useState<'V' | 'H'>('V');
  const [hoverCell, setHoverCell] = useState<{ r: number; c: number } | null>(null);

  // Cake state for Cutcake / Maundy / Eatcake / Baked Alaska
  const cakePresets = CAKE_PRESETS[variant] ?? CAKE_PRESETS.cutcake;
  const [cakePresetId, setCakePresetId] = useState(cakePresets[0].id);
  const [cakes, setCakes] = useState<CakeRect[]>(cakePresets[0].cakes);

  const [turn, setTurn] = useState<'L' | 'R'>('L');
  const [vsAI, setVsAI] = useState(true);
  const [winner, setWinner] = useState<string | null>(null);
  const [lastPlacedKeys, setLastPlacedKeys] = useState<Set<string>>(new Set());
  const [freshCakeIds, setFreshCakeIds] = useState<Set<string>>(new Set());
  const [loonyShake, setLoonyShake] = useState(false);
  const [animSeq, setAnimSeq] = useState(0);
  const [makerOpen, setMakerOpen] = useState(false);
  const [blockedPct, setBlockedPct] = useState(15);
  const [numCakesGoal, setNumCakesGoal] = useState(2);
  const [maxCakeW, setMaxCakeW] = useState(6);
  const [maxCakeH, setMaxCakeH] = useState(5);
  const lastDemoRef = useRef(demoTrigger);
  const customStartRef = useRef<
    { kind: 'grid'; rows: number; cols: number; blocked: string[] } | { kind: 'cakes'; cakes: CakeRect[] } | null
  >(null);

  const initGrid = (rCount: number, cCount: number, blocked: string[] = []) => {
    const bSet = new Set(blocked);
    const g = Array.from({ length: rCount }, (_, r) =>
      Array.from({ length: cCount }, (_, c) => (bSet.has(`${r},${c}`) ? 'X' : null))
    );
    setRows(rCount);
    setCols(cCount);
    setGrid(g);
    setTurn('L');
    setWinner(null);
    setLastPlacedKeys(new Set());
    setFreshCakeIds(new Set());
    setLoonyShake(false);
  };

  useEffect(() => {
    setMakerOpen(false);
    customStartRef.current = null;
    if (isDomino) {
      if (tutorialPreset?.rows && tutorialPreset?.cols) {
        initGrid(
          tutorialPreset.rows as number,
          tutorialPreset.cols as number,
          (tutorialPreset.blocked as string[]) ?? []
        );
      } else {
        const p = GRID_PRESETS[0];
        setGridPresetId(p.id);
        initGrid(p.rows, p.cols, p.blocked);
      }
    } else {
      if (tutorialPreset?.cakes) {
        setCakes(tutorialPreset.cakes as CakeRect[]);
        setTurn('L');
        setWinner(null);
      } else {
        setCakePresetId(cakePresets[0].id);
        setCakes(cakePresets[0].cakes.map((c) => ({ ...c })));
        setTurn('L');
        setWinner(null);
      }
    }
  }, [game.id, tutorialPreset]);

  const makerUndo = useMakerUndo<{
    rows: number;
    cols: number;
    grid: Array<Array<'L' | 'R' | 'X' | null>>;
    cakes: CakeRect[];
    customStart:
      | { kind: 'grid'; rows: number; cols: number; blocked: string[] }
      | { kind: 'cakes'; cakes: CakeRect[] }
      | null;
  }>({
    active: makerOpen,
    resetKey: `${game.id}:${isDomino ? 'grid' : 'cakes'}`,
    snapshotKey: makerOpen
      ? isDomino
        ? JSON.stringify({ rows, cols, grid })
        : JSON.stringify(cakes)
      : '',
    getSnapshot: () => ({
      rows,
      cols,
      grid: grid.map((rw) => [...rw]),
      cakes: cakes.map((c) => ({ ...c })),
      customStart:
        customStartRef.current === null
          ? null
          : customStartRef.current.kind === 'grid'
            ? {
                kind: 'grid',
                rows: customStartRef.current.rows,
                cols: customStartRef.current.cols,
                blocked: [...customStartRef.current.blocked],
              }
            : {
                kind: 'cakes',
                cakes: customStartRef.current.cakes.map((c) => ({ ...c })),
              },
    }),
    applySnapshot: (snap) => {
      setRows(snap.rows);
      setCols(snap.cols);
      setGrid(snap.grid.map((rw) => [...rw]));
      setCakes(snap.cakes.map((c) => ({ ...c })));
      setTurn('L');
      setWinner(null);
      setLastPlacedKeys(new Set());
      setFreshCakeIds(new Set());
      setLoonyShake(false);
      customStartRef.current =
        snap.customStart === null
          ? null
          : snap.customStart.kind === 'grid'
            ? {
                kind: 'grid',
                rows: snap.customStart.rows,
                cols: snap.customStart.cols,
                blocked: [...snap.customStart.blocked],
              }
            : {
                kind: 'cakes',
                cakes: snap.customStart.cakes.map((c) => ({ ...c })),
              };
    },
  });

  // Legal Domino moves
  const dominoMoves = useMemo(() => {
    if (!isDomino || winner) return [];
    const orient = variant === 'cram' ? cramOrient : turn === 'L' ? 'V' : 'H';
    const checkOrient = (o: 'V' | 'H') => {
      const list: Array<{ r: number; c: number; orient: 'V' | 'H' }> = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r]?.[c] !== null) continue;
          if (o === 'V' && r + 1 < rows && grid[r + 1]?.[c] === null) {
            list.push({ r, c, orient: 'V' });
          } else if (o === 'H' && c + 1 < cols && grid[r]?.[c + 1] === null) {
            list.push({ r, c, orient: 'H' });
          }
        }
      }
      return list;
    };
    if (variant === 'cram') {
      return [...checkOrient('V'), ...checkOrient('H')];
    }
    return checkOrient(orient);
  }, [isDomino, winner, variant, cramOrient, turn, rows, cols, grid]);

  const evalSmallDominoGrid = (g: Array<Array<'L' | 'R' | 'X' | null>>): ShortGame | null => {
    const emptyCells = g.reduce((a, row) => a + row.filter((c) => c === null).length, 0);
    if (emptyCells > 10) return null;
    const memo = new Map<string, ShortGame>();
    let steps = 0;
    const solve = (cur: Array<Array<'L' | 'R' | 'X' | null>>): ShortGame | null => {
      const k = cur.map((r) => r.map((v) => v ?? '.').join('')).join('/');
      const cached = memo.get(k);
      if (cached) return cached;
      if (++steps > 600) return null;
      const L: ShortGame[] = [];
      const R: ShortGame[] = [];
      for (let rr = 0; rr < rows; rr++) {
        for (let cc = 0; cc < cols; cc++) {
          if (cur[rr][cc] !== null) continue;
          if (rr + 1 < rows && cur[rr + 1][cc] === null) {
            const nxt = cur.map((rw) => [...rw]);
            nxt[rr][cc] = 'L';
            nxt[rr + 1][cc] = 'L';
            const sub = solve(nxt);
            if (!sub) return null;
            L.push(sub);
            if (variant === 'cram') R.push(sub);
          }
          if (cc + 1 < cols && cur[rr][cc + 1] === null) {
            const nxt = cur.map((rw) => [...rw]);
            nxt[rr][cc] = 'R';
            nxt[rr][cc + 1] = 'R';
            const sub = solve(nxt);
            if (!sub) return null;
            R.push(sub);
            if (variant === 'cram') L.push(sub);
          }
        }
      }
      const res = canonicalize({ L, R });
      memo.set(k, res);
      return res;
    };
    return solve(g);
  };

  const placeDomino = (r: number, c: number, orient: 'V' | 'H', byUser: boolean) => {
    const r2 = orient === 'V' ? r + 1 : r;
    const c2 = orient === 'H' ? c + 1 : c;
    if (r2 >= rows || c2 >= cols || grid[r]?.[c] !== null || grid[r2]?.[c2] !== null) return;
    const nxt = grid.map((row) => [...row]);
    nxt[r][c] = turn;
    nxt[r2][c2] = turn;

    let isOpt = true;
    if (byUser) {
      const checkWin = (oc: 'L' | 'R' | 'N' | 'P') =>
        variant === 'cram'
          ? oc === 'P'
          : turn === 'L'
            ? oc === 'L' || oc === 'P'
            : oc === 'R' || oc === 'P';
      const afterVal = evalSmallDominoGrid(nxt);
      if (afterVal) {
        const postWins = checkWin(outcomeClass(afterVal));
        if (!postWins) {
          const anyWin = dominoMoves.some((m) => {
            const tr2 = m.orient === 'V' ? m.r + 1 : m.r;
            const tc2 = m.orient === 'H' ? m.c + 1 : m.c;
            const tg = grid.map((rw) => [...rw]);
            tg[m.r][m.c] = turn;
            tg[tr2][tc2] = turn;
            const tv = evalSmallDominoGrid(tg);
            return tv ? checkWin(outcomeClass(tv)) : false;
          });
          isOpt = !anyWin;
        }
      }
    }

    setGrid(nxt);
    setLastPlacedKeys(new Set([`${r},${c}`, `${r2},${c2}`]));
    setAnimSeq((s) => s + 1);
    playSound('domino', {
      actor: byUser ? 'user' : 'ai',
      pitch: orient === 'V' ? 1.06 : 0.94,
    });

    // Check if next player has any move
    const nextTurn = turn === 'L' ? 'R' : 'L';
    let hasNext = false;
    for (let rr = 0; rr < rows && !hasNext; rr++) {
      for (let cc = 0; cc < cols && !hasNext; cc++) {
        if (nxt[rr][cc] !== null) continue;
        if ((variant === 'cram' || nextTurn === 'L') && rr + 1 < rows && nxt[rr + 1][cc] === null)
          hasNext = true;
        if ((variant === 'cram' || nextTurn === 'R') && cc + 1 < cols && nxt[rr][cc + 1] === null)
          hasNext = true;
      }
    }
    if (!hasNext) {
      setWinner(`${turn === 'L' ? (isImpartial ? 'Player 1' : 'Left') : isImpartial ? 'Player 2' : 'Right'} wins!`);
    } else {
      setTurn(nextTurn);
    }
    if (byUser && onMoveMade) {
      onMoveMade({
        action: !hasNext ? 'win' : 'place',
        valid: true,
        isOptimal: isOpt,
        summary: `Placed ${orient} domino at (${r},${c})`,
      });
    }
  };

  // Cake cuts & bites
  interface CakeMove {
    label: string;
    cakeIdx: number;
    apply: (byUser: boolean) => void;
    createsForbiddenSquare?: boolean;
  }

  const evalCakeSum = (list: CakeRect[]): ShortGame | null => {
    if (variant !== 'cutcake' && variant !== 'baked-alaska') return null;
    let acc: ShortGame = GAME_ZERO;
    for (const c of list) {
      const g = exactCakeShortGame(c.w, c.h, variant);
      if (!g) return null;
      acc = canonicalize(addGames(acc, g));
    }
    return acc;
  };

  const cakeMovesFor = (player: 'L' | 'R', curCakes: CakeRect[]): CakeMove[] => {
    const moves: CakeMove[] = [];
    const opponent = player === 'L' ? 'Right' : 'Left';
    const selfLabel = player === 'L' ? 'Left' : 'Right';
    const nextTurn: 'L' | 'R' = player === 'L' ? 'R' : 'L';
    const curSum = curCakes.length <= 3 ? evalCakeSum(curCakes) : null;
    const isWinOutcome = (oc: 'L' | 'R' | 'N' | 'P') =>
      player === 'L' ? oc === 'L' || oc === 'P' : oc === 'R' || oc === 'P';

    const makeCutApply =
      (idx: number, parts: CakeRect[], forbidden: boolean, action = 'cut') =>
      (byUser: boolean) => {
        if (forbidden) {
          playSound('loony', { actor: byUser ? 'user' : 'ai' });
          setLoonyShake(true);
          setTimeout(() => setLoonyShake(false), 400);
          setWinner(`${opponent} wins! (${player} created an illegal square ☽!)`);
          if (byUser && onMoveMade) {
            onMoveMade({
              action: 'loony-loss',
              valid: true,
              isOptimal: false,
              summary: 'Cut created a forbidden square ☽!',
            });
          }
          return;
        }
        const nextCakes = [...curCakes];
        nextCakes.splice(idx, 1, ...parts);

        let isOpt = true;
        if (byUser && curSum) {
          const postVal = evalCakeSum(nextCakes);
          if (postVal && !isWinOutcome(outcomeClass(postVal))) {
            const curOc = outcomeClass(curSum);
            const curCanWin = player === 'L' ? curOc === 'L' || curOc === 'N' : curOc === 'R' || curOc === 'N';
            if (curCanWin) isOpt = false;
          }
        }

        setCakes(nextCakes);
        setFreshCakeIds(new Set(parts.map((p) => p.id)));
        setAnimSeq((s) => s + 1);
        playSound('slice', { actor: byUser ? 'user' : 'ai' });
        if (cakeMovesFor(nextTurn, nextCakes).length === 0) {
          setWinner(`${selfLabel} wins!`);
        } else {
          setTurn(nextTurn);
        }
        if (byUser && onMoveMade) {
          onMoveMade({ action, valid: true, isOptimal: isOpt, summary: action });
        }
      };

    curCakes.forEach((cake, idx) => {
      if (variant === 'cutcake' || variant === 'baked-alaska') {
        if (player === 'L') {
          for (let x = 1; x < cake.w; x++) {
            const leftC: CakeRect = { id: `${cake.id}a${Date.now()}`, w: x, h: cake.h };
            const rightC: CakeRect = { id: `${cake.id}b${Date.now()}`, w: cake.w - x, h: cake.h };
            const forbidden =
              variant === 'baked-alaska' && (leftC.w === leftC.h || rightC.w === rightC.h);
            moves.push({
              label: `Cut ${cake.w}×${cake.h} vertically (${x} | ${cake.w - x})`,
              cakeIdx: idx,
              createsForbiddenSquare: forbidden,
              apply: makeCutApply(idx, [leftC, rightC], forbidden),
            });
          }
        } else {
          for (let y = 1; y < cake.h; y++) {
            const topC: CakeRect = { id: `${cake.id}t${Date.now()}`, w: cake.w, h: y };
            const botC: CakeRect = { id: `${cake.id}d${Date.now()}`, w: cake.w, h: cake.h - y };
            const forbidden =
              variant === 'baked-alaska' && (topC.w === topC.h || botC.w === botC.h);
            moves.push({
              label: `Cut ${cake.w}×${cake.h} horizontally (${y} | ${cake.h - y})`,
              cakeIdx: idx,
              createsForbiddenSquare: forbidden,
              apply: makeCutApply(idx, [topC, botC], forbidden),
            });
          }
        }
      } else if (variant === 'maundy-cake') {
        if (player === 'L') {
          for (let d = 2; d <= cake.w; d++) {
            if (cake.w % d !== 0) continue;
            const partW = cake.w / d;
            moves.push({
              label: `Split ${cake.w}×${cake.h} into ${d} equal ${partW}×${cake.h} strips`,
              cakeIdx: idx,
              apply: (byUser) => {
                const nextCakes = [...curCakes];
                const news = Array.from({ length: d }, (_, k) => ({
                  id: `${cake.id}m${k}${Date.now()}`,
                  w: partW,
                  h: cake.h,
                }));
                nextCakes.splice(idx, 1, ...news);
                setCakes(nextCakes);
                setFreshCakeIds(new Set(news.map((p) => p.id)));
                setAnimSeq((s) => s + 1);
                playSound('slice', { actor: byUser ? 'user' : 'ai', count: d });
                const nextP = 'R';
                if (cakeMovesFor(nextP, nextCakes).length === 0) setWinner('Left wins!');
                else setTurn(nextP);
                if (byUser && onMoveMade) onMoveMade({ action: 'cut', valid: true, isOptimal: true });
              },
            });
          }
        } else {
          for (let d = 2; d <= cake.h; d++) {
            if (cake.h % d !== 0) continue;
            const partH = cake.h / d;
            moves.push({
              label: `Split ${cake.w}×${cake.h} into ${d} equal ${cake.w}×${partH} strips`,
              cakeIdx: idx,
              apply: (byUser) => {
                const nextCakes = [...curCakes];
                const news = Array.from({ length: d }, (_, k) => ({
                  id: `${cake.id}m${k}${Date.now()}`,
                  w: cake.w,
                  h: partH,
                }));
                nextCakes.splice(idx, 1, ...news);
                setCakes(nextCakes);
                setFreshCakeIds(new Set(news.map((p) => p.id)));
                setAnimSeq((s) => s + 1);
                playSound('slice', { actor: byUser ? 'user' : 'ai', count: d });
                const nextP = 'L';
                if (cakeMovesFor(nextP, nextCakes).length === 0) setWinner('Right wins!');
                else setTurn(nextP);
                if (byUser && onMoveMade) onMoveMade({ action: 'cut', valid: true, isOptimal: true });
              },
            });
          }
        }
      } else if (variant === 'eatcake') {
        if (player === 'L') {
          // Left eats an entire column x (1..cake.w)
          for (let x = 1; x <= cake.w; x++) {
            const pieces: CakeRect[] = [];
            if (x > 1) pieces.push({ id: `${cake.id}el${Date.now()}`, w: x - 1, h: cake.h });
            if (x < cake.w) pieces.push({ id: `${cake.id}er${Date.now()}`, w: cake.w - x, h: cake.h });
            moves.push({
              label: `Eat column ${x} of ${cake.w}×${cake.h}`,
              cakeIdx: idx,
              apply: (byUser) => {
                const nextCakes = [...curCakes];
                nextCakes.splice(idx, 1, ...pieces);
                setCakes(nextCakes);
                setFreshCakeIds(new Set(pieces.map((p) => p.id)));
                setAnimSeq((s) => s + 1);
                playSound('crunch', { actor: byUser ? 'user' : 'ai' });
                const nextP = 'R';
                if (cakeMovesFor(nextP, nextCakes).length === 0) setWinner('Left wins!');
                else setTurn(nextP);
                if (byUser && onMoveMade) onMoveMade({ action: 'eat', valid: true, isOptimal: true });
              },
            });
          }
        } else {
          // Right eats an entire row y (1..cake.h)
          for (let y = 1; y <= cake.h; y++) {
            const pieces: CakeRect[] = [];
            if (y > 1) pieces.push({ id: `${cake.id}et${Date.now()}`, w: cake.w, h: y - 1 });
            if (y < cake.h) pieces.push({ id: `${cake.id}eb${Date.now()}`, w: cake.w, h: cake.h - y });
            moves.push({
              label: `Eat row ${y} of ${cake.w}×${cake.h}`,
              cakeIdx: idx,
              apply: (byUser) => {
                const nextCakes = [...curCakes];
                nextCakes.splice(idx, 1, ...pieces);
                setCakes(nextCakes);
                setFreshCakeIds(new Set(pieces.map((p) => p.id)));
                setAnimSeq((s) => s + 1);
                playSound('crunch', { actor: byUser ? 'user' : 'ai' });
                const nextP = 'L';
                if (cakeMovesFor(nextP, nextCakes).length === 0) setWinner('Right wins!');
                else setTurn(nextP);
                if (byUser && onMoveMade) onMoveMade({ action: 'eat', valid: true, isOptimal: true });
              },
            });
          }
        }
      }
    });
    return moves;
  };

  const currentCakeMoves = useMemo(
    () => (isDomino || winner ? [] : cakeMovesFor(turn, cakes)),
    [isDomino, winner, turn, cakes, variant]
  );

  // AI move
  useEffect(() => {
    if (!vsAI || turn !== 'R' || winner || makerOpen) return;
    const timer = setTimeout(() => {
      if (isDomino) {
        if (dominoMoves.length > 0) {
          const opt = dominoMoves.find((m) => {
            const r2 = m.orient === 'V' ? m.r + 1 : m.r;
            const c2 = m.orient === 'H' ? m.c + 1 : m.c;
            const tg = grid.map((rw) => [...rw]);
            tg[m.r][m.c] = 'R';
            tg[r2][c2] = 'R';
            const v = evalSmallDominoGrid(tg);
            if (!v) return false;
            const oc = outcomeClass(v);
            return oc === 'R' || oc === 'P';
          });
          const mv = opt ?? dominoMoves[0];
          placeDomino(mv.r, mv.c, mv.orient, false);
        }
      } else {
        const safeMoves = currentCakeMoves.filter((m) => !m.createsForbiddenSquare);
        let optCakeMove = safeMoves[0];
        if (cakes.length <= 3 && (variant === 'cutcake' || variant === 'baked-alaska')) {
          const w = variant === 'cutcake' ? 'cutcake' : 'baked-alaska';
          const winning = safeMoves.find((_, idx) => {
            const cakeOptMoves: CakeRect[][] = [];
            cakes.forEach((cake, ci) => {
              for (let y = 1; y < cake.h; y++) {
                if (w === 'baked-alaska' && (y === cake.w || cake.h - y === cake.w)) continue;
                const nxt = [...cakes];
                nxt.splice(ci, 1, { id: 'a', w: cake.w, h: y }, { id: 'b', w: cake.w, h: cake.h - y });
                cakeOptMoves.push(nxt);
              }
            });
            const cand = cakeOptMoves[idx];
            const val = cand ? evalCakeSum(cand) : null;
            if (!val) return false;
            const oc = outcomeClass(val);
            return oc === 'R' || oc === 'P';
          });
          if (winning) optCakeMove = winning;
        }
        const chosen = optCakeMove ?? currentCakeMoves[0];
        if (chosen) chosen.apply(false);
      }
    }, 380);
    return () => clearTimeout(timer);
  }, [turn, vsAI, winner, isDomino, dominoMoves.length, currentCakeMoves.length, makerOpen]);

  useEffect(() => {
    if (demoTrigger > lastDemoRef.current) {
      lastDemoRef.current = demoTrigger;
      if (isDomino && dominoMoves.length > 0) {
        const winMv = dominoMoves.find((m) => {
          const r2 = m.orient === 'V' ? m.r + 1 : m.r;
          const c2 = m.orient === 'H' ? m.c + 1 : m.c;
          const tg = grid.map((rw) => [...rw]);
          tg[m.r][m.c] = turn;
          tg[r2][c2] = turn;
          const v = evalSmallDominoGrid(tg);
          if (!v) return false;
          const oc = outcomeClass(v);
          return variant === 'cram' ? oc === 'P' : turn === 'L' ? oc === 'L' || oc === 'P' : oc === 'R' || oc === 'P';
        });
        const mv = winMv ?? dominoMoves[0];
        placeDomino(mv.r, mv.c, mv.orient, true);
      } else if (!isDomino) {
        const safe = currentCakeMoves.filter((m) => !m.createsForbiddenSquare);
        const mv = safe[0] ?? currentCakeMoves[0];
        if (mv) mv.apply(true);
      }
    }
  }, [demoTrigger]);

  // Analysis summary
  const analysisText = useMemo(() => {
    if (isDomino) {
      const empties = grid.flat().filter((c) => c === null).length;
      if (variant === 'cram') {
        const isSymmEven = rows % 2 === 0 && cols % 2 === 0;
        return `Empty squares: ${empties}. ${isSymmEven ? 'On an even×even board, 2nd player wins Cram by rotational symmetry!' : 'Look for symmetric sub-rectangles or Grundy nimber parity.'}`;
      }
      const vMoves = grid.reduce(
        (acc, row, r) =>
          acc + row.filter((cell, c) => cell === null && r + 1 < rows && grid[r + 1][c] === null).length,
        0
      );
      const hMoves = grid.reduce(
        (acc, row, r) =>
          acc + row.filter((cell, c) => cell === null && c + 1 < cols && grid[r][c + 1] === null).length,
        0
      );
      return `Left (V) spots: ${vMoves} | Right (H) spots: ${hMoves}. Tip: create independent 2×1 (value +1) or 1×2 (value -1) regions!`;
    }
    const vals = cakes.map((c) => {
      const g = exactCakeShortGame(c.w, c.h, variant);
      return `${c.w}×${c.h} ${g ? `= ${formatGame(g)}` : `(approx ${(c.h === 1 ? c.w - 1 : c.w === 1 ? -(c.h - 1) : c.w - c.h)})`}`;
    });
    return `Active cakes: ${vals.join('  +  ')}`;
  }, [isDomino, grid, rows, cols, variant, cakes]);

  return (
    <div className="panel-card p-4 sm:p-5 space-y-4">
      <EngineToolbar
        turnLabel={
          isImpartial
            ? `Turn: Player ${turn === 'L' ? '1' : '2'} (place any domino)`
            : isDomino
              ? `Turn: ${turn === 'L' ? 'Left (Vertical 2×1)' : 'Right (Horizontal 1×2)'}`
              : `Turn: ${turn === 'L' ? 'Left (Vertical cuts / Cols)' : 'Right (Horizontal cuts / Rows)'}`
        }
        turnColorClass={
          isImpartial
            ? 'text-emerald-600 dark:text-emerald-400'
            : turn === 'L'
              ? 'text-[var(--left)]'
              : 'text-[var(--right)]'
        }
        winnerText={winner}
        vsAI={vsAI}
        onToggleAI={() => setVsAI((v) => !v)}
        onReset={() => {
          if (isDomino) {
            if (customStartRef.current?.kind === 'grid') {
              initGrid(
                customStartRef.current.rows,
                customStartRef.current.cols,
                customStartRef.current.blocked
              );
            } else {
              const p = GRID_PRESETS.find((x) => x.id === gridPresetId) ?? GRID_PRESETS[0];
              initGrid(p.rows, p.cols, p.blocked);
            }
          } else {
            if (customStartRef.current?.kind === 'cakes') {
              setCakes(customStartRef.current.cakes.map((c) => ({ ...c })));
            } else {
              const p = cakePresets.find((x) => x.id === cakePresetId) ?? cakePresets[0];
              setCakes(p.cakes.map((c) => ({ ...c })));
            }
            setTurn('L');
            setWinner(null);
          }
        }}
        presets={
          isDomino
            ? GRID_PRESETS.map((p) => ({ id: p.id, label: p.label }))
            : cakePresets.map((p) => ({ id: p.id, label: p.label }))
        }
        selectedPreset={isDomino ? gridPresetId : cakePresetId}
        onSelectPreset={(id) => {
          customStartRef.current = null;
          setMakerOpen(false);
          if (isDomino) {
            const p = GRID_PRESETS.find((x) => x.id === id) ?? GRID_PRESETS[0];
            setGridPresetId(p.id);
            initGrid(p.rows, p.cols, p.blocked);
          } else {
            const p = cakePresets.find((x) => x.id === id) ?? cakePresets[0];
            setCakePresetId(p.id);
            setCakes(p.cakes.map((c) => ({ ...c })));
            setTurn('L');
            setWinner(null);
          }
        }}
        makerOpen={makerOpen}
        onToggleMaker={() => setMakerOpen((v) => !v)}
        extraControls={
          variant === 'cram' ? (
            <div className="inline-flex rounded border border-[var(--border)] overflow-hidden ml-auto">
              <button
                type="button"
                onClick={() => setCramOrient('V')}
                className={`text-xs px-2.5 py-1 ${cramOrient === 'V' ? 'bg-emerald-600 text-white' : 'bg-[var(--surface-alt)]'}`}
              >
                Vertical (2×1)
              </button>
              <button
                type="button"
                onClick={() => setCramOrient('H')}
                className={`text-xs px-2.5 py-1 ${cramOrient === 'H' ? 'bg-emerald-600 text-white' : 'bg-[var(--surface-alt)]'}`}
              >
                Horizontal (1×2)
              </button>
            </div>
          ) : undefined
        }
      />

      {makerOpen && isDomino && (
        <GameMakerPanel
          title={`${variant === 'cram' ? 'Cram' : 'Domineering'} Grid Builder`}
          hint="Resize rows/columns, randomize holes, or click any board square below to block/unblock it."
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          onRandomize={() => {
            const blocked: string[] = [];
            for (let rr = 0; rr < rows; rr++) {
              for (let cc = 0; cc < cols; cc++) {
                if (Math.random() * 100 < blockedPct) blocked.push(`${rr},${cc}`);
              }
            }
            if (blocked.length >= rows * cols - 1) blocked.pop();
            customStartRef.current = { kind: 'grid', rows, cols, blocked };
            initGrid(rows, cols, blocked);
          }}
          onClear={() => {
            customStartRef.current = { kind: 'grid', rows, cols, blocked: [] };
            initGrid(rows, cols, []);
          }}
          onDone={() => setMakerOpen(false)}
        >
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Rows ({rows}):</span>
              <input
                type="range"
                min={2}
                max={8}
                value={rows}
                onChange={(e) => {
                  const nr = Number(e.target.value);
                  const blocked: string[] = [];
                  grid.forEach((rw, r) =>
                    rw.forEach((cell, c) => {
                      if (cell === 'X' && r < nr && c < cols) blocked.push(`${r},${c}`);
                    })
                  );
                  customStartRef.current = { kind: 'grid', rows: nr, cols, blocked };
                  initGrid(nr, cols, blocked);
                }}
                className="w-20"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Cols ({cols}):</span>
              <input
                type="range"
                min={2}
                max={8}
                value={cols}
                onChange={(e) => {
                  const nc = Number(e.target.value);
                  const blocked: string[] = [];
                  grid.forEach((rw, r) =>
                    rw.forEach((cell, c) => {
                      if (cell === 'X' && r < rows && c < nc) blocked.push(`${r},${c}`);
                    })
                  );
                  customStartRef.current = { kind: 'grid', rows, cols: nc, blocked };
                  initGrid(rows, nc, blocked);
                }}
                className="w-20"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Blocked ({blockedPct}%):</span>
              <input
                type="range"
                min={0}
                max={40}
                step={5}
                value={blockedPct}
                onChange={(e) => setBlockedPct(Number(e.target.value))}
                className="w-20"
              />
            </label>
          </div>
        </GameMakerPanel>
      )}

      {makerOpen && !isDomino && (
        <GameMakerPanel
          title="Cake Tray Builder"
          hint="Adjust rectangle dimensions manually below or generate a random assortment of cakes."
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          onRandomize={() => {
            const count = Math.max(1, Math.min(6, numCakesGoal));
            const next: CakeRect[] = Array.from({ length: count }, (_, idx) => {
              const w = 1 + Math.floor(Math.random() * maxCakeW);
              let h = 1 + Math.floor(Math.random() * maxCakeH);
              if (variant === 'baked-alaska' && w === h) {
                h = h < maxCakeH ? h + 1 : Math.max(1, h - 1);
                if (w === h) h = 2;
              }
              return { id: `mc-${Date.now()}-${idx}`, w: Math.max(1, w), h: Math.max(1, h) };
            });
            customStartRef.current = { kind: 'cakes', cakes: next };
            setCakes(next);
            setTurn('L');
            setWinner(null);
          }}
          onClear={() => {
            const single = [{ id: `mc-${Date.now()}`, w: 3, h: 2 }];
            customStartRef.current = { kind: 'cakes', cakes: single };
            setCakes(single);
            setTurn('L');
            setWinner(null);
          }}
          onDone={() => setMakerOpen(false)}
        >
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Random Cakes ({numCakesGoal}):</span>
              <input
                type="range"
                min={1}
                max={6}
                value={numCakesGoal}
                onChange={(e) => setNumCakesGoal(Number(e.target.value))}
                className="w-20"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Max W ({maxCakeW}):</span>
              <input
                type="range"
                min={2}
                max={8}
                value={maxCakeW}
                onChange={(e) => setMaxCakeW(Number(e.target.value))}
                className="w-20"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Max H ({maxCakeH}):</span>
              <input
                type="range"
                min={2}
                max={8}
                value={maxCakeH}
                onChange={(e) => setMaxCakeH(Number(e.target.value))}
                className="w-20"
              />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {cakes.map((cake, idx) => (
              <div
                key={cake.id}
                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border)] bg-[var(--surface)]"
              >
                <span className="font-mono font-semibold mr-1">#{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => {
                    const next = cakes.map((c, i) => (i === idx ? { ...c, w: Math.max(1, c.w - 1) } : c));
                    customStartRef.current = { kind: 'cakes', cakes: next };
                    setCakes(next);
                  }}
                  className="px-1 border border-[var(--border)] rounded"
                >
                  W-
                </button>
                <span className="font-mono w-3 text-center">{cake.w}</span>
                <button
                  type="button"
                  onClick={() => {
                    const next = cakes.map((c, i) => (i === idx ? { ...c, w: Math.min(8, c.w + 1) } : c));
                    customStartRef.current = { kind: 'cakes', cakes: next };
                    setCakes(next);
                  }}
                  className="px-1 border border-[var(--border)] rounded"
                >
                  W+
                </button>
                <span className="mx-0.5 text-[var(--ink-muted)]">×</span>
                <button
                  type="button"
                  onClick={() => {
                    const next = cakes.map((c, i) => (i === idx ? { ...c, h: Math.max(1, c.h - 1) } : c));
                    customStartRef.current = { kind: 'cakes', cakes: next };
                    setCakes(next);
                  }}
                  className="px-1 border border-[var(--border)] rounded"
                >
                  H-
                </button>
                <span className="font-mono w-3 text-center">{cake.h}</span>
                <button
                  type="button"
                  onClick={() => {
                    const next = cakes.map((c, i) => (i === idx ? { ...c, h: Math.min(8, c.h + 1) } : c));
                    customStartRef.current = { kind: 'cakes', cakes: next };
                    setCakes(next);
                  }}
                  className="px-1 border border-[var(--border)] rounded"
                >
                  H+
                </button>
                {cakes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = cakes.filter((_, i) => i !== idx);
                      customStartRef.current = { kind: 'cakes', cakes: next };
                      setCakes(next);
                    }}
                    className="ml-1 text-red-600 font-bold"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
            {cakes.length < 6 && (
              <button
                type="button"
                onClick={() => {
                  const next = [...cakes, { id: `mc-${Date.now()}`, w: 3, h: 2 }];
                  customStartRef.current = { kind: 'cakes', cakes: next };
                  setCakes(next);
                  setTurn('L');
                  setWinner(null);
                }}
                className="btn-secondary text-xs px-2.5 py-1"
              >
                + Add Cake
              </button>
            )}
          </div>
        </GameMakerPanel>
      )}

      {isDomino ? (
        <div className="panel-subtle p-4 flex flex-col items-center gap-3">
          <div
            className="grid gap-1.5"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            onMouseLeave={() => setHoverCell(null)}
          >
            {grid.map((rowArr, r) =>
              rowArr.map((cell, c) => {
                const activeOrient = variant === 'cram' ? cramOrient : turn === 'L' ? 'V' : 'H';
                const isHoverPrimary = !makerOpen && hoverCell?.r === r && hoverCell?.c === c;
                const isHoverSecondary =
                  !makerOpen &&
                  hoverCell &&
                  ((activeOrient === 'V' && hoverCell.r + 1 === r && hoverCell.c === c) ||
                    (activeOrient === 'H' && hoverCell.r === r && hoverCell.c + 1 === c));
                const canPlaceHere =
                  !makerOpen &&
                  !winner &&
                  cell === null &&
                  ((activeOrient === 'V' && r + 1 < rows && grid[r + 1]?.[c] === null) ||
                    (activeOrient === 'H' && c + 1 < cols && grid[r]?.[c + 1] === null));

                return (
                  <button
                    key={lastPlacedKeys.has(`${r},${c}`) ? `${r}-${c}-${animSeq}` : `${r}-${c}`}
                    type="button"
                    onMouseEnter={() => canPlaceHere && setHoverCell({ r, c })}
                    onClick={() => {
                      if (makerOpen) {
                        const blocked: string[] = [];
                        grid.forEach((rw, rr) =>
                          rw.forEach((val, cc) => {
                            const nextVal = rr === r && cc === c ? (val === 'X' ? null : 'X') : val;
                            if (nextVal === 'X') blocked.push(`${rr},${cc}`);
                          })
                        );
                        customStartRef.current = { kind: 'grid', rows, cols, blocked };
                        initGrid(rows, cols, blocked);
                        return;
                      }
                      if (canPlaceHere) placeDomino(r, c, activeOrient, true);
                    }}
                    className={`w-12 h-12 rounded-lg border-2 font-mono text-xs font-bold transition-colors ${
                      lastPlacedKeys.has(`${r},${c}`) ? 'animate-ww-domino-snap' : ''
                    } ${
                      cell === 'X'
                        ? makerOpen
                          ? 'bg-[var(--surface-alt)] border-dashed border-amber-500 text-amber-600 cursor-pointer'
                          : 'bg-transparent border-transparent cursor-default'
                        : cell === 'L'
                          ? 'bg-blue-600 border-blue-800 text-white'
                          : cell === 'R'
                            ? 'bg-red-600 border-red-800 text-white'
                            : isHoverPrimary || isHoverSecondary
                              ? 'bg-amber-200 dark:bg-amber-800 border-amber-500 cursor-pointer'
                              : makerOpen
                                ? 'bg-[var(--surface)] border-amber-300 hover:border-amber-500 cursor-pointer'
                                : canPlaceHere
                                  ? 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--left)] cursor-pointer'
                                  : 'bg-[var(--surface)] border-[var(--border)] opacity-75'
                    }`}
                  >
                    {cell === 'X' ? (makerOpen ? '×' : '') : cell ?? ''}
                  </button>
                );
              })
            )}
          </div>
          <p className="text-xs text-[var(--ink-muted)]">
            Click the top or left square of an open domino pair to place a{' '}
            {(variant === 'cram' ? cramOrient : turn === 'L' ? 'V' : 'H') === 'V'
              ? 'vertical 2×1'
              : 'horizontal 1×2'}{' '}
            tile.
          </p>
        </div>
      ) : (
        <div className={`panel-subtle p-4 space-y-4 ${loonyShake ? 'animate-ww-shake' : ''}`}>
          <div className="flex flex-wrap justify-center gap-6">
            {cakes.map((cake, cIdx) => {
              const isSquare = cake.w === cake.h;
              const isFresh = freshCakeIds.has(cake.id);
              return (
                <div
                  key={isFresh ? `${cake.id}-${animSeq}` : cake.id}
                  className={`panel-card p-3 space-y-2 text-center ${isFresh ? 'animate-ww-cake-pop' : ''}`}
                >
                  <div className="text-xs font-mono font-semibold">
                    {cake.w}×{cake.h} Cake{' '}
                    {variant === 'baked-alaska' && isSquare && (
                      <span className="text-red-600 font-bold">(☽ Square!)</span>
                    )}
                  </div>
                  <div
                    className="grid gap-1 mx-auto"
                    style={{ gridTemplateColumns: `repeat(${cake.w}, 24px)` }}
                  >
                    {Array.from({ length: cake.h }, (_, r) =>
                      Array.from({ length: cake.w }, (_, c) => (
                        <div
                          key={`${r}-${c}`}
                          className="w-6 h-6 rounded bg-amber-100 dark:bg-amber-900/50 border border-amber-400/70"
                        />
                      ))
                    )}
                  </div>
                  <div className="flex flex-wrap justify-center gap-1 pt-1">
                    {currentCakeMoves
                      .filter((m) => m.cakeIdx === cIdx)
                      .map((m, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => m.apply(true)}
                          className={`text-[11px] px-2 py-1 rounded border transition-colors ${
                            m.createsForbiddenSquare
                              ? 'bg-red-50 border-red-300 text-red-700 dark:bg-red-950/40 dark:border-red-800 dark:text-red-300'
                              : 'bg-[var(--surface-alt)] border-[var(--border)] hover:border-[var(--left)]'
                          }`}
                        >
                          {m.label.replace(/ of \d+×\d+/, '')}
                          {m.createsForbiddenSquare ? ' (☽!)' : ''}
                        </button>
                      ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {showAnalysis && (
        <div className="panel-subtle p-3.5 space-y-1.5 border-l-4 border-l-amber-500">
          <div className="text-xs font-mono text-[var(--ink)]">{analysisText}</div>
          {!isDomino && cakes.length === 1 && exactCakeShortGame(cakes[0].w, cakes[0].h, variant) && (
            <div className="flex items-center gap-2 text-xs">
              <MathNotation
                expr={formatGame(exactCakeShortGame(cakes[0].w, cakes[0].h, variant)!)}
              />
              <OutcomeBadge
                outcome={outcomeClass(exactCakeShortGame(cakes[0].w, cakes[0].h, variant)!)}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
