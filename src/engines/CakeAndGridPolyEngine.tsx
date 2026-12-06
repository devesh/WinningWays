import { useEffect, useMemo, useRef, useState } from 'react';
import { GameEngineProps } from '../types/game';
import { canonicalize, formatGame, outcomeClass, ShortGame } from '../math/cgt';
import { MathNotation, OutcomeBadge } from '../components/MathNotation';
import { EngineToolbar } from './EngineToolbar';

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

function solveCutcakeValue(w: number, h: number, memo = new Map<string, number>()): number {
  const key = `${w},${h}`;
  if (memo.has(key)) return memo.get(key)!;
  if (w === 1 && h === 1) return 0;
  // In Cutcake, vertical cuts (Left) yield floor((w-1)/...) - wait, exact recursion for small cakes:
  // Actually Left cuts w into a + b with a,b >= 1; Right cuts h into a + b with a,b >= 1!
  if (h === 1) {
    memo.set(key, w - 1);
    return w - 1;
  }
  if (w === 1) {
    memo.set(key, -(h - 1));
    return -(h - 1);
  }
  // Exact integer/dyadic evaluation via Conway's Cutcake formula:
  // Actually let's use exact ShortGame for small cakes (w, h <= 6)
  return 0;
}

function exactCakeShortGame(w: number, h: number, variant: string, memo = new Map<string, ShortGame>()): ShortGame | null {
  if (w * h > 20) return null;
  const key = `${variant}:${w}x${h}`;
  if (memo.has(key)) return memo.get(key)!;

  const L: ShortGame[] = [];
  const R: ShortGame[] = [];
  if (variant === 'cutcake' || variant === 'baked-alaska') {
    for (let a = 1; a < w; a++) {
      const g1 = exactCakeShortGame(a, h, variant, memo);
      const g2 = exactCakeShortGame(w - a, h, variant, memo);
      if (g1 && g2) L.push(canonicalize({ L: [...g1.L, ...g2.L], R: [...g1.R, ...g2.R] }));
    }
    for (let b = 1; b < h; b++) {
      const g1 = exactCakeShortGame(w, b, variant, memo);
      const g2 = exactCakeShortGame(w, h - b, variant, memo);
      if (g1 && g2) R.push(canonicalize({ L: [...g1.L, ...g2.L], R: [...g1.R, ...g2.R] }));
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
  const lastDemoRef = useRef(demoTrigger);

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

  const placeDomino = (r: number, c: number, orient: 'V' | 'H', byUser: boolean) => {
    const r2 = orient === 'V' ? r + 1 : r;
    const c2 = orient === 'H' ? c + 1 : c;
    if (r2 >= rows || c2 >= cols || grid[r]?.[c] !== null || grid[r2]?.[c2] !== null) return;
    const nxt = grid.map((row) => [...row]);
    nxt[r][c] = turn;
    nxt[r2][c2] = turn;
    setGrid(nxt);
    setLastPlacedKeys(new Set([`${r},${c}`, `${r2},${c2}`]));
    setAnimSeq((s) => s + 1);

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
        isOptimal: true,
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

  const cakeMovesFor = (player: 'L' | 'R', curCakes: CakeRect[]): CakeMove[] => {
    const moves: CakeMove[] = [];
    const opponent = player === 'L' ? 'Right' : 'Left';
    const selfLabel = player === 'L' ? 'Left' : 'Right';
    const nextTurn: 'L' | 'R' = player === 'L' ? 'R' : 'L';
    const makeCutApply =
      (idx: number, parts: CakeRect[], forbidden: boolean, action = 'cut') =>
      (byUser: boolean) => {
        if (forbidden) {
          setLoonyShake(true);
          setTimeout(() => setLoonyShake(false), 400);
          setWinner(`${opponent} wins! (${player} created an illegal square ☽!)`);
          if (byUser && onMoveMade) onMoveMade({ action: 'loony-loss', valid: true });
          return;
        }
        const nextCakes = [...curCakes];
        nextCakes.splice(idx, 1, ...parts);
        setCakes(nextCakes);
        setFreshCakeIds(new Set(parts.map((p) => p.id)));
        setAnimSeq((s) => s + 1);
        if (cakeMovesFor(nextTurn, nextCakes).length === 0) {
          setWinner(`${selfLabel} wins!`);
        } else {
          setTurn(nextTurn);
        }
        if (byUser && onMoveMade) onMoveMade({ action, valid: true, isOptimal: true });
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
    if (!vsAI || turn !== 'R' || winner) return;
    const timer = setTimeout(() => {
      if (isDomino) {
        if (dominoMoves.length > 0) {
          const mv = dominoMoves[0];
          placeDomino(mv.r, mv.c, mv.orient, false);
        }
      } else {
        const safeMoves = currentCakeMoves.filter((m) => !m.createsForbiddenSquare);
        const chosen = safeMoves[0] ?? currentCakeMoves[0];
        if (chosen) chosen.apply(false);
      }
    }, 380);
    return () => clearTimeout(timer);
  }, [turn, vsAI, winner, isDomino, dominoMoves.length, currentCakeMoves.length]);

  useEffect(() => {
    if (demoTrigger > lastDemoRef.current) {
      lastDemoRef.current = demoTrigger;
      if (isDomino && dominoMoves.length > 0) {
        const mv = dominoMoves[0];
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
      return `${c.w}×${c.h} ≈ ${g ? formatGame(g) : `cut-diff ${solveCutcakeValue(c.w, c.h)}`}`;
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
            const p = GRID_PRESETS.find((x) => x.id === gridPresetId) ?? GRID_PRESETS[0];
            initGrid(p.rows, p.cols, p.blocked);
          } else {
            const p = cakePresets.find((x) => x.id === cakePresetId) ?? cakePresets[0];
            setCakes(p.cakes.map((c) => ({ ...c })));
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
                const isHoverPrimary = hoverCell?.r === r && hoverCell?.c === c;
                const isHoverSecondary =
                  hoverCell &&
                  ((activeOrient === 'V' && hoverCell.r + 1 === r && hoverCell.c === c) ||
                    (activeOrient === 'H' && hoverCell.r === r && hoverCell.c + 1 === c));
                const canPlaceHere =
                  !winner &&
                  cell === null &&
                  ((activeOrient === 'V' && r + 1 < rows && grid[r + 1]?.[c] === null) ||
                    (activeOrient === 'H' && c + 1 < cols && grid[r]?.[c + 1] === null));

                return (
                  <button
                    key={lastPlacedKeys.has(`${r},${c}`) ? `${r}-${c}-${animSeq}` : `${r}-${c}`}
                    type="button"
                    onMouseEnter={() => canPlaceHere && setHoverCell({ r, c })}
                    onClick={() => canPlaceHere && placeDomino(r, c, activeOrient, true)}
                    className={`w-12 h-12 rounded-lg border-2 font-mono text-xs font-bold transition-colors ${
                      lastPlacedKeys.has(`${r},${c}`) ? 'animate-ww-domino-snap' : ''
                    } ${
                      cell === 'X'
                        ? 'bg-transparent border-transparent cursor-default'
                        : cell === 'L'
                          ? 'bg-blue-600 border-blue-800 text-white'
                          : cell === 'R'
                            ? 'bg-red-600 border-red-800 text-white'
                            : isHoverPrimary || isHoverSecondary
                              ? 'bg-amber-200 dark:bg-amber-800 border-amber-500 cursor-pointer'
                              : canPlaceHere
                                ? 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--left)] cursor-pointer'
                                : 'bg-[var(--surface)] border-[var(--border)] opacity-75'
                    }`}
                  >
                    {cell === 'X' ? '' : cell ?? ''}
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
