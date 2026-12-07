import { useEffect, useMemo, useRef, useState } from 'react';
import { GameEngineProps } from '../types/game';
import {
  ShortGame,
  canonicalize,
  computeThermograph,
  formatGame,
  outcomeClass,
} from '../math/cgt';
import { MathNotation, OutcomeBadge } from '../components/MathNotation';
import { ThermographSvg } from '../components/ThermographSvg';
import { GameMakerPanel } from '../components/GameMakerPanel';
import { EngineToolbar } from './EngineToolbar';
import { playSound } from '../audio/soundEngine';
import { useMakerUndo } from '../hooks/useMakerUndo';

interface GraphPreset {
  id: string;
  label: string;
  nodes: Array<{ id: number; x: number; y: number; name: string }>;
  edges: Array<[number, number]>;
}

const GRAPH_PRESETS: GraphPreset[] = [
  {
    id: 'path4',
    label: 'Path of 4 Regions',
    nodes: [
      { id: 0, x: 75, y: 120, name: 'A' },
      { id: 1, x: 165, y: 120, name: 'B' },
      { id: 2, x: 255, y: 120, name: 'C' },
      { id: 3, x: 345, y: 120, name: 'D' },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
    ],
  },
  {
    id: 'star5',
    label: '5-Node Star Pasture',
    nodes: [
      { id: 0, x: 210, y: 120, name: 'Hub' },
      { id: 1, x: 120, y: 55, name: 'NW' },
      { id: 2, x: 300, y: 55, name: 'NE' },
      { id: 3, x: 120, y: 185, name: 'SW' },
      { id: 4, x: 300, y: 185, name: 'SE' },
    ],
    edges: [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
    ],
  },
  {
    id: 'map6',
    label: '6-Region Map (Diamond)',
    nodes: [
      { id: 0, x: 90, y: 120, name: 'W' },
      { id: 1, x: 180, y: 55, name: 'NW' },
      { id: 2, x: 180, y: 185, name: 'SW' },
      { id: 3, x: 260, y: 120, name: 'Mid' },
      { id: 4, x: 335, y: 65, name: 'NE' },
      { id: 5, x: 335, y: 175, name: 'SE' },
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 2],
      [1, 3],
      [2, 3],
      [3, 4],
      [3, 5],
      [4, 5],
    ],
  },
];

export function GraphColoringEngine({
  game,
  tutorialPreset,
  showAnalysis,
  onMoveMade,
  demoTrigger = 0,
}: GameEngineProps) {
  const isCol = game.variant === 'col';
  const [presetId, setPresetId] = useState(GRAPH_PRESETS[0].id);
  const [preset, setPreset] = useState<GraphPreset>(GRAPH_PRESETS[0]);
  const [colors, setColors] = useState<Array<'L' | 'R' | null>>(
    Array(GRAPH_PRESETS[0].nodes.length).fill(null)
  );
  const [turn, setTurn] = useState<'L' | 'R'>('L');
  const [vsAI, setVsAI] = useState(true);
  const [history, setHistory] = useState<Array<{ colors: Array<'L' | 'R' | null>; turn: 'L' | 'R' }>>([]);
  const [lastColored, setLastColored] = useState<{
    nodeId: number;
    color: 'L' | 'R';
    seq: number;
  } | null>(null);
  const [makerOpen, setMakerOpen] = useState(false);
  const [nodeCount, setNodeCount] = useState(6);
  const [edgeDensity, setEdgeDensity] = useState<'sparse' | 'medium' | 'dense'>('medium');
  const [preColored, setPreColored] = useState(0);
  const [makerTool, setMakerTool] = useState<'add-node' | 'toggle-edge' | 'cycle-color' | 'del-node'>('toggle-edge');
  const [pendingEdgeNode, setPendingEdgeNode] = useState<number | null>(null);
  const lastDemoRef = useRef(demoTrigger);
  const customStartRef = useRef<{ graph: GraphPreset; colors: Array<'L' | 'R' | null> } | null>(null);

  const loadGraph = (p: GraphPreset, initColors?: Array<'L' | 'R' | null>) => {
    setPresetId(p.id);
    setPreset(p);
    setColors(initColors ? [...initColors] : Array(p.nodes.length).fill(null));
    setTurn('L');
    setHistory([]);
    setLastColored(null);
    setPendingEdgeNode(null);
  };

  useEffect(() => {
    setMakerOpen(false);
    setPendingEdgeNode(null);
    customStartRef.current = null;
    const pid = tutorialPreset?.presetId as string | undefined;
    const p = GRAPH_PRESETS.find((x) => x.id === pid) ?? GRAPH_PRESETS[0];
    loadGraph(p, tutorialPreset?.colors as Array<'L' | 'R' | null> | undefined);
  }, [game.id, tutorialPreset]);

  const makerUndo = useMakerUndo<{
    graph: GraphPreset;
    colors: Array<'L' | 'R' | null>;
    customStart: { graph: GraphPreset; colors: Array<'L' | 'R' | null> } | null;
  }>({
    active: makerOpen,
    resetKey: game.id,
    snapshotKey: makerOpen
      ? JSON.stringify({ nodes: preset.nodes, edges: preset.edges, colors })
      : '',
    getSnapshot: () => ({
      graph: {
        id: preset.id,
        label: preset.label,
        nodes: preset.nodes.map((n) => ({ ...n })),
        edges: preset.edges.map(([u, v]) => [u, v] as [number, number]),
      },
      colors: [...colors],
      customStart: customStartRef.current
        ? {
            graph: {
              id: customStartRef.current.graph.id,
              label: customStartRef.current.graph.label,
              nodes: customStartRef.current.graph.nodes.map((n) => ({ ...n })),
              edges: customStartRef.current.graph.edges.map(([u, v]) => [u, v] as [number, number]),
            },
            colors: [...customStartRef.current.colors],
          }
        : null,
    }),
    applySnapshot: (snap) => {
      customStartRef.current = snap.customStart
        ? {
            graph: {
              id: snap.customStart.graph.id,
              label: snap.customStart.graph.label,
              nodes: snap.customStart.graph.nodes.map((n) => ({ ...n })),
              edges: snap.customStart.graph.edges.map(([u, v]) => [u, v] as [number, number]),
            },
            colors: [...snap.customStart.colors],
          }
        : null;
      loadGraph(
        {
          id: snap.graph.id,
          label: snap.graph.label,
          nodes: snap.graph.nodes.map((n) => ({ ...n })),
          edges: snap.graph.edges.map(([u, v]) => [u, v] as [number, number]),
        },
        [...snap.colors]
      );
    },
  });

  const isLegalNode = (nodeId: number, player: 'L' | 'R', curColors: Array<'L' | 'R' | null>) => {
    if (curColors[nodeId] !== null) return false;
    const forbiddenNeighbor = isCol ? player : player === 'L' ? 'R' : 'L';
    for (const [u, v] of preset.edges) {
      if (u === nodeId && curColors[v] === forbiddenNeighbor) return false;
      if (v === nodeId && curColors[u] === forbiddenNeighbor) return false;
    }
    return true;
  };

  const legalNodes = useMemo(
    () => preset.nodes.filter((n) => isLegalNode(n.id, turn, colors)).map((n) => n.id),
    [preset, turn, colors, isCol]
  );

  // Exact memoized CGT value solver for graphs <= 7 nodes
  const solveSmallGraph = (c: Array<'L' | 'R' | null>, memo = new Map<string, ShortGame>()): ShortGame => {
    const k = c.map((x) => x ?? '.').join('');
    const cached = memo.get(k);
    if (cached) return cached;
    const L: ShortGame[] = [];
    const R: ShortGame[] = [];
    for (let i = 0; i < c.length; i++) {
      if (isLegalNode(i, 'L', c)) {
        const nc = [...c];
        nc[i] = 'L';
        L.push(solveSmallGraph(nc, memo));
      }
      if (isLegalNode(i, 'R', c)) {
        const nc = [...c];
        nc[i] = 'R';
        R.push(solveSmallGraph(nc, memo));
      }
    }
    const res = canonicalize({ L, R });
    memo.set(k, res);
    return res;
  };

  const cgtValue = useMemo(() => {
    if (preset.nodes.length > 7) return null;
    return solveSmallGraph(colors);
  }, [preset, colors, isCol]);

  const thermograph = useMemo(() => (cgtValue ? computeThermograph(cgtValue) : null), [cgtValue]);

  const claimNode = (nodeId: number, byUser: boolean) => {
    if (!legalNodes.includes(nodeId)) return;
    const next = [...colors];
    next[nodeId] = turn;
    let isOpt = true;
    if (byUser && preset.nodes.length <= 7) {
      const memo = new Map<string, ShortGame>();
      const isWinningForPlayer = (oc: 'L' | 'R' | 'N' | 'P') =>
        turn === 'L' ? oc === 'L' || oc === 'P' : oc === 'R' || oc === 'P';
      const anyWin = legalNodes.some((nid) => {
        const tc = [...colors];
        tc[nid] = turn;
        return isWinningForPlayer(outcomeClass(solveSmallGraph(tc, memo)));
      });
      if (anyWin) {
        isOpt = isWinningForPlayer(outcomeClass(solveSmallGraph(next, memo)));
      }
    }
    setHistory((h) => [...h, { colors, turn }]);
    setColors(next);
    setLastColored((prev) => ({ nodeId, color: turn, seq: (prev?.seq ?? 0) + 1 }));
    playSound('color', { actor: byUser ? 'user' : 'ai', pitch: turn === 'L' ? 1.08 : 0.92 });
    const nextTurn = turn === 'L' ? 'R' : 'L';
    setTurn(nextTurn);

    const anyNext = preset.nodes.some((n) => isLegalNode(n.id, nextTurn, next));
    if (byUser && onMoveMade) {
      onMoveMade({
        action: anyNext ? 'color' : 'win',
        valid: true,
        isOptimal: isOpt,
        summary: `Colored ${preset.nodes[nodeId].name} ${turn === 'L' ? 'Blue' : 'Red'}`,
      });
    }
  };

  useEffect(() => {
    if (!vsAI || turn !== 'R' || legalNodes.length === 0 || makerOpen) return;
    const timer = setTimeout(() => {
      if (preset.nodes.length <= 7) {
        const memo = new Map<string, ShortGame>();
        const winId = legalNodes.find((nid) => {
          const tc = [...colors];
          tc[nid] = 'R';
          const oc = outcomeClass(solveSmallGraph(tc, memo));
          return oc === 'R' || oc === 'P';
        });
        claimNode(winId ?? legalNodes[0], false);
      } else {
        claimNode(legalNodes[0], false);
      }
    }, 360);
    return () => clearTimeout(timer);
  }, [turn, vsAI, legalNodes, makerOpen, preset, colors, isCol]);

  useEffect(() => {
    if (demoTrigger > lastDemoRef.current) {
      lastDemoRef.current = demoTrigger;
      if (legalNodes.length > 0) {
        if (preset.nodes.length <= 7) {
          const memo = new Map<string, ShortGame>();
          const winId = legalNodes.find((nid) => {
            const tc = [...colors];
            tc[nid] = turn;
            const oc = outcomeClass(solveSmallGraph(tc, memo));
            return turn === 'L' ? oc === 'L' || oc === 'P' : oc === 'R' || oc === 'P';
          });
          claimNode(winId ?? legalNodes[0], true);
        } else {
          claimNode(legalNodes[0], true);
        }
      }
    }
  }, [demoTrigger]);

  const winnerText =
    legalNodes.length === 0
      ? `${turn === 'L' ? 'Right (Red)' : 'Left (Blue)'} wins (no unblocked regions left)!`
      : null;

  return (
    <div className="panel-card p-4 sm:p-5 space-y-4">
      <EngineToolbar
        turnLabel={`Turn: ${turn === 'L' ? 'Left (Blue)' : 'Right (Red)'} — ${
          isCol ? 'avoid same-color neighbors' : 'avoid opposing-color neighbors'
        }`}
        turnColorClass={turn === 'L' ? 'text-[var(--left)]' : 'text-[var(--right)]'}
        winnerText={winnerText}
        vsAI={vsAI}
        onToggleAI={() => setVsAI((v) => !v)}
        onUndo={() => {
          const prev = history[history.length - 1];
          if (!prev) return;
          setColors(prev.colors);
          setTurn(prev.turn);
          setHistory((h) => h.slice(0, -1));
        }}
        canUndo={history.length > 0}
        onReset={() => {
          if (customStartRef.current) {
            loadGraph(customStartRef.current.graph, customStartRef.current.colors);
          } else {
            loadGraph(preset);
          }
        }}
        presets={GRAPH_PRESETS.map((p) => ({ id: p.id, label: p.label }))}
        selectedPreset={presetId}
        onSelectPreset={(id) => {
          customStartRef.current = null;
          setMakerOpen(false);
          const p = GRAPH_PRESETS.find((x) => x.id === id) ?? GRAPH_PRESETS[0];
          loadGraph(p);
        }}
        makerOpen={makerOpen}
        onToggleMaker={() => {
          setPendingEdgeNode(null);
          setMakerOpen((v) => !v);
        }}
      />

      {makerOpen && (
        <GameMakerPanel
          title={`${isCol ? 'Col' : 'Snort'} Graph Builder`}
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          hint={
            makerTool === 'add-node'
              ? 'Click any empty space on the canvas to place a new node (max 14).'
              : makerTool === 'toggle-edge'
                ? pendingEdgeNode !== null
                  ? `Click a second node to add/remove an edge from ${preset.nodes[pendingEdgeNode]?.name ?? '?'}.`
                  : 'Click one node then another to toggle an edge between them.'
                : makerTool === 'cycle-color'
                  ? 'Click any node to cycle its initial color (Blank → Left → Right → Blank).'
                  : 'Click any node to delete it and its incident edges.'
          }
          onRandomize={() => {
            const n = Math.max(3, Math.min(12, nodeCount));
            const nodes = Array.from({ length: n }, (_, i) => {
              const ang = (2 * Math.PI * i) / n - Math.PI / 2;
              const rx = n >= 9 ? 148 : 126;
              const ry = n >= 9 ? 86 : 78;
              return {
                id: i,
                x: Math.round(210 + rx * Math.cos(ang)),
                y: Math.round(120 + ry * Math.sin(ang)),
                name: String.fromCharCode(65 + i),
              };
            });
            const edges: Array<[number, number]> = [];
            const hasEdge = (u: number, v: number) =>
              edges.some(([a, b]) => (a === u && b === v) || (a === v && b === u));
            // Random spanning tree
            for (let i = 1; i < n; i++) {
              const parent = Math.floor(Math.random() * i);
              edges.push([parent, i]);
            }
            const extraProb = edgeDensity === 'sparse' ? 0.08 : edgeDensity === 'medium' ? 0.25 : 0.45;
            for (let i = 0; i < n; i++) {
              for (let j = i + 1; j < n; j++) {
                if (!hasEdge(i, j) && Math.random() < extraProb) {
                  edges.push([i, j]);
                }
              }
            }
            const initCols: Array<'L' | 'R' | null> = Array(n).fill(null);
            const shuffled = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5);
            let placed = 0;
            for (const nid of shuffled) {
              if (placed >= preColored) break;
              const cand: 'L' | 'R' = placed % 2 === 0 ? 'L' : 'R';
              const forbidden = isCol ? cand : cand === 'L' ? 'R' : 'L';
              const conflict = edges.some(
                ([u, v]) => (u === nid && initCols[v] === forbidden) || (v === nid && initCols[u] === forbidden)
              );
              if (!conflict) {
                initCols[nid] = cand;
                placed++;
              }
            }
            const customGraph: GraphPreset = { id: 'custom', label: `Custom (${n} nodes)`, nodes, edges };
            customStartRef.current = { graph: customGraph, colors: initCols };
            loadGraph(customGraph, initCols);
          }}
          onClear={() => {
            const cleared: GraphPreset = { id: 'custom', label: 'Custom Empty', nodes: preset.nodes, edges: [] };
            const blank = Array(preset.nodes.length).fill(null) as Array<'L' | 'R' | null>;
            customStartRef.current = { graph: cleared, colors: blank };
            loadGraph(cleared, blank);
          }}
          onDone={() => {
            setPendingEdgeNode(null);
            setMakerOpen(false);
          }}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[var(--ink-muted)]">Tool:</span>
            {(
              [
                { id: 'toggle-edge', label: 'Toggle Edge' },
                { id: 'add-node', label: '+ Node' },
                { id: 'cycle-color', label: 'Cycle Color' },
                { id: 'del-node', label: 'Delete Node' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setPendingEdgeNode(null);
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
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Nodes ({nodeCount}):</span>
              <input
                type="range"
                min={3}
                max={12}
                value={nodeCount}
                onChange={(e) => setNodeCount(Number(e.target.value))}
                className="w-24"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Density:</span>
              <select
                value={edgeDensity}
                onChange={(e) => setEdgeDensity(e.target.value as 'sparse' | 'medium' | 'dense')}
                className="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--surface)]"
              >
                <option value="sparse">Sparse</option>
                <option value="medium">Medium</option>
                <option value="dense">Dense</option>
              </select>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Pre-colored ({preColored}):</span>
              <input
                type="range"
                min={0}
                max={3}
                value={preColored}
                onChange={(e) => setPreColored(Number(e.target.value))}
                className="w-20"
              />
            </label>
          </div>
        </GameMakerPanel>
      )}

      <div className="panel-subtle p-3">
        <svg
          viewBox="0 0 420 240"
          onClick={(evt) => {
            if (!makerOpen || makerTool !== 'add-node' || preset.nodes.length >= 14) return;
            const rect = evt.currentTarget.getBoundingClientRect();
            const sx = Math.max(26, Math.min(394, Math.round(((evt.clientX - rect.left) / rect.width) * 420)));
            const sy = Math.max(26, Math.min(214, Math.round(((evt.clientY - rect.top) / rect.height) * 240)));
            const newIdx = preset.nodes.length;
            const nextGraph: GraphPreset = {
              id: 'custom',
              label: `Custom (${newIdx + 1} nodes)`,
              nodes: [...preset.nodes, { id: newIdx, x: sx, y: sy, name: String.fromCharCode(65 + newIdx) }],
              edges: preset.edges,
            };
            const nextCols = [...colors, null];
            customStartRef.current = { graph: nextGraph, colors: nextCols };
            loadGraph(nextGraph, nextCols);
          }}
          className={`w-full max-h-[300px] select-none ${makerOpen && makerTool === 'add-node' ? 'cursor-crosshair' : ''}`}
        >
          {preset.edges.map(([u, v], idx) => {
            const nu = preset.nodes[u];
            const nv = preset.nodes[v];
            if (!nu || !nv) return null;
            return (
              <line
                key={idx}
                x1={nu.x}
                y1={nu.y}
                x2={nv.x}
                y2={nv.y}
                stroke="var(--border)"
                strokeWidth={3}
              />
            );
          })}
          {preset.nodes.map((n) => {
            const c = colors[n.id];
            const legal = legalNodes.includes(n.id);
            const isRecent = lastColored?.nodeId === n.id;
            const isPendingEdge = makerOpen && pendingEdgeNode === n.id;
            const radius = preset.nodes.length > 9 ? 18 : 24;
            return (
              <g
                key={n.id}
                onClick={(evt) => {
                  if (makerOpen) {
                    evt.stopPropagation();
                    if (makerTool === 'toggle-edge') {
                      if (pendingEdgeNode === null) {
                        setPendingEdgeNode(n.id);
                      } else if (pendingEdgeNode === n.id) {
                        setPendingEdgeNode(null);
                      } else {
                        const a = Math.min(pendingEdgeNode, n.id);
                        const b = Math.max(pendingEdgeNode, n.id);
                        const exists = preset.edges.some(
                          ([u, v]) => (u === a && v === b) || (u === b && v === a)
                        );
                        const nextEdges = exists
                          ? preset.edges.filter(([u, v]) => !((u === a && v === b) || (u === b && v === a)))
                          : [...preset.edges, [a, b] as [number, number]];
                        const nextGraph: GraphPreset = { ...preset, id: 'custom', edges: nextEdges };
                        customStartRef.current = { graph: nextGraph, colors };
                        loadGraph(nextGraph, colors);
                      }
                    } else if (makerTool === 'cycle-color') {
                      const nextCol: 'L' | 'R' | null = c === null ? 'L' : c === 'L' ? 'R' : null;
                      const nextCols = colors.map((v, idx) => (idx === n.id ? nextCol : v));
                      customStartRef.current = { graph: preset, colors: nextCols };
                      loadGraph(preset, nextCols);
                    } else if (makerTool === 'del-node' && preset.nodes.length > 2) {
                      const kept = preset.nodes.filter((x) => x.id !== n.id);
                      const idMap = new Map<number, number>();
                      const reindexedNodes = kept.map((node, idx) => {
                        idMap.set(node.id, idx);
                        return { ...node, id: idx, name: String.fromCharCode(65 + idx) };
                      });
                      const nextEdges = preset.edges
                        .filter(([u, v]) => idMap.has(u) && idMap.has(v))
                        .map(([u, v]) => [idMap.get(u)!, idMap.get(v)!] as [number, number]);
                      const nextCols = kept.map((node) => colors[node.id]);
                      const nextGraph: GraphPreset = {
                        id: 'custom',
                        label: `Custom (${reindexedNodes.length} nodes)`,
                        nodes: reindexedNodes,
                        edges: nextEdges,
                      };
                      customStartRef.current = { graph: nextGraph, colors: nextCols };
                      loadGraph(nextGraph, nextCols);
                    }
                    return;
                  }
                  if (legal) claimNode(n.id, true);
                }}
                className={makerOpen || legal ? 'cursor-pointer' : 'cursor-not-allowed'}
              >
                {isRecent && lastColored && (
                  <circle
                    key={`rip-${lastColored.seq}`}
                    cx={n.x}
                    cy={n.y}
                    r={radius}
                    fill="none"
                    stroke={lastColored.color === 'L' ? '#2563eb' : '#dc2626'}
                    className="animate-ww-node-ripple pointer-events-none"
                  />
                )}
                <circle
                  key={isRecent && lastColored ? `node-${lastColored.seq}` : `node-static-${n.id}`}
                  cx={n.x}
                  cy={n.y}
                  r={radius}
                  fill={
                    c === 'L'
                      ? '#2563eb'
                      : c === 'R'
                        ? '#dc2626'
                        : legal
                          ? 'var(--surface)'
                          : 'var(--surface-alt)'
                  }
                  stroke={isPendingEdge ? '#f59e0b' : legal ? 'var(--gold)' : 'var(--border)'}
                  strokeWidth={isPendingEdge ? 4 : legal ? 3 : 2}
                  opacity={c === null && !legal && !makerOpen ? 0.45 : 1}
                  className={isRecent ? 'animate-ww-node-bloom' : ''}
                  style={{ transition: 'fill 180ms ease, opacity 180ms ease' }}
                />
                <text
                  x={n.x}
                  y={n.y + 4}
                  textAnchor="middle"
                  className={`text-xs font-bold ${c ? 'fill-white' : 'fill-[var(--ink)]'}`}
                >
                  {n.name}
                </text>
              </g>
            );
          })}
        </svg>
        <p className="text-[11px] text-[var(--ink-muted)] text-center">
          {isCol
            ? 'Col Rule: Adjacent nodes may NOT have the SAME color.'
            : 'Snort Rule: Adjacent nodes may NOT have OPPOSITE colors (bulls & cows hate each other!).'}
        </p>
      </div>

      {showAnalysis && cgtValue && (
        <div className="space-y-3">
          <div className="panel-subtle p-3.5 border-l-4 border-l-amber-500 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-mono flex items-center gap-2">
              <span className="font-semibold">Canonical Value =</span>
              <MathNotation expr={formatGame(cgtValue)} />
            </div>
            <OutcomeBadge outcome={outcomeClass(cgtValue)} />
          </div>
          {!isCol && thermograph && (
            <ThermographSvg thermo={thermograph} title={formatGame(cgtValue)} height={180} />
          )}
        </div>
      )}
    </div>
  );
}
