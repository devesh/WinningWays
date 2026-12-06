import { describe, expect, test } from 'bun:test';
import {
  LayoutEdge,
  LayoutNode,
  chooseChildPosition,
  isEdgePlacementClear,
  pointSegmentDistance,
} from './hackenbushLayout';

function mulberry32(seed: number): () => number {
  return () => {
    seed += 0x6d2b79f5;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('Hackenbush random layout', () => {
  test('point-to-segment distance handles endpoints and the middle', () => {
    expect(pointSegmentDistance(0, 0, 0, 0, 10, 0)).toBe(0);
    expect(pointSegmentDistance(5, 3, 0, 0, 10, 0)).toBe(3);
    expect(pointSegmentDistance(-2, 0, 0, 0, 10, 0)).toBe(2);
  });

  test('generated nodes keep their distance over a full random tree', () => {
    const rand = mulberry32(1234);
    const nodes: LayoutNode[] = [
      { id: 'g1', x: 105, y: 230 },
      { id: 'g2', x: 175, y: 230 },
      { id: 'g3', x: 245, y: 230 },
      { id: 'g4', x: 315, y: 230 },
    ];
    const edges: LayoutEdge[] = [];

    for (let i = 0; i < 14; i++) {
      const parent = nodes[Math.floor(rand() * nodes.length)];
      const pos = chooseChildPosition(parent, nodes, edges, rand);
      const nearest = Math.min(...nodes.map((n) => Math.hypot(pos.x - n.x, pos.y - n.y)));
      expect(nearest).toBeGreaterThanOrEqual(28);
      const node: LayoutNode = { id: `n${i}`, ...pos };
      nodes.push(node);
      edges.push({ u: parent.id, v: node.id });
    }
  });

  test('candidate edges are rejected when they duplicate or cross a node', () => {
    const nodes: LayoutNode[] = [
      { id: 'a', x: 0, y: 0 },
      { id: 'b', x: 20, y: 0 },
      { id: 'c', x: 10, y: 0 },
    ];
    expect(isEdgePlacementClear(nodes[0], nodes[1], nodes, [])).toBe(false);
    expect(isEdgePlacementClear(nodes[0], nodes[1], nodes, [{ u: 'a', v: 'b' }])).toBe(false);
    const clearNodes: LayoutNode[] = [nodes[0], nodes[1], { id: 'c', x: 10, y: 50 }];
    expect(isEdgePlacementClear(clearNodes[0], clearNodes[1], clearNodes, [])).toBe(true);
  });
});
