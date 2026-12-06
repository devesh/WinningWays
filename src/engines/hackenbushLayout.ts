export interface LayoutPoint {
  x: number;
  y: number;
}

export interface LayoutNode extends LayoutPoint {
  id: string;
  grounded?: boolean;
}

export interface LayoutEdge {
  u: string;
  v: string;
}

export interface LayoutBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface SpreadOptions {
  /** Preferred minimum distance between two vertices. */
  minDistance?: number;
  /** Preferred edge length. */
  edgeLength?: number;
  iterations?: number;
  bounds?: LayoutBounds;
  /** Fixed y coordinate for grounded vertices. */
  groundY?: number;
}

const DEFAULT_BOUNDS: LayoutBounds = { minX: 36, maxX: 384, minY: 32, maxY: 205 };

function clamp(value: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, value));
}

/**
 * Relaxes a constructed graph so vertices stop overlapping. Grounded vertices
 * stay pinned to the baseline; every other vertex is pushed apart by pairwise
 * repulsion while edges act as weak springs that keep connected vertices from
 * drifting away. Runs after construction, so the graph itself is untouched.
 */
export function spreadLayout(
  nodes: LayoutNode[],
  edges: LayoutEdge[],
  options: SpreadOptions = {}
): LayoutNode[] {
  const minDistance = options.minDistance ?? 42;
  const edgeLength = options.edgeLength ?? 60;
  const iterations = options.iterations ?? 320;
  const bounds = options.bounds ?? DEFAULT_BOUNDS;
  const groundY = options.groundY ?? 230;

  const pos = nodes.map((n) => ({ ...n }));
  const byId = new Map(pos.map((n) => [n.id, n]));
  const pinned = new Map(
    pos.filter((n) => n.grounded).map((n) => [n.id, { x: n.x, y: groundY }] as const)
  );

  for (const n of pos) {
    if (pinned.has(n.id)) {
      n.x = pinned.get(n.id)!.x;
      n.y = groundY;
    }
  }

  for (let iter = 0; iter < iterations; iter++) {
    const cooling = 1 - iter / iterations;
    const disp = new Map(pos.map((n) => [n.id, { x: 0, y: 0 }]));
    const add = (id: string, dx: number, dy: number) => {
      const d = disp.get(id);
      if (d) {
        d.x += dx;
        d.y += dy;
      }
    };

    // Pairwise repulsion: overlapping vertices push each other apart.
    for (let i = 0; i < pos.length; i++) {
      for (let j = i + 1; j < pos.length; j++) {
        const a = pos[i];
        const b = pos[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let d = Math.hypot(dx, dy);
        if (d < 0.001) {
          dx = i % 2 === 0 ? 1 : -1;
          dy = j % 2 === 0 ? 1 : -1;
          d = Math.hypot(dx, dy);
        }
        if (d >= minDistance) continue;
        const push = ((minDistance - d) / d) * 0.5;
        const aFixed = pinned.has(a.id);
        const bFixed = pinned.has(b.id);
        if (!aFixed) {
          add(a.id, -dx * push, -dy * push);
        }
        if (!bFixed) {
          add(b.id, dx * push, dy * push);
        }
        if (aFixed && !bFixed) add(b.id, -dx * push, -dy * push);
        if (bFixed && !aFixed) add(a.id, dx * push, dy * push);
      }
    }

    // Edge springs: pull long edges in, gently push very short ones apart.
    for (const e of edges) {
      if (e.u === e.v) continue;
      const a = byId.get(e.u);
      const b = byId.get(e.v);
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 0.001;
      const force = (d - edgeLength) * 0.02;
      const ux = dx / d;
      const uy = dy / d;
      const aFixed = pinned.has(a.id);
      const bFixed = pinned.has(b.id);
      if (!aFixed) add(a.id, ux * force, uy * force);
      if (!bFixed) add(b.id, -ux * force, -uy * force);
    }

    for (const n of pos) {
      if (pinned.has(n.id)) continue;
      const d = disp.get(n.id)!;
      n.x = clamp(n.x + d.x * cooling, bounds.minX, bounds.maxX);
      n.y = clamp(n.y + d.y * cooling, bounds.minY, bounds.maxY);
    }
  }

  return pos.map((n) => ({
    ...n,
    x: Math.round(n.x),
    y: Math.round(n.y),
  }));
}
