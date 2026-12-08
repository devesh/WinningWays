import { useEffect, useMemo, useRef, useState } from 'react';
import { GameEngineProps } from '../types/game';
import { GameMakerPanel } from '../components/GameMakerPanel';
import { EngineToolbar } from './EngineToolbar';
import { playSound } from '../audio/soundEngine';
import { useMakerUndo } from '../hooks/useMakerUndo';
import {
  chooseGooseMove,
  foxIsBehindAllGeese,
  foxLegalMoves,
  gooseLegalMoves,
} from './foxAndGeeseAI';

interface Coord {
  r: number;
  c: number;
}

interface MilitaryNode {
  id: number;
  x: number;
  y: number;
  col: number;
}

function buildMilitaryBoard(midCols: 2 | 3 | 4): {
  nodes: MilitaryNode[];
  edges: Array<[number, number]>;
} {
  const nodes: MilitaryNode[] = [{ id: 0, x: 55, y: 120, col: 0 }];
  const ys = [50, 120, 190];
  for (let mc = 0; mc < midCols; mc++) {
    const x =
      midCols === 3
        ? 140 + mc * 85
        : Math.round(135 + (mc / Math.max(1, midCols - 1)) * 180);
    for (let rw = 0; rw < 3; rw++) {
      nodes.push({ id: 1 + mc * 3 + rw, x, y: ys[rw], col: mc + 1 });
    }
  }
  const rightId = 1 + midCols * 3;
  nodes.push({ id: rightId, x: 395, y: 120, col: midCols + 1 });

  const edges: Array<[number, number]> = [
    [0, 1],
    [0, 2],
    [0, 3],
  ];
  for (let mc = 0; mc < midCols; mc++) {
    const b = 1 + mc * 3;
    edges.push([b, b + 1], [b + 1, b + 2]);
    if (mc + 1 < midCols) {
      const nb = b + 3;
      edges.push([b, nb], [b + 1, nb + 1], [b + 2, nb + 2]);
      if (mc % 2 === 0) {
        edges.push([b, nb + 1], [b + 2, nb + 1]);
      } else {
        edges.push([b + 1, nb], [b + 1, nb + 2]);
      }
    }
  }
  edges.push([rightId - 3, rightId], [rightId - 2, rightId], [rightId - 1, rightId]);
  return { nodes, edges };
}

export function TrappingAndHuntEngine({
  game,
  tutorialPreset,
  showAnalysis,
  onMoveMade,
  demoTrigger = 0,
}: GameEngineProps) {
  const variant = game.variant;

  // Quadraphage
  const [qSize, setQSize] = useState(7);
  const [angelPower, setAngelPower] = useState(1); // 1=King, 2/3=Angel
  const [piecePos, setPiecePos] = useState<Coord>({ r: 3, c: 3 });
  const [eaten, setEaten] = useState<Set<string>>(new Set());
  const [eatenGoal, setEatenGoal] = useState(4);
  const [qTool, setQTool] = useState<'place-king' | 'toggle-eaten'>('toggle-eaten');

  // Fox & Geese (dark squares: (r + c) % 2 === 1)
  const [fgSize, setFgSize] = useState<6 | 8>(8);
  const [fox, setFox] = useState<Coord>({ r: 0, c: 3 });
  const [geese, setGeese] = useState<Coord[]>([
    { r: 7, c: 0 },
    { r: 7, c: 2 },
    { r: 7, c: 4 },
    { r: 7, c: 6 },
  ]);
  const [selPiece, setSelPiece] = useState<number | null>(null);
  const [fgTool, setFgTool] = useState<'place-fox' | 'toggle-goose'>('toggle-goose');

  // Hare & Hounds
  const [hhMidCols, setHhMidCols] = useState<2 | 3 | 4>(3);
  const [hhNodes, setHhNodes] = useState<MilitaryNode[]>(() => buildMilitaryBoard(3).nodes);
  const [hhEdges, setHhEdges] = useState<Array<[number, number]>>(() => buildMilitaryBoard(3).edges);
  const [hounds, setHounds] = useState<number[]>([0, 1, 3]);
  const [hare, setHare] = useState<number>(10);
  const [selHound, setSelHound] = useState<number | null>(null);
  const [hhTool, setHhTool] = useState<'toggle-hound' | 'place-hare'>('place-hare');

  const [turn, setTurn] = useState<'L' | 'R'>('L');
  const [vsAI, setVsAI] = useState(true);
  const [winner, setWinner] = useState<string | null>(null);
  const [makerOpen, setMakerOpen] = useState(false);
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
  const customStartRef = useRef<{
    qSize?: number;
    angelPower?: number;
    piecePos?: Coord;
    eaten?: string[];
    fgSize?: 6 | 8;
    fox?: Coord;
    geese?: Coord[];
    hhMidCols?: 2 | 3 | 4;
    hounds?: number[];
    hare?: number;
  } | null>(null);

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

  const reset = (useCustom = true) => {
    clearAnims();
    const cust = useCustom ? customStartRef.current : null;
    setQSize(cust?.qSize ?? 7);
    if (cust?.angelPower) setAngelPower(cust.angelPower);
    setPiecePos(cust?.piecePos ?? (tutorialPreset?.piecePos as Coord) ?? { r: 3, c: 3 });
    setEaten(new Set(cust?.eaten ?? (tutorialPreset?.eaten as string[]) ?? []));

    setFgSize(cust?.fgSize ?? 8);
    setFox(cust?.fox ?? (tutorialPreset?.fox as Coord) ?? { r: 0, c: 3 });
    setGeese(
      cust?.geese ??
        (tutorialPreset?.geese as Coord[]) ?? [
          { r: 7, c: 0 },
          { r: 7, c: 2 },
          { r: 7, c: 4 },
          { r: 7, c: 6 },
        ]
    );

    const mCols = cust?.hhMidCols ?? 3;
    setHhMidCols(mCols);
    const brd = buildMilitaryBoard(mCols);
    setHhNodes(brd.nodes);
    setHhEdges(brd.edges);
    setHounds(cust?.hounds ?? (tutorialPreset?.hounds as number[]) ?? [0, 1, 3]);
    setHare(cust?.hare ?? (tutorialPreset?.hare as number) ?? 10);

    setSelPiece(null);
    setSelHound(null);
    setTurn('L');
    setWinner(null);
  };

  useEffect(() => {
    setMakerOpen(false);
    customStartRef.current = null;
    reset(false);
  }, [game.id, tutorialPreset]);

  const cloneTrappingCustom = (
    cs: typeof customStartRef.current
  ): typeof customStartRef.current =>
    cs === null
      ? null
      : {
          ...cs,
          piecePos: cs.piecePos ? { ...cs.piecePos } : undefined,
          eaten: cs.eaten ? [...cs.eaten] : undefined,
          fox: cs.fox ? { ...cs.fox } : undefined,
          geese: cs.geese ? cs.geese.map((g) => ({ ...g })) : undefined,
          hounds: cs.hounds ? [...cs.hounds] : undefined,
        };

  const makerUndo = useMakerUndo<{
    qSize: number;
    angelPower: number;
    piecePos: Coord;
    eaten: string[];
    fgSize: 6 | 8;
    fox: Coord;
    geese: Coord[];
    hhMidCols: 2 | 3 | 4;
    hounds: number[];
    hare: number;
    customStart: typeof customStartRef.current;
  }>({
    active: makerOpen,
    resetKey: `${game.id}:${variant}`,
    snapshotKey: makerOpen
      ? variant === 'quadraphage'
        ? JSON.stringify({ qSize, angelPower, piecePos, eaten: Array.from(eaten).sort() })
        : variant === 'fox-and-geese'
          ? JSON.stringify({ fgSize, fox, geese })
          : JSON.stringify({ hhMidCols, hounds, hare })
      : '',
    getSnapshot: () => ({
      qSize,
      angelPower,
      piecePos: { ...piecePos },
      eaten: Array.from(eaten),
      fgSize,
      fox: { ...fox },
      geese: geese.map((g) => ({ ...g })),
      hhMidCols,
      hounds: [...hounds],
      hare,
      customStart: cloneTrappingCustom(customStartRef.current),
    }),
    applySnapshot: (snap) => {
      clearAnims();
      setQSize(snap.qSize);
      setAngelPower(snap.angelPower);
      setPiecePos({ ...snap.piecePos });
      setEaten(new Set(snap.eaten));
      setFgSize(snap.fgSize);
      setFox({ ...snap.fox });
      setGeese(snap.geese.map((g) => ({ ...g })));
      setHhMidCols(snap.hhMidCols);
      const brd = buildMilitaryBoard(snap.hhMidCols);
      setHhNodes(brd.nodes);
      setHhEdges(brd.edges);
      setHounds([...snap.hounds]);
      setHare(snap.hare);
      setSelPiece(null);
      setSelHound(null);
      setTurn('L');
      setWinner(null);
      customStartRef.current = cloneTrappingCustom(snap.customStart);
    },
  });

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
      playSound('step', { actor: byUser ? 'user' : 'ai', pitch: 1.06 });
      setQuadMove({ kind: 'angel', from: { ...piecePos }, to: { r, c }, seq });
      setPiecePos({ r, c });
      if (r === 0 || r === qSize - 1 || c === 0 || c === qSize - 1) {
        setWinner('Angel / King escapes to the border — Left wins!');
      } else {
        setTurn('R');
      }
    } else {
      playSound('crunch', { actor: byUser ? 'user' : 'ai' });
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
  const foxMoves = useMemo(() => foxLegalMoves(fox, geese, fgSize), [fox, geese, fgSize]);

  const gooseMovesFor = (gIdx: number) =>
    gooseLegalMoves(fox, geese, fgSize)
      .filter((m) => m.index === gIdx)
      .map((m) => m.to);

  // --- Hare & Hounds moves ---
  const hareAdj = (id: number) => {
    const out: number[] = [];
    for (const [u, v] of hhEdges) {
      if (u === id) out.push(v);
      if (v === id) out.push(u);
    }
    return out;
  };

  const hareLegalMoves = useMemo(
    () => hareAdj(hare).filter((n) => !hounds.includes(n)),
    [hare, hounds, hhEdges]
  );

  const houndLegalMovesFor = (hIdx: number) => {
    const pos = hounds[hIdx];
    const curCol = hhNodes[pos]?.col ?? 0;
    return hareAdj(pos).filter(
      (n) => (hhNodes[n]?.col ?? 0) >= curCol && n !== hare && !hounds.includes(n)
    );
  };

  // AI response
  useEffect(() => {
    if (!vsAI || turn !== 'R' || winner || makerOpen) return;
    const timer = setTimeout(() => {
      if (variant === 'quadraphage') {
        // Eat adjacent square to piecePos toward border
        const adj = quadLegalMoves.filter(
          (m) => Math.abs(m.r - piecePos.r) <= 1 && Math.abs(m.c - piecePos.c) <= 1
        );
        const mv = adj[0] ?? quadLegalMoves[0];
        if (mv) playQuad(mv.r, mv.c, false);
      } else if (variant === 'fox-and-geese') {
        // AI plays Geese (R): run a minimax search for the strongest reply.
        const mv = chooseGooseMove(fox, geese, fgSize, { timeMs: 300 });
        if (!mv) {
          setWinner('Fox wins (Geese have no moves)!');
          return;
        }
        const to = mv.to;
        moveSeqRef.current += 1;
        const seq = moveSeqRef.current;
        if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
        setFgMove({
          from: geese[mv.index],
          to,
          glyph: 'G',
          colorClass: 'text-red-500',
          seq,
        });
        animTimerRef.current = window.setTimeout(() => setFgMove(null), 420);
        const nxtG = geese.map((g, idx) => (idx === mv.index ? to : g));
        setGeese(nxtG);
        playSound('step', { actor: 'ai' });
        if (foxLegalMoves(fox, nxtG, fgSize).length === 0) {
          setWinner('Geese win (Fox trapped)!');
        } else {
          setTurn('L');
        }
        return;
      } else if (variant === 'hare-and-hounds') {
        // AI plays Hare (R): try moving left toward hounds or open node
        if (hareLegalMoves.length === 0) {
          setWinner('Hounds win (Hare trapped)!');
          return;
        }
        const sorted = [...hareLegalMoves].sort(
          (a, b) => (hhNodes[a]?.col ?? 0) - (hhNodes[b]?.col ?? 0)
        );
        const target = sorted[0];
        moveSeqRef.current += 1;
        const seq = moveSeqRef.current;
        if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
        setHhMove({ from: hare, to: target, color: '#dc2626', seq });
        animTimerRef.current = window.setTimeout(() => setHhMove(null), 500);
        setHare(target);
        playSound('hop', { actor: 'ai' });
        const minHoundCol = Math.min(...hounds.map((h) => hhNodes[h]?.col ?? 0));
        if ((hhNodes[target]?.col ?? 0) <= minHoundCol) {
          setWinner('Hare slipped past the Hounds — Hare wins!');
        } else {
          setTurn('L');
        }
      }
    }, 380);
    return () => clearTimeout(timer);
  }, [turn, vsAI, winner, quadLegalMoves, geese, hareLegalMoves, makerOpen]);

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
        playSound('step', { pitch: 1.08 });
        if (onMoveMade) onMoveMade({ action: 'move', valid: true, isOptimal: true });
        if (to.r === fgSize - 1) setWinner('Fox reached the back rank — Fox wins!');
        else if (foxIsBehindAllGeese(to, geese)) setWinner('Fox slipped behind the Geese — Fox wins!');
        else if (gooseLegalMoves(to, geese, fgSize).length === 0) setWinner('Fox wins (Geese have no moves)!');
        else setTurn('R');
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
            playSound('step');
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
        onReset={() => reset(true)}
        makerOpen={makerOpen}
        onToggleMaker={() => {
          setSelPiece(null);
          setSelHound(null);
          setMakerOpen((v) => !v);
        }}
        extraControls={
          variant === 'quadraphage' ? (
            <div className="flex gap-1 ml-auto">
              {[1, 2, 3].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setAngelPower(k);
                    reset(true);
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

      {makerOpen && variant === 'quadraphage' && (
        <GameMakerPanel
          title="Quadraphage / Angel Builder"
          hint="Resize the grid, set Angel power, choose a brush to place King or toggle eaten walls on the board, or randomize."
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          onRandomize={() => {
            const center = { r: Math.floor(qSize / 2), c: Math.floor(qSize / 2) };
            const eatenSet = new Set<string>();
            let tries = 0;
            while (eatenSet.size < eatenGoal && tries < 100) {
              tries++;
              const rr = Math.floor(Math.random() * qSize);
              const cc = Math.floor(Math.random() * qSize);
              if (rr !== center.r || cc !== center.c) eatenSet.add(`${rr},${cc}`);
            }
            customStartRef.current = { qSize, angelPower, piecePos: center, eaten: Array.from(eatenSet) };
            reset(true);
          }}
          onClear={() => {
            const center = { r: Math.floor(qSize / 2), c: Math.floor(qSize / 2) };
            customStartRef.current = { qSize, angelPower, piecePos: center, eaten: [] };
            reset(true);
          }}
          onDone={() => setMakerOpen(false)}
        >
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Grid ({qSize}×{qSize}):</span>
              <input
                type="range"
                min={5}
                max={11}
                step={2}
                value={qSize}
                onChange={(e) => {
                  const ns = Number(e.target.value);
                  const pos = { r: Math.floor(ns / 2), c: Math.floor(ns / 2) };
                  const kept = Array.from(eaten).filter((k) => {
                    const [rr, cc] = k.split(',').map(Number);
                    return rr < ns && cc < ns && (rr !== pos.r || cc !== pos.c);
                  });
                  customStartRef.current = { qSize: ns, angelPower, piecePos: pos, eaten: kept };
                  reset(true);
                }}
                className="w-20"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Random Walls ({eatenGoal}):</span>
              <input
                type="range"
                min={0}
                max={12}
                value={eatenGoal}
                onChange={(e) => setEatenGoal(Number(e.target.value))}
                className="w-20"
              />
            </label>
            <div className="inline-flex items-center gap-1">
              <span className="text-[var(--ink-muted)]">Brush:</span>
              <button
                type="button"
                onClick={() => setQTool('place-king')}
                className={`px-2 py-0.5 rounded border ${
                  qTool === 'place-king' ? 'bg-blue-600 text-white border-transparent' : 'border-[var(--border)] bg-[var(--surface)]'
                }`}
              >
                Place ♔
              </button>
              <button
                type="button"
                onClick={() => setQTool('toggle-eaten')}
                className={`px-2 py-0.5 rounded border ${
                  qTool === 'toggle-eaten' ? 'bg-zinc-800 text-white border-transparent' : 'border-[var(--border)] bg-[var(--surface)]'
                }`}
              >
                Toggle Eaten ■
              </button>
            </div>
          </div>
        </GameMakerPanel>
      )}

      {makerOpen && variant === 'fox-and-geese' && (
        <GameMakerPanel
          title="Fox & Geese Setup Builder"
          hint="Click dark squares below to position the Fox or toggle Geese, choose 6×6 or 8×8, or randomize."
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          onRandomize={() => {
            const darks: Coord[] = [];
            for (let r = 0; r < fgSize; r++) {
              for (let c = 0; c < fgSize; c++) {
                if ((r + c) % 2 === 1) darks.push({ r, c });
              }
            }
            const topHalf = darks.filter((d) => d.r < fgSize / 2).sort(() => Math.random() - 0.5);
            const botHalf = darks.filter((d) => d.r >= fgSize / 2).sort(() => Math.random() - 0.5);
            const nextFox = topHalf[0] ?? darks[0];
            const gCount = fgSize / 2;
            const nextGeese = botHalf.slice(0, gCount);
            customStartRef.current = { fgSize, fox: nextFox, geese: nextGeese };
            reset(true);
          }}
          onDone={() => setMakerOpen(false)}
        >
          <div className="flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center gap-1">
              <span className="text-[var(--ink-muted)]">Board:</span>
              {([6, 8] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => {
                    const nextFox = { r: 0, c: sz === 6 ? 1 : 3 };
                    const nextGeese = Array.from({ length: sz / 2 }, (_, i) => ({
                      r: sz - 1,
                      c: i * 2 + (sz === 6 ? 0 : 0),
                    })).filter((g) => (g.r + g.c) % 2 === 1);
                    // On 6x6 row 5 (odd), dark squares are c=0,2,4 (5+c odd)! On 8x8 row 7 (odd), c=0,2,4,6! Both work!
                    customStartRef.current = { fgSize: sz, fox: nextFox, geese: nextGeese };
                    reset(true);
                  }}
                  className={`px-2 py-0.5 rounded border ${
                    fgSize === sz ? 'bg-[var(--ink)] text-[var(--surface)] border-transparent font-bold' : 'border-[var(--border)] bg-[var(--surface)]'
                  }`}
                >
                  {sz}×{sz}
                </button>
              ))}
            </div>
            <div className="inline-flex items-center gap-1">
              <span className="text-[var(--ink-muted)]">Click dark square to:</span>
              <button
                type="button"
                onClick={() => setFgTool('place-fox')}
                className={`px-2 py-0.5 rounded border ${
                  fgTool === 'place-fox' ? 'bg-blue-600 text-white border-transparent' : 'border-[var(--border)] bg-[var(--surface)]'
                }`}
              >
                Place Fox 🦊
              </button>
              <button
                type="button"
                onClick={() => setFgTool('toggle-goose')}
                className={`px-2 py-0.5 rounded border ${
                  fgTool === 'toggle-goose' ? 'bg-red-600 text-white border-transparent' : 'border-[var(--border)] bg-[var(--surface)]'
                }`}
              >
                Toggle Goose G
              </button>
            </div>
          </div>
        </GameMakerPanel>
      )}

      {makerOpen && variant === 'hare-and-hounds' && (
        <GameMakerPanel
          title="Hare & Hounds Military Board Builder"
          hint="Resize middle columns, click nodes below to position the Hare or toggle Hounds (max 4), or randomize."
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          onRandomize={() => {
            const brd = buildMilitaryBoard(hhMidCols);
            const leftNodes = brd.nodes.filter((n) => n.col <= 1).map((n) => n.id);
            const midNodes = brd.nodes.filter((n) => n.col > 1 && n.col <= hhMidCols);
            const pool = [...leftNodes].sort(() => Math.random() - 0.5);
            const nextHounds = pool.slice(0, 3);
            const availHare = brd.nodes.filter(
              (n) => !nextHounds.includes(n.id) && n.col >= hhMidCols
            );
            const nextHare =
              availHare[Math.floor(Math.random() * availHare.length)]?.id ??
              midNodes[midNodes.length - 1]?.id ??
              brd.nodes[brd.nodes.length - 1].id;
            customStartRef.current = { hhMidCols, hounds: nextHounds, hare: nextHare };
            reset(true);
          }}
          onDone={() => setMakerOpen(false)}
        >
          <div className="flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center gap-1">
              <span className="text-[var(--ink-muted)]">Middle Columns:</span>
              {([2, 3, 4] as const).map((mc) => (
                <button
                  key={mc}
                  type="button"
                  onClick={() => {
                    const brd = buildMilitaryBoard(mc);
                    customStartRef.current = {
                      hhMidCols: mc,
                      hounds: [0, 1, 3],
                      hare: brd.nodes[brd.nodes.length - 1].id,
                    };
                    reset(true);
                  }}
                  className={`px-2 py-0.5 rounded border ${
                    hhMidCols === mc
                      ? 'bg-[var(--ink)] text-[var(--surface)] border-transparent font-bold'
                      : 'border-[var(--border)] bg-[var(--surface)]'
                  }`}
                >
                  {mc} ({2 + mc * 3} nodes)
                </button>
              ))}
            </div>
            <div className="inline-flex items-center gap-1">
              <span className="text-[var(--ink-muted)]">Click node to:</span>
              <button
                type="button"
                onClick={() => setHhTool('toggle-hound')}
                className={`px-2 py-0.5 rounded border ${
                  hhTool === 'toggle-hound' ? 'bg-blue-600 text-white border-transparent' : 'border-[var(--border)] bg-[var(--surface)]'
                }`}
              >
                Toggle Hound 🐕
              </button>
              <button
                type="button"
                onClick={() => setHhTool('place-hare')}
                className={`px-2 py-0.5 rounded border ${
                  hhTool === 'place-hare' ? 'bg-red-600 text-white border-transparent' : 'border-[var(--border)] bg-[var(--surface)]'
                }`}
              >
                Place Hare 🐇
              </button>
            </div>
          </div>
        </GameMakerPanel>
      )}

      {variant === 'quadraphage' && (
        <div className="panel-subtle p-4 flex flex-col items-center gap-2 overflow-x-auto">
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${qSize}, 40px)` }}>
            {Array.from({ length: qSize }, (_, r) =>
              Array.from({ length: qSize }, (_, c) => {
                const isPiece = piecePos.r === r && piecePos.c === c;
                const isEaten = eaten.has(`${r},${c}`);
                const isLegal = !makerOpen && quadLegalMoves.some((m) => m.r === r && m.c === c);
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
                    disabled={!makerOpen && (!isLegal || !!winner)}
                    onClick={() => {
                      if (makerOpen) {
                        if (qTool === 'place-king' && !isEaten) {
                          customStartRef.current = {
                            qSize,
                            angelPower,
                            piecePos: { r, c },
                            eaten: Array.from(eaten),
                          };
                          setPiecePos({ r, c });
                        } else if (qTool === 'toggle-eaten' && !isPiece) {
                          const nxt = new Set(eaten);
                          const k = `${r},${c}`;
                          if (nxt.has(k)) nxt.delete(k);
                          else nxt.add(k);
                          customStartRef.current = {
                            qSize,
                            angelPower,
                            piecePos,
                            eaten: Array.from(nxt),
                          };
                          setEaten(nxt);
                        }
                        return;
                      }
                      playQuad(r, c, true);
                    }}
                    className={`w-10 h-10 rounded border text-sm font-bold flex items-center justify-center transition-colors ${
                      isPiece
                        ? 'bg-blue-600 text-white border-blue-800'
                        : isEaten
                          ? `bg-zinc-800 text-zinc-500 border-zinc-900 ${isJustEaten ? 'animate-ww-cell-chomp' : ''} ${makerOpen ? 'cursor-pointer' : ''}`
                          : isLegal
                            ? isBorder && turn === 'L'
                              ? 'bg-emerald-100 border-emerald-500 dark:bg-emerald-950/60 cursor-pointer'
                              : 'bg-[var(--surface)] border-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer'
                            : makerOpen
                              ? 'bg-[var(--surface)] border-amber-300 hover:border-amber-500 cursor-pointer'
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
        <div className="panel-subtle p-4 flex flex-col items-center gap-2 overflow-x-auto">
          <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${fgSize}, 38px)` }}>
            {Array.from({ length: fgSize }, (_, r) =>
              Array.from({ length: fgSize }, (_, c) => {
                const darkSq = (r + c) % 2 === 1;
                const isFox = fox.r === r && fox.c === c;
                const gIdx = geese.findIndex((g) => g.r === r && g.c === c);
                const legalFox = !makerOpen && turn === 'L' && foxMoves.some((m) => m.r === r && m.c === c);
                const legalGoose =
                  !makerOpen &&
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
                      if (makerOpen) {
                        if (!darkSq) return;
                        if (fgTool === 'place-fox' && gIdx < 0) {
                          customStartRef.current = { fgSize, fox: { r, c }, geese };
                          setFox({ r, c });
                        } else if (fgTool === 'toggle-goose' && !isFox) {
                          const nxtGeese =
                            gIdx >= 0
                              ? geese.length > 1
                                ? geese.filter((_, idx) => idx !== gIdx)
                                : geese
                              : [...geese, { r, c }];
                          customStartRef.current = { fgSize, fox, geese: nxtGeese };
                          setGeese(nxtGeese);
                        }
                        return;
                      }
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
                        playSound('step', { pitch: 1.08 });
                        if (r === fgSize - 1) setWinner('Fox reached the back rank — Fox wins!');
                        else if (foxIsBehindAllGeese({ r, c }, geese))
                          setWinner('Fox slipped behind the Geese — Fox wins!');
                        else if (gooseLegalMoves({ r, c }, geese, fgSize).length === 0)
                          setWinner('Fox wins (Geese have no moves)!');
                        else setTurn('R');
                        if (onMoveMade) onMoveMade({ action: 'fox-move', valid: true, isOptimal: true });
                      } else if (turn === 'R') {
                        if (gIdx >= 0) {
                          playSound('select');
                          setSelPiece(gIdx);
                        } else if (legalGoose && selPiece !== null) {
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
                          playSound('step', { pitch: 0.94 });
                          if (foxLegalMoves(fox, nxt, fgSize).length === 0) {
                            setWinner('Geese win (Fox trapped)!');
                          } else {
                            setTurn('L');
                          }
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
            {hhEdges.map(([u, v], idx) => (
              <line
                key={idx}
                x1={hhNodes[u].x}
                y1={hhNodes[u].y}
                x2={hhNodes[v].x}
                y2={hhNodes[v].y}
                stroke="var(--border)"
                strokeWidth={3}
              />
            ))}
            {hhMove && hhNodes[hhMove.from] && hhNodes[hhMove.to] && (
              <g key={`hh-fx-${hhMove.seq}`} className="pointer-events-none">
                <line
                  x1={hhNodes[hhMove.from].x}
                  y1={hhNodes[hhMove.from].y}
                  x2={hhNodes[hhMove.to].x}
                  y2={hhNodes[hhMove.to].y}
                  stroke={hhMove.color}
                  strokeWidth={4}
                  strokeLinecap="round"
                  pathLength={100}
                  className="animate-ww-draw-stroke"
                />
                <circle
                  cx={hhNodes[hhMove.to].x}
                  cy={hhNodes[hhMove.to].y}
                  r={18}
                  fill="none"
                  stroke={hhMove.color}
                  strokeWidth={2.5}
                  className="animate-ww-node-ripple"
                />
              </g>
            )}
            {hhNodes.map((n) => {
              const hIdx = hounds.indexOf(n.id);
              const isHare = hare === n.id;
              const canMoveHound =
                !makerOpen && turn === 'L' && selHound !== null && houndLegalMovesFor(selHound).includes(n.id);
              const canMoveHare = !makerOpen && turn === 'R' && hareLegalMoves.includes(n.id);
              const isMovedDest = hhMove?.to === n.id;

              return (
                <g
                  key={n.id}
                  onClick={() => {
                    if (makerOpen) {
                      if (hhTool === 'place-hare' && hIdx < 0) {
                        customStartRef.current = { hhMidCols, hounds, hare: n.id };
                        setHare(n.id);
                      } else if (hhTool === 'toggle-hound' && !isHare) {
                        const nxtH =
                          hIdx >= 0
                            ? hounds.length > 1
                              ? hounds.filter((h) => h !== n.id)
                              : hounds
                            : hounds.length < 4
                              ? [...hounds, n.id]
                              : hounds;
                        customStartRef.current = { hhMidCols, hounds: nxtH, hare };
                        setHounds(nxtH);
                      }
                      return;
                    }
                    if (winner) return;
                    if (turn === 'L') {
                      if (hIdx >= 0) {
                        playSound('select');
                        setSelHound(hIdx);
                      } else if (canMoveHound && selHound !== null) {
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
                        playSound('step', { pitch: 0.96 });
                        if (onMoveMade) onMoveMade({ action: 'hound-move', valid: true, isOptimal: true });
                      }
                    } else if (canMoveHare) {
                      moveSeqRef.current += 1;
                      const seq = moveSeqRef.current;
                      if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
                      setHhMove({ from: hare, to: n.id, color: '#dc2626', seq });
                      animTimerRef.current = window.setTimeout(() => setHhMove(null), 500);
                      setHare(n.id);
                      playSound('hop', { pitch: 1.1 });
                      const minCol = Math.min(...hounds.map((h) => hhNodes[h]?.col ?? 0));
                      if ((hhNodes[n.id]?.col ?? 0) <= minCol) setWinner('Hare escaped past the Hounds!');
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
            `Fox parity: Geese win by advancing as an unbroken diagonal phalanx! Keep all geese near the same color parity.`}
          {variant === 'hare-and-hounds' &&
            `Opposition Parity: Sum of node columns (Hounds=${hounds.reduce((a, b) => a + (hhNodes[b]?.col ?? 0), 0)}, Hare=${hhNodes[hare]?.col ?? 0}). Hounds must seize opposition!`}
        </div>
      )}
    </div>
  );
}
