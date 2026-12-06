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
  const [quadMove, setQuadMove] = useState<{
    kind: 'angel' | 'eat';
    from?: Coord;
    to: Coord;
    seq: number;
  } | null>(null);
  const [fgMove, setFgMove] = useState<{
    from: Coord;
    to: Coord;
    glyph: string;
    colorClass: string;
    seq: number;
  } | null>(null);
  const [hhMove, setHhMove] = useState<{
    from: number;
    to: number;
    color: string;
    seq: number;
  } | null>(null);
  const lastDemoRef = useRef(demoTrigger);
  const moveSeqRef = useRef(0);
  const animTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
    };
  }, []);

  const clearAnims = () => {
    if (animTimerRef.current !== null) {
      clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
    setQuadMove(null);
    setFgMove(null);
    setHhMove(null);
  };

  const reset = () => {
    clearAnims();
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
    moveSeqRef.current += 1;
    const seq = moveSeqRef.current;
    if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
    animTimerRef.current = window.setTimeout(() => setQuadMove(null), 420);

    if (turn === 'L') {
      setQuadMove({ kind: 'angel', from: { ...piecePos }, to: { r, c }, seq });
      setPiecePos({ r, c });
      if (r === 0 || r === qSize - 1 || c === 0 || c === qSize - 1) {
        setWinner('Angel / King escapes to the border — Left wins!');
      } else {
        setTurn('R');
      }
    } else {
      setQuadMove({ kind: 'eat', to: { r, c }, seq });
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
            const from = geese[i];
            const to = ms[0];
            moveSeqRef.current += 1;
            const seq = moveSeqRef.current;
            if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
            setFgMove({ from, to, glyph: 'G', colorClass: 'text-red-500', seq });
            animTimerRef.current = window.setTimeout(() => setFgMove(null), 420);
            const nxtG = geese.map((g, idx) => (idx === i ? to : g));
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
        moveSeqRef.current += 1;
        const seq = moveSeqRef.current;
        if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
        setHhMove({ from: hare, to: target, color: '#dc2626', seq });
        animTimerRef.current = window.setTimeout(() => setHhMove(null), 500);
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
        const to = foxMoves[0];
        moveSeqRef.current += 1;
        const seq = moveSeqRef.current;
        if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
        setFgMove({ from: { ...fox }, to, glyph: '🦊', colorClass: 'text-blue-500', seq });
        animTimerRef.current = window.setTimeout(() => setFgMove(null), 420);
        setFox(to);
        setTurn('R');
        if (onMoveMade) onMoveMade({ action: 'move', valid: true, isOptimal: true });
      } else if (variant === 'hare-and-hounds') {
        for (let i = 0; i < hounds.length; i++) {
          const ms = houndLegalMovesFor(i);
          if (ms.length > 0) {
            const from = hounds[i];
            const to = ms[0];
            moveSeqRef.current += 1;
            const seq = moveSeqRef.current;
            if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
            setHhMove({ from, to, color: '#2563eb', seq });
            animTimerRef.current = window.setTimeout(() => setHhMove(null), 500);
            const nxt = [...hounds];
            nxt[i] = to;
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
                const isJustMovedPiece =
                  quadMove?.kind === 'angel' && quadMove.to.r === r && quadMove.to.c === c;
                const isVacated =
                  quadMove?.kind === 'angel' &&
                  quadMove.from?.r === r &&
                  quadMove.from?.c === c &&
                  !isPiece &&
                  !isEaten;
                const isJustEaten =
                  quadMove?.kind === 'eat' && quadMove.to.r === r && quadMove.to.c === c;
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    disabled={!isLegal || !!winner}
                    onClick={() => playQuad(r, c, true)}
                    className={`w-10 h-10 rounded border text-sm font-bold flex items-center justify-center transition-colors ${
                      isPiece
                        ? 'bg-blue-600 text-white border-blue-800'
                        : isEaten
                          ? `bg-zinc-800 text-zinc-500 border-zinc-900 ${isJustEaten ? 'animate-ww-cell-chomp' : ''}`
                          : isLegal
                            ? isBorder && turn === 'L'
                              ? 'bg-emerald-100 border-emerald-500 dark:bg-emerald-950/60 cursor-pointer'
                              : 'bg-[var(--surface)] border-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer'
                            : 'bg-[var(--surface)] border-[var(--border)] opacity-70'
                    }`}
                  >
                    {isPiece ? (
                      <span
                        key={isJustMovedPiece ? `qp-${quadMove?.seq}` : 'qp'}
                        className={
                          isJustMovedPiece
                            ? angelPower > 1
                              ? 'inline-block animate-ww-hop-arc'
                              : 'inline-block animate-ww-piece-glide'
                            : undefined
                        }
                      >
                        ♔
                      </span>
                    ) : isEaten ? (
                      '■'
                    ) : isVacated ? (
                      <span
                        key={`qv-${quadMove?.seq}`}
                        className="inline-block animate-ww-trail-fade text-blue-500"
                      >
                        ♔
                      </span>
                    ) : isBorder ? (
                      '·'
                    ) : (
                      ''
                    )}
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
                const isFgLanded = fgMove !== null && fgMove.to.r === r && fgMove.to.c === c;
                const isFgVacated =
                  fgMove !== null &&
                  fgMove.from.r === r &&
                  fgMove.from.c === c &&
                  !isFox &&
                  gIdx < 0;

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => {
                      if (winner) return;
                      if (turn === 'L' && legalFox) {
                        moveSeqRef.current += 1;
                        const seq = moveSeqRef.current;
                        if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
                        setFgMove({
                          from: { ...fox },
                          to: { r, c },
                          glyph: '🦊',
                          colorClass: 'text-blue-500',
                          seq,
                        });
                        animTimerRef.current = window.setTimeout(() => setFgMove(null), 420);
                        setFox({ r, c });
                        if (r === 7) setWinner('Fox reached the back rank — Fox wins!');
                        else setTurn('R');
                        if (onMoveMade) onMoveMade({ action: 'fox-move', valid: true, isOptimal: true });
                      } else if (turn === 'R') {
                        if (gIdx >= 0) setSelPiece(gIdx);
                        else if (legalGoose && selPiece !== null) {
                          const from = geese[selPiece];
                          moveSeqRef.current += 1;
                          const seq = moveSeqRef.current;
                          if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
                          setFgMove({
                            from,
                            to: { r, c },
                            glyph: 'G',
                            colorClass: 'text-red-500',
                            seq,
                          });
                          animTimerRef.current = window.setTimeout(() => setFgMove(null), 420);
                          const nxt = geese.map((g, idx) => (idx === selPiece ? { r, c } : g));
                          setGeese(nxt);
                          setSelPiece(null);
                          setTurn('L');
                          if (onMoveMade) onMoveMade({ action: 'goose-move', valid: true, isOptimal: true });
                        }
                      }
                    }}
                    className={`w-9 h-9 rounded-sm border flex items-center justify-center text-sm font-bold transition-colors ${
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
                    {isFox ? (
                      <span
                        key={isFgLanded ? `fox-${fgMove?.seq}` : 'fox'}
                        className={isFgLanded ? 'inline-block animate-ww-piece-glide' : undefined}
                      >
                        🦊
                      </span>
                    ) : gIdx >= 0 ? (
                      <span
                        key={isFgLanded ? `g-${gIdx}-${fgMove?.seq}` : `g-${gIdx}`}
                        className={isFgLanded ? 'inline-block animate-ww-piece-glide' : undefined}
                      >
                        G
                      </span>
                    ) : isFgVacated && fgMove ? (
                      <span
                        key={`fg-vac-${fgMove.seq}`}
                        className={`inline-block animate-ww-trail-fade ${fgMove.colorClass}`}
                      >
                        {fgMove.glyph}
                      </span>
                    ) : (
                      ''
                    )}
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
            {hhMove && (
              <g key={`hh-fx-${hhMove.seq}`} className="pointer-events-none">
                <line
                  x1={HARE_NODES[hhMove.from].x}
                  y1={HARE_NODES[hhMove.from].y}
                  x2={HARE_NODES[hhMove.to].x}
                  y2={HARE_NODES[hhMove.to].y}
                  stroke={hhMove.color}
                  strokeWidth={4}
                  strokeLinecap="round"
                  pathLength={100}
                  className="animate-ww-draw-stroke"
                />
                <circle
                  cx={HARE_NODES[hhMove.to].x}
                  cy={HARE_NODES[hhMove.to].y}
                  r={18}
                  fill="none"
                  stroke={hhMove.color}
                  strokeWidth={2.5}
                  className="animate-ww-node-ripple"
                />
              </g>
            )}
            {HARE_NODES.map((n) => {
              const hIdx = hounds.indexOf(n.id);
              const isHare = hare === n.id;
              const canMoveHound =
                turn === 'L' && selHound !== null && houndLegalMovesFor(selHound).includes(n.id);
              const canMoveHare = turn === 'R' && hareLegalMoves.includes(n.id);
              const isMovedDest = hhMove?.to === n.id;

              return (
                <g
                  key={n.id}
                  onClick={() => {
                    if (winner) return;
                    if (turn === 'L') {
                      if (hIdx >= 0) setSelHound(hIdx);
                      else if (canMoveHound && selHound !== null) {
                        const from = hounds[selHound];
                        moveSeqRef.current += 1;
                        const seq = moveSeqRef.current;
                        if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
                        setHhMove({ from, to: n.id, color: '#2563eb', seq });
                        animTimerRef.current = window.setTimeout(() => setHhMove(null), 500);
                        const nxt = [...hounds];
                        nxt[selHound] = n.id;
                        setHounds(nxt);
                        setSelHound(null);
                        setTurn('R');
                        if (onMoveMade) onMoveMade({ action: 'hound-move', valid: true, isOptimal: true });
                      }
                    } else if (canMoveHare) {
                      moveSeqRef.current += 1;
                      const seq = moveSeqRef.current;
                      if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
                      setHhMove({ from: hare, to: n.id, color: '#dc2626', seq });
                      animTimerRef.current = window.setTimeout(() => setHhMove(null), 500);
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
                    key={isMovedDest ? `hh-node-${n.id}-${hhMove?.seq}` : `hh-node-${n.id}`}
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
                    className={`transition-colors duration-200 ${isMovedDest ? 'animate-ww-node-bloom' : ''}`}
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
