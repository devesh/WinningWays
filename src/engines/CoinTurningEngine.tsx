import { useEffect, useMemo, useRef, useState } from 'react';
import { GameEngineProps } from '../types/game';
import { nimMul, nimSum } from '../math/impartial';
import { GameMakerPanel } from '../components/GameMakerPanel';
import { EngineToolbar } from './EngineToolbar';

type Coin = 'H' | 'T';

const DEFAULT_ROWS: Record<string, Coin[]> = {
  'turning-turtles': ['T', 'H', 'T', 'H', 'T', 'T', 'H', 'T'],
  'mock-turtles': ['H', 'T', 'H', 'T', 'T', 'H', 'T', 'T'],
  twins: ['T', 'H', 'T', 'H', 'H', 'T', 'H', 'T'],
  ruler: ['T', 'H', 'H', 'T', 'H', 'T', 'H', 'T'],
  mogul: ['T', 'H', 'T', 'T', 'H', 'T', 'H', 'T', 'T', 'T', 'H', 'T'],
};

const DEFAULT_TARTAN_GRID: Coin[][] = [
  ['T', 'T', 'H', 'T', 'T'],
  ['T', 'H', 'T', 'T', 'H'],
  ['T', 'T', 'T', 'H', 'T'],
  ['H', 'T', 'T', 'T', 'T'],
];

// Mock Turtle Theorem: g(n) = odious number (smallest integer >= 0 with odd popcount when indexed from 0: 1, 2, 4, 7, 8, 11, 13, 14...)
function odiousAt(n: number): number {
  let count = 0;
  let x = 1;
  while (true) {
    const pop = x.toString(2).replace(/0/g, '').length;
    if (pop % 2 === 1) {
      if (count === n) return x;
      count++;
    }
    x++;
  }
}

function coinGrundyWeight(variant: string, idx: number): number {
  const pos = idx + 1;
  if (variant === 'turning-turtles') return pos;
  if (variant === 'mock-turtles') return odiousAt(idx);
  if (variant === 'twins') return idx; // Twins shifts index by 1: idx=0 has nimber 0!
  if (variant === 'ruler') {
    // 2^v_2(pos)
    return pos & -pos;
  }
  return pos;
}

export function CoinTurningEngine({
  game,
  tutorialPreset,
  showAnalysis,
  onMoveMade,
  demoTrigger = 0,
}: GameEngineProps) {
  const variant = game.variant;
  const isTartan = variant === 'tartans';

  const [coins, setCoins] = useState<Coin[]>(DEFAULT_ROWS[variant] ?? DEFAULT_ROWS['turning-turtles']);
  const [grid, setGrid] = useState<Coin[][]>(DEFAULT_TARTAN_GRID.map((r) => [...r]));
  const [selected1D, setSelected1D] = useState<number[]>([]);
  const [selected2D, setSelected2D] = useState<Array<{ r: number; c: number }>>([]);
  const [turn, setTurn] = useState<'L' | 'R'>('L');
  const [vsAI, setVsAI] = useState(true);
  const [winner, setWinner] = useState<string | null>(null);
  const [flipped1D, setFlipped1D] = useState<number[]>([]);
  const [flipped2D, setFlipped2D] = useState<string[]>([]);
  const [flipRev, setFlipRev] = useState<Record<string, number>>({});
  const [makerOpen, setMakerOpen] = useState(false);
  const [headsPct, setHeadsPct] = useState(35);
  const lastDemoRef = useRef(demoTrigger);
  const flipTimerRef = useRef<number | null>(null);
  const customStartRef = useRef<{ kind: '1d'; coins: Coin[] } | { kind: '2d'; grid: Coin[][] } | null>(null);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current !== null) clearTimeout(flipTimerRef.current);
    };
  }, []);

  const reset = (useCustom = true) => {
    if (flipTimerRef.current !== null) {
      clearTimeout(flipTimerRef.current);
      flipTimerRef.current = null;
    }
    setFlipped1D([]);
    setFlipped2D([]);
    const cust = useCustom ? customStartRef.current : null;
    if (isTartan) {
      const g =
        cust?.kind === '2d'
          ? cust.grid
          : (tutorialPreset?.grid as Coin[][]) ?? DEFAULT_TARTAN_GRID;
      setGrid(g.map((r) => [...r]));
      setSelected2D([]);
    } else {
      const row =
        cust?.kind === '1d'
          ? cust.coins
          : (tutorialPreset?.coins as Coin[]) ?? DEFAULT_ROWS[variant] ?? DEFAULT_ROWS['turning-turtles'];
      setCoins([...row]);
      setSelected1D([]);
    }
    setTurn('L');
    setWinner(null);
  };

  useEffect(() => {
    setMakerOpen(false);
    customStartRef.current = null;
    reset(false);
  }, [game.id, tutorialPreset]);

  const maxTurnCount =
    variant === 'turning-turtles'
      ? 2
      : variant === 'mock-turtles'
        ? 3
        : variant === 'twins'
          ? 2
          : variant === 'mogul'
            ? 7
            : coins.length;

  const is1DSelectionValid = useMemo(() => {
    if (selected1D.length === 0) return false;
    const sorted = [...selected1D].sort((a, b) => a - b);
    const rightmost = sorted[sorted.length - 1];
    if (coins[rightmost] !== 'H') return false;
    if (variant === 'twins') return sorted.length === 2;
    if (variant === 'ruler') {
      // Must be contiguous
      for (let i = 1; i < sorted.length; i++) {
        if (sorted[i] !== sorted[i - 1] + 1) return false;
      }
      return true;
    }
    return sorted.length <= maxTurnCount;
  }, [selected1D, coins, variant, maxTurnCount]);

  // 2D Turning Corners / Tartan validation: must pick rectangle corners (r1, c1), (r1, c2), (r2, c1), (r2, c2)
  // OR subset with bottom-rightmost (r2, c2) = H (for Turning Corners: pick 4 corners of any rectangle with bottom-right = H!)
  const is2DSelectionValid = useMemo(() => {
    if (selected2D.length !== 4) return false;
    const rs = Array.from(new Set(selected2D.map((p) => p.r))).sort((a, b) => a - b);
    const cs = Array.from(new Set(selected2D.map((p) => p.c))).sort((a, b) => a - b);
    if (rs.length !== 2 || cs.length !== 2) return false;
    return grid[rs[1]][cs[1]] === 'H';
  }, [selected2D, grid]);

  const commit1DFlip = (indices: number[], byUser: boolean) => {
    const sorted = [...indices].sort((a, b) => a - b);
    const nxt = [...coins];
    for (const idx of sorted) nxt[idx] = nxt[idx] === 'H' ? 'T' : 'H';
    const nextNim = nimSum(
      nxt.map((c, idx) => (c === 'H' ? coinGrundyWeight(variant, idx) : 0))
    );
    const isOpt = nimberVal === 0 || nextNim === 0;
    if (flipTimerRef.current !== null) clearTimeout(flipTimerRef.current);
    setCoins(nxt);
    setSelected1D([]);
    setFlipped1D(sorted);
    setFlipRev((prev) => {
      const nextRev = { ...prev };
      for (const idx of sorted) nextRev[`1d-${idx}`] = (nextRev[`1d-${idx}`] ?? 0) + 1;
      return nextRev;
    });
    flipTimerRef.current = window.setTimeout(() => setFlipped1D([]), 460);
    const done = nxt.every((c) => c === 'T') || (variant === 'twins' && nxt.slice(1).every((c) => c === 'T'));
    if (done) setWinner(`Player ${turn === 'L' ? 1 : 2} wins!`);
    else setTurn((t) => (t === 'L' ? 'R' : 'L'));
    if (byUser && onMoveMade) {
      onMoveMade({
        action: done ? 'win' : 'flip',
        valid: true,
        isOptimal: isOpt,
        summary: `Flipped #${sorted.map((i) => i + 1).join(', #')}`,
      });
    }
  };

  const commit2DFlip = (pts: Array<{ r: number; c: number }>, byUser: boolean) => {
    const nxt = grid.map((r) => [...r]);
    for (const p of pts) nxt[p.r][p.c] = nxt[p.r][p.c] === 'H' ? 'T' : 'H';
    let nextNim = 0;
    nxt.forEach((row, r) =>
      row.forEach((cell, c) => {
        if (cell === 'H') nextNim ^= nimMul(r, c);
      })
    );
    const isOpt = nimberVal === 0 || nextNim === 0;
    const keys = pts.map((p) => `${p.r}-${p.c}`);
    if (flipTimerRef.current !== null) clearTimeout(flipTimerRef.current);
    setGrid(nxt);
    setSelected2D([]);
    setFlipped2D(keys);
    setFlipRev((prev) => {
      const nextRev = { ...prev };
      for (const k of keys) nextRev[`2d-${k}`] = (nextRev[`2d-${k}`] ?? 0) + 1;
      return nextRev;
    });
    flipTimerRef.current = window.setTimeout(() => setFlipped2D([]), 460);
    const hasMoves = nxt.some((row, r) => row.some((v, c) => v === 'H' && r > 0 && c > 0));
    if (!hasMoves) setWinner(`Player ${turn === 'L' ? 1 : 2} wins!`);
    else setTurn((t) => (t === 'L' ? 'R' : 'L'));
    if (byUser && onMoveMade) {
      onMoveMade({
        action: !hasMoves ? 'win' : 'flip',
        valid: true,
        isOptimal: isOpt,
        summary: `Flipped 4 corners → *${nextNim}`,
      });
    }
  };

  // Current Nimber value
  const nimberVal = useMemo(() => {
    if (isTartan) {
      let acc = 0;
      grid.forEach((row, r) =>
        row.forEach((cell, c) => {
          if (cell === 'H') acc ^= nimMul(r, c);
        })
      );
      return acc;
    }
    const weights = coins
      .map((c, idx) => (c === 'H' ? coinGrundyWeight(variant, idx) : 0));
    return nimSum(weights);
  }, [isTartan, grid, coins, variant]);

  const findBestMove = () => {
    if (isTartan) {
      for (let r2 = grid.length - 1; r2 >= 1; r2--) {
        for (let c2 = grid[0].length - 1; c2 >= 1; c2--) {
          if (grid[r2][c2] === 'H') {
            return [
              { r: 0, c: 0 },
              { r: 0, c: c2 },
              { r: r2, c: 0 },
              { r: r2, c: c2 },
            ];
          }
        }
      }
      return null;
    }
    const rightH = coins.lastIndexOf('H');
    if (rightH < 0) return null;
    if (variant === 'twins') {
      if (rightH === 0) return null;
      return [0, rightH];
    }
    return [rightH];
  };

  useEffect(() => {
    if (!vsAI || turn !== 'R' || winner || makerOpen) return;
    const timer = setTimeout(() => {
      if (isTartan) {
        const mv = findBestMove() as Array<{ r: number; c: number }> | null;
        if (mv) commit2DFlip(mv, false);
      } else {
        // Try finding single or pair flip hitting *0
        const hIndices = coins.map((c, i) => (c === 'H' ? i : -1)).filter((i) => i >= 0);
        for (const r of hIndices) {
          const wR = coinGrundyWeight(variant, r);
          if ((nimberVal ^ wR) === 0 && variant !== 'twins') {
            commit1DFlip([r], false);
            return;
          }
          for (let l = 0; l < r; l++) {
            const wL = coinGrundyWeight(variant, l);
            if ((nimberVal ^ wR ^ wL) === 0) {
              commit1DFlip([l, r], false);
              return;
            }
          }
        }
        const fb = findBestMove() as number[] | null;
        if (fb) commit1DFlip(fb, false);
      }
    }, 380);
    return () => clearTimeout(timer);
  }, [turn, vsAI, winner, coins, grid, makerOpen]);

  useEffect(() => {
    if (demoTrigger > lastDemoRef.current) {
      lastDemoRef.current = demoTrigger;
      const mv = findBestMove();
      if (!mv) return;
      if (isTartan) commit2DFlip(mv as Array<{ r: number; c: number }>, true);
      else commit1DFlip(mv as number[], true);
    }
  }, [demoTrigger]);

  return (
    <div className="panel-card p-4 sm:p-5 space-y-4">
      <EngineToolbar
        turnLabel={`Turn: Player ${turn === 'L' ? '1' : '2'}`}
        turnColorClass="text-emerald-600 dark:text-emerald-400"
        winnerText={winner}
        vsAI={vsAI}
        onToggleAI={() => setVsAI((v) => !v)}
        onReset={() => reset(true)}
        makerOpen={makerOpen}
        onToggleMaker={() => {
          setSelected1D([]);
          setSelected2D([]);
          setMakerOpen((v) => !v);
        }}
      />

      {makerOpen && (
        <GameMakerPanel
          title={isTartan ? '2D Coin Grid Builder' : 'Coin Strip Builder'}
          hint="Resize the coins, adjust Heads density, or click any coin below to flip H ↔ T manually."
          onRandomize={() => {
            if (isTartan) {
              const nr = grid.length;
              const nc = grid[0]?.length ?? 5;
              const nextGrid: Coin[][] = Array.from({ length: nr }, () =>
                Array.from({ length: nc }, () => (Math.random() * 100 < headsPct ? 'H' : 'T'))
              );
              const hasInnerH = nextGrid.some((rw, r) => r >= 1 && rw.some((c, ci) => ci >= 1 && c === 'H'));
              if (!hasInnerH) nextGrid[nr - 1][nc - 1] = 'H';
              customStartRef.current = { kind: '2d', grid: nextGrid };
              setGrid(nextGrid);
              setSelected2D([]);
            } else {
              const nextCoins: Coin[] = Array.from({ length: coins.length }, () =>
                Math.random() * 100 < headsPct ? 'H' : 'T'
              );
              if (!nextCoins.includes('H')) nextCoins[nextCoins.length - 1] = 'H';
              customStartRef.current = { kind: '1d', coins: nextCoins };
              setCoins(nextCoins);
              setSelected1D([]);
            }
            setTurn('L');
            setWinner(null);
          }}
          onClear={() => {
            if (isTartan) {
              const cleared = grid.map((rw) => rw.map(() => 'T' as Coin));
              customStartRef.current = { kind: '2d', grid: cleared };
              setGrid(cleared);
            } else {
              const cleared: Coin[] = Array(coins.length).fill('T');
              customStartRef.current = { kind: '1d', coins: cleared };
              setCoins(cleared);
            }
            setTurn('L');
            setWinner(null);
          }}
          onDone={() => setMakerOpen(false)}
        >
          <div className="flex flex-wrap items-center gap-4">
            {isTartan ? (
              <>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[var(--ink-muted)]">Rows ({grid.length}):</span>
                  <input
                    type="range"
                    min={2}
                    max={6}
                    value={grid.length}
                    onChange={(e) => {
                      const nr = Number(e.target.value);
                      const nc = grid[0]?.length ?? 5;
                      const resized: Coin[][] = Array.from({ length: nr }, (_, r) =>
                        Array.from({ length: nc }, (_, c) => grid[r]?.[c] ?? 'T')
                      );
                      customStartRef.current = { kind: '2d', grid: resized };
                      setGrid(resized);
                      setSelected2D([]);
                    }}
                    className="w-20"
                  />
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[var(--ink-muted)]">Cols ({grid[0]?.length ?? 5}):</span>
                  <input
                    type="range"
                    min={2}
                    max={7}
                    value={grid[0]?.length ?? 5}
                    onChange={(e) => {
                      const nc = Number(e.target.value);
                      const resized: Coin[][] = grid.map((rw) =>
                        Array.from({ length: nc }, (_, c) => rw[c] ?? 'T')
                      );
                      customStartRef.current = { kind: '2d', grid: resized };
                      setGrid(resized);
                      setSelected2D([]);
                    }}
                    className="w-20"
                  />
                </label>
              </>
            ) : (
              <label className="inline-flex items-center gap-1.5">
                <span className="text-[var(--ink-muted)]">Coins ({coins.length}):</span>
                <input
                  type="range"
                  min={4}
                  max={variant === 'mogul' ? 24 : 16}
                  value={coins.length}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    const resized: Coin[] = Array.from({ length: n }, (_, i) => coins[i] ?? 'T');
                    customStartRef.current = { kind: '1d', coins: resized };
                    setCoins(resized);
                    setSelected1D([]);
                  }}
                  className="w-28"
                />
              </label>
            )}
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Heads % ({headsPct}%):</span>
              <input
                type="range"
                min={10}
                max={80}
                step={5}
                value={headsPct}
                onChange={(e) => setHeadsPct(Number(e.target.value))}
                className="w-20"
              />
            </label>
          </div>
        </GameMakerPanel>
      )}

      {isTartan ? (
        <div className="panel-subtle p-4 flex flex-col items-center gap-3">
          <div className="text-xs text-[var(--ink-muted)]">
            {makerOpen ? (
              'Maker mode: click any coin below to toggle H ↔ T directly.'
            ) : (
              <>
                Select the <strong>4 corners</strong> of any axis-aligned rectangle whose bottom-right corner shows <strong>H</strong>.
              </>
            )}
          </div>
          <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${grid[0].length}, 46px)` }}>
            {grid.map((row, r) =>
              row.map((cell, c) => {
                const sel = !makerOpen && selected2D.some((p) => p.r === r && p.c === c);
                const flipPos = flipped2D.indexOf(`${r}-${c}`);
                return (
                  <button
                    key={`2d-${r}-${c}-${flipRev[`2d-${r}-${c}`] ?? 0}`}
                    type="button"
                    onClick={() => {
                      if (makerOpen) {
                        const nxt = grid.map((rw, rr) =>
                          rw.map((v, cc) => (rr === r && cc === c ? (v === 'H' ? 'T' : 'H') : v))
                        );
                        customStartRef.current = { kind: '2d', grid: nxt };
                        setGrid(nxt);
                        return;
                      }
                      if (winner) return;
                      setSelected2D((prev) =>
                        sel
                          ? prev.filter((p) => !(p.r === r && p.c === c))
                          : prev.length < 4
                            ? [...prev, { r, c }]
                            : prev
                      );
                    }}
                    style={flipPos >= 0 ? { animationDelay: `${flipPos * 35}ms` } : undefined}
                    className={`w-11 h-11 rounded-full border-2 font-mono text-xs font-bold flex flex-col items-center justify-center transition-transform ${
                      cell === 'H'
                        ? 'bg-amber-400 border-amber-700 text-amber-950'
                        : 'bg-slate-200 dark:bg-slate-700 border-slate-400 text-[var(--ink)]'
                    } ${sel ? 'ring-3 ring-blue-500 scale-105' : ''} ${
                      flipPos >= 0 ? 'animate-ww-coin-flip ring-2 ring-amber-500/80' : ''
                    }`}
                  >
                    <span>{cell}</span>
                    {showAnalysis && (
                      <span className="text-[8px] opacity-75">*{nimMul(r, c)}</span>
                    )}
                  </button>
                );
              })
            )}
          </div>
          <button
            type="button"
            disabled={!is2DSelectionValid || !!winner}
            onClick={() => commit2DFlip(selected2D, true)}
            className="btn-primary text-xs px-4 py-1.5"
          >
            Flip 4 Selected Rectangle Corners
          </button>
        </div>
      ) : (
        <div className="panel-subtle p-4 space-y-4">
          <div className="text-xs text-[var(--ink-muted)] text-center">
            Select coins to flip so the <strong>rightmost selected coin is Heads (H)</strong>.
            {variant === 'twins' && ' (Twins: must select exactly 2 coins!)'}
            {variant === 'ruler' && ' (Ruler: selected coins must be contiguous!)'}
            {variant === 'turning-turtles' && ' (Turning Turtles: max 2 coins)'}
            {variant === 'mock-turtles' && ' (Mock Turtles: max 3 coins)'}
            {variant === 'mogul' && ' (Mogul: up to 7 coins)'}
          </div>

          <div className="flex flex-wrap justify-center gap-2.5">
            {coins.map((c, idx) => {
              const sel = !makerOpen && selected1D.includes(idx);
              const flipPos = flipped1D.indexOf(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (makerOpen) {
                      const nxt = coins.map((v, i) => (i === idx ? (v === 'H' ? 'T' : 'H') : v));
                      customStartRef.current = { kind: '1d', coins: nxt };
                      setCoins(nxt);
                      return;
                    }
                    if (winner) return;
                    setSelected1D((prev) =>
                      sel ? prev.filter((x) => x !== idx) : [...prev, idx]
                    );
                  }}
                  className="flex flex-col items-center gap-1"
                >
                  <div
                    key={`1d-${idx}-${flipRev[`1d-${idx}`] ?? 0}`}
                    style={flipPos >= 0 ? { animationDelay: `${flipPos * 35}ms` } : undefined}
                    className={`w-12 h-12 rounded-full border-2 font-bold text-sm flex items-center justify-center transition-all ${
                      c === 'H'
                        ? 'bg-amber-400 border-amber-700 text-amber-950 shadow-sm'
                        : 'bg-slate-200 dark:bg-slate-700 border-slate-400 text-[var(--ink)]'
                    } ${sel ? 'ring-3 ring-blue-500 scale-110' : ''} ${
                      flipPos >= 0 ? 'animate-ww-coin-flip ring-2 ring-amber-500/80' : ''
                    }`}
                  >
                    {c}
                  </div>
                  <span className="text-[10px] font-mono text-[var(--ink-muted)]">
                    #{idx + 1}
                    {showAnalysis && ` (*${coinGrundyWeight(variant, idx)})`}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex justify-center gap-2">
            <button
              type="button"
              disabled={!is1DSelectionValid || !!winner}
              onClick={() => commit1DFlip(selected1D, true)}
              className="btn-primary text-xs px-4 py-1.5"
            >
              Flip Selected ({selected1D.length})
            </button>
            <button
              type="button"
              onClick={() => setSelected1D([])}
              disabled={selected1D.length === 0}
              className="btn-secondary text-xs px-3 py-1.5"
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {showAnalysis && (
        <div className="panel-subtle p-3.5 border-l-4 border-l-amber-500 text-xs font-mono space-y-1">
          <div>
            Current Nim-Sum: <strong>*{nimberVal}</strong> —{' '}
            <span className={nimberVal === 0 ? 'text-emerald-600' : 'text-amber-600'}>
              {nimberVal === 0 ? 'P-position (Error-free codeword!)' : 'N-position (Winning flip exists)'}
            </span>
          </div>
          {variant === 'mogul' && (
            <div className="text-[var(--ink-muted)]">
              Hamming weight of Heads: {coins.filter((c) => c === 'H').length} — length-24 P-positions form the Binary Golay Code M₂₄.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
