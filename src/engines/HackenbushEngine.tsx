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
import { GameMakerPanel } from '../components/GameMakerPanel';
import { EngineToolbar } from './EngineToolbar';
import { spreadLayout } from './hackenbushLayout';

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
  const [buildColor, setBuildColor] = useState<HackColor>(isGreenOnly ? 'G' : 'B');
  const [makerOpen, setMakerOpen] = useState(false);
  const [groundCount, setGroundCount] = useState(2);
  const [targetEdges, setTargetEdges] = useState(6);
  const [allowCycles, setAllowCycles] = useState(() => game.variant === 'green' || game.variant === 'loopy');
  const [makerTool, setMakerTool] = useState<'add-edge' | 'add-ground' | 'del-edge'>('add-edge');
  const [pendingNodeId, setPendingNodeId] = useState<string | null>(null);
  const [fallingEdges, setFallingEdges] = useState<
    Array<{ edge: HackEdge; isChopped: boolean; key: string }>
  >([]);

  const lastDemoRef = useRef(demoTrigger);
  const fallTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const customStartRef = useRef<{ nodes: HackNode[]; edges: HackEdge[] } | null>(null);

  const loadFromPreset = (p: { nodes: HackNode[]; edges: HackEdge[]; id?: string }) => {
    setNodes(p.nodes);
    setEdges(p.edges);
    setHistory([]);
    setTurn('L');
    setHoverEdgeId(null);
    setFallingEdges([]);
    setPendingNodeId(null);
    if (p.id) setPresetId(p.id);
  };

  useEffect(() => {
    setMakerOpen(false);
    setPendingNodeId(null);
    customStartRef.current = null;
    setBuildColor(isGreenOnly ? 'G' : 'B');
    setAllowCycles(game.variant === 'green' || game.variant === 'loopy');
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
    const nextEdges = isLoopy
      ? edges.filter((e) => e.id !== edgeId)
      : chopHackEdge(nodes, edges, edgeId);
    const nextKept = connectedHackEdges(nodes, nextEdges);
    const finalEdges = nextEdges.filter((e) => nextKept.has(e.id));

    let isOpt = optimalMoveId ? edgeId === optimalMoveId : true;
    if (!isLoopy && edges.length <= 12) {
      if (isGreenOnly) {
        const prevNim = evaluateGreenHackenbush(nodes, edges);
        const postNim = evaluateGreenHackenbush(nodes, finalEdges);
        isOpt = prevNim === 0 || postNim === 0;
      } else if (!isOpt && optimalMoveId) {
        const optEdges = chopHackEdge(nodes, edges, optimalMoveId);
        const optKept = connectedHackEdges(nodes, optEdges);
        const optVal = evaluateHackenbushGraph(
          nodes,
          optEdges.filter((e) => optKept.has(e.id)),
          isChildish,
          500
        );
        const postVal = evaluateHackenbushGraph(nodes, finalEdges, isChildish, 500);
        if (optVal && postVal) {
          const optOut = outcomeClass(optVal);
          const postOut = outcomeClass(postVal);
          const optWins = turn === 'L' ? optOut === 'L' || optOut === 'P' : optOut === 'R' || optOut === 'P';
          const postWins = turn === 'L' ? postOut === 'L' || postOut === 'P' : postOut === 'R' || postOut === 'P';
          isOpt = !optWins || postWins;
        }
      }
    }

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
    if (!vsAI || turn !== 'R' || legalEdgeIds.size === 0 || makerOpen) return;
    const timer = setTimeout(() => {
      const move = findOptimalHackMove(nodes, edges, 'R', isChildish);
      const fallback = Array.from(legalEdgeIds)[0];
      const chosen = move && legalEdgeIds.has(move) ? move : fallback;
      if (chosen) applyChop(chosen, false);
    }, 360);
    return () => clearTimeout(timer);
  }, [turn, vsAI, legalEdgeIds, makerOpen]);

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

  const effectiveColor: HackColor = isGreenOnly
    ? 'G'
    : game.variant === 'blue-red' && buildColor === 'G'
      ? 'B'
      : buildColor;

  const commitCustomGraph = (nextNodes: HackNode[], nextEdges: HackEdge[]) => {
    const cleanNodes = nextNodes.filter(
      (n) => n.grounded || nextEdges.some((e) => e.u === n.id || e.v === n.id)
    );
    setNodes(cleanNodes);
    setEdges(nextEdges);
    setHistory([]);
    setTurn('L');
    setHoverEdgeId(null);
    setFallingEdges([]);
    customStartRef.current = { nodes: cleanNodes, edges: nextEdges };
  };

  const handleRandomizeHack = () => {
    const gCount = Math.max(1, Math.min(4, groundCount));
    const eGoal = Math.max(1, Math.min(14, targetEdges));
    const palette: HackColor[] = isGreenOnly
      ? ['G']
      : game.variant === 'blue-red'
        ? ['B', 'R']
        : ['B', 'R', 'G'];
    const pickColor = () => palette[Math.floor(Math.random() * palette.length)];

    const newNodes: HackNode[] = Array.from({ length: gCount }, (_, i) => ({
      id: `mg-${i + 1}`,
      x: Math.round(70 + ((i + 0.5) / gCount) * 280),
      y: 230,
      grounded: true,
    }));
    const newEdges: HackEdge[] = [];

    if (game.variant === 'flowers') {
      let edgeIdx = 0;
      for (let i = 0; i < gCount && edgeIdx < eGoal; i++) {
        const base = newNodes[i];
        const stemColor: HackColor = Math.random() > 0.5 ? 'B' : 'R';
        const tip: HackNode = { id: `mn-${++edgeIdx}`, x: base.x, y: 145 };
        newNodes.push(tip);
        newEdges.push({ id: `me-${edgeIdx}`, u: base.id, v: tip.id, color: stemColor });
        const petals = Math.min(3, Math.max(1, Math.floor((eGoal - gCount) / gCount) + (i === 0 ? 1 : 0)));
        for (let p = 0; p < petals && edgeIdx < eGoal; p++) {
          const ang = -Math.PI / 2 + (p - (petals - 1) / 2) * 0.72;
          const petal: HackNode = {
            id: `mn-${++edgeIdx}`,
            x: Math.round(tip.x + 56 * Math.cos(ang)),
            y: Math.max(36, Math.round(tip.y + 56 * Math.sin(ang))),
          };
          newNodes.push(petal);
          newEdges.push({ id: `me-${edgeIdx}`, u: tip.id, v: petal.id, color: 'G' });
        }
      }
      commitCustomGraph(spreadLayout(newNodes, newEdges), newEdges);
      return;
    }

    // Grow trees rooted at ground nodes first
    for (let i = 0; i < eGoal; i++) {
      const canCycle = allowCycles && newNodes.length >= 3 && i >= gCount && Math.random() < 0.35;
      if (canCycle) {
        if (isLoopy && Math.random() < 0.35) {
          const targets = newNodes.filter((n) => !n.grounded);
          const pick = targets[Math.floor(Math.random() * targets.length)];
          if (pick) {
            newEdges.push({ id: `me-${i + 1}`, u: pick.id, v: pick.id, color: pickColor() });
            continue;
          }
        }
        const a = newNodes[Math.floor(Math.random() * newNodes.length)];
        const b = newNodes[Math.floor(Math.random() * newNodes.length)];
        if (a && b && a.id !== b.id && !(a.grounded && b.grounded)) {
          newEdges.push({ id: `me-${i + 1}`, u: a.id, v: b.id, color: pickColor() });
          continue;
        }
      }
      const parent =
        i < gCount
          ? newNodes[i]
          : newNodes[Math.floor(Math.random() * newNodes.length)];
      const dx = Math.round((Math.random() - 0.5) * 66);
      const dy = -(34 + Math.round(Math.random() * 26));
      const nextNode: HackNode = {
        id: `mn-${i + 1}`,
        x: Math.max(36, Math.min(384, parent.x + dx)),
        y: Math.max(32, Math.min(200, parent.y + dy)),
      };
      newNodes.push(nextNode);
      newEdges.push({ id: `me-${i + 1}`, u: parent.id, v: nextNode.id, color: pickColor() });
    }

    commitCustomGraph(spreadLayout(newNodes, newEdges), newEdges);
  };

  const handleClearHack = () => {
    const g = Math.max(1, Math.min(4, groundCount));
    const bareGrounds: HackNode[] = Array.from({ length: g }, (_, i) => ({
      id: `mg-${i + 1}`,
      x: Math.round(70 + ((i + 0.5) / g) * 280),
      y: 230,
      grounded: true,
    }));
    setPendingNodeId(null);
    commitCustomGraph(bareGrounds, []);
  };

  const handleSvgClickMaker = (evt: React.MouseEvent<SVGSVGElement>) => {
    if (!makerOpen) return;
    const rect = evt.currentTarget.getBoundingClientRect();
    const sx = Math.round(((evt.clientX - rect.left) / rect.width) * 420);
    const sy = Math.round(((evt.clientY - rect.top) / rect.height) * 265);
    if (makerTool === 'add-ground') {
      const gn: HackNode = {
        id: `mg-${Date.now().toString(36)}`,
        x: Math.max(30, Math.min(390, sx)),
        y: 230,
        grounded: true,
      };
      commitCustomGraph([...nodes, gn], edges);
      setPendingNodeId(gn.id);
      setMakerTool('add-edge');
      return;
    }
    if (makerTool !== 'add-edge') return;
    const clampedY = Math.max(26, Math.min(208, sy));
    const clampedX = Math.max(24, Math.min(396, sx));
    let anchor = pendingNodeId ? nodes.find((n) => n.id === pendingNodeId) : undefined;
    if (!anchor) {
      const groundList = nodes.filter((n) => n.grounded);
      if (groundList.length === 0) return;
      anchor = groundList.reduce((best, g) =>
        Math.abs(g.x - clampedX) < Math.abs(best.x - clampedX) ? g : best
      );
    }
    const newNode: HackNode = {
      id: `mn-${Date.now().toString(36)}`,
      x: clampedX,
      y: clampedY,
    };
    const newEdge: HackEdge = {
      id: `me-${Date.now().toString(36)}`,
      u: anchor.id,
      v: newNode.id,
      color: effectiveColor,
    };
    commitCustomGraph([...nodes, newNode], [...edges, newEdge]);
    setPendingNodeId(newNode.id);
  };

  const handleNodeClickMaker = (n: HackNode, evt: React.MouseEvent) => {
    if (!makerOpen) return;
    evt.stopPropagation();
    if (makerTool !== 'add-edge') return;
    if (!pendingNodeId) {
      setPendingNodeId(n.id);
      return;
    }
    if (pendingNodeId === n.id) {
      if (isLoopy && !n.grounded) {
        const loop: HackEdge = {
          id: `ml-${Date.now().toString(36)}`,
          u: n.id,
          v: n.id,
          color: effectiveColor,
        };
        commitCustomGraph(nodes, [...edges, loop]);
      }
      setPendingNodeId(null);
      return;
    }
    const newEdge: HackEdge = {
      id: `me-${Date.now().toString(36)}`,
      u: pendingNodeId,
      v: n.id,
      color: effectiveColor,
    };
    commitCustomGraph(nodes, [...edges, newEdge]);
    setPendingNodeId(null);
  };

  const handleEdgeClick = (edgeId: string, legal: boolean, evt: React.MouseEvent) => {
    if (makerOpen) {
      evt.stopPropagation();
      if (makerTool === 'del-edge') {
        const remEdges = edges.filter((e) => e.id !== edgeId);
        const keptIds = connectedHackEdges(nodes, remEdges, new Set());
        const filteredEdges = remEdges.filter((e) => keptIds.has(e.id));
        commitCustomGraph(nodes, filteredEdges);
      } else {
        // Cycle color on click in add mode if desired
        const palette: HackColor[] = isGreenOnly
          ? ['G']
          : game.variant === 'blue-red'
            ? ['B', 'R']
            : ['B', 'R', 'G'];
        commitCustomGraph(
          nodes,
          edges.map((e) =>
            e.id === edgeId
              ? { ...e, color: palette[(palette.indexOf(e.color) + 1) % palette.length] }
              : e
          )
        );
      }
      return;
    }
    if (legal) applyChop(edgeId, true);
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
          if (customStartRef.current) {
            loadFromPreset(customStartRef.current);
          } else if (tutorialPreset?.nodes && tutorialPreset?.edges) {
            loadFromPreset({
              nodes: tutorialPreset.nodes as HackNode[],
              edges: tutorialPreset.edges as HackEdge[],
            });
          } else {
            const p = presets.find((x) => x.id === presetId) ?? presets[0];
            loadFromPreset(p);
          }
        }}
        presets={presets.map((p) => ({ id: p.id, label: p.label }))}
        selectedPreset={presetId}
        onSelectPreset={(id) => {
          customStartRef.current = null;
          setMakerOpen(false);
          const p = presets.find((x) => x.id === id) ?? presets[0];
          loadFromPreset(p);
        }}
        makerOpen={makerOpen}
        onToggleMaker={() => {
          setPendingNodeId(null);
          setMakerOpen((v) => !v);
        }}
      />

      {makerOpen && (
        <GameMakerPanel
          title="Hackenbush Graph Builder"
          hint={
            makerTool === 'add-ground'
              ? 'Click along the bottom ground line to add a new ground anchor.'
              : makerTool === 'del-edge'
                ? 'Click any edge to delete it (floating components drop cleanly).'
                : pendingNodeId
                  ? isLoopy
                    ? 'Click another node, empty space for a new edge, or same node for a self-loop.'
                    : 'Click another node to connect, or empty canvas to add a new node + edge.'
                  : 'Click a node (or click directly on the canvas to sprout from nearest ground). Click an edge to cycle color.'
          }
          onRandomize={handleRandomizeHack}
          onClear={handleClearHack}
          onDone={() => {
            setPendingNodeId(null);
            setMakerOpen(false);
          }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1">
              <span className="text-[var(--ink-muted)]">Tool:</span>
              {(
                [
                  { id: 'add-edge', label: 'Draw Edge' },
                  { id: 'add-ground', label: '+ Ground' },
                  { id: 'del-edge', label: 'Delete Edge' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setPendingNodeId(null);
                    setMakerTool(t.id);
                  }}
                  className={`px-2 py-1 rounded border ${
                    makerTool === t.id
                      ? 'bg-[var(--ink)] text-[var(--surface)] border-transparent font-medium'
                      : 'border-[var(--border)] bg-[var(--surface)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            {!isGreenOnly && (
              <div className="flex items-center gap-1">
                <span className="text-[var(--ink-muted)]">Color:</span>
                {(['B', 'R', ...(game.variant !== 'blue-red' ? ['G'] : [])] as HackColor[]).map(
                  (col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setBuildColor(col)}
                      className={`px-2 py-0.5 rounded border font-semibold ${
                        effectiveColor === col
                          ? col === 'B'
                            ? 'bg-blue-600 text-white border-transparent'
                            : col === 'R'
                              ? 'bg-red-600 text-white border-transparent'
                              : 'bg-emerald-600 text-white border-transparent'
                          : 'border-[var(--border)] bg-[var(--surface)]'
                      }`}
                    >
                      {col === 'B' ? 'Blue' : col === 'R' ? 'Red' : 'Green'}
                    </button>
                  )
                )}
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Grounds ({groundCount}):</span>
              <input
                type="range"
                min={1}
                max={4}
                value={groundCount}
                onChange={(e) => setGroundCount(Number(e.target.value))}
                className="w-20"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Edges ({targetEdges}):</span>
              <input
                type="range"
                min={3}
                max={14}
                value={targetEdges}
                onChange={(e) => setTargetEdges(Number(e.target.value))}
                className="w-24"
              />
            </label>
            {game.variant !== 'flowers' && (
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowCycles}
                  onChange={(e) => setAllowCycles(e.target.checked)}
                />
                <span>Allow cycles</span>
              </label>
            )}
          </div>
        </GameMakerPanel>
      )}

      {/* Interactive Grounded SVG Graph */}
      <div className="panel-subtle p-3">
        <svg
          viewBox="0 0 420 265"
          onClick={handleSvgClickMaker}
          className={`w-full max-h-[340px] select-none ${makerOpen ? 'cursor-crosshair' : ''}`}
        >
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
                  onMouseEnter={() => (legal || makerOpen) && setHoverEdgeId(e.id)}
                  onMouseLeave={() => setHoverEdgeId(null)}
                  onClick={(evt) => handleEdgeClick(e.id, legal, evt)}
                  className={makerOpen || legal ? 'cursor-pointer' : 'cursor-not-allowed'}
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
                onMouseEnter={() => (legal || makerOpen) && setHoverEdgeId(e.id)}
                onMouseLeave={() => setHoverEdgeId(null)}
                onClick={(evt) => handleEdgeClick(e.id, legal, evt)}
                className={makerOpen || legal ? 'cursor-pointer' : 'cursor-not-allowed'}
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
            if (!makerOpen && !n.grounded && !hasActiveEdge) return null;
            const isSel = makerOpen && pendingNodeId === n.id;
            return (
              <circle
                key={n.id}
                cx={n.x}
                cy={n.y}
                r={isSel ? 7 : n.grounded ? 5.5 : 4.5}
                fill={isSel ? '#f59e0b' : n.grounded ? 'var(--ink)' : 'var(--surface)'}
                stroke={isSel ? '#b45309' : 'var(--ink)'}
                strokeWidth={2}
                onClick={(evt) => handleNodeClickMaker(n, evt)}
                className={makerOpen ? 'cursor-pointer' : undefined}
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
