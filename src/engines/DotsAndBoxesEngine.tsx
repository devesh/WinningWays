import { useEffect, useMemo, useRef, useState } from 'react';
import { GameEngineProps } from '../types/game';
import { EngineToolbar } from './EngineToolbar';

const SIZE_PRESETS = [
  { id: '2x2', label: '2×2 Boxes', n: 2 },
  { id: '3x3', label: '3×3 Boxes', n: 3 },
  { id: '4x4', label: '4×4 Boxes', n: 4 },
];

export function DotsAndBoxesEngine({
  game,
  tutorialPreset,
  showAnalysis,
  onMoveMade,
  demoTrigger = 0,
}: GameEngineProps) {
  const isNimstring = game.variant === 'nimstring';

  const [size, setSize] = useState(3);
  const [hEdges, setHEdges] = useState<Array<Array<'L' | 'R' | null>>>([]);
  const [vEdges, setVEdges] = useState<Array<Array<'L' | 'R' | null>>>([]);
  const [boxes, setBoxes] = useState<Array<Array<'L' | 'R' | null>>>([]);
  const [turn, setTurn] = useState<'L' | 'R'>('L');
  const [vsAI, setVsAI] = useState(true);
  const [showDual, setShowDual] = useState(isNimstring);
  const [lastScorer, setLastScorer] = useState<'L' | 'R' | null>(null);
  const [drawnEdges, setDrawnEdges] = useState<Set<string>>(() => new Set());
  const [claimedBoxes, setClaimedBoxes] = useState<Set<string>>(() => new Set());
  const [recentBoxes, setRecentBoxes] = useState<Array<{ r: number; c: number; owner: 'L' | 'R'; seq: number }>>([]);
  const boxSeqRef = useRef(0);
  const animTimerRef = useRef<number | null>(null);
  const lastDemoRef = useRef(demoTrigger);

  useEffect(() => {
    return () => {
      if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
    };
  }, []);

  const initBoard = (n: number, preH?: Array<Array<'L' | 'R' | null>>, preV?: Array<Array<'L' | 'R' | null>>) => {
    if (animTimerRef.current !== null) {
      clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
    setSize(n);
    const nh = preH ?? Array.from({ length: n + 1 }, () => Array(n).fill(null));
    const nv = preV ?? Array.from({ length: n }, () => Array(n + 1).fill(null));
    const nb = Array.from({ length: n }, (_, r) =>
      Array.from({ length: n }, (_, c) =>
        nh[r]?.[c] && nh[r + 1]?.[c] && nv[r]?.[c] && nv[r]?.[c + 1] ? 'L' : null
      )
    );
    setHEdges(nh);
    setVEdges(nv);
    setBoxes(nb);
    setTurn('L');
    setLastScorer(null);
    setDrawnEdges(new Set());
    setClaimedBoxes(new Set());
    setRecentBoxes([]);
  };

  useEffect(() => {
    const n = (tutorialPreset?.size as number) ?? 3;
    initBoard(
      n,
      tutorialPreset?.hEdges as Array<Array<'L' | 'R' | null>> | undefined,
      tutorialPreset?.vEdges as Array<Array<'L' | 'R' | null>> | undefined
    );
  }, [game.id, tutorialPreset]);

  const boxValence = (r: number, c: number, h = hEdges, v = vEdges) => {
    let edgesSet = 0;
    if (h[r]?.[c]) edgesSet++;
    if (h[r + 1]?.[c]) edgesSet++;
    if (v[r]?.[c]) edgesSet++;
    if (v[r]?.[c + 1]) edgesSet++;
    return 4 - edgesSet; // remaining open edges (degree in Strings-and-Coins dual!)
  };

  const playEdge = (kind: 'h' | 'v', r: number, c: number, byUser: boolean) => {
    if (kind === 'h' && hEdges[r]?.[c]) return;
    if (kind === 'v' && vEdges[r]?.[c]) return;

    const nh = hEdges.map((row) => [...row]);
    const nv = vEdges.map((row) => [...row]);
    const nb = boxes.map((row) => [...row]);
    if (kind === 'h') nh[r][c] = turn;
    else nv[r][c] = turn;

    const newlyScored: Array<{ r: number; c: number; owner: 'L' | 'R'; seq: number }> = [];
    let scored = 0;
    for (let br = 0; br < size; br++) {
      for (let bc = 0; bc < size; bc++) {
        if (!nb[br][bc] && nh[br][bc] && nh[br + 1][bc] && nv[br][bc] && nv[br][bc + 1]) {
          nb[br][bc] = turn;
          scored++;
          boxSeqRef.current += 1;
          newlyScored.push({ r: br, c: bc, owner: turn, seq: boxSeqRef.current });
        }
      }
    }

    setHEdges(nh);
    setVEdges(nv);
    setBoxes(nb);
    setDrawnEdges((prev) => {
      const nextSet = new Set(prev);
      nextSet.add(`${kind}-${r}-${c}`);
      return nextSet;
    });
    if (newlyScored.length > 0) {
      setClaimedBoxes((prev) => {
        const nextSet = new Set(prev);
        for (const b of newlyScored) nextSet.add(`b-${b.r}-${b.c}`);
        return nextSet;
      });
      setRecentBoxes(newlyScored);
      if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
      animTimerRef.current = window.setTimeout(() => setRecentBoxes([]), 650);
    }
    if (scored > 0) setLastScorer(turn);

    const allDone = nb.every((row) => row.every((x) => x !== null));
    if (scored === 0 && !allDone) {
      setTurn((t) => (t === 'L' ? 'R' : 'L'));
    }

    if (byUser && onMoveMade) {
      onMoveMade({
        action: allDone ? 'win' : scored > 0 ? 'capture' : 'draw-edge',
        valid: true,
        isOptimal: true,
        summary: `Drew ${kind === 'h' ? 'horizontal' : 'vertical'} edge`,
      });
    }
  };

  // Available moves & basic Winning Ways AI (take safe 0/1-side edges, or open smallest chain)
  const availableMoves = useMemo(() => {
    const out: Array<{ kind: 'h' | 'v'; r: number; c: number; completes: boolean; safe: boolean }> = [];
    for (let r = 0; r <= size; r++) {
      for (let c = 0; c < size; c++) {
        if (hEdges[r]?.[c]) continue;
        const adjBoxes: number[] = [];
        if (r > 0) adjBoxes.push(boxValence(r - 1, c));
        if (r < size) adjBoxes.push(boxValence(r, c));
        out.push({
          kind: 'h',
          r,
          c,
          completes: adjBoxes.some((v) => v === 1),
          safe: adjBoxes.every((v) => v > 2),
        });
      }
    }
    for (let r = 0; r < size; r++) {
      for (let c = 0; c <= size; c++) {
        if (vEdges[r]?.[c]) continue;
        const adjBoxes: number[] = [];
        if (c > 0) adjBoxes.push(boxValence(r, c - 1));
        if (c < size) adjBoxes.push(boxValence(r, c));
        out.push({
          kind: 'v',
          r,
          c,
          completes: adjBoxes.some((v) => v === 1),
          safe: adjBoxes.every((v) => v > 2),
        });
      }
    }
    return out;
  }, [hEdges, vEdges, size]);

  useEffect(() => {
    if (!vsAI || turn !== 'R' || availableMoves.length === 0) return;
    const timer = setTimeout(() => {
      const cap = availableMoves.find((m) => m.completes);
      if (cap) {
        playEdge(cap.kind, cap.r, cap.c, false);
        return;
      }
      const safe = availableMoves.filter((m) => m.safe);
      const chosen =
        safe.length > 0
          ? safe[Math.floor(Math.random() * safe.length)]
          : availableMoves[0];
      playEdge(chosen.kind, chosen.r, chosen.c, false);
    }, 340);
    return () => clearTimeout(timer);
  }, [turn, vsAI, availableMoves]);

  useEffect(() => {
    if (demoTrigger > lastDemoRef.current) {
      lastDemoRef.current = demoTrigger;
      const mv = availableMoves.find((m) => m.completes) ?? availableMoves.find((m) => m.safe) ?? availableMoves[0];
      if (mv) playEdge(mv.kind, mv.r, mv.c, true);
    }
  }, [demoTrigger]);

  const scores = useMemo(() => {
    let L = 0;
    let R = 0;
    for (const row of boxes) {
      for (const b of row) {
        if (b === 'L') L++;
        else if (b === 'R') R++;
      }
    }
    return { L, R };
  }, [boxes]);

  const gameOver = availableMoves.length === 0;
  const winnerText = gameOver
    ? isNimstring
      ? `${lastScorer === 'L' ? 'Player 1' : 'Player 2'} wins Nimstring (made last move)!`
      : scores.L > scores.R
        ? `Player 1 wins ${scores.L} – ${scores.R}!`
        : scores.R > scores.L
          ? `Player 2 wins ${scores.R} – ${scores.L}!`
          : `Tie game (${scores.L} – ${scores.R})!`
    : null;

  // Analysis stats: count 3-sided boxes (valence 1) & 2-sided chain boxes (valence 2)
  const analysisStats = useMemo(() => {
    let readyBoxes = 0;
    let chainBoxes = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (boxes[r]?.[c]) continue;
        const v = boxValence(r, c);
        if (v === 1) readyBoxes++;
        else if (v === 2) chainBoxes++;
      }
    }
    const totalDots = (size + 1) * (size + 1);
    return { readyBoxes, chainBoxes, totalDots };
  }, [boxes, hEdges, vEdges, size]);

  const step = 64;
  const pad = 34;
  const svgDim = size * step + pad * 2;

  return (
    <div className="panel-card p-4 sm:p-5 space-y-4">
      <EngineToolbar
        turnLabel={`Turn: Player ${turn === 'L' ? '1 (Blue)' : '2 (Red)'} | Score: ${scores.L} – ${scores.R}`}
        turnColorClass={turn === 'L' ? 'text-[var(--left)]' : 'text-[var(--right)]'}
        winnerText={winnerText}
        vsAI={vsAI}
        onToggleAI={() => setVsAI((v) => !v)}
        onReset={() => initBoard(size)}
        presets={SIZE_PRESETS.map((p) => ({ id: p.id, label: p.label }))}
        selectedPreset={`${size}x${size}`}
        onSelectPreset={(id) => {
          const p = SIZE_PRESETS.find((x) => x.id === id);
          if (p) initBoard(p.n);
        }}
        extraControls={
          <button
            type="button"
            onClick={() => setShowDual((d) => !d)}
            className="btn-secondary text-xs px-2.5 py-1 ml-auto"
          >
            {showDual ? 'Hide Strings-and-Coins Dual' : 'Show Strings-and-Coins Dual'}
          </button>
        }
      />

      <div className="panel-subtle p-3 flex justify-center">
        <svg viewBox={`0 0 ${svgDim} ${svgDim}`} className="w-full max-w-[360px] select-none">
          {/* Box fills */}
          {boxes.map((row, r) =>
            row.map((owner, c) => {
              const x = pad + c * step;
              const y = pad + r * step;
              const boxKey = `b-${r}-${c}`;
              const recent = recentBoxes.find((b) => b.r === r && b.c === c);
              return (
                <g key={boxKey}>
                  {owner && (
                    <rect
                      x={x + 4}
                      y={y + 4}
                      width={step - 8}
                      height={step - 8}
                      rx={6}
                      fill={owner === 'L' ? '#2563eb' : '#dc2626'}
                      opacity={0.22}
                      className={claimedBoxes.has(boxKey) ? 'animate-ww-box-claim' : undefined}
                    />
                  )}
                  {recent && (
                    <text
                      key={`score-${recent.seq}`}
                      x={x + step / 2}
                      y={y + step / 2 + 5}
                      textAnchor="middle"
                      fontSize={16}
                      fontWeight="bold"
                      fill={recent.owner === 'L' ? '#1d4ed8' : '#b91c1c'}
                      className="animate-ww-float-up pointer-events-none select-none"
                    >
                      +1
                    </text>
                  )}
                  {showDual && !owner && (
                    <circle
                      cx={x + step / 2}
                      cy={y + step / 2}
                      r={7}
                      fill="var(--gold)"
                      opacity={0.7}
                    />
                  )}
                </g>
              );
            })
          )}

          {/* Horizontal Edges */}
          {hEdges.map((row, r) =>
            row.map((owner, c) => {
              const x1 = pad + c * step;
              const y1 = pad + r * step;
              const x2 = x1 + step;
              const edgeKey = `h-${r}-${c}`;
              const animDraw = Boolean(owner) && drawnEdges.has(edgeKey);
              return (
                <g
                  key={edgeKey}
                  onClick={() => !owner && !gameOver && playEdge('h', r, c, true)}
                  className={!owner && !gameOver ? 'cursor-pointer' : ''}
                >
                  <line x1={x1} y1={y1} x2={x2} y2={y1} stroke="transparent" strokeWidth={18} />
                  <line
                    x1={x1 + 5}
                    y1={y1}
                    x2={x2 - 5}
                    y2={y1}
                    pathLength={animDraw ? 100 : undefined}
                    className={animDraw ? 'animate-ww-draw-stroke' : undefined}
                    stroke={
                      owner === 'L'
                        ? '#2563eb'
                        : owner === 'R'
                          ? '#dc2626'
                          : 'var(--border)'
                    }
                    strokeWidth={owner ? 5 : 3}
                    strokeDasharray={owner ? undefined : '4 4'}
                    strokeLinecap="round"
                  />
                </g>
              );
            })
          )}

          {/* Vertical Edges */}
          {vEdges.map((row, r) =>
            row.map((owner, c) => {
              const x1 = pad + c * step;
              const y1 = pad + r * step;
              const y2 = y1 + step;
              const edgeKey = `v-${r}-${c}`;
              const animDraw = Boolean(owner) && drawnEdges.has(edgeKey);
              return (
                <g
                  key={edgeKey}
                  onClick={() => !owner && !gameOver && playEdge('v', r, c, true)}
                  className={!owner && !gameOver ? 'cursor-pointer' : ''}
                >
                  <line x1={x1} y1={y1} x2={x1} y2={y2} stroke="transparent" strokeWidth={18} />
                  <line
                    x1={x1}
                    y1={y1 + 5}
                    x2={x1}
                    y2={y2 - 5}
                    pathLength={animDraw ? 100 : undefined}
                    className={animDraw ? 'animate-ww-draw-stroke' : undefined}
                    stroke={
                      owner === 'L'
                        ? '#2563eb'
                        : owner === 'R'
                          ? '#dc2626'
                          : 'var(--border)'
                    }
                    strokeWidth={owner ? 5 : 3}
                    strokeDasharray={owner ? undefined : '4 4'}
                    strokeLinecap="round"
                  />
                </g>
              );
            })
          )}

          {/* Dots */}
          {Array.from({ length: size + 1 }, (_, r) =>
            Array.from({ length: size + 1 }, (_, c) => (
              <circle
                key={`d-${r}-${c}`}
                cx={pad + c * step}
                cy={pad + r * step}
                r={5}
                fill="var(--ink)"
              />
            ))
          )}
        </svg>
      </div>

      {showAnalysis && (
        <div className="panel-subtle p-3.5 border-l-4 border-l-amber-500 text-xs font-mono space-y-1">
          <div>
            Claimable 3-sided boxes: <strong>{analysisStats.readyBoxes}</strong> | Open 2-sided chain cells:{' '}
            <strong>{analysisStats.chainBoxes}</strong> | Safe edges left:{' '}
            <strong>{availableMoves.filter((m) => m.safe).length}</strong>
          </div>
          <div className="text-[var(--ink-muted)]">
            Long-Chain Rule (Ch. 16): First player wants (#dots + #long-chains) ODD; Second player wants it EVEN! On {size}×{size}, #dots = {analysisStats.totalDots}.
          </div>
        </div>
      )}
    </div>
  );
}
