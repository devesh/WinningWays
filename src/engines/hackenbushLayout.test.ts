import { describe, expect, test } from 'bun:test';
import { LayoutEdge, LayoutNode, spreadLayout } from './hackenbushLayout';

function mulberry32(seed: number): () => number {
  return () => {
    seed += 0x6d2b79f5;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function minPairDistance(nodes: LayoutNode[]): number {
  let min = Infinity;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      min = Math.min(min, Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y));
    }
  }
  return min;
}

/** Reproduces the engine's unconstrained construction, which can crowd nodes. */
function crowdedTree(seed: number): { nodes: LayoutNode[]; edges: LayoutEdge[] } {
  const rand = mulberry32(seed);
  const nodes: LayoutNode[] = [
    { id: 'g1', x: 105, y: 230, grounded: true },
    { id: 'g2', x: 175, y: 230, grounded: true },
    { id: 'g3', x: 245, y: 230, grounded: true },
    { id: 'g4', x: 315, y: 230, grounded: true },
  ];
  const edges: LayoutEdge[] = [];
  for (let i = 0; i < 14; i++) {
    const parent = nodes[Math.floor(rand() * nodes.length)];
    const dx = Math.round((rand() - 0.5) * 66);
    const dy = -(34 + Math.round(rand() * 26));
    const node: LayoutNode = {
      id: `n${i}`,
      x: clamp(parent.x + dx, 36, 384),
      y: clamp(parent.y + dy, 32, 200),
    };
    nodes.push(node);
    edges.push({ u: parent.id, v: node.id });
  }
  return { nodes, edges };
}

describe('Hackenbush post-construction layout', () => {
  test('spreads a crowded tree so vertices no longer overlap', () => {
    const { nodes, edges } = crowdedTree(7);
    expect(minPairDistance(nodes)).toBeLessThan(30);

    const laid = spreadLayout(nodes, edges, { iterations: 500 });
    expect(laid).toHaveLength(nodes.length);
    expect(new Set(laid.map((n) => n.id)).size).toBe(nodes.length);
    expect(minPairDistance(laid)).toBeGreaterThanOrEqual(30);
  });

  test('keeps grounded vertices pinned to the baseline', () => {
    const { nodes, edges } = crowdedTree(21);
    const laid = spreadLayout(nodes, edges, { iterations: 300 });
    for (const ground of nodes.filter((n) => n.grounded)) {
      const out = laid.find((n) => n.id === ground.id)!;
      expect(out.x).toBe(ground.x);
      expect(out.y).toBe(230);
    }
  });

  test('keeps every vertex inside the drawing bounds', () => {
    const { nodes, edges } = crowdedTree(99);
    const laid = spreadLayout(nodes, edges, { iterations: 300 });
    for (const n of laid) {
      if (n.grounded) {
        expect(n.y).toBe(230);
        continue;
      }
      expect(n.x).toBeGreaterThanOrEqual(36);
      expect(n.x).toBeLessThanOrEqual(384);
      expect(n.y).toBeGreaterThanOrEqual(32);
      expect(n.y).toBeLessThanOrEqual(205);
    }
  });
});
