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
import { EngineToolbar } from './EngineToolbar';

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
  const [queen, setQueen] = useState<{ r: number; c: number }>({ r: 6, c: 4 });
  const coldPairs = useMemo(() => wythoffColdPairs(12), []);

  // King's Horses state
  const [horses, setHorses] = useState<Array<{ r: number; c: number }>>([
    { r: 4, c: 5 },
    { r: 3, c: 4 },
  ]);
  const [joinRule, setJoinRule] = useState<'join' | 'union'>('join');
  const [pendingTargets, setPendingTargets] = useState<Record<number, { r: number; c: number }>>({});
  const remotenessGrid = useMemo(() => computeKnightRemoteness(9), []);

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
  const [prevQueen, setPrevQueen] = useState<{ r: number; c: number } | null>(null);
  const [queenSeq, setQueenSeq] = useState(0);
  const [prevHorses, setPrevHorses] = useState<Array<{ r: number; c: number }>>([]);
  const [movedHorseSquares, setMovedHorseSquares] = useState<Set<string>>(() => new Set());
  const [horseSeq, setHorseSeq] = useState(0);
  const [animHotIndices, setAnimHotIndices] = useState<number[]>([]);
  const [hotSeq, setHotSeq] = useState(0);
  const lastDemoRef = useRef(demoTrigger);
  const animTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
    };
  }, []);

  const resetAll = () => {
    if (animTimerRef.current !== null) {
      clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
    setPrevQueen(null);
    setPrevHorses([]);
    setMovedHorseSquares(new Set());
    setAnimHotIndices([]);
    setQueen((tutorialPreset?.queen as { r: number; c: number }) ?? { r: 6, c: 4 });
    setHorses(
      (tutorialPreset?.horses as Array<{ r: number; c: number }>) ?? [
        { r: 4, c: 5 },
        { r: 3, c: 4 },
      ]
    );
    setCompExprs((tutorialPreset?.exprs as string[]) ?? defaultHotComps());
    setPendingTargets({});
    setSelectedUnion({});
    setTurn('L');
    setWinner(null);
  };

  useEffect(() => {
    resetAll();
  }, [game.id, tutorialPreset]);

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
    if (nr === 0 && nc === 0) {
      setWinner(`Player ${turn === 'L' ? 1 : 2} wins at (0, 0)!`);
    } else {
      setTurn((t) => (t === 'L' ? 'R' : 'L'));
    }
    if (byUser && onMoveMade) {
      onMoveMade({
        action: nr === 0 && nc === 0 ? 'win' : 'move',
        valid: true,
        isOptimal: coldPairs.has(`${nr},${nc}`),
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
      .filter((p) => p.r >= 0 && p.r < 9 && p.c >= 0 && p.c < 9);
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
      onMoveMade({
        action: !canContinue ? 'win' : 'move',
        valid: true,
        isOptimal: true,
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
    if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
    setAnimHotIndices([cIdx]);
    setHotSeq((s) => s + 1);
    animTimerRef.current = window.setTimeout(() => setAnimHotIndices([]), 360);
    const nxt = [...compExprs];
    nxt[cIdx] = formatGame(opt);
    setCompExprs(nxt);
    const nextTurn = turn === 'L' ? 'R' : 'L';
    // Check if nextTurn has any move in any component
    const nextParsed = nxt.map((e) => parseGameExpr(e));
    const hasNext = nextParsed.some((g) => (nextTurn === 'L' ? g.L.length > 0 : g.R.length > 0));
    if (!hasNext) setWinner(`${turn === 'L' ? 'Left (Blue)' : 'Right (Red)'} wins!`);
    else setTurn(nextTurn);
    if (byUser && onMoveMade) {
      onMoveMade({ action: !hasNext ? 'win' : 'move', valid: true, isOptimal: true });
    }
  };

  // AI Auto-move
  useEffect(() => {
    if (!vsAI || turn !== 'R' || winner) return;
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
  }, [turn, vsAI, winner, queen, horses, parsedComps]);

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
        onReset={resetAll}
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

      {variant === 'wythoff' && (
        <div className="panel-subtle p-4 flex flex-col items-center gap-2 overflow-x-auto">
          <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(9, 36px)' }}>
            {Array.from({ length: 9 }, (_, idxR) => {
              const r = 8 - idxR; // row 0 at bottom
              return Array.from({ length: 9 }, (_, c) => {
                const isQ = queen.r === r && queen.c === c;
                const isPrevQ = prevQueen?.r === r && prevQueen?.c === c && !isQ;
                const legal = !winner && isWythoffMove(r, c);
                const isCold = showAnalysis && coldPairs.has(`${r},${c}`);
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    disabled={!legal}
                    onClick={() => moveQueen(r, c, true)}
                    className={`w-9 h-9 rounded text-xs font-mono border flex items-center justify-center transition-colors ${
                      isQ
                        ? 'bg-amber-400 border-amber-700 text-amber-950 font-bold text-base'
                        : legal
                          ? 'bg-emerald-50 border-emerald-400 hover:bg-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-700 cursor-pointer'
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
          <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(9, 38px)' }}>
            {Array.from({ length: 9 }, (_, idxR) => {
              const r = 8 - idxR;
              return Array.from({ length: 9 }, (_, c) => {
                const hIdx = horses.findIndex((h) => h.r === r && h.c === c);
                const targetFor = horses.findIndex((h, idx) =>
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
