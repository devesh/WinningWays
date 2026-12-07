import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, SkipForward, SlidersHorizontal, Trash2 } from 'lucide-react';
import { GameEngineProps } from '../types/game';
import { GameMakerPanel } from '../components/GameMakerPanel';
import { playSound } from '../audio/soundEngine';
import { useMakerUndo } from '../hooks/useMakerUndo';

const COLS = 64;
const ROWS = 42;
const CELL = 10;

interface LifePattern {
  id: string;
  label: string;
  category: string;
  cells: Array<[number, number]>;
}

const PATTERNS: LifePattern[] = [
  {
    id: 'glider',
    label: 'Glider',
    category: 'Spaceship',
    cells: [[0, 1], [1, 2], [2, 0], [2, 1], [2, 2]],
  },
  {
    id: 'r-pentomino',
    label: 'R-Pentomino',
    category: 'Methuselah (1103 gens)',
    cells: [[0, 1], [0, 2], [1, 0], [1, 1], [2, 1]],
  },
  {
    id: 'pulsar',
    label: 'Pulsar (Period 3)',
    category: 'Oscillator',
    cells: (() => {
      const pts: Array<[number, number]> = [];
      const offsets = [
        [0, 2], [0, 3], [0, 4],
        [2, 0], [3, 0], [4, 0],
        [5, 2], [5, 3], [5, 4],
        [2, 5], [3, 5], [4, 5],
      ];
      for (const [dr, dc] of offsets) {
        pts.push([6 - dr, 6 - dc], [6 - dr, 6 + dc], [6 + dr, 6 - dc], [6 + dr, 6 + dc]);
      }
      return pts;
    })(),
  },
  {
    id: 'gun',
    label: 'Gosper Glider Gun',
    category: 'Infinite Growth',
    cells: [
      [5, 1], [5, 2], [6, 1], [6, 2],
      [3, 13], [3, 14], [4, 12], [4, 16], [5, 11], [5, 17], [6, 11], [6, 15], [6, 17], [6, 18], [7, 11], [7, 17], [8, 12], [8, 16], [9, 13], [9, 14],
      [1, 25], [2, 23], [2, 25], [3, 21], [3, 22], [4, 21], [4, 22], [5, 21], [5, 22], [6, 23], [6, 25], [7, 25],
      [3, 35], [3, 36], [4, 35], [4, 36],
    ],
  },
  {
    id: 'eater',
    label: 'Eater-1 + Glider',
    category: 'Logic / Annihilator',
    cells: [
      // Glider heading down-right
      [2, 4], [3, 5], [4, 3], [4, 4], [4, 5],
      // Eater-1 positioned to consume glider
      [12, 13], [12, 14], [13, 13], [14, 14], [14, 15], [14, 16], [15, 16],
    ],
  },
];

function makeEmptyGrid(): Uint8Array {
  return new Uint8Array(ROWS * COLS);
}

function stampPattern(grid: Uint8Array, pat: LifePattern, offR: number, offC: number): Uint8Array {
  const nxt = new Uint8Array(grid);
  for (const [r, c] of pat.cells) {
    const rr = (offR + r + ROWS) % ROWS;
    const cc = (offC + c + COLS) % COLS;
    nxt[rr * COLS + cc] = 1;
  }
  return nxt;
}

export function GameOfLifeEngine({
  tutorialPreset,
  showAnalysis,
  onMoveMade,
  demoTrigger = 0,
}: GameEngineProps) {
  const [grid, setGrid] = useState<Uint8Array>(() =>
    stampPattern(makeEmptyGrid(), PATTERNS[3], 4, 6)
  );
  const [running, setRunning] = useState(false);
  const [toroidal, setToroidal] = useState(true);
  const [generation, setGeneration] = useState(0);
  const [speedMs, setSpeedMs] = useState(110);
  const [activePatternId, setActivePatternId] = useState('gun');
  const [makerOpen, setMakerOpen] = useState(false);
  const [density, setDensity] = useState(0.18);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastDemoRef = useRef(demoTrigger);
  const trailRef = useRef<Float32Array>(new Float32Array(ROWS * COLS));
  const birthRef = useRef<Uint8Array>(new Uint8Array(ROWS * COLS));
  const prevGridRef = useRef<Uint8Array>(grid);
  const clearVisualRef = useRef(false);

  const loadPattern = (pid: string) => {
    clearVisualRef.current = true;
    const pat = PATTERNS.find((p) => p.id === pid) ?? PATTERNS[0];
    setActivePatternId(pat.id);
    setRunning(false);
    setGeneration(0);
    const offR = pat.id === 'gun' ? 4 : Math.floor(ROWS / 2) - 4;
    const offC = pat.id === 'gun' ? 6 : Math.floor(COLS / 2) - 5;
    setGrid(stampPattern(makeEmptyGrid(), pat, offR, offC));
  };

  useEffect(() => {
    if (tutorialPreset?.patternId) {
      loadPattern(tutorialPreset.patternId as string);
    }
  }, [tutorialPreset]);

  const makerUndo = useMakerUndo<{
    grid: Uint8Array;
    generation: number;
    activePatternId: string;
  }>({
    active: makerOpen,
    resetKey: 'life',
    snapshotKey: makerOpen ? Array.from(grid).join('') : '',
    getSnapshot: () => ({
      grid: new Uint8Array(grid),
      generation,
      activePatternId,
    }),
    applySnapshot: (snap) => {
      clearVisualRef.current = true;
      setRunning(false);
      setGrid(new Uint8Array(snap.grid));
      setGeneration(snap.generation);
      setActivePatternId(snap.activePatternId);
    },
  });

  const stepGrid = () => {
    playSound('life-tick');
    setGrid((prev) => {
      const nxt = new Uint8Array(ROWS * COLS);
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          let neighbors = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              if (dr === 0 && dc === 0) continue;
              let nr = r + dr;
              let nc = c + dc;
              if (toroidal) {
                nr = (nr + ROWS) % ROWS;
                nc = (nc + COLS) % COLS;
              } else if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) {
                continue;
              }
              neighbors += prev[nr * COLS + nc];
            }
          }
          const alive = prev[r * COLS + c] === 1;
          nxt[r * COLS + c] =
            (alive && (neighbors === 2 || neighbors === 3)) || (!alive && neighbors === 3) ? 1 : 0;
        }
      }
      return nxt;
    });
    setGeneration((g) => g + 1);
  };

  useEffect(() => {
    if (!running) return;
    const id = setInterval(stepGrid, speedMs);
    return () => clearInterval(id);
  }, [running, speedMs, toroidal]);

  useEffect(() => {
    if (demoTrigger > lastDemoRef.current) {
      lastDemoRef.current = demoTrigger;
      stepGrid();
      if (onMoveMade) onMoveMade({ action: 'step', valid: true, isOptimal: true });
    }
  }, [demoTrigger]);

  // Draw canvas
  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (clearVisualRef.current || reduceMotion) {
      trailRef.current.fill(0);
      birthRef.current.fill(0);
      clearVisualRef.current = false;
    } else {
      const prev = prevGridRef.current;
      for (let i = 0; i < ROWS * COLS; i++) {
        const was = prev[i] === 1;
        const now = grid[i] === 1;
        birthRef.current[i] = now && !was ? 1 : 0;
        if (was && !now) {
          trailRef.current[i] = 0.72;
        } else if (!now) {
          trailRef.current[i] = Math.max(0, trailRef.current[i] - 0.2);
        } else {
          trailRef.current[i] = 0;
        }
      }
    }
    prevGridRef.current = grid;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL);

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 0.5;
    for (let r = 0; r <= ROWS; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * CELL);
      ctx.lineTo(COLS * CELL, r * CELL);
      ctx.stroke();
    }
    for (let c = 0; c <= COLS; c++) {
      ctx.beginPath();
      ctx.moveTo(c * CELL, 0);
      ctx.lineTo(c * CELL, ROWS * CELL);
      ctx.stroke();
    }

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c;
        if (grid[idx]) {
          if (birthRef.current[idx] && !reduceMotion) {
            ctx.fillStyle = '#e0f2fe';
            ctx.fillRect(c * CELL + 0.5, r * CELL + 0.5, CELL - 1, CELL - 1);
          } else {
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(c * CELL + 1, r * CELL + 1, CELL - 2, CELL - 2);
          }
        } else if (!reduceMotion && trailRef.current[idx] > 0.02) {
          ctx.fillStyle = `rgba(56, 189, 248, ${(trailRef.current[idx] * 0.42).toFixed(2)})`;
          ctx.fillRect(c * CELL + 2, r * CELL + 2, CELL - 4, CELL - 4);
        }
      }
    }
  }, [grid]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const rect = cvs.getBoundingClientRect();
    const scaleX = (COLS * CELL) / rect.width;
    const scaleY = (ROWS * CELL) / rect.height;
    const c = Math.floor(((e.clientX - rect.left) * scaleX) / CELL);
    const r = Math.floor(((e.clientY - rect.top) * scaleY) / CELL);
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return;
    const willLive = grid[r * COLS + c] === 0;
    playSound('life-tick', { pitch: willLive ? 1.25 : 0.82 });
    setGrid((prev) => {
      const nxt = new Uint8Array(prev);
      nxt[r * COLS + c] = nxt[r * COLS + c] ? 0 : 1;
      return nxt;
    });
    if (onMoveMade) onMoveMade({ action: 'toggle-cell', valid: true, isOptimal: true });
  };

  let pop = 0;
  for (let i = 0; i < grid.length; i++) pop += grid[i];

  return (
    <div className="panel-card p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
        <div className="text-xs font-mono space-x-3">
          <span>
            Gen: <strong>{generation}</strong>
          </span>
          <span>
            Population: <strong>{pop}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              playSound('select');
              setRunning((r) => !r);
            }}
            className="btn-primary text-xs px-3 py-1.5 inline-flex items-center gap-1"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{running ? 'Pause' : 'Run'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              stepGrid();
              if (onMoveMade) onMoveMade({ action: 'step', valid: true, isOptimal: true });
            }}
            className="btn-secondary text-xs px-2.5 py-1.5 inline-flex items-center gap-1"
          >
            <SkipForward className="w-3.5 h-3.5" /> Step
          </button>
          <button
            type="button"
            onClick={() => {
              playSound('select');
              setToroidal((t) => !t);
            }}
            className="btn-secondary text-xs px-2.5 py-1.5"
          >
            {toroidal ? 'Wrap: Toroidal' : 'Wrap: Bounded'}
          </button>
          <button
            type="button"
            onClick={() => {
              playSound('reset');
              clearVisualRef.current = true;
              setRunning(false);
              setGeneration(0);
              setGrid(makeEmptyGrid());
            }}
            className="btn-secondary text-xs px-2.5 py-1.5 inline-flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>
          <button
            type="button"
            onClick={() => setMakerOpen((m) => !m)}
            aria-pressed={makerOpen}
            className={`text-xs px-2.5 py-1.5 rounded-lg border inline-flex items-center gap-1 font-medium transition-colors ${
              makerOpen
                ? 'bg-amber-600 text-white border-amber-700 hover:bg-amber-700'
                : 'bg-[var(--surface-alt)] border-[var(--border)] text-[var(--ink)] hover:border-amber-500'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Game Maker
          </button>
        </div>
      </div>

      {makerOpen && (
        <GameMakerPanel
          title="Life Position Maker"
          hint="Draw on the grid, stamp a library pattern, or roll a random soup."
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          onRandomize={() => {
            playSound('reset');
            clearVisualRef.current = true;
            setRunning(false);
            setGeneration(0);
            const next = new Uint8Array(ROWS * COLS);
            for (let i = 0; i < next.length; i++) {
              if (Math.random() < density) next[i] = 1;
            }
            setGrid(next);
          }}
          onClear={() => {
            playSound('reset');
            clearVisualRef.current = true;
            setRunning(false);
            setGeneration(0);
            setGrid(makeEmptyGrid());
          }}
          onDone={() => setMakerOpen(false)}
        >
          <label className="flex flex-wrap items-center gap-2">
            <span className="font-medium">Random soup density:</span>
            <input
              type="range"
              min={0.02}
              max={0.5}
              step={0.01}
              value={density}
              onChange={(e) => setDensity(Number(e.target.value))}
            />
            <span className="font-mono">{Math.round(density * 100)}% alive</span>
          </label>
          <p className="text-[11px] text-[var(--ink-muted)]">
            Grid size is {COLS}×{ROWS}. Click cells on the board to toggle them, or stamp a pattern
            from the library below.
          </p>
        </GameMakerPanel>
      )}

      {/* Pattern Library */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium text-[var(--ink-muted)] mr-1">Library:</span>
        {PATTERNS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              playSound('select');
              loadPattern(p.id);
            }}
            className={`text-xs px-2.5 py-1 rounded border ${
              activePatternId === p.id
                ? 'bg-[var(--left)] text-white border-transparent'
                : 'bg-[var(--surface-alt)] border-[var(--border)]'
            }`}
          >
            {p.label}
          </button>
        ))}
        <label className="text-xs ml-auto flex items-center gap-1.5">
          <span>Speed</span>
          <input
            type="range"
            min={35}
            max={300}
            value={335 - speedMs}
            onChange={(e) => setSpeedMs(335 - Number(e.target.value))}
          />
        </label>
      </div>

      <div className="panel-subtle p-2 flex justify-center overflow-hidden">
        <canvas
          ref={canvasRef}
          width={COLS * CELL}
          height={ROWS * CELL}
          onClick={handleCanvasClick}
          className="w-full max-w-[640px] rounded border border-[var(--border)] cursor-crosshair"
        />
      </div>

      {showAnalysis && (
        <div className="panel-subtle p-3.5 border-l-4 border-l-amber-500 text-xs font-mono space-y-1">
          <div>
            Rule B3/S23: Dead cells with <strong>3</strong> neighbors are born; live cells with <strong>2 or 3</strong> survive.
          </div>
          <div className="text-[var(--ink-muted)]">
            Conway proved Life is Turing-complete by colliding Glider Gun streams with Eaters and reflectors to build AND, OR, NOT logic gates and counters!
          </div>
        </div>
      )}
    </div>
  );
}
