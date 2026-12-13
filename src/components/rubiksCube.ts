export type FaceKey = 'U' | 'D' | 'F' | 'B' | 'L' | 'R';
export type CubeState = Record<FaceKey, FaceKey[]>;

export const FACE_KEYS: readonly FaceKey[] = ['U', 'D', 'F', 'B', 'L', 'R'] as const;

export const FACE_COLORS: Record<FaceKey, string> = {
  U: '#ffffff',
  D: '#facc15',
  F: '#22c55e',
  B: '#3b82f6',
  L: '#f97316',
  R: '#ef4444',
};

export const FACE_TEXT_COLORS: Record<FaceKey, string> = {
  U: '#18181b',
  D: '#18181b',
  F: '#052e16',
  B: '#ffffff',
  L: '#431407',
  R: '#ffffff',
};

export interface CubeTurnStep {
  face: FaceKey;
  /** +1 for 90° CW, -1 for 90° CCW, +2 for 180° turn. */
  quarterTurns: 1 | -1 | 2;
  token: string;
}

export interface ActiveCubeTurn extends CubeTurnStep {
  /** Eased animation progress in (0, 1). */
  progress: number;
}

export type Vec3 = readonly [number, number, number];
export type Mat3 = readonly [
  number, number, number,
  number, number, number,
  number, number, number,
];

export const CUBE_VIEW_SIZE = 260;
export const CUBE_VIEW_CENTER = 130;
export const CAMERA_DIST = 6.4;
export const PROJ_SCALE = 310;

export function solvedCube(): CubeState {
  return {
    U: Array(9).fill('U'),
    D: Array(9).fill('D'),
    F: Array(9).fill('F'),
    B: Array(9).fill('B'),
    L: Array(9).fill('L'),
    R: Array(9).fill('R'),
  };
}

export function cloneCube(state: CubeState): CubeState {
  return {
    U: [...state.U],
    D: [...state.D],
    F: [...state.F],
    B: [...state.B],
    L: [...state.L],
    R: [...state.R],
  };
}

export function rotateFaceCW(arr: FaceKey[]): FaceKey[] {
  return [arr[6], arr[3], arr[0], arr[7], arr[4], arr[1], arr[8], arr[5], arr[2]];
}

export function applyCubeTurn(state: CubeState, move: FaceKey): CubeState {
  const s = cloneCube(state);
  s[move] = rotateFaceCW(s[move]);
  if (move === 'U') {
    const t = [s.F[0], s.F[1], s.F[2]];
    [s.F[0], s.F[1], s.F[2]] = [s.R[0], s.R[1], s.R[2]];
    [s.R[0], s.R[1], s.R[2]] = [s.B[0], s.B[1], s.B[2]];
    [s.B[0], s.B[1], s.B[2]] = [s.L[0], s.L[1], s.L[2]];
    [s.L[0], s.L[1], s.L[2]] = t;
  } else if (move === 'D') {
    const t = [s.F[6], s.F[7], s.F[8]];
    [s.F[6], s.F[7], s.F[8]] = [s.L[6], s.L[7], s.L[8]];
    [s.L[6], s.L[7], s.L[8]] = [s.B[6], s.B[7], s.B[8]];
    [s.B[6], s.B[7], s.B[8]] = [s.R[6], s.R[7], s.R[8]];
    [s.R[6], s.R[7], s.R[8]] = t;
  } else if (move === 'R') {
    const t = [s.U[2], s.U[5], s.U[8]];
    [s.U[2], s.U[5], s.U[8]] = [s.F[2], s.F[5], s.F[8]];
    [s.F[2], s.F[5], s.F[8]] = [s.D[2], s.D[5], s.D[8]];
    [s.D[2], s.D[5], s.D[8]] = [s.B[6], s.B[3], s.B[0]];
    [s.B[6], s.B[3], s.B[0]] = t;
  } else if (move === 'L') {
    const t = [s.U[0], s.U[3], s.U[6]];
    [s.U[0], s.U[3], s.U[6]] = [s.B[8], s.B[5], s.B[2]];
    [s.B[8], s.B[5], s.B[2]] = [s.D[0], s.D[3], s.D[6]];
    [s.D[0], s.D[3], s.D[6]] = [s.F[0], s.F[3], s.F[6]];
    [s.F[0], s.F[3], s.F[6]] = t;
  } else if (move === 'F') {
    const t = [s.U[6], s.U[7], s.U[8]];
    [s.U[6], s.U[7], s.U[8]] = [s.L[8], s.L[5], s.L[2]];
    [s.L[8], s.L[5], s.L[2]] = [s.D[2], s.D[1], s.D[0]];
    [s.D[2], s.D[1], s.D[0]] = [s.R[0], s.R[3], s.R[6]];
    [s.R[0], s.R[3], s.R[6]] = t;
  } else if (move === 'B') {
    const t = [s.U[0], s.U[1], s.U[2]];
    [s.U[0], s.U[1], s.U[2]] = [s.R[2], s.R[5], s.R[8]];
    [s.R[2], s.R[5], s.R[8]] = [s.D[8], s.D[7], s.D[6]];
    [s.D[8], s.D[7], s.D[6]] = [s.L[6], s.L[3], s.L[0]];
    [s.L[6], s.L[3], s.L[0]] = t;
  }
  return s;
}

export function parseMoveSeq(seq: string): CubeTurnStep[] {
  const steps: CubeTurnStep[] = [];
  for (const raw of seq.trim().split(/\s+/)) {
    if (!raw) continue;
    const face = raw[0] as FaceKey;
    if (!FACE_KEYS.includes(face)) continue;
    const suffix = raw.slice(1);
    const quarterTurns: 1 | -1 | 2 =
      suffix === "'" || suffix === '′' ? -1 : suffix === '2' ? 2 : 1;
    steps.push({ face, quarterTurns, token: raw });
  }
  return steps;
}

export function applyCubeStep(state: CubeState, step: CubeTurnStep): CubeState {
  const count = step.quarterTurns === -1 ? 3 : step.quarterTurns;
  let cur = state;
  for (let i = 0; i < count; i++) {
    cur = applyCubeTurn(cur, step.face);
  }
  return cur;
}

export function applyMoveSeq(state: CubeState, seq: string): CubeState {
  let cur = state;
  for (const step of parseMoveSeq(seq)) {
    cur = applyCubeStep(cur, step);
  }
  return cur;
}

export function easeInOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function rotX(rad: number): Mat3 {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [1, 0, 0, 0, c, -s, 0, s, c];
}

export function rotY(rad: number): Mat3 {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [c, 0, s, 0, 1, 0, -s, 0, c];
}

export function rotZ(rad: number): Mat3 {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [c, -s, 0, s, c, 0, 0, 0, 1];
}

export function mulMat3(a: Mat3, b: Mat3): Mat3 {
  return [
    a[0] * b[0] + a[1] * b[3] + a[2] * b[6],
    a[0] * b[1] + a[1] * b[4] + a[2] * b[7],
    a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
    a[3] * b[0] + a[4] * b[3] + a[5] * b[6],
    a[3] * b[1] + a[4] * b[4] + a[5] * b[7],
    a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
    a[6] * b[0] + a[7] * b[3] + a[8] * b[6],
    a[6] * b[1] + a[7] * b[4] + a[8] * b[7],
    a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
  ];
}

export function mulMat3Vec(m: Mat3, v: Vec3): Vec3 {
  return [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
  ];
}

export function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function norm3(v: Vec3): Vec3 {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function cross3(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export function orthonormalizeMat3(m: Mat3): Mat3 {
  const r0 = norm3([m[0], m[1], m[2]]);
  const d01 = dot3(r0, [m[3], m[4], m[5]]);
  const r1 = norm3([m[3] - d01 * r0[0], m[4] - d01 * r0[1], m[5] - d01 * r0[2]]);
  const r2 = cross3(r0, r1);
  return [r0[0], r0[1], r0[2], r1[0], r1[1], r1[2], r2[0], r2[1], r2[2]];
}

export const DEFAULT_CUBE_ROTATION: Mat3 = mulMat3(
  rotX((26 * Math.PI) / 180),
  rotY((-32 * Math.PI) / 180)
);

/** Rotates the cube orientation in view space (yaw around screen Y, pitch around screen X). */
export function spinCubeRotation(m: Mat3, dYawRad: number, dPitchRad: number): Mat3 {
  return orthonormalizeMat3(mulMat3(rotX(dPitchRad), mulMat3(rotY(dYawRad), m)));
}

/** 3D rotation matrix matching clockwise rotation of `face` when `angleRad = +pi/2`. */
export function sliceRotationMat3(face: FaceKey, angleRad: number): Mat3 {
  switch (face) {
    case 'U':
      return rotY(-angleRad);
    case 'D':
      return rotY(angleRad);
    case 'R':
      return rotX(-angleRad);
    case 'L':
      return rotX(angleRad);
    case 'F':
      return rotZ(-angleRad);
    case 'B':
      return rotZ(angleRad);
  }
}

export interface FaceBasis {
  normal: Vec3;
  right: Vec3;
  down: Vec3;
}

export const FACE_BASIS: Record<FaceKey, FaceBasis> = {
  U: { normal: [0, 1, 0], right: [1, 0, 0], down: [0, 0, 1] },
  D: { normal: [0, -1, 0], right: [1, 0, 0], down: [0, 0, -1] },
  F: { normal: [0, 0, 1], right: [1, 0, 0], down: [0, -1, 0] },
  B: { normal: [0, 0, -1], right: [-1, 0, 0], down: [0, -1, 0] },
  R: { normal: [1, 0, 0], right: [0, 0, -1], down: [0, -1, 0] },
  L: { normal: [-1, 0, 0], right: [0, 0, 1], down: [0, -1, 0] },
};

/** Maps a cubie grid coordinate `(cx, cy, cz) in {-1, 0, +1}^3` on `face` to sticker index `0..8`. */
export function cubieFaceStickerIndex(
  face: FaceKey,
  cx: number,
  cy: number,
  cz: number
): number {
  switch (face) {
    case 'U':
      return (cz + 1) * 3 + (cx + 1);
    case 'D':
      return (1 - cz) * 3 + (cx + 1);
    case 'F':
      return (1 - cy) * 3 + (cx + 1);
    case 'B':
      return (1 - cy) * 3 + (1 - cx);
    case 'R':
      return (1 - cy) * 3 + (1 - cz);
    case 'L':
      return (1 - cy) * 3 + (cz + 1);
  }
}

export function isCubieInSlice(cx: number, cy: number, cz: number, face: FaceKey): boolean {
  switch (face) {
    case 'U':
      return cy === 1;
    case 'D':
      return cy === -1;
    case 'F':
      return cz === 1;
    case 'B':
      return cz === -1;
    case 'R':
      return cx === 1;
    case 'L':
      return cx === -1;
  }
}

export interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
}

export function projectPoint3D(p: Vec3): ProjectedPoint {
  const factor = PROJ_SCALE / (CAMERA_DIST - p[2]);
  return {
    x: CUBE_VIEW_CENTER + p[0] * factor,
    y: CUBE_VIEW_CENTER - p[1] * factor,
    z: p[2],
  };
}

export function shadeHex(hex: string, factor: number): string {
  const n = Number.parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((n & 255) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

export interface ProjectedQuad3D {
  id: string;
  isInteriorCap: boolean;
  face?: FaceKey;
  idx?: number;
  colorKey?: FaceKey;
  plasticPoints: string;
  stickerPoints: string;
  center2d: ProjectedPoint;
  isCenter: boolean;
  isTopFace: boolean;
  shadedColor: string;
  depth: number;
}

export interface ProjectedTopIndicator {
  base: ProjectedPoint;
  tip: ProjectedPoint;
  badge: ProjectedPoint;
  facingFront: boolean;
}

export interface ProjectedCube3D {
  quads: ProjectedQuad3D[];
  topIndicator: ProjectedTopIndicator;
}

const LIGHT_DIR: Vec3 = norm3([-0.25, 0.55, 0.8]);
const SUBCUBE_HALF = 1 / 3;
const STICKER_HALF = SUBCUBE_HALF - 0.048;

function addVec3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function scaleVec3(v: Vec3, s: number): Vec3 {
  return [v[0] * s, v[1] * s, v[2] * s];
}

function formatPolyPoints(pts: ProjectedPoint[]): string {
  return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

function makeQuadGeometry(
  centerObj: Vec3,
  normalObj: Vec3,
  rightObj: Vec3,
  downObj: Vec3,
  halfExtentPlastic: number,
  halfExtentSticker: number,
  mat: Mat3
): {
  visible: boolean;
  plasticPoints: string;
  stickerPoints: string;
  center2d: ProjectedPoint;
  depth: number;
  lightFactor: number;
} | null {
  const cView = mulMat3Vec(mat, centerObj);
  const nView = mulMat3Vec(mat, normalObj);
  // Perspective backface culling: camera sits at (0, 0, CAMERA_DIST).
  const toCam: Vec3 = [-cView[0], -cView[1], CAMERA_DIST - cView[2]];
  if (dot3(nView, toCam) <= 0) {
    return null;
  }

  const rView = mulMat3Vec(mat, rightObj);
  const dView = mulMat3Vec(mat, downObj);

  const corner = (center: Vec3, sR: number, sD: number): Vec3 =>
    addVec3(center, addVec3(scaleVec3(rView, sR), scaleVec3(dView, sD)));

  const plasticPts = [
    corner(cView, -halfExtentPlastic, -halfExtentPlastic),
    corner(cView, halfExtentPlastic, -halfExtentPlastic),
    corner(cView, halfExtentPlastic, halfExtentPlastic),
    corner(cView, -halfExtentPlastic, halfExtentPlastic),
  ].map(projectPoint3D);

  const stickerPts =
    halfExtentSticker > 0
      ? [
          corner(cView, -halfExtentSticker, -halfExtentSticker),
          corner(cView, halfExtentSticker, -halfExtentSticker),
          corner(cView, halfExtentSticker, halfExtentSticker),
          corner(cView, -halfExtentSticker, halfExtentSticker),
        ].map(projectPoint3D)
      : plasticPts;

  const lambert = Math.max(0, Math.min(1, dot3(nView, LIGHT_DIR)));
  return {
    visible: true,
    plasticPoints: formatPolyPoints(plasticPts),
    stickerPoints: halfExtentSticker > 0 ? formatPolyPoints(stickerPts) : '',
    center2d: projectPoint3D(cView),
    depth: cView[2],
    lightFactor: 0.78 + 0.22 * lambert,
  };
}

/**
 * Projects all 26 exterior cubies (54 exterior stickers + dark plastic shells)
 * using exact perspective visibility and BSP cut-plane ordering during slice turns.
 */
export function projectRubiksCube3D(
  cube: CubeState,
  viewMatrix: Mat3,
  activeTurn?: ActiveCubeTurn | null
): ProjectedCube3D {
  const hasActiveTurn = Boolean(activeTurn && activeTurn.progress > 0 && activeTurn.progress < 1);
  const turnMat = hasActiveTurn
    ? mulMat3(
        viewMatrix,
        sliceRotationMat3(
          activeTurn!.face,
          activeTurn!.progress * activeTurn!.quarterTurns * (Math.PI / 2)
        )
      )
    : viewMatrix;

  const staticGroup: ProjectedQuad3D[] = [];
  const turningGroup: ProjectedQuad3D[] = [];

  for (let cx = -1; cx <= 1; cx++) {
    for (let cy = -1; cy <= 1; cy++) {
      for (let cz = -1; cz <= 1; cz++) {
        if (cx === 0 && cy === 0 && cz === 0) continue;
        const inTurnSlice = hasActiveTurn && isCubieInSlice(cx, cy, cz, activeTurn!.face);
        const mat = inTurnSlice ? turnMat : viewMatrix;
        const targetList = inTurnSlice ? turningGroup : staticGroup;
        const cubieCenter: Vec3 = [cx * (2 / 3), cy * (2 / 3), cz * (2 / 3)];

        const exteriorFaces: FaceKey[] = [];
        if (cy === 1) exteriorFaces.push('U');
        if (cy === -1) exteriorFaces.push('D');
        if (cz === 1) exteriorFaces.push('F');
        if (cz === -1) exteriorFaces.push('B');
        if (cx === 1) exteriorFaces.push('R');
        if (cx === -1) exteriorFaces.push('L');

        for (const face of exteriorFaces) {
          const basis = FACE_BASIS[face];
          const faceCenter = addVec3(cubieCenter, scaleVec3(basis.normal, SUBCUBE_HALF));
          const geom = makeQuadGeometry(
            faceCenter,
            basis.normal,
            basis.right,
            basis.down,
            SUBCUBE_HALF,
            STICKER_HALF,
            mat
          );
          if (!geom) continue;
          const idx = cubieFaceStickerIndex(face, cx, cy, cz);
          const colorKey = cube[face][idx];
          targetList.push({
            id: `${face}-${idx}`,
            isInteriorCap: false,
            face,
            idx,
            colorKey,
            plasticPoints: geom.plasticPoints,
            stickerPoints: geom.stickerPoints,
            center2d: geom.center2d,
            isCenter: idx === 4,
            isTopFace: face === 'U',
            shadedColor: shadeHex(FACE_COLORS[colorKey], geom.lightFactor),
            depth: geom.depth,
          });
        }
      }
    }
  }

  let quads: ProjectedQuad3D[];
  if (hasActiveTurn) {
    const sliceBasis = FACE_BASIS[activeTurn!.face];
    const cutCenterObj = scaleVec3(sliceBasis.normal, SUBCUBE_HALF);
    const pCutView = mulMat3Vec(viewMatrix, cutCenterObj);
    const cutNormalView = mulMat3Vec(viewMatrix, sliceBasis.normal);
    const camOnTurningSide =
      dot3(cutNormalView, [-pCutView[0], -pCutView[1], CAMERA_DIST - pCutView[2]]) > 0;

    // Add interior dark charcoal caps on the split plane so the slice never looks hollow mid-turn.
    const staticCap = makeQuadGeometry(
      cutCenterObj,
      sliceBasis.normal,
      sliceBasis.right,
      sliceBasis.down,
      0.995,
      0,
      viewMatrix
    );
    if (staticCap) {
      staticGroup.push({
        id: 'cap-static',
        isInteriorCap: true,
        plasticPoints: staticCap.plasticPoints,
        stickerPoints: '',
        center2d: staticCap.center2d,
        isCenter: false,
        isTopFace: false,
        shadedColor: '#18181b',
        depth: staticCap.depth,
      });
    }

    const revNormal = scaleVec3(sliceBasis.normal, -1);
    const revDown = scaleVec3(sliceBasis.down, -1);
    const turnCap = makeQuadGeometry(
      cutCenterObj,
      revNormal,
      sliceBasis.right,
      revDown,
      0.995,
      0,
      turnMat
    );
    if (turnCap) {
      turningGroup.push({
        id: 'cap-turning',
        isInteriorCap: true,
        plasticPoints: turnCap.plasticPoints,
        stickerPoints: '',
        center2d: turnCap.center2d,
        isCenter: false,
        isTopFace: false,
        shadedColor: '#18181b',
        depth: turnCap.depth,
      });
    }

    staticGroup.sort((a, b) => a.depth - b.depth);
    turningGroup.sort((a, b) => a.depth - b.depth);
    quads = camOnTurningSide
      ? [...staticGroup, ...turningGroup]
      : [...turningGroup, ...staticGroup];
  } else {
    staticGroup.sort((a, b) => a.depth - b.depth);
    quads = staticGroup;
  }

  const uBaseView = mulMat3Vec(viewMatrix, [0, 1.04, 0]);
  const uTipView = mulMat3Vec(viewMatrix, [0, 1.46, 0]);
  const uBadgeView = mulMat3Vec(viewMatrix, [0, 1.66, 0]);
  const uNormalView = mulMat3Vec(viewMatrix, [0, 1, 0]);
  const uCenterView = mulMat3Vec(viewMatrix, [0, 1, 0]);
  const facingFront =
    dot3(uNormalView, [-uCenterView[0], -uCenterView[1], CAMERA_DIST - uCenterView[2]]) > 0;

  return {
    quads,
    topIndicator: {
      base: projectPoint3D(uBaseView),
      tip: projectPoint3D(uTipView),
      badge: projectPoint3D(uBadgeView),
      facingFront,
    },
  };
}

interface NetTurnStrip {
  face: FaceKey;
  idxs: readonly [number, number, number];
  dx: number;
  dy: number;
}

const NET_TURN_STRIPS: Record<FaceKey, readonly NetTurnStrip[]> = {
  U: [
    { face: 'F', idxs: [0, 1, 2], dx: -1, dy: 0 },
    { face: 'R', idxs: [0, 1, 2], dx: -1, dy: 0 },
    { face: 'B', idxs: [0, 1, 2], dx: -1, dy: 0 },
    { face: 'L', idxs: [0, 1, 2], dx: -1, dy: 0 },
  ],
  D: [
    { face: 'L', idxs: [6, 7, 8], dx: 1, dy: 0 },
    { face: 'F', idxs: [6, 7, 8], dx: 1, dy: 0 },
    { face: 'R', idxs: [6, 7, 8], dx: 1, dy: 0 },
    { face: 'B', idxs: [6, 7, 8], dx: 1, dy: 0 },
  ],
  R: [
    { face: 'D', idxs: [2, 5, 8], dx: 0, dy: -1 },
    { face: 'F', idxs: [2, 5, 8], dx: 0, dy: -1 },
    { face: 'U', idxs: [2, 5, 8], dx: 0, dy: -1 },
    { face: 'B', idxs: [0, 3, 6], dx: 0, dy: 1 },
  ],
  L: [
    { face: 'U', idxs: [0, 3, 6], dx: 0, dy: 1 },
    { face: 'F', idxs: [0, 3, 6], dx: 0, dy: 1 },
    { face: 'D', idxs: [0, 3, 6], dx: 0, dy: 1 },
    { face: 'B', idxs: [2, 5, 8], dx: 0, dy: -1 },
  ],
  F: [
    { face: 'U', idxs: [6, 7, 8], dx: 1, dy: 0 },
    { face: 'R', idxs: [0, 3, 6], dx: 0, dy: 1 },
    { face: 'D', idxs: [0, 1, 2], dx: -1, dy: 0 },
    { face: 'L', idxs: [2, 5, 8], dx: 0, dy: -1 },
  ],
  B: [
    { face: 'U', idxs: [0, 1, 2], dx: -1, dy: 0 },
    { face: 'L', idxs: [0, 3, 6], dx: 0, dy: 1 },
    { face: 'D', idxs: [6, 7, 8], dx: 1, dy: 0 },
    { face: 'R', idxs: [2, 5, 8], dx: 0, dy: -1 },
  ],
};

/** Computes per-sticker visual translation `(px)` on the 2D net during an active face turn. */
export function getNetStickerShift(
  face: FaceKey,
  idx: number,
  activeTurn?: ActiveCubeTurn | null
): { x: number; y: number; active: boolean } {
  if (!activeTurn || activeTurn.progress <= 0 || activeTurn.progress >= 1 || activeTurn.face === face) {
    return { x: 0, y: 0, active: false };
  }
  const strip = NET_TURN_STRIPS[activeTurn.face].find(
    (s) => s.face === face && (s.idxs[0] === idx || s.idxs[1] === idx || s.idxs[2] === idx)
  );
  if (!strip) return { x: 0, y: 0, active: false };
  const dir = activeTurn.quarterTurns < 0 ? -1 : 1;
  const dist = activeTurn.quarterTurns === 2 ? 10 : 8;
  return {
    x: strip.dx * dir * activeTurn.progress * dist,
    y: strip.dy * dir * activeTurn.progress * dist,
    active: true,
  };
}
