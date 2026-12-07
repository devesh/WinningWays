import { describe, expect, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SomaIsoView, somaProject } from './SomaIsoView';
import { ChineseRingsView } from './ChineseRingsView';

const emptyGrid = () =>
  Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => Array<string | null>(3).fill(null)));

describe('Soma 3D view', () => {
  test('isometric projection separates neighbouring cells', () => {
    expect(somaProject(0, 0)).toEqual({ px: 0, py: 0 });
    expect(somaProject(1, 0)).toEqual({ px: 24, py: 12 });
    expect(somaProject(0, 1)).toEqual({ px: -24, py: 12 });
    expect(somaProject(1, 1)).toEqual({ px: 0, py: 24 });
  });

  test('renders all three layers with piece colors', () => {
    const grid = emptyGrid();
    grid[0][0][0] = 'V';
    const html = renderToStaticMarkup(
      createElement(SomaIsoView, {
        grid,
        pieceColors: { V: '#ef4444' },
        canPlaceAt: () => true,
        onCellClick: () => {},
      })
    );
    expect(html).toContain('Layer 1 (bottom)');
    expect(html).toContain('Layer 2 (middle)');
    expect(html).toContain('Layer 3 (top)');
    expect(html).toContain('#ef4444');
    expect(html).toContain('aria-label="Remove Soma piece V"');
  });
});

describe('Chinese Rings physical view', () => {
  test('marks legal rings as free and illegal rings as locked', () => {
    const html = renderToStaticMarkup(
      createElement(ChineseRingsView, {
        rings: [true, false, true, false],
        canToggle: (idx: number) => idx === 0,
        onToggle: () => {},
      })
    );
    expect(html).toContain('FREE');
    expect(html).toContain('LOCKED');
    expect(html).toContain('Ring 1 is ON');
    expect(html).toContain('Ring 2 is OFF');
  });

  test('renders every supported ring count', () => {
    for (let n = 3; n <= 8; n++) {
      const html = renderToStaticMarkup(
        createElement(ChineseRingsView, {
          rings: Array.from({ length: n }, (_, i) => i % 2 === 0),
          canToggle: () => true,
          onToggle: () => {},
        })
      );
      expect(html).toContain(`Ring ${n} is`);
    }
  });
});
