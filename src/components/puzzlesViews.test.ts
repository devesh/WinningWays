import { describe, expect, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SomaIsoView, somaProject } from './SomaIsoView';
import {
  SPINOUT_DIAL_RADIUS,
  SPINOUT_DIAL_SPACING,
  SpinoutView,
  computeSpinoutSlideMs,
  planSpinoutAttempt,
  spinoutDialNumber,
  spinoutDialPath,
  spinoutDialX,
  spinoutMaxReachableNotchIdx,
  spinoutViewBoxWidth,
} from './SpinoutView';
import { RubiksCube3DView } from './RubiksCube3DView';
import { RubiksNetView } from './RubiksNetView';
import {
  ActiveCubeTurn,
  CubeState,
  DEFAULT_CUBE_ROTATION,
  FACE_BASIS,
  FACE_KEYS,
  FaceKey,
  applyCubeTurn,
  cubieFaceStickerIndex,
  dot3,
  getNetStickerShift,
  isCubieInSlice,
  mulMat3Vec,
  parseMoveSeq,
  projectRubiksCube3D,
  sliceRotationMat3,
  solvedCube,
  spinCubeRotation,
} from './rubiksCube';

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

  test('spinoutDialPath traces six same-radius interlocking arcs with exact intersection coordinates', () => {
    const path = spinoutDialPath(SPINOUT_DIAL_RADIUS, SPINOUT_DIAL_SPACING);
    expect(path).not.toContain('NaN');
    const arcs = path.match(/A 28 28 0 0 [01]/g) ?? [];
    expect(arcs.length).toBe(6);

    const a = SPINOUT_DIAL_SPACING / 2;
    const b = Number(Math.sqrt(SPINOUT_DIAL_RADIUS ** 2 - a ** 2).toFixed(3));
    expect(path).toContain(`M -${a} -${b}`);
    expect(path).toContain(`${b} ${a}`);
  });

  test('renders cream housing with bottom notch, red slider bar, charcoal dials, and +90deg rotation', () => {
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
    expect(html).toContain('rotate(90deg)');
    expect(html).toContain('rotate(0deg)');
    expect(html).toContain('A 30 30 0 0 0');
    expect(html).toContain('#dc2626');
    expect(html).toContain('#f4f1e8');
    expect(html).toContain('FREE');
    expect(html).toContain('LOCKED');
  });

  test('keeps the sliding housing inside the viewBox for all ring counts 3..8', () => {
    for (let n = 3; n <= 8; n++) {
      const viewW = spinoutViewBoxWidth(n);
      const firstX = spinoutDialX(0, n);
      const lastX = spinoutDialX(n - 1, n);
      expect(firstX - 96).toBeGreaterThanOrEqual(0);
      expect(lastX + (n - 1) * SPINOUT_DIAL_SPACING + SPINOUT_DIAL_RADIUS + 18).toBeLessThanOrEqual(viewW);

      const html = renderToStaticMarkup(
        createElement(SpinoutView, {
          rings: Array.from({ length: n }, (_, i) => i === 0),
          canToggle: (idx: number) => idx === 0 || idx === 1,
          onToggle: () => {},
        })
      );
      expect(html).toContain(`viewBox="0 0 ${viewW} 202"`);
      expect(html).toContain(`Dial ${n} is`);
    }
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

  test('suppresses browser focus outline boxes on dial button groups', () => {
    const html = renderToStaticMarkup(
      createElement(SpinoutView, {
        rings: [true, true, true],
        canToggle: (idx: number) => idx === 0,
        onToggle: () => {},
      })
    );
    expect(html).toContain('outline:none');
    expect(html).toContain('outline-none');
  });

  test('spinoutMaxReachableNotchIdx stops one dial past the first vertical dial hitting the stepped rail', () => {
    expect(spinoutMaxReachableNotchIdx([true, true, true, true, true])).toBe(1);
    expect(spinoutMaxReachableNotchIdx([false, true, true, true, true])).toBe(2);
    expect(spinoutMaxReachableNotchIdx([false, false, false, true, true])).toBe(4);
    expect(spinoutMaxReachableNotchIdx([false, false, false, false, false])).toBe(4);
  });

  test('planSpinoutAttempt resolves spin, dial-blocked, and rail-blocked physical outcomes', () => {
    const start = [true, true, true, true, true];
    expect(planSpinoutAttempt(start, 0)).toEqual({ kind: 'spin', targetNotchIdx: 0 });
    expect(planSpinoutAttempt(start, 1)).toEqual({ kind: 'spin', targetNotchIdx: 1 });
    for (const idx of [2, 3, 4]) {
      expect(planSpinoutAttempt(start, idx)).toEqual({
        kind: 'rail-blocked',
        targetNotchIdx: 1,
        blockerIdx: 0,
        shakenIdxs: [0],
      });
    }

    const mid = [false, true, true, true, true];
    expect(planSpinoutAttempt(mid, 0)).toEqual({ kind: 'spin', targetNotchIdx: 0 });
    expect(planSpinoutAttempt(mid, 1)).toEqual({
      kind: 'dial-blocked',
      targetNotchIdx: 1,
      blockerIdx: 0,
      shakenIdxs: [0, 1],
    });
    expect(planSpinoutAttempt(mid, 2)).toEqual({ kind: 'spin', targetNotchIdx: 2 });
    for (const idx of [3, 4]) {
      expect(planSpinoutAttempt(mid, idx)).toEqual({
        kind: 'rail-blocked',
        targetNotchIdx: 2,
        blockerIdx: 1,
        shakenIdxs: [1],
      });
    }

    const mixed = [true, false, true, true, true];
    expect(planSpinoutAttempt(mixed, 2)).toEqual({
      kind: 'rail-blocked',
      targetNotchIdx: 1,
      blockerIdx: 0,
      shakenIdxs: [0],
    });

    const deep = [false, false, false, true, true];
    expect(planSpinoutAttempt(deep, 1)).toEqual({
      kind: 'dial-blocked',
      targetNotchIdx: 1,
      blockerIdx: 0,
      shakenIdxs: [0, 1],
    });
    expect(planSpinoutAttempt(deep, 2)).toEqual({
      kind: 'dial-blocked',
      targetNotchIdx: 2,
      blockerIdx: 1,
      shakenIdxs: [1, 2],
    });
    expect(planSpinoutAttempt(deep, 3)).toEqual({
      kind: 'dial-blocked',
      targetNotchIdx: 3,
      blockerIdx: 2,
      shakenIdxs: [2, 3],
    });
    expect(planSpinoutAttempt(deep, 4)).toEqual({ kind: 'spin', targetNotchIdx: 4 });

    const solved = [false, false, false, false, false];
    expect(planSpinoutAttempt(solved, 0)).toEqual({ kind: 'spin', targetNotchIdx: 0 });
    for (const idx of [1, 2, 3, 4]) {
      expect(planSpinoutAttempt(solved, idx)).toEqual({
        kind: 'dial-blocked',
        targetNotchIdx: idx,
        blockerIdx: idx - 1,
        shakenIdxs: [idx - 1, idx],
      });
    }
  });

  test('computeSpinoutSlideMs scales monotonically with slide distance and handles solved return', () => {
    expect(computeSpinoutSlideMs(2, 2)).toBe(0);
    expect(computeSpinoutSlideMs(0, 0, true)).toBe(240);
    const d1 = computeSpinoutSlideMs(1, 2);
    const d2 = computeSpinoutSlideMs(1, 3);
    const d6 = computeSpinoutSlideMs(0, 6);
    expect(d1).toBeGreaterThan(0);
    expect(d2).toBeGreaterThan(d1);
    expect(d6).toBe(340);
  });

  test('keeps locked dials interactive with accurate dial-blocked and rail-blocked labels', () => {
    const html = renderToStaticMarkup(
      createElement(SpinoutView, {
        rings: [false, true, true, true, true],
        canToggle: (idx: number) => idx === 0 || idx === 2,
        onToggle: () => {},
        featuredIdx: 2,
      })
    );
    expect(html).toContain('cursor-pointer');
    expect(html).toContain('tabindex="0"');
    expect(html).not.toContain('tabindex="-1"');
    expect(html).not.toContain('cursor-not-allowed');
    expect(html).toContain('Blocked by horizontal Dial 1 to its left.');
    expect(html).toContain('Blocked from reaching the notch by vertical Dial 2 hitting the top rail.');
  });
});

describe("Rubik's Cube 3D and Net views", () => {
  test('3D slice rotation matches applyCubeTurn across all 126 slice transitions on all 6 faces', () => {
    const tagged = {
      U: Array.from({ length: 9 }, (_, i) => `U:${i}`),
      D: Array.from({ length: 9 }, (_, i) => `D:${i}`),
      F: Array.from({ length: 9 }, (_, i) => `F:${i}`),
      B: Array.from({ length: 9 }, (_, i) => `B:${i}`),
      L: Array.from({ length: 9 }, (_, i) => `L:${i}`),
      R: Array.from({ length: 9 }, (_, i) => `R:${i}`),
    };

    for (const turnFace of FACE_KEYS) {
      const expected = applyCubeTurn(tagged as unknown as CubeState, turnFace) as unknown as Record<
        FaceKey,
        string[]
      >;
      const rotMat = sliceRotationMat3(turnFace, Math.PI / 2);
      const predicted: Record<FaceKey, string[]> = {
        U: [...tagged.U],
        D: [...tagged.D],
        F: [...tagged.F],
        B: [...tagged.B],
        L: [...tagged.L],
        R: [...tagged.R],
      };

      let sliceStickersCount = 0;
      for (let cx = -1; cx <= 1; cx++) {
        for (let cy = -1; cy <= 1; cy++) {
          for (let cz = -1; cz <= 1; cz++) {
            if ((cx === 0 && cy === 0 && cz === 0) || !isCubieInSlice(cx, cy, cz, turnFace)) {
              continue;
            }
            const extFaces: FaceKey[] = [];
            if (cy === 1) extFaces.push('U');
            if (cy === -1) extFaces.push('D');
            if (cz === 1) extFaces.push('F');
            if (cz === -1) extFaces.push('B');
            if (cx === 1) extFaces.push('R');
            if (cx === -1) extFaces.push('L');

            const [rx, ry, rz] = mulMat3Vec(rotMat, [cx, cy, cz]).map((v) => Math.round(v));
            for (const srcFace of extFaces) {
              sliceStickersCount++;
              const srcIdx = cubieFaceStickerIndex(srcFace, cx, cy, cz);
              const rotNormal = mulMat3Vec(rotMat, FACE_BASIS[srcFace].normal);
              const destFace = FACE_KEYS.find((f) => dot3(rotNormal, FACE_BASIS[f].normal) > 0.9)!;
              const destIdx = cubieFaceStickerIndex(destFace, rx, ry, rz);
              predicted[destFace][destIdx] = tagged[srcFace][srcIdx];
            }
          }
        }
      }

      expect(sliceStickersCount).toBe(21);
      expect(predicted).toEqual(expected);
    }
  });

  test('projects front faces with TOP (U) indicator, tracks upside-down spin, and adds cut-plane caps mid-turn', () => {
    const sc = solvedCube();
    const defProj = projectRubiksCube3D(sc, DEFAULT_CUBE_ROTATION);
    const defStickerQuads = defProj.quads.filter((q) => !q.isInteriorCap);
    expect(defStickerQuads.length).toBe(27);
    const visibleFaces = new Set(defStickerQuads.map((q) => q.face));
    expect(visibleFaces).toEqual(new Set<FaceKey>(['U', 'F', 'R']));
    expect(defProj.topIndicator.facingFront).toBe(true);

    const flippedMat = spinCubeRotation(DEFAULT_CUBE_ROTATION, 0, Math.PI);
    const flippedProj = projectRubiksCube3D(sc, flippedMat);
    const flippedFaces = new Set(flippedProj.quads.filter((q) => !q.isInteriorCap).map((q) => q.face));
    expect(flippedFaces.has('D')).toBe(true);
    expect(flippedFaces.has('U')).toBe(false);
    expect(flippedProj.topIndicator.facingFront).toBe(false);
    expect(Number.isFinite(flippedProj.topIndicator.base.x)).toBe(true);
    expect(Number.isFinite(flippedProj.topIndicator.badge.y)).toBe(true);

    const midTurn: ActiveCubeTurn = { face: 'R', quarterTurns: 1, token: 'R', progress: 0.5 };
    const midProj = projectRubiksCube3D(sc, DEFAULT_CUBE_ROTATION, midTurn);
    expect(midProj.quads.some((q) => q.isInteriorCap)).toBe(true);
    for (const q of midProj.quads) {
      expect(q.plasticPoints).not.toContain('NaN');
      expect(q.stickerPoints).not.toContain('NaN');
    }
  });

  test('parseMoveSeq and getNetStickerShift match quarter-turn directions and bounds', () => {
    expect(parseMoveSeq("R U R' U' F2")).toEqual([
      { face: 'R', quarterTurns: 1, token: 'R' },
      { face: 'U', quarterTurns: 1, token: 'U' },
      { face: 'R', quarterTurns: -1, token: "R'" },
      { face: 'U', quarterTurns: -1, token: "U'" },
      { face: 'F', quarterTurns: 2, token: 'F2' },
    ]);

    const cwR: ActiveCubeTurn = { face: 'R', quarterTurns: 1, token: 'R', progress: 0.5 };
    const ccwR: ActiveCubeTurn = { face: 'R', quarterTurns: -1, token: "R'", progress: 0.5 };
    const shiftCw = getNetStickerShift('F', 2, cwR);
    const shiftCcw = getNetStickerShift('F', 2, ccwR);
    expect(shiftCw.active).toBe(true);
    expect(shiftCcw.active).toBe(true);
    expect(shiftCw.y).toBe(-shiftCcw.y);
    expect(shiftCw.y).not.toBe(0);

    expect(getNetStickerShift('R', 4, cwR)).toEqual({ x: 0, y: 0, active: false });
  });

  test('SSR renders 3D view and Net view with TOP (U) indicators and synchronized mid-turn motion', () => {
    const sc = solvedCube();
    const midTurn: ActiveCubeTurn = { face: 'R', quarterTurns: 1, token: 'R', progress: 0.5 };

    const html3d = renderToStaticMarkup(
      createElement(RubiksCube3DView, { cube: sc, activeTurn: midTurn })
    );
    expect(html3d).toContain('TOP (U)');
    expect(html3d).toContain('Drag to spin');
    expect(html3d).toContain('Reset view');
    expect(html3d).toContain('>U<');
    expect(html3d).toContain('>F<');
    expect(html3d).toContain('>R<');

    const htmlNet = renderToStaticMarkup(
      createElement(RubiksNetView, { cube: sc, activeTurn: midTurn })
    );
    expect(htmlNet).toContain('TOP (U)');
    expect(htmlNet).toContain('rotate(45deg)');
    expect(htmlNet).toContain('translate(');
  });
});
