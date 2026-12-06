export interface LayoutPoint {
  x: number;
  y: number;
}

export interface LayoutNode extends LayoutPoint {
  id: string;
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

/** Minimum comfortable distance between two drawn vertices. */
export const HACK_MIN_NODE_DISTANCE = 34;

const DEFAULT_BOUNDS: LayoutBounds = { minX: 36, maxX: 384, minY: 32, maxY: 205 };

function clamp(value: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, value));
}

/** Shortest distance from a point to a line segment. */
export function pointSegmentDistance(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - ax, py - ay);
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1);
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/**
 * Picks a position for a new child of `parent` that stays far from existing
 * vertices and existing edges. Candidates fan out upward from the parent and
 * the best-scoring one wins, so generated trees stay readable instead of
 * stacking nodes on top of each other.
 */
export function chooseChildPosition(
  parent: LayoutNode,
  nodes: LayoutNode[],
  edges: LayoutEdge[],
  rand: () => number = Math.random,
  bounds: LayoutBounds = DEFAULT_BOUNDS
): LayoutPoint {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  let best: LayoutPoint = {
    x: clamp(parent.x, bounds.minX, bounds.maxX),
    y: clamp(parent.y - 50, bounds.minY, bounds.maxY),
  };
  let bestScore = -Infinity;

  for (const radius of [44, 56, 68, 80, 92, 104]) {
    for (let a = 0; a < 25; a++) {
      const angle = -Math.PI + (a / 24) * Math.PI;
      const x = clamp(Math.round(parent.x + Math.cos(angle) * radius), bounds.minX, bounds.maxX);
      const y = clamp(Math.round(parent.y + Math.sin(angle) * radius), bounds.minY, bounds.maxY);
      if (x === parent.x && y === parent.y) continue;

      let minNode = Infinity;
      for (const node of nodes) {
        minNode = Math.min(minNode, Math.hypot(x - node.x, y - node.y));
      }

      let minEdge = Infinity;
      for (const edge of edges) {
        const u = byId.get(edge.u);
        const v = byId.get(edge.v);
        if (!u || !v) continue;
        minEdge = Math.min(minEdge, pointSegmentDistance(x, y, u.x, u.y, v.x, v.y));
      }

      let minNodeOnNewEdge = Infinity;
      for (const node of nodes) {
        if (node.id === parent.id) continue;
        minNodeOnNewEdge = Math.min(
          minNodeOnNewEdge,
          pointSegmentDistance(node.x, node.y, parent.x, parent.y, x, y)
        );
      }

      const score =
        Math.min(minNode, minEdge * 1.2, minNodeOnNewEdge * 1.2) + rand() * 0.01;
      if (score > bestScore) {
        bestScore = score;
        best = { x, y };
      }
      if (bestScore >= HACK_MIN_NODE_DISTANCE * 1.5) return best;
    }
  }

  return best;
}

/**
 * Whether a proposed edge between two existing nodes crosses an unrelated
 * vertex or duplicates an existing connection.
 */
export function isEdgePlacementClear(
  a: LayoutNode,
  b: LayoutNode,
  nodes: LayoutNode[],
  edges: LayoutEdge[],
  clearance = 14
): boolean {
  const duplicate = edges.some(
    (e) => (e.u === a.id && e.v === b.id) || (e.u === b.id && e.v === a.id)
  );
  if (duplicate) return false;
  return nodes.every(
    (n) =>
      n.id === a.id ||
      n.id === b.id ||
      pointSegmentDistance(n.x, n.y, a.x, a.y, b.x, b.y) >= clearance
  );
}
