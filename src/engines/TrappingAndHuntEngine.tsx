import { useEffect, useMemo, useRef, useState } from 'react';
import { GameEngineProps } from '../types/game';
import { EngineToolbar } from './EngineToolbar';

interface Coord {
  r: number;
  c: number;
}

// Hare & Hounds 11-node French Military Board
const HARE_NODES: Array<{ id: number; x: number; y: number; col: number }> = [
  { id: 0, x: 55, y: 120, col: 0 },
  { id: 1, x: 140, y: 50, col: 1 },
  { id: 2, x: 140, y: 120, col: 1 },
  { id: 3, x: 140, y: 190, col: 1 },
  { id: 4, x: 225, y: 50, col: 2 },
  { id: 5, x: 225, y: 120, col: 2 },
  { id: 6, x: 225, y: 190, col: 2 },
  { id: 7, x: 310, y: 50, col: 3 },
  { id: 8, x: 310, y: 120, col: 3 },
  { id: 9, x: 310, y: 190, col: 3 },
  { id: 10, x: 395, y: 120, col: 4 },
];

const HARE_EDGES: Array<[number, number]> = [
  [0, 1], [0, 2], [0, 3],
  [1, 2], [2, 3],
  [1, 4], [1, 5], [2, 5], [3, 5], [3, 6],
  [4, 5], [5, 6],
  [4, 7], [5, 7], [5, 8], [5, 9], [6, 9],
  [7, 8], [8, 9],
  [7, 10], [8, 10], [9, 10],
];

export function TrappingAndHuntEngine({
  game,
  tutorialPreset,
  showAnalysis,
  onMoveMade,
  demoTrigger = 0,
}: GameEngineProps) {
  const variant = game.variant;

  // Quadraphage
  const [qSize] = useState(7);
  const [angelPower, setAngelPower] = useState(1); // 1=King, 2/3=Angel
  const [piecePos, setPiecePos] = useState<Coord>({ r: 3, c: 3 });
  const [eaten, setEaten] = useState<Set<string>>(new Set());

  // Fox & Geese (8x8 dark squares: (r + c) % 2 === 1)
  const [fox, setFox] = useState<Coord>({ r: 0, c: 3 });
  const [geese, setGeese] = useState<Coord[]>([
    { r: 7, c: 0 },
    { r: 7, c: 2 },
    { r: 7, c: 4 },
    { r: 7, c: 6 },
  ]);
  const [selPiece, setSelPiece] = useState<number | null>(null);

  // Hare & Hounds
  const [hounds, setHounds] = useState<number[]>([0, 1, 3]);
  const [hare, setHare] = useState<number>(10);
  const [selHound, setSelHound] = useState<number | null>(null);

  const [turn, setTurn] = useState<'L' | 'R'>('L');
  const [vsAI, setVsAI] = useState(true);
  const [winner, setWinner] = useState<string | null>(null);
  const lastDemoRef = useRef(demoTrigger);

  const reset = () => {
    setPiecePos((tutorialPreset?.piecePos as Coord) ?? { r: 3, c: 3 });
    setEaten(new Set((tutorialPreset?.eaten as string[]) ?? []));
    setFox((tutorialPreset?.fox as Coord) ?? { r: 0, c: 3 });
    setGeese(
      (tutorialPreset?.geese as Coord[]) ?? [
        { r: 7, c: 0 },
        { r: 7, c: 2 },
        { r: 7, c: 4 },
        { r: 7, c: 6 },
      ]
    );
    setHounds((tutorialPreset?.hounds as number[]) ?? [0, 1, 3]);
    setHare((tutorialPreset?.hare as number) ?? 10);
    setSelPiece(null);
    setSelHound(null);
    setTurn('L');
    setWinner(null);
  };

  useEffect(() => {
    reset();
  }, [game.id, tutorialPreset]);

  // --- Quadraphage moves ---
  const quadLegalMoves = useMemo(() => {
    if (variant !== 'quadraphage' || winner) return [];
    const list: Coord[] = [];
    for (let r = 0; r < qSize; r++) {
      for (let c = 0; c < qSize; c++) {
        if (turn === 'L') {
          const dist = Math.max(Math.abs(r - piecePos.r), Math.abs(c - piecePos.c));
          if (dist >= 1 && dist <= angelPower && !eaten.has(`${r},${c}`)) {
            list.push({ r, c });
          }
        } else {
          if ((r !== piecePos.r || c !== piecePos.c) && !eaten.has(`${r},${c}`)) {
            list.push({ r, c });
          }
        }
      }
    }
    return list;
  }, [variant, winner, qSize, turn, piecePos, angelPower, eaten]);

  const playQuad = (r: number, c: number, byUser: boolean) => {
    if (winner) return;
    if (turn === 'L') {
      setPiecePos({ r, c });
      if (r === 0 || r === qSize - 1 || c === 0 || c === qSize - 1) {
        setWinner('Angel / King escapes to the border — Left wins!');
      } else {
        setTurn('R');
      }
    } else {
      const nxt = new Set(eaten);
      nxt.add(`${r},${c}`);
      setEaten(nxt);
      // Check if King is trapped
      let hasEscape = false;
      for (let dr = -angelPower; dr <= angelPower && !hasEscape; dr++) {
        for (let dc = -angelPower; dc <= angelPower && !hasEscape; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = piecePos.r + dr;
          const nc = piecePos.c + dc;
          if (nr >= 0 && nr < qSize && nc >= 0 && nc < qSize && !nxt.has(`${nr},${nc}`)) {
            hasEscape = true;
          }
        }
      }
      if (!hasEscape) setWinner('Quadraphage (Square-Eater) trapped the piece — Right wins!');
      else setTurn('L');
    }
    if (byUser && onMoveMade) onMoveMade({ action: 'move', valid: true, isOptimal: true });
  };

  // --- Fox & Geese moves ---
  const isOccupiedFG = (r: number, c: number) =>
    (fox.r === r && fox.c === c) || geese.some((g) => g.r === r && g.c === c);

  const foxMoves = useMemo(() => {
    const out: Coord[] = [];
    for (const [dr, dc] of [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ]) {
      const nr = fox.r + dr;
      const nc = fox.c + dc;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && !isOccupiedFG(nr, nc)) {
        out.push({ r: nr, c: nc });
      }
    }
    return out;
  }, [fox, geese]);

  const gooseMovesFor = (gIdx: number) => {
    const g = geese[gIdx];
    const out: Coord[] = [];
    for (const dc of [-1, 1]) {
      const nr = g.r - 1; // Geese move upward from row 7 toward row 0
      const nc = g.c + dc;
      if (nr >= 0 && nc >= 0 && nc < 8 && !isOccupiedFG(nr, nc)) {
        out.push({ r: nr, c: nc });
      }
    }
    return out;
  };

  // --- Hare & Hounds moves ---
  const hareAdj = (id: number) => {
    const out: number[] = [];
    for (const [u, v] of HARE_EDGES) {
      if (u === id) out.push(v);
      if (v === id) out.push(u);
    }
    return out;
  };

  const hareLegalMoves = useMemo(
    () => hareAdj(hare).filter((n) => !hounds.includes(n)),
    [hare, hounds]
  );

  const houndLegalMovesFor = (hIdx: number) => {
    const pos = hounds[hIdx];
    const curCol = HARE_NODES[pos].col;
    return hareAdj(pos).filter(
      (n) => HARE_NODES[n].col >= curCol && n !== hare && !hounds.includes(n)
    );
  };

  // AI response
  useEffect(() => {
    if (!vsAI || turn !== 'R' || winner) return;
    const timer = setTimeout(() => {
      if (variant === 'quadraphage') {
        // Eat adjacent square to piecePos toward border
        const adj = quadLegalMoves.filter(
          (m) => Math.abs(m.r - piecePos.r) <= 1 && Math.abs(m.c - piecePos.c) <= 1
        );
        const mv = adj[0] ?? quadLegalMoves[0];
        if (mv) playQuad(mv.r, mv.c, false);
      } else if (variant === 'fox-and-geese') {
        // AI plays Geese (R): advance trailing goose to form line
        for (let i = 0; i < geese.length; i++) {
          const ms = gooseMovesFor(i);
          if (ms.length > 0) {
            const nxtG = geese.map((g, idx) => (idx === i ? ms[0] : g));
            setGeese(nxtG);
            setTurn('L');
            return;
          }
        }
        setWinner('Fox wins (Geese have no moves)!');
      } else if (variant === 'hare-and-hounds') {
        // AI plays Hare (R): try moving left toward hounds or open node
        if (hareLegalMoves.length === 0) {
          setWinner('Hounds win (Hare trapped)!');
          return;
        }
        const sorted = [...hareLegalMoves].sort((a, b) => HARE_NODES[a].col - HARE_NODES[b].col);
        const target = sorted[0];
        setHare(target);
        const minHoundCol = Math.min(...hounds.map((h) => HARE_NODES[h].col));
        if (HARE_NODES[target].col <= minHoundCol) {
          setWinner('Hare slipped past the Hounds — Hare wins!');
        } else {
          setTurn('L');
        }
      }
    }, 380);
    return () => clearTimeout(timer);
  }, [turn, vsAI, winner, quadLegalMoves, geese, hareLegalMoves]);

  useEffect(() => {
    if (demoTrigger > lastDemoRef.current) {
      lastDemoRef.current = demoTrigger;
      if (variant === 'quadraphage' && quadLegalMoves.length > 0) {
        const mv = quadLegalMoves[0];
        playQuad(mv.r, mv.c, true);
      } else if (variant === 'fox-and-geese' && foxMoves.length > 0) {
        setFox(foxMoves[0]);
        setTurn('R');
        if (onMoveMade) onMoveMade({ action: 'move', valid: true, isOptimal: true });
      } else if (variant === 'hare-and-hounds') {
        for (let i = 0; i < hounds.length; i++) {
          const ms = houndLegalMovesFor(i);
          if (ms.length > 0) {
            const nxt = [...hounds];
            nxt[i] = ms[0];
            setHounds(nxt);
            setTurn('R');
            if (onMoveMade) onMoveMade({ action: 'move', valid: true, isOptimal: true });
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
          variant === 'quadraphage'
            ? `Turn: ${turn === 'L' ? 'Angel / King (reach border)' : 'Quadraphage (eat any cell)'}`
            : variant === 'fox-and-geese'
              ? `Turn: ${turn === 'L' ? 'Fox (Blue)' : 'Geese (Red)'}`
              : `Turn: ${turn === 'L' ? 'Hounds (Blue — advance right/vert)' : 'Hare (Red — slip left)'}`
        }
        turnColorClass={turn === 'L' ? 'text-[var(--left)]' : 'text-[var(--right)]'}
        winnerText={winner}
        vsAI={vsAI}
        onToggleAI={() => setVsAI((v) => !v)}
        onReset={reset}
        extraControls={
          variant === 'quadraphage' ? (
            <div className="flex gap-1 ml-auto">
              {[1, 2, 3].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setAngelPower(k);
                    reset();
                  }}
                  className={`text-xs px-2 py-1 rounded border ${
                    angelPower === k ? 'bg-[var(--left)] text-white border-transparent' : 'bg-[var(--surface-alt)] border-[var(--border)]'
                  }`}
                >
                  {k === 1 ? 'King (k=1)' : `Angel k=${k}`}
                </button>
              ))}
            </div>
          ) : undefined
        }
      />

      {variant === 'quadraphage' && (
        <div className="panel-subtle p-4 flex flex-col items-center gap-2">
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${qSize}, 40px)` }}>
            {Array.from({ length: qSize }, (_, r) =>
              Array.from({ length: qSize }, (_, c) => {
                const isPiece = piecePos.r === r && piecePos.c === c;
                const isEaten = eaten.has(`${r},${c}`);
                const isLegal = quadLegalMoves.some((m) => m.r === r && m.c === c);
                const isBorder = r === 0 || r === qSize - 1 || c === 0 || c === qSize - 1;
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    disabled={!isLegal || !!winner}
                    onClick={() => playQuad(r, c, true)}
                    className={`w-10 h-10 rounded border text-sm font-bold flex items-center justify-center ${
                      isPiece
                        ? 'bg-blue-600 text-white border-blue-800'
                        : isEaten
                          ? 'bg-zinc-800 text-zinc-500 border-zinc-900'
                          : isLegal
                            ? isBorder && turn === 'L'
                              ? 'bg-emerald-100 border-emerald-500 dark:bg-emerald-950/60 cursor-pointer'
                              : 'bg-[var(--surface)] border-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer'
                            : 'bg-[var(--surface)] border-[var(--border)] opacity-70'
                    }`}
                  >
                    {isPiece ? '♔' : isEaten ? '■' : isBorder ? '·' : ''}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {variant === 'fox-and-geese' && (
        <div className="panel-subtle p-4 flex flex-col items-center gap-2">
          <div className="grid gap-0.5" style={{ gridTemplateColumns: 'repeat(8, 38px)' }}>
            {Array.from({ length: 8 }, (_, r) =>
              Array.from({ length: 8 }, (_, c) => {
                const darkSq = (r + c) % 2 === 1;
                const isFox = fox.r === r && fox.c === c;
                const gIdx = geese.findIndex((g) => g.r === r && g.c === c);
                const legalFox = turn === 'L' && foxMoves.some((m) => m.r === r && m.c === c);
                const legalGoose =
                  turn === 'R' &&
                  selPiece !== null &&
                  gooseMovesFor(selPiece).some((m) => m.r === r && m.c === c);

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => {
                      if (winner) return;
                      if (turn === 'L' && legalFox) {
                        setFox({ r, c });
                        if (r === 7) setWinner('Fox reached the back rank — Fox wins!');
                        else setTurn('R');
                        if (onMoveMade) onMoveMade({ action: 'fox-move', valid: true, isOptimal: true });
                      } else if (turn === 'R') {
                        if (gIdx >= 0) setSelPiece(gIdx);
                        else if (legalGoose && selPiece !== null) {
                          const nxt = geese.map((g, idx) => (idx === selPiece ? { r, c } : g));
                          setGeese(nxt);
                          setSelPiece(null);
                          setTurn('L');
                          if (onMoveMade) onMoveMade({ action: 'goose-move', valid: true, isOptimal: true });
                        }
                      }
                    }}
                    className={`w-9 h-9 rounded-sm border flex items-center justify-center text-sm font-bold ${
                      !darkSq
                        ? 'bg-[var(--surface-alt)] border-transparent opacity-35'
                        : isFox
                          ? 'bg-blue-600 text-white border-blue-900'
                          : gIdx >= 0
                            ? selPiece === gIdx
                              ? 'bg-amber-500 text-white border-amber-800'
                              : 'bg-red-600 text-white border-red-900'
                            : legalFox || legalGoose
                              ? 'bg-emerald-100 border-emerald-500 dark:bg-emerald-950/60 cursor-pointer'
                              : 'bg-[var(--surface)] border-[var(--border)]'
                    }`}
                  >
                    {isFox ? '🦊' : gIdx >= 0 ? 'G' : ''}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {variant === 'hare-and-hounds' && (
        <div className="panel-subtle p-3">
          <svg viewBox="0 0 450 240" className="w-full max-h-[270px] select-none">
            {HARE_EDGES.map(([u, v], idx) => (
              <line
                key={idx}
                x1={HARE_NODES[u].x}
                y1={HARE_NODES[u].y}
                x2={HARE_NODES[v].x}
                y2={HARE_NODES[v].y}
                stroke="var(--border)"
                strokeWidth={3}
              />
            ))}
            {HARE_NODES.map((n) => {
              const hIdx = hounds.indexOf(n.id);
              const isHare = hare === n.id;
              const canMoveHound =
                turn === 'L' && selHound !== null && houndLegalMovesFor(selHound).includes(n.id);
              const canMoveHare = turn === 'R' && hareLegalMoves.includes(n.id);

              return (
                <g
                  key={n.id}
                  onClick={() => {
                    if (winner) return;
                    if (turn === 'L') {
                      if (hIdx >= 0) setSelHound(hIdx);
                      else if (canMoveHound && selHound !== null) {
                        const nxt = [...hounds];
                        nxt[selHound] = n.id;
                        setHounds(nxt);
                        setSelHound(null);
                        setTurn('R');
                        if (onMoveMade) onMoveMade({ action: 'hound-move', valid: true, isOptimal: true });
                      }
                    } else if (canMoveHare) {
                      setHare(n.id);
                      const minCol = Math.min(...hounds.map((h) => HARE_NODES[h].col));
                      if (HARE_NODES[n.id].col <= minCol) setWinner('Hare escaped past the Hounds!');
                      else setTurn('L');
                      if (onMoveMade) onMoveMade({ action: 'hare-move', valid: true, isOptimal: true });
                    }
                  }}
                  className="cursor-pointer"
                >
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={18}
                    fill={
                      hIdx >= 0
                        ? selHound === hIdx
                          ? '#f59e0b'
                          : '#2563eb'
                        : isHare
                          ? '#dc2626'
                          : canMoveHound || canMoveHare
                            ? '#10b981'
                            : 'var(--surface)'
                    }
                    stroke="var(--border)"
                    strokeWidth={2}
                  />
                  <text
                    x={n.x}
                    y={n.y + 4}
                    textAnchor="middle"
                    className={`text-xs font-bold ${
                      hIdx >= 0 || isHare || canMoveHound || canMoveHare
                        ? 'fill-white'
                        : 'fill-[var(--ink)]'
                    }`}
                  >
                    {hIdx >= 0 ? '🐕' : isHare ? '🐇' : n.id}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}

      {showAnalysis && (
        <div className="panel-subtle p-3.5 border-l-4 border-l-amber-500 text-xs font-mono">
          {variant === 'quadraphage' &&
            `Power k=${angelPower}: ${angelPower === 1 ? 'King (k=1) IS eventually trapped by the Eater on a sufficiently large board!' : 'Angel of power k≥2 can escape on infinite boards (Mátej-Kloster / Bowditch theorem).'}`}
          {variant === 'fox-and-geese' &&
            `Fox parity: Geese win by advancing as an unbroken diagonal phalanx! Keep all 4 geese near the same color parity.`}
          {variant === 'hare-and-hounds' &&
            `Opposition Parity: Sum of node columns (Hounds=${hounds.reduce((a, b) => a + HARE_NODES[b].col, 0)}, Hare=${HARE_NODES[hare].col}). Hounds must seize opposition on the center triangle!`}
        </div>
      )}
    </div>
  );
}
