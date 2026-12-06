import { useEffect, useMemo, useRef, useState } from 'react';
import { GameEngineProps } from '../types/game';
import {
  HackColor,
  HackEdge,
  HackNode,
  chopHackEdge,
  connectedHackEdges,
  evaluateBlueRedString,
  evaluateGreenHackenbush,
  evaluateHackenbushGraph,
  findOptimalHackMove,
} from '../math/specialized';
import { formatDyadic, formatGame, outcomeClass } from '../math/cgt';
import { MathNotation, OutcomeBadge } from '../components/MathNotation';
import { EngineToolbar } from './EngineToolbar';

interface HackPreset {
  id: string;
  label: string;
  nodes: HackNode[];
  edges: HackEdge[];
  loopyNote?: string;
}

const PRESETS_BY_VARIANT: Record<string, HackPreset[]> = {
  'blue-red': [
    {
      id: 'girl',
      label: 'Classic Girl & Stalk (BRB)',
      nodes: [
        { id: 'g1', x: 130, y: 230, grounded: true },
        { id: 'g2', x: 260, y: 230, grounded: true },
        { id: 'a', x: 130, y: 170 },
        { id: 'b', x: 130, y: 115 },
        { id: 'c', x: 130, y: 60 },
        { id: 'd', x: 260, y: 170 },
        { id: 'e', x: 230, y: 115 },
        { id: 'f', x: 290, y: 115 },
        { id: 'h', x: 260, y: 65 },
      ],
      edges: [
        { id: 'e1', u: 'g1', v: 'a', color: 'B' },
        { id: 'e2', u: 'a', v: 'b', color: 'R' },
        { id: 'e3', u: 'b', v: 'c', color: 'B' },
        { id: 'e4', u: 'g2', v: 'd', color: 'R' },
        { id: 'e5', u: 'd', v: 'e', color: 'B' },
        { id: 'e6', u: 'd', v: 'f', color: 'B' },
        { id: 'e7', u: 'e', v: 'h', color: 'R' },
        { id: 'e8', u: 'f', v: 'h', color: 'R' },
      ],
    },
    {
      id: 'bamboo',
      label: 'Half & Quarter Stalks',
      nodes: [
        { id: 'g1', x: 110, y: 230, grounded: true },
        { id: 'g2', x: 210, y: 230, grounded: true },
        { id: 'g3', x: 310, y: 230, grounded: true },
        { id: 'a1', x: 110, y: 155 },
        { id: 'a2', x: 110, y: 80 },
        { id: 'b1', x: 210, y: 165 },
        { id: 'b2', x: 210, y: 105 },
        { id: 'b3', x: 210, y: 50 },
        { id: 'c1', x: 310, y: 155 },
        { id: 'c2', x: 310, y: 80 },
      ],
      edges: [
        { id: 's1', u: 'g1', v: 'a1', color: 'B' },
        { id: 's2', u: 'a1', v: 'a2', color: 'R' },
        { id: 's3', u: 'g2', v: 'b1', color: 'B' },
        { id: 's4', u: 'b1', v: 'b2', color: 'R' },
        { id: 's5', u: 'b2', v: 'b3', color: 'R' },
        { id: 's6', u: 'g3', v: 'c1', color: 'R' },
        { id: 's7', u: 'c1', v: 'c2', color: 'B' },
      ],
    },
    {
      id: 'house',
      label: 'Two Houses',
      nodes: [
        { id: 'g1', x: 100, y: 230, grounded: true },
        { id: 'g2', x: 180, y: 230, grounded: true },
        { id: 'g3', x: 260, y: 230, grounded: true },
        { id: 'g4', x: 340, y: 230, grounded: true },
        { id: 'a', x: 100, y: 145 },
        { id: 'b', x: 180, y: 145 },
        { id: 'c', x: 140, y: 80 },
        { id: 'd', x: 260, y: 145 },
        { id: 'e', x: 340, y: 145 },
        { id: 'f', x: 300, y: 80 },
      ],
      edges: [
        { id: 'h1', u: 'g1', v: 'a', color: 'B' },
        { id: 'h2', u: 'g2', v: 'b', color: 'B' },
        { id: 'h3', u: 'a', v: 'b', color: 'R' },
        { id: 'h4', u: 'a', v: 'c', color: 'R' },
        { id: 'h5', u: 'b', v: 'c', color: 'R' },
        { id: 'h6', u: 'g3', v: 'd', color: 'R' },
        { id: 'h7', u: 'g4', v: 'e', color: 'B' },
        { id: 'h8', u: 'd', v: 'e', color: 'B' },
        { id: 'h9', u: 'd', v: 'f', color: 'R' },
        { id: 'h10', u: 'e', v: 'f', color: 'B' },
      ],
    },
  ],
  childish: [
    {
      id: 'childish-arch',
      label: 'Childish Arch & Tree',
      nodes: [
        { id: 'g1', x: 110, y: 230, grounded: true },
        { id: 'g2', x: 210, y: 230, grounded: true },
        { id: 'g3', x: 310, y: 230, grounded: true },
        { id: 'a', x: 110, y: 145 },
        { id: 'b', x: 210, y: 145 },
        { id: 'c', x: 160, y: 80 },
        { id: 'd', x: 310, y: 160 },
        { id: 'e', x: 310, y: 90 },
      ],
      edges: [
        { id: 'c1', u: 'g1', v: 'a', color: 'B' },
        { id: 'c2', u: 'g2', v: 'b', color: 'R' },
        { id: 'c3', u: 'a', v: 'c', color: 'R' },
        { id: 'c4', u: 'b', v: 'c', color: 'B' },
        { id: 'c5', u: 'g3', v: 'd', color: 'B' },
        { id: 'c6', u: 'd', v: 'e', color: 'R' },
      ],
    },
  ],
  green: [
    {
      id: 'trees',
      label: 'Three Green Trees',
      nodes: [
        { id: 'g1', x: 90, y: 230, grounded: true },
        { id: 'g2', x: 210, y: 230, grounded: true },
        { id: 'g3', x: 330, y: 230, grounded: true },
        { id: 'a1', x: 90, y: 155 },
        { id: 'a2', x: 65, y: 85 },
        { id: 'a3', x: 115, y: 85 },
        { id: 'b1', x: 210, y: 165 },
        { id: 'b2', x: 210, y: 105 },
        { id: 'b3', x: 210, y: 50 },
        { id: 'c1', x: 330, y: 155 },
        { id: 'c2', x: 295, y: 100 },
        { id: 'c3', x: 365, y: 100 },
      ],
      edges: [
        { id: 'e1', u: 'g1', v: 'a1', color: 'G' },
        { id: 'e2', u: 'a1', v: 'a2', color: 'G' },
        { id: 'e3', u: 'a1', v: 'a3', color: 'G' },
        { id: 'e4', u: 'g2', v: 'b1', color: 'G' },
        { id: 'e5', u: 'b1', v: 'b2', color: 'G' },
        { id: 'e6', u: 'b2', v: 'b3', color: 'G' },
        { id: 'e7', u: 'g3', v: 'c1', color: 'G' },
        { id: 'e8', u: 'c1', v: 'c2', color: 'G' },
        { id: 'e9', u: 'c1', v: 'c3', color: 'G' },
        { id: 'e10', u: 'c2', v: 'c3', color: 'G' },
      ],
    },
    {
      id: 'fusion-cycles',
      label: 'Odd & Even Cycles (Fusion)',
      nodes: [
        { id: 'g1', x: 120, y: 230, grounded: true },
        { id: 'g2', x: 300, y: 230, grounded: true },
        { id: 't1', x: 90, y: 135 },
        { id: 't2', x: 150, y: 135 },
        { id: 's1', x: 265, y: 160 },
        { id: 's2', x: 300, y: 95 },
        { id: 's3', x: 335, y: 160 },
      ],
      edges: [
        { id: 'f1', u: 'g1', v: 't1', color: 'G' },
        { id: 'f2', u: 't1', v: 't2', color: 'G' },
        { id: 'f3', u: 't2', v: 'g1', color: 'G' },
        { id: 'f4', u: 'g2', v: 's1', color: 'G' },
        { id: 'f5', u: 's1', v: 's2', color: 'G' },
        { id: 'f6', u: 's2', v: 's3', color: 'G' },
        { id: 'f7', u: 's3', v: 'g2', color: 'G' },
      ],
    },
  ],
  hotchpotch: [
    {
      id: 'jungle',
      label: 'Hotchpotch Jungle',
      nodes: [
        { id: 'g1', x: 110, y: 230, grounded: true },
        { id: 'g2', x: 220, y: 230, grounded: true },
        { id: 'g3', x: 325, y: 230, grounded: true },
        { id: 'a', x: 110, y: 150 },
        { id: 'b', x: 110, y: 80 },
        { id: 'c', x: 220, y: 155 },
        { id: 'd', x: 190, y: 90 },
        { id: 'e', x: 250, y: 90 },
        { id: 'f', x: 325, y: 150 },
        { id: 'h', x: 325, y: 80 },
      ],
      edges: [
        { id: 'j1', u: 'g1', v: 'a', color: 'B' },
        { id: 'j2', u: 'a', v: 'b', color: 'G' },
        { id: 'j3', u: 'g2', v: 'c', color: 'G' },
        { id: 'j4', u: 'c', v: 'd', color: 'B' },
        { id: 'j5', u: 'c', v: 'e', color: 'R' },
        { id: 'j6', u: 'g3', v: 'f', color: 'R' },
        { id: 'j7', u: 'f', v: 'h', color: 'G' },
      ],
    },
  ],
  flowers: [
    {
      id: 'garden',
      label: 'Blue & Red Flowers',
      nodes: [
        { id: 'g1', x: 130, y: 230, grounded: true },
        { id: 'g2', x: 290, y: 230, grounded: true },
        { id: 's1', x: 130, y: 145 },
        { id: 'p1', x: 90, y: 90 },
        { id: 'p2', x: 130, y: 70 },
        { id: 'p3', x: 170, y: 90 },
        { id: 's2', x: 290, y: 145 },
        { id: 'q1', x: 255, y: 85 },
        { id: 'q2', x: 325, y: 85 },
      ],
      edges: [
        { id: 'fl1', u: 'g1', v: 's1', color: 'B' },
        { id: 'fl2', u: 's1', v: 'p1', color: 'G' },
        { id: 'fl3', u: 's1', v: 'p2', color: 'G' },
        { id: 'fl4', u: 's1', v: 'p3', color: 'G' },
        { id: 'fl5', u: 'g2', v: 's2', color: 'R' },
        { id: 'fl6', u: 's2', v: 'q1', color: 'G' },
        { id: 'fl7', u: 's2', v: 'q2', color: 'G' },
      ],
    },
  ],
  'all-small': [
    {
      id: 'up-vs-star',
      label: 'Flower (↑) vs Tiny',
      nodes: [
        { id: 'g1', x: 115, y: 230, grounded: true },
        { id: 'g2', x: 215, y: 230, grounded: true },
        { id: 'g3', x: 315, y: 230, grounded: true },
        { id: 'a', x: 115, y: 150 },
        { id: 'b', x: 115, y: 80 },
        { id: 'c', x: 215, y: 150 },
        { id: 'd', x: 215, y: 80 },
        { id: 'e', x: 315, y: 145 },
      ],
      edges: [
        { id: 'as1', u: 'g1', v: 'a', color: 'B' },
        { id: 'as2', u: 'a', v: 'b', color: 'G' },
        { id: 'as3', u: 'g2', v: 'c', color: 'B' },
        { id: 'as4', u: 'c', v: 'd', color: 'G' },
        { id: 'as5', u: 'g3', v: 'e', color: 'R' },
        { id: 'as6', u: 'g3', v: 'e', color: 'G' },
      ],
    },
  ],
  loopy: [
    {
      id: 'loopy-stalk',
      label: 'Loopy Carousel (on / over)',
      nodes: [
        { id: 'g1', x: 140, y: 230, grounded: true },
        { id: 'g2', x: 280, y: 230, grounded: true },
        { id: 'a', x: 140, y: 140 },
        { id: 'b', x: 140, y: 75 },
        { id: 'c', x: 280, y: 155 },
        { id: 'd', x: 280, y: 85 },
      ],
      edges: [
        { id: 'lp1', u: 'g1', v: 'a', color: 'B' },
        { id: 'lp2', u: 'a', v: 'a', color: 'R' },
        { id: 'lp3', u: 'a', v: 'b', color: 'B' },
        { id: 'lp4', u: 'g2', v: 'c', color: 'G' },
        { id: 'lp5', u: 'c', v: 'd', color: 'R' },
      ],
      loopyNote: 'In Loopy Hackenbush, self-loops represent repeating moves yielding infinite/loopy values like over, on, and off!',
    },
  ],
};

export function HackenbushEngine({
  game,
  tutorialPreset,
  showAnalysis,
  onMoveMade,
  demoTrigger = 0,
}: GameEngineProps) {
  const presets = PRESETS_BY_VARIANT[game.variant] ?? PRESETS_BY_VARIANT['blue-red'];
  const isGreenOnly = game.variant === 'green';
  const isChildish = game.variant === 'childish';
  const isLoopy = game.variant === 'loopy';

  const [presetId, setPresetId] = useState(presets[0].id);
  const [nodes, setNodes] = useState<HackNode[]>(presets[0].nodes);
  const [edges, setEdges] = useState<HackEdge[]>(presets[0].edges);
  const [history, setHistory] = useState<Array<{ edges: HackEdge[]; turn: 'L' | 'R' }>>([]);
  const [turn, setTurn] = useState<'L' | 'R'>('L');
  const [vsAI, setVsAI] = useState(true);
  const [hoverEdgeId, setHoverEdgeId] = useState<string | null>(null);
  const [buildColor, setBuildColor] = useState<HackColor>('B');
  const [fallingEdges, setFallingEdges] = useState<
    Array<{ edge: HackEdge; isChopped: boolean; key: string }>
  >([]);

  const lastDemoRef = useRef(demoTrigger);
  const fallTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadFromPreset = (p: { nodes: HackNode[]; edges: HackEdge[]; id?: string }) => {
    setNodes(p.nodes);
    setEdges(p.edges);
    setHistory([]);
    setTurn('L');
    setHoverEdgeId(null);
    setFallingEdges([]);
    if (p.id) setPresetId(p.id);
  };

  useEffect(() => {
    if (tutorialPreset?.nodes && tutorialPreset?.edges) {
      loadFromPreset({
        nodes: tutorialPreset.nodes as HackNode[],
        edges: tutorialPreset.edges as HackEdge[],
      });
    } else if (typeof tutorialPreset?.presetId === 'string') {
      const found = presets.find((x) => x.id === tutorialPreset.presetId) ?? presets[0];
      loadFromPreset(found);
    } else {
      loadFromPreset(presets[0]);
    }
  }, [game.id, tutorialPreset]);

  const legalEdgeIds = useMemo(() => {
    const out = new Set<string>();
    for (const e of edges) {
      if (!isGreenOnly) {
        if (turn === 'L' && e.color === 'R') continue;
        if (turn === 'R' && e.color === 'B') continue;
      }
      if (isChildish) {
        const after = connectedHackEdges(nodes, edges, new Set([e.id]));
        if (after.size < edges.length - 1) continue;
      }
      out.add(e.id);
    }
    return out;
  }, [edges, nodes, turn, isGreenOnly, isChildish]);

  // Compute edges that would drop when hovering an edge
  const doomedOnHover = useMemo(() => {
    if (!hoverEdgeId) return new Set<string>();
    const kept = connectedHackEdges(nodes, edges, new Set([hoverEdgeId]));
    const doomed = new Set<string>();
    for (const e of edges) {
      if (!kept.has(e.id)) doomed.add(e.id);
    }
    return doomed;
  }, [hoverEdgeId, nodes, edges]);

  const optimalMoveId = useMemo(
    () => (isLoopy ? null : findOptimalHackMove(nodes, edges, turn, isChildish)),
    [nodes, edges, turn, isChildish, isLoopy]
  );

  const applyChop = (edgeId: string, byUser: boolean) => {
    if (!legalEdgeIds.has(edgeId)) return;
    const isOpt = optimalMoveId ? edgeId === optimalMoveId : true;
    const nextEdges = isLoopy
      ? edges.filter((e) => e.id !== edgeId)
      : chopHackEdge(nodes, edges, edgeId);
    const nextKept = connectedHackEdges(nodes, nextEdges);
    const finalEdges = nextEdges.filter((e) => nextKept.has(e.id));
    const finalIds = new Set(finalEdges.map((e) => e.id));
    const dropped = edges
      .filter((e) => !finalIds.has(e.id))
      .map((edge) => ({ edge, isChopped: edge.id === edgeId, key: `${edge.id}-${Date.now()}` }));

    if (fallTimerRef.current) clearTimeout(fallTimerRef.current);
    setFallingEdges(dropped);
    fallTimerRef.current = setTimeout(() => setFallingEdges([]), 480);

    setHistory((h) => [...h, { edges, turn }]);
    setEdges(finalEdges);
    const nextTurn = turn === 'L' ? 'R' : 'L';
    setTurn(nextTurn);
    setHoverEdgeId(null);

    if (byUser && onMoveMade) {
      onMoveMade({
        action: finalEdges.length === 0 ? 'win' : 'chop',
        valid: true,
        isOptimal: isOpt,
        summary: `Chopped edge ${edgeId}`,
      });
    }
  };

  // AI auto-response
  useEffect(() => {
    if (!vsAI || turn !== 'R' || legalEdgeIds.size === 0) return;
    const timer = setTimeout(() => {
      const move = findOptimalHackMove(nodes, edges, 'R', isChildish);
      const fallback = Array.from(legalEdgeIds)[0];
      const chosen = move && legalEdgeIds.has(move) ? move : fallback;
      if (chosen) applyChop(chosen, false);
    }, 360);
    return () => clearTimeout(timer);
  }, [turn, vsAI, legalEdgeIds]);

  // Tutorial demo trigger
  useEffect(() => {
    if (demoTrigger > lastDemoRef.current) {
      lastDemoRef.current = demoTrigger;
      const move = optimalMoveId ?? Array.from(legalEdgeIds)[0];
      if (move) applyChop(move, true);
    }
  }, [demoTrigger]);

  const analysisInfo = useMemo(() => {
    if (isGreenOnly) {
      const gVal = evaluateGreenHackenbush(nodes, edges);
      return {
        label: gVal === 0 ? '0' : gVal === 1 ? '*' : `*${gVal}`,
        outcome: (gVal === 0 ? 'P' : 'N') as 'P' | 'N',
        note: `Green Hackenbush nimber by Colon & Fusion Principles: *${gVal}`,
      };
    }
    if (isLoopy) {
      return {
        label: 'Loopy Graph',
        outcome: 'N' as const,
        note: 'Self-loops allow repeated moves: analyze via sidling (on/off/over) in Ch. 11.',
      };
    }
    // Check if single Blue-Red stalk
    if (
      nodes.filter((n) => n.grounded).length === 1 &&
      edges.every((e) => e.color !== 'G')
    ) {
      const hasBranch = nodes.some(
        (n) => !n.grounded && edges.filter((e) => e.u === n.id || e.v === n.id).length > 2
      );
      if (!hasBranch) {
        // Order bottom to top
        const colors: ('B' | 'R')[] = [];
        const visited = new Set<string>();
        let cur = nodes.find((n) => n.grounded)?.id;
        while (cur) {
          const nxtEdge = edges.find((e) => !visited.has(e.id) && (e.u === cur || e.v === cur));
          if (!nxtEdge) break;
          visited.add(nxtEdge.id);
          colors.push(nxtEdge.color === 'B' ? 'B' : 'R');
          cur = nxtEdge.u === cur ? nxtEdge.v : nxtEdge.u;
        }
        if (colors.length === edges.length) {
          const br = evaluateBlueRedString(colors);
          const vStr = formatDyadic(br.value);
          return {
            label: vStr,
            outcome: (br.value.num > 0 ? 'L' : br.value.num < 0 ? 'R' : 'P') as 'L' | 'R' | 'P',
            note: br.steps.join(' → '),
          };
        }
      }
    }
    const gVal = evaluateHackenbushGraph(nodes, edges, isChildish, 900);
    if (!gVal) {
      return {
        label: `${edges.length} edges`,
        outcome: 'N' as const,
        note: 'Graph larger than fast exact canonical threshold; chop edges to simplify!',
      };
    }
    return {
      label: formatGame(gVal),
      outcome: outcomeClass(gVal),
      note: isChildish
        ? 'Childish constraint active: chopping an edge may not disconnect other edges.'
        : 'Exact Conway canonical value computed from remaining grounded subgraphs.',
    };
  }, [nodes, edges, isGreenOnly, isChildish, isLoopy]);

  const gameOver = legalEdgeIds.size === 0;
  const winnerText = gameOver
    ? `${turn === 'L' ? (isGreenOnly ? 'Player 2' : 'Right (Red)') : isGreenOnly ? 'Player 1' : 'Left (Blue)'} wins (no legal chops left)!`
    : null;

  const addStalkEdge = () => {
    const ground = nodes.find((n) => n.grounded);
    if (!ground) return;
    // Find topmost non-grounded node connected to ground or add new node
    const topY = Math.min(...nodes.map((n) => n.y));
    const newId = `custom-${Date.now()}`;
    const anchor = nodes.reduce((a, b) => (b.y < a.y ? b : a), ground);
    const newNode: HackNode = {
      id: newId,
      x: anchor.x + (Math.random() > 0.5 ? 18 : -18),
      y: Math.max(30, topY - 40),
    };
    const colorToUse = isGreenOnly ? 'G' : buildColor;
    setNodes((ns) => [...ns, newNode]);
    setEdges((es) => [
      ...es,
      { id: `ce-${Date.now()}`, u: anchor.id, v: newId, color: colorToUse },
    ]);
  };

  return (
    <div className="panel-card p-4 sm:p-5 space-y-4">
      <EngineToolbar
        turnLabel={
          isGreenOnly
            ? `Turn: Player ${turn === 'L' ? '1' : '2'} (Green impartial)`
            : `Turn: ${turn === 'L' ? 'Left (Blue / Green)' : 'Right (Red / Green)'}`
        }
        turnColorClass={
          isGreenOnly
            ? 'text-emerald-600 dark:text-emerald-400'
            : turn === 'L'
              ? 'text-[var(--left)]'
              : 'text-[var(--right)]'
        }
        winnerText={winnerText}
        vsAI={vsAI}
        onToggleAI={() => setVsAI((v) => !v)}
        onUndo={() => {
          const prev = history[history.length - 1];
          if (!prev) return;
          setEdges(prev.edges);
          setTurn(prev.turn);
          setHistory((h) => h.slice(0, -1));
        }}
        canUndo={history.length > 0}
        onReset={() => {
          const p = presets.find((x) => x.id === presetId) ?? presets[0];
          loadFromPreset(p);
        }}
        presets={presets.map((p) => ({ id: p.id, label: p.label }))}
        selectedPreset={presetId}
        onSelectPreset={(id) => {
          const p = presets.find((x) => x.id === id) ?? presets[0];
          loadFromPreset(p);
        }}
        extraControls={
          <div className="flex items-center gap-1.5 ml-auto">
            {!isGreenOnly && (
              <select
                value={buildColor}
                onChange={(e) => setBuildColor(e.target.value as HackColor)}
                className="text-xs px-2 py-1 rounded border border-[var(--border)] bg-[var(--surface-alt)]"
              >
                <option value="B">Blue</option>
                <option value="R">Red</option>
                {game.variant !== 'blue-red' && <option value="G">Green</option>}
              </select>
            )}
            <button type="button" onClick={addStalkEdge} className="btn-secondary text-xs px-2 py-1">
              + Add Edge
            </button>
          </div>
        }
      />

      {/* Interactive Grounded SVG Graph */}
      <div className="panel-subtle p-3">
        <svg viewBox="0 0 420 265" className="w-full max-h-[340px] select-none">
          {/* Ground line */}
          <line
            x1={20}
            y1={230}
            x2={400}
            y2={230}
            stroke="var(--ink)"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.45}
          />
          <text x={24} y={248} className="fill-[var(--ink-muted)] text-[10px] font-mono">
            GROUND (disconnected edges fall!)
          </text>

          {/* Edges */}
          {edges.map((e, idx) => {
            const nu = nodes.find((n) => n.id === e.u);
            const nv = nodes.find((n) => n.id === e.v);
            if (!nu || !nv) return null;
            const legal = legalEdgeIds.has(e.id);
            const isDoomed = doomedOnHover.has(e.id);
            const isOpt = showAnalysis && optimalMoveId === e.id;
            const strokeColor =
              e.color === 'B' ? '#2563eb' : e.color === 'R' ? '#dc2626' : '#059669';

            // Self-loop rendering
            if (nu.id === nv.id) {
              return (
                <g
                  key={e.id}
                  onMouseEnter={() => legal && setHoverEdgeId(e.id)}
                  onMouseLeave={() => setHoverEdgeId(null)}
                  onClick={() => legal && applyChop(e.id, true)}
                  className={legal ? 'cursor-pointer' : 'cursor-not-allowed'}
                >
                  <circle
                    cx={nu.x + 24}
                    cy={nu.y}
                    r={22}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={isDoomed ? 7 : 5}
                    opacity={isDoomed ? 0.35 : legal ? 0.95 : 0.45}
                    strokeDasharray={isOpt ? '5 3' : undefined}
                  />
                </g>
              );
            }

            // Slight curve offset for parallel edges
            const parallel = edges.filter(
              (o) =>
                (o.u === e.u && o.v === e.v) || (o.u === e.v && o.v === e.u)
            );
            const pIdx = parallel.indexOf(e);
            const offset = parallel.length > 1 ? (pIdx - 0.5) * 28 : 0;
            const mx = (nu.x + nv.x) / 2 + offset;
            const my = (nu.y + nv.y) / 2;
            const dPath = `M ${nu.x} ${nu.y} Q ${mx} ${my} ${nv.x} ${nv.y}`;

            return (
              <g
                key={e.id}
                onMouseEnter={() => legal && setHoverEdgeId(e.id)}
                onMouseLeave={() => setHoverEdgeId(null)}
                onClick={() => legal && applyChop(e.id, true)}
                className={legal ? 'cursor-pointer' : 'cursor-not-allowed'}
              >
                {/* Invisible wider hit target */}
                <path d={dPath} fill="none" stroke="transparent" strokeWidth={18} />
                {isOpt && (
                  <path
                    d={dPath}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth={11}
                    strokeLinecap="round"
                    opacity={0.45}
                  />
                )}
                <path
                  d={dPath}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={hoverEdgeId === e.id ? 7 : 5}
                  strokeLinecap="round"
                  opacity={isDoomed ? 0.3 : legal ? 0.95 : 0.4}
                  strokeDasharray={isDoomed && hoverEdgeId !== e.id ? '4 4' : undefined}
                />
                {showAnalysis && (
                  <text
                    x={mx + (idx % 2 === 0 ? -10 : 8)}
                    y={my}
                    className="fill-[var(--ink-muted)] text-[9px] font-mono pointer-events-none"
                  >
                    {e.color}
                  </text>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {nodes.map((n) => {
            const hasActiveEdge = edges.some((e) => e.u === n.id || e.v === n.id);
            if (!n.grounded && !hasActiveEdge) return null;
            return (
              <circle
                key={n.id}
                cx={n.x}
                cy={n.y}
                r={n.grounded ? 5.5 : 4.5}
                fill={n.grounded ? 'var(--ink)' : 'var(--surface)'}
                stroke="var(--ink)"
                strokeWidth={2}
              />
            );
          })}

          {/* Chopped & Disconnected Falling Edges Overlay */}
          {fallingEdges.map(({ edge: e, isChopped, key }) => {
            const nu = nodes.find((n) => n.id === e.u);
            const nv = nodes.find((n) => n.id === e.v);
            if (!nu || !nv) return null;
            const strokeColor =
              e.color === 'B' ? '#2563eb' : e.color === 'R' ? '#dc2626' : '#059669';
            if (nu.id === nv.id) {
              return (
                <circle
                  key={key}
                  cx={nu.x + 24}
                  cy={nu.y}
                  r={22}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={5}
                  className={
                    isChopped
                      ? 'animate-ww-chop-flash pointer-events-none'
                      : 'animate-ww-fall-away pointer-events-none'
                  }
                />
              );
            }
            const mx = (nu.x + nv.x) / 2;
            const my = (nu.y + nv.y) / 2;
            const dPath = `M ${nu.x} ${nu.y} Q ${mx} ${my} ${nv.x} ${nv.y}`;
            return (
              <g
                key={key}
                className={
                  isChopped
                    ? 'animate-ww-chop-flash pointer-events-none'
                    : 'animate-ww-fall-away pointer-events-none'
                }
              >
                <path
                  d={dPath}
                  fill="none"
                  stroke={isChopped ? '#f59e0b' : strokeColor}
                  strokeWidth={5}
                  strokeLinecap="round"
                />
                {isChopped && (
                  <line
                    x1={mx - 11}
                    y1={my - 8}
                    x2={mx + 11}
                    y2={my + 8}
                    stroke="#ffffff"
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                )}
              </g>
            );
          })}
        </svg>
        <div className="text-[11px] text-[var(--ink-muted)] flex flex-wrap justify-between gap-2 pt-1">
          <span>
            Click any highlighted edge of your color to chop it.
            {isChildish ? ' (Childish rule: no floating pieces allowed!)' : ''}
          </span>
          {hoverEdgeId && doomedOnHover.size > 1 && (
            <span className="text-amber-600 dark:text-amber-400 font-medium">
              Chopping disconnects {doomedOnHover.size - 1} upper edge(s)!
            </span>
          )}
        </div>
      </div>

      {/* Live CGT Analysis HUD */}
      {showAnalysis && (
        <div className="panel-subtle p-3.5 space-y-2 border-l-4 border-l-amber-500">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-mono flex items-center gap-2">
              <span className="font-semibold">Value G =</span>
              <MathNotation expr={analysisInfo.label} className="text-sm" />
            </div>
            <OutcomeBadge outcome={analysisInfo.outcome} />
          </div>
          <p className="text-xs text-[var(--ink-muted)] font-mono">{analysisInfo.note}</p>
          {optimalMoveId && (
            <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">
              Optimal move highlighted in gold glow on the graph.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
