import { useEffect, useMemo, useRef, useState } from 'react';
import { GameEngineProps } from '../types/game';
import {
  ShortGame,
  addGames,
  canonicalize,
  computeThermograph,
  formatGame,
  outcomeClass,
  parseGameExpr,
} from '../math/cgt';
import { MathNotation, OutcomeBadge } from '../components/MathNotation';
import { ThermographSvg } from '../components/ThermographSvg';
import { GameMakerPanel } from '../components/GameMakerPanel';
import { EngineToolbar } from './EngineToolbar';
import { playSound } from '../audio/soundEngine';
import { useMakerUndo } from '../hooks/useMakerUndo';

const PHI = (1 + Math.sqrt(5)) / 2;

function wythoffColdPairs(maxCoord = 12): Set<string> {
  const s = new Set<string>();
  for (let n = 0; n <= maxCoord; n++) {
    const a = Math.floor(n * PHI);
    const b = Math.floor(n * PHI * PHI);
    s.add(`${a},${b}`);
    s.add(`${b},${a}`);
  }
  return s;
}

// Knight remoteness on quarter-infinite board (r >= 0, c >= 0):
// Moves: (r-2, c-1), (r-2, c+1), (r-1, c-2), (r+1, c-2)
function computeKnightRemoteness(size = 10): number[][] {
  const rem: number[][] = Array.from({ length: size }, () => Array(size).fill(-1));
  const dirs = [
    [-2, -1],
    [-2, 1],
    [-1, -2],
    [1, -2],
  ];
  let changed = true;
  while (changed) {
    changed = false;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (rem[r][c] !== -1) continue;
        const outs: number[] = [];
        let allKnown = true;
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
            if (rem[nr][nc] === -1) allKnown = false;
            else outs.push(rem[nr][nc]);
          }
        }
        if (outs.length === 0 && allKnown) {
          rem[r][c] = 0;
          changed = true;
        } else if (outs.some((v) => v % 2 === 0)) {
          const evenMin = Math.min(...outs.filter((v) => v % 2 === 0));
          rem[r][c] = evenMin + 1;
          changed = true;
        } else if (allKnown && outs.length > 0) {
          rem[r][c] = Math.max(...outs) + 1;
          changed = true;
        }
      }
    }
  }
  return rem;
}

export function CompoundAndHeatEngine({
  game,
  tutorialPreset,
  showAnalysis,
  onMoveMade,
  demoTrigger = 0,
}: GameEngineProps) {
  const variant = game.variant;

  // Wythoff state
  const [boardSize, setBoardSize] = useState(9);
  const [queen, setQueen] = useState<{ r: number; c: number }>({ r: 6, c: 4 });
  const coldPairs = useMemo(() => wythoffColdPairs(Math.max(12, boardSize)), [boardSize]);

  // King's Horses state
  const [khBoardSize, setKhBoardSize] = useState(9);
  const [khHorseGoal, setKhHorseGoal] = useState(2);
  const [horses, setHorses] = useState<Array<{ r: number; c: number }>>([
    { r: 4, c: 5 },
    { r: 3, c: 4 },
  ]);
  const [joinRule, setJoinRule] = useState<'join' | 'union'>('join');
  const [pendingTargets, setPendingTargets] = useState<Record<number, { r: number; c: number }>>({});
  const remotenessGrid = useMemo(() => computeKnightRemoteness(Math.max(9, khBoardSize)), [khBoardSize]);

  // Hot Switches / Selective Unions state
  const defaultHotComps = () =>
    variant === 'selective-unions'
      ? ['{3 | -1}', '{2 | -2}', '{1 | 0}']
      : ['{3 | -3}', '{2 | -1}', '{{4 | 0} | -2}'];
  const [compExprs, setCompExprs] = useState<string[]>(defaultHotComps);
  const [selectedUnion, setSelectedUnion] = useState<Record<number, number>>({});

  const [turn, setTurn] = useState<'L' | 'R'>('L');
  const [vsAI, setVsAI] = useState(true);
  const [winner, setWinner] = useState<string | null>(null);
  const [makerOpen, setMakerOpen] = useState(false);
  const [exprDraft, setExprDraft] = useState('{2 | -2}');
  const [exprError, setExprError] = useState('');
  const [prevQueen, setPrevQueen] = useState<{ r: number; c: number } | null>(null);
  const [queenSeq, setQueenSeq] = useState(0);
  const [prevHorses, setPrevHorses] = useState<Array<{ r: number; c: number }>>([]);
  const [movedHorseSquares, setMovedHorseSquares] = useState<Set<string>>(() => new Set());
  const [horseSeq, setHorseSeq] = useState(0);
  const [animHotIndices, setAnimHotIndices] = useState<number[]>([]);
  const [hotSeq, setHotSeq] = useState(0);
  const lastDemoRef = useRef(demoTrigger);
  const animTimerRef = useRef<number | null>(null);
  const customStartRef = useRef<{
    boardSize?: number;
    queen?: { r: number; c: number };
    khBoardSize?: number;
    horses?: Array<{ r: number; c: number }>;
    exprs?: string[];
  } | null>(null);

  useEffect(() => {
    return () => {
      if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
    };
  }, []);

  const resetAll = (useCustom = true) => {
    if (animTimerRef.current !== null) {
      clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
    setPrevQueen(null);
    setPrevHorses([]);
    setMovedHorseSquares(new Set());
    setAnimHotIndices([]);
    const cust = useCustom ? customStartRef.current : null;
    if (cust?.boardSize) setBoardSize(cust.boardSize);
    else setBoardSize(9);
    if (cust?.khBoardSize) setKhBoardSize(cust.khBoardSize);
    else setKhBoardSize(9);
    setQueen(cust?.queen ?? (tutorialPreset?.queen as { r: number; c: number }) ?? { r: 6, c: 4 });
    setHorses(
      cust?.horses ??
        (tutorialPreset?.horses as Array<{ r: number; c: number }>) ?? [
          { r: 4, c: 5 },
          { r: 3, c: 4 },
        ]
    );
    setCompExprs(cust?.exprs ?? (tutorialPreset?.exprs as string[]) ?? defaultHotComps());
    setPendingTargets({});
    setSelectedUnion({});
    setTurn('L');
    setWinner(null);
  };

  useEffect(() => {
    setMakerOpen(false);
    setExprError('');
    customStartRef.current = null;
    resetAll(false);
  }, [game.id, tutorialPreset]);

  const makerUndo = useMakerUndo<{
    boardSize: number;
    queen: { r: number; c: number };
    khBoardSize: number;
    horses: Array<{ r: number; c: number }>;
    compExprs: string[];
    customStart: {
      boardSize?: number;
      queen?: { r: number; c: number };
      khBoardSize?: number;
      horses?: Array<{ r: number; c: number }>;
      exprs?: string[];
    } | null;
  }>({
    active: makerOpen,
    resetKey: `${game.id}:${variant}`,
    snapshotKey: makerOpen
      ? variant === 'wythoff'
        ? `${boardSize}:${queen.r},${queen.c}`
        : variant === 'kings-horses'
          ? `${khBoardSize}:${JSON.stringify(horses)}`
          : JSON.stringify(compExprs)
      : '',
    getSnapshot: () => ({
      boardSize,
      queen: { ...queen },
      khBoardSize,
      horses: horses.map((h) => ({ ...h })),
      compExprs: [...compExprs],
      customStart: customStartRef.current
        ? {
            boardSize: customStartRef.current.boardSize,
            queen: customStartRef.current.queen ? { ...customStartRef.current.queen } : undefined,
            khBoardSize: customStartRef.current.khBoardSize,
            horses: customStartRef.current.horses?.map((h) => ({ ...h })),
            exprs: customStartRef.current.exprs ? [...customStartRef.current.exprs] : undefined,
          }
        : null,
    }),
    applySnapshot: (snap) => {
      setBoardSize(snap.boardSize);
      setQueen({ ...snap.queen });
      setKhBoardSize(snap.khBoardSize);
      setHorses(snap.horses.map((h) => ({ ...h })));
      setCompExprs([...snap.compExprs]);
      setPendingTargets({});
      setSelectedUnion({});
      setPrevQueen(null);
      setPrevHorses([]);
      setMovedHorseSquares(new Set());
      setAnimHotIndices([]);
      setExprError('');
      setTurn('L');
      setWinner(null);
      customStartRef.current = snap.customStart
        ? {
            boardSize: snap.customStart.boardSize,
            queen: snap.customStart.queen ? { ...snap.customStart.queen } : undefined,
            khBoardSize: snap.customStart.khBoardSize,
            horses: snap.customStart.horses?.map((h) => ({ ...h })),
            exprs: snap.customStart.exprs ? [...snap.customStart.exprs] : undefined,
          }
        : null;
    },
  });

  // --- Wythoff move ---
  const isWythoffMove = (nr: number, nc: number) => {
    if (nr === queen.r && nc === queen.c) return false;
    if (nr === queen.r && nc < queen.c) return true; // West
    if (nc === queen.c && nr < queen.r) return true; // South (down toward 0)
    if (nr < queen.r && nc < queen.c && queen.r - nr === queen.c - nc) return true; // SW
    return false;
  };

  const moveQueen = (nr: number, nc: number, byUser: boolean) => {
    if (winner || !isWythoffMove(nr, nc)) return;
    if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
    setPrevQueen({ ...queen });
    setQueenSeq((s) => s + 1);
    animTimerRef.current = window.setTimeout(() => setPrevQueen(null), 420);
    setQueen({ r: nr, c: nc });
    playSound('slide', { actor: byUser ? 'user' : 'ai' });
    if (nr === 0 && nc === 0) {
      setWinner(`Player ${turn === 'L' ? 1 : 2} wins at (0, 0)!`);
    } else {
      setTurn((t) => (t === 'L' ? 'R' : 'L'));
    }
    const wasCold = coldPairs.has(`${queen.r},${queen.c}`);
    const nowCold = coldPairs.has(`${nr},${nc}`);
    if (byUser && onMoveMade) {
      onMoveMade({
        action: nr === 0 && nc === 0 ? 'win' : 'move',
        valid: true,
        isOptimal: wasCold || nowCold,
        summary: `Queen moved to (${nr}, ${nc})`,
      });
    }
  };

  // --- King's Horses legal moves for horse i ---
  const knightTargets = (pos: { r: number; c: number }) => {
    const dirs = [
      [-2, -1],
      [-2, 1],
      [-1, -2],
      [1, -2],
    ];
    return dirs
      .map(([dr, dc]) => ({ r: pos.r + dr, c: pos.c + dc }))
      .filter((p) => p.r >= 0 && p.r < khBoardSize && p.c >= 0 && p.c < khBoardSize);
  };

  const commitHorses = (targets: Record<number, { r: number; c: number }>, byUser: boolean) => {
    const vacated: Array<{ r: number; c: number }> = [];
    const arrived = new Set<string>();
    const nxt = horses.map((h, i) => {
      if (targets[i]) {
        vacated.push(h);
        arrived.add(`${targets[i].r}-${targets[i].c}`);
        return targets[i];
      }
      return h;
    });
    if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
    setPrevHorses(vacated);
    setMovedHorseSquares(arrived);
    setHorseSeq((s) => s + 1);
    animTimerRef.current = window.setTimeout(() => {
      setPrevHorses([]);
      setMovedHorseSquares(new Set());
    }, 420);
    setHorses(nxt);
    setPendingTargets({});
    playSound('step', { actor: byUser ? 'user' : 'ai', count: Object.keys(targets).length });
    const canContinue =
      joinRule === 'join'
        ? nxt.every((h) => knightTargets(h).length > 0)
        : nxt.some((h) => knightTargets(h).length > 0);
    if (!canContinue) {
      setWinner(`Player ${turn === 'L' ? 1 : 2} wins!`);
    } else {
      setTurn((t) => (t === 'L' ? 'R' : 'L'));
    }
    if (byUser && onMoveMade) {
      const curMinRem = Math.min(...horses.map((h) => remotenessGrid[h.r]?.[h.c] ?? 99));
      const nextMinRem = Math.min(...nxt.map((h) => remotenessGrid[h.r]?.[h.c] ?? 99));
      const isOpt =
        joinRule === 'join'
          ? curMinRem % 2 === 0 || nextMinRem % 2 === 0
          : horses.every((h) => (remotenessGrid[h.r]?.[h.c] ?? 0) % 2 === 0) ||
            nxt.every((h) => (remotenessGrid[h.r]?.[h.c] ?? 0) % 2 === 0);
      onMoveMade({
        action: !canContinue ? 'win' : 'move',
        valid: true,
        isOptimal: isOpt,
        summary: `Moved horses (${joinRule})`,
      });
    }
  };

  // --- Hot Switches & Selective Unions parsed games ---
  const parsedComps = useMemo(() => {
    return compExprs.map((s) => {
      try {
        return parseGameExpr(s);
      } catch {
        return parseGameExpr('0');
      }
    });
  }, [compExprs]);

  const totalHotGame = useMemo(() => {
    let acc: ShortGame = parseGameExpr('0');
    for (const g of parsedComps) acc = canonicalize(addGames(acc, g));
    return acc;
  }, [parsedComps]);

  const totalThermo = useMemo(() => computeThermograph(totalHotGame), [totalHotGame]);

  const playHotOption = (cIdx: number, opt: ShortGame, byUser: boolean) => {
    if (winner) return;
    const temps = parsedComps.map((g) => {
      const hasOpts = turn === 'L' ? g.L.length > 0 : g.R.length > 0;
      return hasOpts ? computeThermograph(g).temperature : -1;
    });
    const maxTemp = Math.max(...temps);
    const isHottest = temps[cIdx] >= maxTemp - 1e-6;
    if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
    setAnimHotIndices([cIdx]);
    setHotSeq((s) => s + 1);
    animTimerRef.current = window.setTimeout(() => setAnimHotIndices([]), 360);
    const nxt = [...compExprs];
    nxt[cIdx] = formatGame(opt);
    setCompExprs(nxt);
    playSound('switch', { actor: byUser ? 'user' : 'ai', pitch: turn === 'L' ? 1.08 : 0.93 });
    const nextTurn = turn === 'L' ? 'R' : 'L';
    // Check if nextTurn has any move in any component
    const nextParsed = nxt.map((e) => {
      try {
        return parseGameExpr(e);
      } catch {
        return parseGameExpr('0');
      }
    });
    const hasNext = nextParsed.some((g) => (nextTurn === 'L' ? g.L.length > 0 : g.R.length > 0));
    if (!hasNext) setWinner(`${turn === 'L' ? 'Left (Blue)' : 'Right (Red)'} wins!`);
    else setTurn(nextTurn);
    if (byUser && onMoveMade) {
      onMoveMade({
        action: !hasNext ? 'win' : 'move',
        valid: true,
        isOptimal: isHottest,
        summary: `Played in Component ${cIdx + 1} (t=${Number(temps[cIdx].toFixed(2))})`,
      });
    }
  };

  // AI Auto-move
  useEffect(() => {
    if (!vsAI || turn !== 'R' || winner || makerOpen) return;
    const timer = setTimeout(() => {
      if (variant === 'wythoff') {
        for (let r = 0; r <= queen.r; r++) {
          for (let c = 0; c <= queen.c; c++) {
            if (isWythoffMove(r, c) && coldPairs.has(`${r},${c}`)) {
              moveQueen(r, c, false);
              return;
            }
          }
        }
        if (queen.r > 0) moveQueen(queen.r - 1, queen.c, false);
        else if (queen.c > 0) moveQueen(queen.r, queen.c - 1, false);
      } else if (variant === 'kings-horses') {
        const targets: Record<number, { r: number; c: number }> = {};
        if (joinRule === 'join') {
          horses.forEach((h, i) => {
            const ts = knightTargets(h);
            if (ts.length > 0) targets[i] = ts[0];
          });
        } else {
          const i = horses.findIndex((h) => knightTargets(h).length > 0);
          if (i >= 0) targets[i] = knightTargets(horses[i])[0];
        }
        commitHorses(targets, false);
      } else {
        // Pick hottest component where R has an option
        for (let i = 0; i < parsedComps.length; i++) {
          if (parsedComps[i].R.length > 0) {
            playHotOption(i, parsedComps[i].R[0], false);
            break;
          }
        }
      }
    }, 380);
    return () => clearTimeout(timer);
  }, [turn, vsAI, winner, queen, horses, parsedComps, makerOpen]);

  useEffect(() => {
    if (demoTrigger > lastDemoRef.current) {
      lastDemoRef.current = demoTrigger;
      if (variant === 'wythoff') {
        for (let r = 0; r <= queen.r; r++) {
          for (let c = 0; c <= queen.c; c++) {
            if (isWythoffMove(r, c) && coldPairs.has(`${r},${c}`)) {
              moveQueen(r, c, true);
              return;
            }
          }
        }
        if (queen.r > 0) moveQueen(queen.r - 1, queen.c, true);
      } else if (variant === 'kings-horses') {
        const targets: Record<number, { r: number; c: number }> = {};
        horses.forEach((h, i) => {
          const ts = knightTargets(h);
          if (ts.length > 0) targets[i] = ts[0];
        });
        commitHorses(targets, true);
      } else {
        for (let i = 0; i < parsedComps.length; i++) {
          const opts = turn === 'L' ? parsedComps[i].L : parsedComps[i].R;
          if (opts.length > 0) {
            playHotOption(i, opts[0], true);
            break;
          }
        }
      }
    }
  }, [demoTrigger]);

  return (
    <div className="panel-card p-4 sm:p-5 space-y-4">
      <EngineToolbar
        turnLabel={
          variant === 'wythoff' || variant === 'kings-horses'
            ? `Turn: Player ${turn === 'L' ? 1 : 2}`
            : `Turn: ${turn === 'L' ? 'Left (Blue)' : 'Right (Red)'}`
        }
        turnColorClass={
          variant === 'wythoff' || variant === 'kings-horses'
            ? 'text-emerald-600 dark:text-emerald-400'
            : turn === 'L'
              ? 'text-[var(--left)]'
              : 'text-[var(--right)]'
        }
        winnerText={winner}
        vsAI={vsAI}
        onToggleAI={() => setVsAI((v) => !v)}
        onReset={() => resetAll(true)}
        makerOpen={makerOpen}
        onToggleMaker={() => setMakerOpen((v) => !v)}
        extraControls={
          variant === 'kings-horses' ? (
            <div className="inline-flex rounded border border-[var(--border)] overflow-hidden ml-auto">
              <button
                type="button"
                onClick={() => {
                  setJoinRule('join');
                  setPendingTargets({});
                }}
                className={`text-xs px-2.5 py-1 ${joinRule === 'join' ? 'bg-[var(--left)] text-white' : 'bg-[var(--surface-alt)]'}`}
              >
                Conjunctive Join (All Horses)
              </button>
              <button
                type="button"
                onClick={() => {
                  setJoinRule('union');
                  setPendingTargets({});
                }}
                className={`text-xs px-2.5 py-1 ${joinRule === 'union' ? 'bg-[var(--left)] text-white' : 'bg-[var(--surface-alt)]'}`}
              >
                Selective Union (Any Subset)
              </button>
            </div>
          ) : undefined
        }
      />

      {makerOpen && variant === 'wythoff' && (
        <GameMakerPanel
          title="Wythoff's Nim Board Builder"
          hint="Resize the grid and click any square below to position the starting Queen, or randomize."
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          onRandomize={() => {
            const nr = 1 + Math.floor(Math.random() * (boardSize - 1));
            const nc = 1 + Math.floor(Math.random() * (boardSize - 1));
            const nxtQ = { r: nr, c: nc };
            customStartRef.current = { boardSize, queen: nxtQ };
            setQueen(nxtQ);
            setTurn('L');
            setWinner(null);
          }}
          onDone={() => setMakerOpen(false)}
        >
          <label className="inline-flex items-center gap-1.5">
            <span className="text-[var(--ink-muted)]">Grid Size ({boardSize}×{boardSize}):</span>
            <input
              type="range"
              min={6}
              max={12}
              value={boardSize}
              onChange={(e) => {
                const ns = Number(e.target.value);
                setBoardSize(ns);
                const clamped = { r: Math.min(ns - 1, queen.r), c: Math.min(ns - 1, queen.c) };
                customStartRef.current = { boardSize: ns, queen: clamped };
                setQueen(clamped);
              }}
              className="w-24"
            />
          </label>
        </GameMakerPanel>
      )}

      {makerOpen && variant === 'kings-horses' && (
        <GameMakerPanel
          title="King's Horses Builder"
          hint="Click squares on the board below to toggle horses (minimum 1), resize board, or randomize."
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          onRandomize={() => {
            const count = Math.max(1, Math.min(5, khHorseGoal));
            const nextH: Array<{ r: number; c: number }> = [];
            while (nextH.length < count) {
              const r = 1 + Math.floor(Math.random() * (khBoardSize - 1));
              const c = 1 + Math.floor(Math.random() * (khBoardSize - 1));
              if (!nextH.some((h) => h.r === r && h.c === c)) nextH.push({ r, c });
            }
            customStartRef.current = { khBoardSize, horses: nextH };
            setHorses(nextH);
            setPendingTargets({});
            setTurn('L');
            setWinner(null);
          }}
          onDone={() => setMakerOpen(false)}
        >
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Board ({khBoardSize}×{khBoardSize}):</span>
              <input
                type="range"
                min={6}
                max={11}
                value={khBoardSize}
                onChange={(e) => {
                  const ns = Number(e.target.value);
                  setKhBoardSize(ns);
                  const clamped = horses.map((h) => ({
                    r: Math.min(ns - 1, h.r),
                    c: Math.min(ns - 1, h.c),
                  }));
                  customStartRef.current = { khBoardSize: ns, horses: clamped };
                  setHorses(clamped);
                }}
                className="w-24"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Random Horses ({khHorseGoal}):</span>
              <input
                type="range"
                min={1}
                max={5}
                value={khHorseGoal}
                onChange={(e) => setKhHorseGoal(Number(e.target.value))}
                className="w-20"
              />
            </label>
          </div>
        </GameMakerPanel>
      )}

      {makerOpen && (variant === 'hot-switches' || variant === 'selective-unions') && (
        <GameMakerPanel
          title="Surreal Components Builder"
          hint="Add/remove CGT switch or number expressions (1–5 components) or randomize a sum."
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          onRandomize={() => {
            const count = 2 + Math.floor(Math.random() * 3);
            const bank = ['{3 | -3}', '{2 | -1}', '{4 | 0}', '{1 | -2}', '1/2', '*', '{* | -1}', '{{3 | 0} | -2}'];
            const next = Array.from(
              { length: count },
              () => bank[Math.floor(Math.random() * bank.length)]
            );
            customStartRef.current = { exprs: next };
            setCompExprs(next);
            setSelectedUnion({});
            setTurn('L');
            setWinner(null);
          }}
          onDone={() => setMakerOpen(false)}
        >
          <div className="flex flex-wrap items-center gap-2">
            {compExprs.map((ex, i) => (
              <div
                key={i}
                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border)] bg-[var(--surface)] font-mono"
              >
                <span>{ex}</span>
                {compExprs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = compExprs.filter((_, idx) => idx !== i);
                      customStartRef.current = { exprs: next };
                      setCompExprs(next);
                      setSelectedUnion({});
                    }}
                    className="text-red-600 font-bold ml-1"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
          {compExprs.length < 5 && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={exprDraft}
                onChange={(e) => {
                  setExprDraft(e.target.value);
                  setExprError('');
                }}
                placeholder="{2 | -2} or * or 1/2"
                className="w-40 px-2 py-1 rounded border border-[var(--border)] bg-[var(--surface)] font-mono"
              />
              <button
                type="button"
                onClick={() => {
                  try {
                    parseGameExpr(exprDraft);
                    const next = [...compExprs, exprDraft.trim()];
                    customStartRef.current = { exprs: next };
                    setCompExprs(next);
                    setExprError('');
                  } catch {
                    setExprError('Invalid CGT syntax (try {2 | -1}, *, 1/2)');
                  }
                }}
                className="btn-secondary text-xs px-2.5 py-1"
              >
                + Add Component
              </button>
              {exprError && <span className="text-red-600">{exprError}</span>}
            </div>
          )}
        </GameMakerPanel>
      )}

      {variant === 'wythoff' && (
        <div className="panel-subtle p-4 flex flex-col items-center gap-2 overflow-x-auto">
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${boardSize}, 36px)` }}>
            {Array.from({ length: boardSize }, (_, idxR) => {
              const r = boardSize - 1 - idxR; // row 0 at bottom
              return Array.from({ length: boardSize }, (_, c) => {
                const isQ = queen.r === r && queen.c === c;
                const isPrevQ = prevQueen?.r === r && prevQueen?.c === c && !isQ;
                const legal = !makerOpen && !winner && isWythoffMove(r, c);
                const isCold = showAnalysis && coldPairs.has(`${r},${c}`);
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    disabled={!makerOpen && !legal}
                    onClick={() => {
                      if (makerOpen) {
                        const nxtQ = { r, c };
                        customStartRef.current = { boardSize, queen: nxtQ };
                        setQueen(nxtQ);
                        setTurn('L');
                        setWinner(null);
                        return;
                      }
                      moveQueen(r, c, true);
                    }}
                    className={`w-9 h-9 rounded text-xs font-mono border flex items-center justify-center transition-colors ${
                      isQ
                        ? 'bg-amber-400 border-amber-700 text-amber-950 font-bold text-base'
                        : legal
                          ? 'bg-emerald-50 border-emerald-400 hover:bg-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-700 cursor-pointer'
                          : makerOpen
                            ? 'bg-[var(--surface)] border-amber-300 hover:border-amber-500 cursor-pointer'
                            : isCold
                              ? 'bg-blue-100 border-blue-400 dark:bg-blue-950/60 dark:border-blue-700 font-bold'
                              : 'bg-[var(--surface)] border-[var(--border)] opacity-75'
                    }`}
                    title={`(${r}, ${c})`}
                  >
                    {isQ ? (
                      <span
                        key={queenSeq > 0 ? `q-${queenSeq}` : 'q-init'}
                        className={queenSeq > 0 ? 'inline-block animate-ww-piece-glide' : undefined}
                      >
                        ♕
                      </span>
                    ) : isPrevQ ? (
                      <span
                        key={`q-ghost-${queenSeq}`}
                        className="inline-block animate-ww-trail-fade text-amber-500 text-base"
                      >
                        ♕
                      </span>
                    ) : isCold ? (
                      'P'
                    ) : r === 0 && c === 0 ? (
                      '0'
                    ) : (
                      ''
                    )}
                  </button>
                );
              });
            })}
          </div>
          <p className="text-xs text-[var(--ink-muted)]">
            Queen is at ({queen.r}, {queen.c}). Move West (left), South (down), or Southwest diagonally toward (0,0).
          </p>
        </div>
      )}

      {variant === 'kings-horses' && (
        <div className="panel-subtle p-4 flex flex-col items-center gap-3 overflow-x-auto">
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${khBoardSize}, 38px)` }}>
            {Array.from({ length: khBoardSize }, (_, idxR) => {
              const r = khBoardSize - 1 - idxR;
              return Array.from({ length: khBoardSize }, (_, c) => {
                const hIdx = horses.findIndex((h) => h.r === r && h.c === c);
                const targetFor = makerOpen
                  ? -1
                  : horses.findIndex((h, idx) =>
                      knightTargets(h).some((t) => t.r === r && t.c === c) && !pendingTargets[idx]
                    );
                const pendingIdx = Object.entries(pendingTargets).find(
                  ([, p]) => p.r === r && p.c === c
                )?.[0];
                const rem = remotenessGrid[r]?.[c];
                const isPrevHorse =
                  hIdx < 0 &&
                  pendingIdx === undefined &&
                  prevHorses.some((ph) => ph.r === r && ph.c === c);
                const horseLanded = hIdx >= 0 && movedHorseSquares.has(`${r}-${c}`);
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => {
                      if (makerOpen) {
                        let nextH: Array<{ r: number; c: number }>;
                        if (hIdx >= 0 && horses.length > 1) {
                          nextH = horses.filter((_, idx) => idx !== hIdx);
                        } else if (hIdx < 0 && horses.length < 5) {
                          nextH = [...horses, { r, c }];
                        } else {
                          return;
                        }
                        customStartRef.current = { khBoardSize, horses: nextH };
                        setHorses(nextH);
                        setPendingTargets({});
                        setTurn('L');
                        setWinner(null);
                        return;
                      }
                      if (winner) return;
                      // Assign move to first unmoved horse that can jump here
                      const mIdx = horses.findIndex((h, idx) =>
                        !pendingTargets[idx] && knightTargets(h).some((t) => t.r === r && t.c === c)
                      );
                      if (mIdx >= 0) {
                        const nxtTargets = { ...pendingTargets, [mIdx]: { r, c } };
                        if (joinRule === 'join' && Object.keys(nxtTargets).length === horses.length) {
                          commitHorses(nxtTargets, true);
                        } else {
                          setPendingTargets(nxtTargets);
                        }
                      }
                    }}
                    className={`w-9 h-9 rounded border text-[11px] font-mono flex flex-col items-center justify-center ${
                      hIdx >= 0
                        ? 'bg-blue-600 text-white border-blue-800 font-bold'
                        : pendingIdx !== undefined
                          ? 'bg-amber-300 border-amber-600 text-amber-950 font-bold'
                          : targetFor >= 0
                            ? 'bg-emerald-50 border-emerald-400 dark:bg-emerald-950/40 cursor-pointer'
                            : makerOpen
                              ? 'bg-[var(--surface)] border-amber-300 hover:border-amber-500 cursor-pointer'
                              : 'bg-[var(--surface)] border-[var(--border)]'
                    }`}
                  >
                    <span>
                      {hIdx >= 0 ? (
                        <span
                          key={horseLanded ? `h-${hIdx}-${horseSeq}` : `h-${hIdx}`}
                          className={horseLanded ? 'inline-block animate-ww-hop-arc' : undefined}
                        >
                          ♞{hIdx + 1}
                        </span>
                      ) : pendingIdx !== undefined ? (
                        '✓'
                      ) : isPrevHorse ? (
                        <span
                          key={`hg-${r}-${c}-${horseSeq}`}
                          className="inline-block animate-ww-trail-fade text-blue-500"
                        >
                          ♞
                        </span>
                      ) : (
                        ''
                      )}
                    </span>
                    {showAnalysis && hIdx < 0 && <span className="text-[9px] opacity-60">{rem}</span>}
                  </button>
                );
              });
            })}
          </div>
          {Object.keys(pendingTargets).length > 0 && (
            <button
              type="button"
              onClick={() => commitHorses(pendingTargets, true)}
              className="btn-primary text-xs px-3 py-1.5"
            >
              Commit Selected Horse Moves ({Object.keys(pendingTargets).length}/{horses.length})
            </button>
          )}
        </div>
      )}

      {(variant === 'hot-switches' || variant === 'selective-unions') && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {parsedComps.map((g, idx) => {
              const opts = turn === 'L' ? g.L : g.R;
              const th = computeThermograph(g);
              return (
                <div key={idx} className="panel-subtle p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">Component {idx + 1}</span>
                    <span className="text-xs font-mono">
                      t = {Number(th.temperature.toFixed(2))}
                    </span>
                  </div>
                  <div
                    key={animHotIndices.includes(idx) ? `hot-${idx}-${hotSeq}` : `hot-${idx}`}
                    className={`text-center py-2 panel-card ${
                      animHotIndices.includes(idx) ? 'animate-ww-cake-pop ring-1 ring-amber-500/60' : ''
                    }`}
                  >
                    <MathNotation expr={formatGame(g)} className="text-base" />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {opts.length === 0 ? (
                      <span className="text-xs text-[var(--ink-muted)]">No {turn} moves here</span>
                    ) : (
                      opts.map((opt, oIdx) => {
                        const isPicked = selectedUnion[idx] === oIdx;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={!!winner}
                            onClick={() => {
                              if (variant === 'selective-unions') {
                                setSelectedUnion((prev) => {
                                  const nxt = { ...prev };
                                  if (isPicked) delete nxt[idx];
                                  else nxt[idx] = oIdx;
                                  return nxt;
                                });
                              } else {
                                playHotOption(idx, opt, true);
                              }
                            }}
                            className={`text-xs font-mono px-2.5 py-1 rounded border ${
                              isPicked
                                ? 'bg-amber-500 text-white border-transparent'
                                : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--left)]'
                            }`}
                          >
                            → {formatGame(opt)}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {variant === 'selective-unions' && Object.keys(selectedUnion).length > 0 && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => {
                  const changed: number[] = [];
                  const nxt = compExprs.map((expr, idx) => {
                    const oIdx = selectedUnion[idx];
                    if (oIdx === undefined) return expr;
                    const opts = turn === 'L' ? parsedComps[idx].L : parsedComps[idx].R;
                    if (opts[oIdx]) changed.push(idx);
                    return opts[oIdx] ? formatGame(opts[oIdx]) : expr;
                  });
                  if (changed.length > 0) {
                    if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
                    setAnimHotIndices(changed);
                    setHotSeq((s) => s + 1);
                    animTimerRef.current = window.setTimeout(() => setAnimHotIndices([]), 360);
                  }
                  setCompExprs(nxt);
                  setSelectedUnion({});
                  setTurn((t) => (t === 'L' ? 'R' : 'L'));
                  playSound('switch', { actor: 'user', count: changed.length });
                  if (onMoveMade) onMoveMade({ action: 'union-move', valid: true, isOptimal: true });
                }}
                className="btn-primary text-xs px-4 py-1.5"
              >
                Commit Selective Union Move ({Object.keys(selectedUnion).length} component(s))
              </button>
            </div>
          )}
        </div>
      )}

      {showAnalysis && (
        <div className="space-y-3">
          {variant === 'wythoff' && (
            <div className="panel-subtle p-3 border-l-4 border-l-amber-500 text-xs font-mono">
              Current Queen ({queen.r}, {queen.c}):{' '}
              <strong>
                {coldPairs.has(`${queen.r},${queen.c}`)
                  ? 'COLD P-position (⌊nφ⌋, ⌊nφ²⌋)!'
                  : 'HOT N-position — move to a blue P-cell to win!'}
              </strong>
            </div>
          )}
          {variant === 'kings-horses' && (
            <div className="panel-subtle p-3 border-l-4 border-l-amber-500 text-xs font-mono">
              {joinRule === 'join'
                ? `Steinhaus Remoteness (Join = min over all horses): [${horses
                    .map((h) => remotenessGrid[h.r]?.[h.c])
                    .join(', ')}] — odd min wins fast; even max delays!`
                : `Selective Union Suspense Numbers: [${horses
                    .map((h) => remotenessGrid[h.r]?.[h.c])
                    .join(', ')}]`}
            </div>
          )}
          {(variant === 'hot-switches' || variant === 'selective-unions') && (
            <div className="space-y-2">
              <div className="panel-subtle p-3 border-l-4 border-l-amber-500 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span>
                  Disjunctive Sum Value = <MathNotation expr={formatGame(totalHotGame)} />
                </span>
                <OutcomeBadge outcome={outcomeClass(totalHotGame)} />
              </div>
              <ThermographSvg thermo={totalThermo} title="Total Sum Thermograph" height={190} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
