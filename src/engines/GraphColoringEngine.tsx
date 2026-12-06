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
import { EngineToolbar } from './EngineToolbar';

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
  const lastDemoRef = useRef(demoTrigger);

  const loadGraph = (p: GraphPreset, initColors?: Array<'L' | 'R' | null>) => {
    setPresetId(p.id);
    setPreset(p);
    setColors(initColors ? [...initColors] : Array(p.nodes.length).fill(null));
    setTurn('L');
    setHistory([]);
    setLastColored(null);
  };

  useEffect(() => {
    const pid = tutorialPreset?.presetId as string | undefined;
    const p = GRAPH_PRESETS.find((x) => x.id === pid) ?? GRAPH_PRESETS[0];
    loadGraph(p, tutorialPreset?.colors as Array<'L' | 'R' | null> | undefined);
  }, [game.id, tutorialPreset]);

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

  // Exact CGT value for graphs <= 7 nodes
  const cgtValue = useMemo(() => {
    if (preset.nodes.length > 7) return null;
    const memo = new Map<string, ShortGame>();
    const solve = (c: Array<'L' | 'R' | null>): ShortGame => {
      const k = c.map((x) => x ?? '.').join('');
      const cached = memo.get(k);
      if (cached) return cached;
      const L: ShortGame[] = [];
      const R: ShortGame[] = [];
      for (let i = 0; i < c.length; i++) {
        if (isLegalNode(i, 'L', c)) {
          const nc = [...c];
          nc[i] = 'L';
          L.push(solve(nc));
        }
        if (isLegalNode(i, 'R', c)) {
          const nc = [...c];
          nc[i] = 'R';
          R.push(solve(nc));
        }
      }
      const res = canonicalize({ L, R });
      memo.set(k, res);
      return res;
    };
    return solve(colors);
  }, [preset, colors, isCol]);

  const thermograph = useMemo(() => (cgtValue ? computeThermograph(cgtValue) : null), [cgtValue]);

  const claimNode = (nodeId: number, byUser: boolean) => {
    if (!legalNodes.includes(nodeId)) return;
    const next = [...colors];
    next[nodeId] = turn;
    setHistory((h) => [...h, { colors, turn }]);
    setColors(next);
    setLastColored((prev) => ({ nodeId, color: turn, seq: (prev?.seq ?? 0) + 1 }));
    const nextTurn = turn === 'L' ? 'R' : 'L';
    setTurn(nextTurn);

    const anyNext = preset.nodes.some((n) => isLegalNode(n.id, nextTurn, next));
    if (byUser && onMoveMade) {
      onMoveMade({
        action: anyNext ? 'color' : 'win',
        valid: true,
        isOptimal: true,
        summary: `Colored ${preset.nodes[nodeId].name} ${turn === 'L' ? 'Blue' : 'Red'}`,
      });
    }
  };

  useEffect(() => {
    if (!vsAI || turn !== 'R' || legalNodes.length === 0) return;
    const timer = setTimeout(() => {
      claimNode(legalNodes[0], false);
    }, 360);
    return () => clearTimeout(timer);
  }, [turn, vsAI, legalNodes]);

  useEffect(() => {
    if (demoTrigger > lastDemoRef.current) {
      lastDemoRef.current = demoTrigger;
      if (legalNodes.length > 0) claimNode(legalNodes[0], true);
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
        onReset={() => loadGraph(preset)}
        presets={GRAPH_PRESETS.map((p) => ({ id: p.id, label: p.label }))}
        selectedPreset={presetId}
        onSelectPreset={(id) => {
          const p = GRAPH_PRESETS.find((x) => x.id === id) ?? GRAPH_PRESETS[0];
          loadGraph(p);
        }}
      />

      <div className="panel-subtle p-3">
        <svg viewBox="0 0 420 240" className="w-full max-h-[300px] select-none">
          {preset.edges.map(([u, v], idx) => {
            const nu = preset.nodes[u];
            const nv = preset.nodes[v];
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
            return (
              <g
                key={n.id}
                onClick={() => legal && claimNode(n.id, true)}
                className={legal ? 'cursor-pointer' : 'cursor-not-allowed'}
              >
                {isRecent && lastColored && (
                  <circle
                    key={`rip-${lastColored.seq}`}
                    cx={n.x}
                    cy={n.y}
                    r={24}
                    fill="none"
                    stroke={lastColored.color === 'L' ? '#2563eb' : '#dc2626'}
                    className="animate-ww-node-ripple pointer-events-none"
                  />
                )}
                <circle
                  key={isRecent && lastColored ? `node-${lastColored.seq}` : `node-static-${n.id}`}
                  cx={n.x}
                  cy={n.y}
                  r={24}
                  fill={
                    c === 'L'
                      ? '#2563eb'
                      : c === 'R'
                        ? '#dc2626'
                        : legal
                          ? 'var(--surface)'
                          : 'var(--surface-alt)'
                  }
                  stroke={legal ? 'var(--gold)' : 'var(--border)'}
                  strokeWidth={legal ? 3 : 2}
                  opacity={c === null && !legal ? 0.45 : 1}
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
