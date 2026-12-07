import { useEffect, useMemo, useRef, useState } from 'react';
import { GameEngineProps } from '../types/game';
import { GameMakerPanel } from '../components/GameMakerPanel';
import { EngineToolbar } from './EngineToolbar';
import { playSound } from '../audio/soundEngine';
import { useMakerUndo } from '../hooks/useMakerUndo';

interface Spot {
  id: number;
  x: number;
  y: number;
  deg: number; // Sprouts: max 3; Brussels Sprouts: max 4 (starts at 0 free arms? Wait: Brussels starts with n crosses -> 4 free arms each!)
  arms?: boolean[]; // For Brussels Sprouts: [N, E, S, W] arm used flags
}

interface CurveSeg {
  p1: { x: number; y: number };
  p2: { x: number; y: number };
  curveId: number;
}

function segmentsIntersect(
  a: { x: number; y: number },
  b: { x: number; y: number },
  c: { x: number; y: number },
  d: { x: number; y: number }
): boolean {
  const ccw = (p1: typeof a, p2: typeof a, p3: typeof a) =>
    (p3.y - p1.y) * (p2.x - p1.x) > (p2.y - p1.y) * (p3.x - p1.x);
  return ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d);
}

export function SproutsEngine({
  game,
  tutorialPreset,
  showAnalysis,
  onMoveMade,
  demoTrigger = 0,
}: GameEngineProps) {
  const isBrussels = game.variant === 'brussels-sprouts';
  const [nSpots, setNSpots] = useState(2);
  const [spots, setSpots] = useState<Spot[]>([]);
  const [curves, setCurves] = useState<Array<{ pts: Array<{ x: number; y: number }>; color: string }>>([]);
  const [selectedStart, setSelectedStart] = useState<number | null>(null);
  const [turn, setTurn] = useState<'L' | 'R'>('L');
  const [vsAI, setVsAI] = useState(true);
  const [winner, setWinner] = useState<string | null>(null);
  const [initialSpotCount, setInitialSpotCount] = useState(2);
  const [makerOpen, setMakerOpen] = useState(false);
  const [makerSpotCount, setMakerSpotCount] = useState(2);
  const [rippleSpots, setRippleSpots] = useState<{ ids: number[]; color: string; seq: number } | null>(null);
  const rippleTimerRef = useRef<number | null>(null);
  const lastDemoRef = useRef(demoTrigger);
  const customStartRef = useRef<Spot[] | null>(null);

  useEffect(() => {
    return () => {
      if (rippleTimerRef.current !== null) clearTimeout(rippleTimerRef.current);
    };
  }, []);

  const initGame = (n: number, customSpots?: Spot[]) => {
    if (rippleTimerRef.current !== null) {
      clearTimeout(rippleTimerRef.current);
      rippleTimerRef.current = null;
    }
    const initSpots: Spot[] = customSpots
      ? customSpots.map((s) => ({ ...s, deg: 0 }))
      : (() => {
          const cx = 210;
          const cy = 135;
          const r = n === 1 ? 0 : 72;
          return Array.from({ length: n }, (_, i) => {
            const ang = (2 * Math.PI * i) / n - Math.PI / 2;
            return {
              id: i,
              x: Math.round(cx + r * Math.cos(ang)),
              y: Math.round(cy + r * Math.sin(ang)),
              deg: 0,
            };
          });
        })();
    setNSpots(initSpots.length);
    setInitialSpotCount(initSpots.length);
    setRippleSpots(null);
    setSpots(initSpots);
    setCurves([]);
    setSelectedStart(null);
    setTurn('L');
    setWinner(null);
  };

  useEffect(() => {
    setMakerOpen(false);
    customStartRef.current = null;
    const n = (tutorialPreset?.spots as number) ?? 2;
    setMakerSpotCount(n);
    initGame(n);
  }, [game.id, tutorialPreset]);

  const makerUndo = useMakerUndo<{
    spots: Spot[];
    nSpots: number;
    initialSpotCount: number;
    makerSpotCount: number;
    customStart: Spot[] | null;
  }>({
    active: makerOpen,
    resetKey: game.id,
    snapshotKey: makerOpen ? JSON.stringify(spots.map((s) => [s.id, s.x, s.y, s.deg])) : '',
    getSnapshot: () => ({
      spots: spots.map((s) => ({ ...s })),
      nSpots,
      initialSpotCount,
      makerSpotCount,
      customStart: customStartRef.current ? customStartRef.current.map((s) => ({ ...s })) : null,
    }),
    applySnapshot: (snap) => {
      if (rippleTimerRef.current !== null) {
        clearTimeout(rippleTimerRef.current);
        rippleTimerRef.current = null;
      }
      setSpots(snap.spots.map((s) => ({ ...s })));
      setNSpots(snap.nSpots);
      setInitialSpotCount(snap.initialSpotCount);
      setMakerSpotCount(snap.makerSpotCount);
      setCurves([]);
      setSelectedStart(null);
      setRippleSpots(null);
      setTurn('L');
      setWinner(null);
      customStartRef.current = snap.customStart ? snap.customStart.map((s) => ({ ...s })) : null;
    },
  });

  const maxDeg = isBrussels ? 4 : 3;

  // All segments currently drawn for crossing check
  const allSegments = useMemo<CurveSeg[]>(() => {
    const segs: CurveSeg[] = [];
    curves.forEach((cv, cIdx) => {
      for (let i = 0; i + 1 < cv.pts.length; i++) {
        segs.push({ p1: cv.pts[i], p2: cv.pts[i + 1], curveId: cIdx });
      }
    });
    return segs;
  }, [curves]);

  // Try building a non-crossing path (straight or bowed arc) between spot A and spot B
  const findPlanarArc = (aId: number, bId: number): Array<{ x: number; y: number }> | null => {
    const a = spots.find((s) => s.id === aId);
    const b = spots.find((s) => s.id === bId);
    if (!a || !b) return null;
    if (aId === bId && a.deg > maxDeg - 2) return null;
    if (aId !== bId && (a.deg >= maxDeg || b.deg >= maxDeg)) return null;

    const candidates: Array<Array<{ x: number; y: number }>> = [];
    if (aId === bId) {
      // Try loops in 6 directions
      for (let k = 0; k < 6; k++) {
        const ang = (k * Math.PI) / 3;
        const r = 34;
        const p1 = { x: a.x + r * Math.cos(ang - 0.5), y: a.y + r * Math.sin(ang - 0.5) };
        const p2 = { x: a.x + r * 1.4 * Math.cos(ang), y: a.y + r * 1.4 * Math.sin(ang) };
        const p3 = { x: a.x + r * Math.cos(ang + 0.5), y: a.y + r * Math.sin(ang + 0.5) };
        candidates.push([{ x: a.x, y: a.y }, p1, p2, p3, { x: a.x, y: a.y }]);
      }
    } else {
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      for (const offset of [0, 26, -26, 52, -52, 82, -82]) {
        const mid = { x: mx + nx * offset, y: my + ny * offset };
        if (mid.x < 18 || mid.x > 402 || mid.y < 18 || mid.y > 252) continue;
        candidates.push([{ x: a.x, y: a.y }, mid, { x: b.x, y: b.y }]);
      }
    }

    for (const pts of candidates) {
      let crosses = false;
      for (let i = 0; i + 1 < pts.length && !crosses; i++) {
        const s1 = pts[i];
        const s2 = pts[i + 1];
        for (const seg of allSegments) {
          // Allow sharing exact endpoint at start or end of candidate path
          const sharesEndpoint =
            (i === 0 && ((seg.p1.x === s1.x && seg.p1.y === s1.y) || (seg.p2.x === s1.x && seg.p2.y === s1.y))) ||
            (i === pts.length - 2 && ((seg.p1.x === s2.x && seg.p1.y === s2.y) || (seg.p2.x === s2.x && seg.p2.y === s2.y)));
          if (sharesEndpoint) continue;
          if (segmentsIntersect(s1, s2, seg.p1, seg.p2)) {
            crosses = true;
            break;
          }
        }
      }
      if (!crosses) return pts;
    }
    return null;
  };

  // Enumerate all currently valid planar moves
  const availablePairs = useMemo(() => {
    const res: Array<{ a: number; b: number; pts: Array<{ x: number; y: number }> }> = [];
    for (let i = 0; i < spots.length; i++) {
      for (let j = i; j < spots.length; j++) {
        const pts = findPlanarArc(spots[i].id, spots[j].id);
        if (pts) res.push({ a: spots[i].id, b: spots[j].id, pts });
      }
    }
    return res;
  }, [spots, allSegments]);

  const applyMove = (aId: number, bId: number, pts: Array<{ x: number; y: number }>, byUser: boolean) => {
    if (winner) return;
    const midIdx = Math.floor(pts.length / 2);
    const midPt = pts[midIdx];
    const newId = spots.length;
    const nxtSpots = spots.map((s) => {
      let add = 0;
      if (s.id === aId) add++;
      if (s.id === bId) add++;
      return add > 0 ? { ...s, deg: s.deg + add } : s;
    });
    // New spot has degree 2 in both Sprouts and Brussels Sprouts (new cross uses 2 opposing arms along curve, leaving 2 free arms!)
    nxtSpots.push({ id: newId, x: Math.round(midPt.x), y: Math.round(midPt.y), deg: 2 });

    const color = turn === 'L' ? '#2563eb' : '#dc2626';
    if (rippleTimerRef.current !== null) clearTimeout(rippleTimerRef.current);
    setRippleSpots((prev) => ({
      ids: aId === bId ? [aId] : [aId, bId],
      color,
      seq: (prev?.seq ?? 0) + 1,
    }));
    rippleTimerRef.current = window.setTimeout(() => setRippleSpots(null), 500);
    setSpots(nxtSpots);
    setCurves((cs) => [...cs, { pts, color }]);
    setSelectedStart(null);
    setTurn((t) => (t === 'L' ? 'R' : 'L'));
    playSound('sprout', { actor: byUser ? 'user' : 'ai' });

    if (byUser && onMoveMade) {
      onMoveMade({ action: 'connect', valid: true, isOptimal: true });
    }
  };

  // Detect end of game when no planar arcs exist
  useEffect(() => {
    if (!makerOpen && spots.length > 0 && availablePairs.length === 0 && !winner) {
      setWinner(`Player ${turn === 'L' ? 2 : 1} wins (no non-crossing connection exists)!`);
    }
  }, [availablePairs.length, spots.length, winner, turn, makerOpen]);

  useEffect(() => {
    if (!vsAI || turn !== 'R' || winner || availablePairs.length === 0 || makerOpen) return;
    const timer = setTimeout(() => {
      const m = availablePairs[Math.floor(Math.random() * Math.min(3, availablePairs.length))];
      applyMove(m.a, m.b, m.pts, false);
    }, 380);
    return () => clearTimeout(timer);
  }, [turn, vsAI, winner, availablePairs, makerOpen]);

  useEffect(() => {
    if (demoTrigger > lastDemoRef.current) {
      lastDemoRef.current = demoTrigger;
      if (availablePairs.length > 0) {
        const m = availablePairs[0];
        applyMove(m.a, m.b, m.pts, true);
      }
    }
  }, [demoTrigger]);

  const totalLives = useMemo(
    () => spots.reduce((acc, s) => acc + (maxDeg - s.deg), 0),
    [spots, maxDeg]
  );

  const commitCustomSpots = (nextSpots: Spot[]) => {
    const normalized = nextSpots.map((s, i) => ({ ...s, id: i, deg: 0 }));
    customStartRef.current = normalized;
    initGame(normalized.length, normalized);
  };

  return (
    <div className="panel-card p-4 sm:p-5 space-y-4">
      <EngineToolbar
        turnLabel={`Turn: Player ${turn === 'L' ? '1 (Blue)' : '2 (Red)'} | Moves: ${curves.length}`}
        turnColorClass={turn === 'L' ? 'text-[var(--left)]' : 'text-[var(--right)]'}
        winnerText={winner}
        vsAI={vsAI}
        onToggleAI={() => setVsAI((v) => !v)}
        onReset={() => {
          if (customStartRef.current) initGame(customStartRef.current.length, customStartRef.current);
          else initGame(nSpots);
        }}
        presets={[2, 3, 4].map((n) => ({ id: String(n), label: `${n} Starting Spots` }))}
        selectedPreset={customStartRef.current ? 'custom' : String(nSpots)}
        onSelectPreset={(id) => {
          customStartRef.current = null;
          setMakerOpen(false);
          initGame(Number(id));
        }}
        makerOpen={makerOpen}
        onToggleMaker={() => {
          setSelectedStart(null);
          setMakerOpen((v) => !v);
        }}
      />

      {makerOpen && (
        <GameMakerPanel
          title={isBrussels ? 'Brussels Sprouts Cross Builder' : 'Sprouts Spot Builder'}
          hint="Click empty space on the canvas below to add a spot (max 10), click a spot to remove it, or scatter randomly."
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          onRandomize={() => {
            const count = Math.max(1, Math.min(8, makerSpotCount));
            const placed: Spot[] = [];
            let attempts = 0;
            while (placed.length < count && attempts < 200) {
              attempts++;
              const x = 44 + Math.round(Math.random() * 332);
              const y = 38 + Math.round(Math.random() * 194);
              const tooClose = placed.some((s) => Math.hypot(s.x - x, s.y - y) < 44);
              if (!tooClose || attempts > 140) {
                placed.push({ id: placed.length, x, y, deg: 0 });
              }
            }
            commitCustomSpots(placed);
          }}
          onClear={() => commitCustomSpots([{ id: 0, x: 210, y: 135, deg: 0 }])}
          onDone={() => setMakerOpen(false)}
        >
          <label className="inline-flex items-center gap-1.5">
            <span className="text-[var(--ink-muted)]">Random Spots ({makerSpotCount}):</span>
            <input
              type="range"
              min={1}
              max={8}
              value={makerSpotCount}
              onChange={(e) => setMakerSpotCount(Number(e.target.value))}
              className="w-24"
            />
          </label>
        </GameMakerPanel>
      )}

      <div className="panel-subtle p-3">
        <svg
          viewBox="0 0 420 270"
          onClick={(evt) => {
            if (!makerOpen || spots.length >= 10) return;
            const rect = evt.currentTarget.getBoundingClientRect();
            const sx = Math.max(30, Math.min(390, Math.round(((evt.clientX - rect.left) / rect.width) * 420)));
            const sy = Math.max(28, Math.min(242, Math.round(((evt.clientY - rect.top) / rect.height) * 270)));
            commitCustomSpots([...spots, { id: spots.length, x: sx, y: sy, deg: 0 }]);
          }}
          className={`w-full max-h-[320px] select-none ${makerOpen ? 'cursor-crosshair' : ''}`}
        >
          {/* Curves */}
          {curves.map((cv, idx) => {
            const d =
              `M ${cv.pts[0].x} ${cv.pts[0].y} ` +
              cv.pts
                .slice(1)
                .map((p) => `L ${p.x} ${p.y}`)
                .join(' ');
            return (
              <path
                key={idx}
                d={d}
                fill="none"
                stroke={cv.color}
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={100}
                className="animate-ww-draw-stroke"
              />
            );
          })}

          {/* Connection endpoint ripples */}
          {rippleSpots &&
            rippleSpots.ids.map((id) => {
              const s = spots.find((sp) => sp.id === id);
              if (!s) return null;
              return (
                <circle
                  key={`ripple-${id}-${rippleSpots.seq}`}
                  cx={s.x}
                  cy={s.y}
                  r={10}
                  fill="none"
                  stroke={rippleSpots.color}
                  strokeWidth={2}
                  className="animate-ww-node-ripple pointer-events-none"
                />
              );
            })}

          {/* Spots / Crosses */}
          {spots.map((s) => {
            const alive = s.deg < maxDeg;
            const isSel = selectedStart === s.id;
            const canConnectFromSelected =
              selectedStart !== null && findPlanarArc(selectedStart, s.id) !== null;
            const isSpawned = s.id >= initialSpotCount;

            return (
              <g
                key={s.id}
                onClick={(evt) => {
                  if (makerOpen) {
                    evt.stopPropagation();
                    if (spots.length > 1) {
                      commitCustomSpots(spots.filter((x) => x.id !== s.id));
                    }
                    return;
                  }
                  if (winner || !alive) return;
                  if (selectedStart === null) {
                    playSound('select');
                    setSelectedStart(s.id);
                  } else {
                    const pts = findPlanarArc(selectedStart, s.id);
                    if (pts) applyMove(selectedStart, s.id, pts, true);
                    else if (selectedStart === s.id) setSelectedStart(null);
                  }
                }}
                className={makerOpen || alive ? 'cursor-pointer' : 'cursor-not-allowed'}
              >
                <g className={isSpawned ? 'animate-ww-spot-pop' : undefined}>
                  {isBrussels ? (
                    <g opacity={alive ? 1 : 0.4}>
                      <line x1={s.x - 8} y1={s.y} x2={s.x + 8} y2={s.y} stroke="var(--ink)" strokeWidth={2.5} />
                      <line x1={s.x} y1={s.y - 8} x2={s.x} y2={s.y + 8} stroke="var(--ink)" strokeWidth={2.5} />
                    </g>
                  ) : null}
                  <circle
                    cx={s.x}
                    cy={s.y}
                    r={isBrussels ? 5 : 9}
                    fill={
                      isSel
                        ? '#f59e0b'
                        : canConnectFromSelected
                          ? '#10b981'
                          : alive
                            ? 'var(--ink)'
                            : 'var(--ink-muted)'
                    }
                    stroke="var(--surface)"
                    strokeWidth={2}
                  />
                </g>
                {showAnalysis && (
                  <text
                    x={s.x + 12}
                    y={s.y - 8}
                    className="fill-[var(--ink-muted)] text-[10px] font-mono"
                  >
                    {maxDeg - s.deg}♥
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        <p className="text-[11px] text-[var(--ink-muted)] text-center">
          {selectedStart === null
            ? 'Click a live spot (or click twice on the same spot with ≥2 lives for a loop!).'
            : `Start Spot #${selectedStart} selected — click a green destination spot (or itself for a loop).`}
        </p>
      </div>

      {showAnalysis && (
        <div className="panel-subtle p-3.5 border-l-4 border-l-amber-500 text-xs font-mono space-y-1">
          {isBrussels ? (
            <div>
              Brussels Sprouts Invariant: With n={nSpots} crosses, EVERY game lasts{' '}
              <strong>5n - 2 = {5 * nSpots - 2}</strong> moves! (Moves played: {curves.length}, remaining:{' '}
              {5 * nSpots - 2 - curves.length} → { (5 * nSpots - 2) % 2 === 1 ? 'First player ALWAYS wins!' : 'Second player ALWAYS wins!' })
            </div>
          ) : (
            <div>
              Remaining Lives = <strong>{totalLives}</strong> (starts at 3n = {3 * nSpots}, max length ≤ 3n - 1 ={' '}
              {3 * nSpots - 1} moves).
            </div>
          )}
        </div>
      )}
    </div>
  );
}
