import { describe, expect, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SomaIsoView, somaProject } from './SomaIsoView';
import { ChineseRingsView } from './ChineseRingsView';
import {
  SPINOUT_DIAL_RADIUS,
  SPINOUT_DIAL_SPACING,
  SpinoutView,
  spinoutDialNumber,
  spinoutDialX,
} from './SpinoutView';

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

describe('Spinout representation of Chinese Rings', () => {
  test('ring 1 is the leftmost dial and numbers increase left-to-right', () => {
    expect(spinoutDialX(0, 7)).toBeLessThan(spinoutDialX(6, 7));
    expect(spinoutDialX(6, 7) - spinoutDialX(0, 7)).toBe(6 * SPINOUT_DIAL_SPACING);
    expect(spinoutDialNumber(0, 7)).toBe(1);
    expect(spinoutDialNumber(6, 7)).toBe(7);
    expect(spinoutDialNumber(0, 7)).toBeLessThan(spinoutDialNumber(6, 7));
  });

  test('cutout circles overlap the dial but do not swallow it', () => {
    // Adjacent dials sit exactly at the centres of the same-radius cutouts.
    expect(SPINOUT_DIAL_SPACING).toBeLessThan(2 * SPINOUT_DIAL_RADIUS);
    expect(SPINOUT_DIAL_SPACING).toBeGreaterThan(SPINOUT_DIAL_RADIUS);
  });

  test('shows vertical/horizontal dials, interlocking shapes, and the free one', () => {
    const html = renderToStaticMarkup(
      createElement(SpinoutView, {
        rings: [false, true, true],
        canToggle: (idx: number) => idx === 0,
        onToggle: () => {},
        featuredIdx: 0,
      })
    );
    expect(html).toContain('Dial 1 is horizontal');
    expect(html).toContain('Dial 2 is vertical');
    expect(html).toContain('FREE');
    expect(html).toContain('LOCKED');
    expect(html).toContain('<mask');
    expect(html).toContain('WINDOW');
  });

  test('announces the solved slide-out', () => {
    const html = renderToStaticMarkup(
      createElement(SpinoutView, {
        rings: [false, false, false],
        canToggle: () => true,
        onToggle: () => {},
      })
    );
    expect(html).toContain('slides out');
  });
});
