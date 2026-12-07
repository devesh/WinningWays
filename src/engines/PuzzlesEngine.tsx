import { useEffect, useMemo, useRef, useState } from 'react';
import { GameEngineProps } from '../types/game';
import { fifteenPuzzleInvariants } from '../math/specialized';
import { GameMakerPanel } from '../components/GameMakerPanel';
import { EngineToolbar } from './EngineToolbar';
import { playSound } from '../audio/soundEngine';
import { useMakerUndo } from '../hooks/useMakerUndo';

// Soma Cube 7 Polycubes (each list of [x, y, z] cubes relative to origin)
const SOMA_PIECES: Array<{ id: string; name: string; color: string; cells: Array<[number, number, number]> }> = [
  { id: 'V', name: 'V (3)', color: '#ef4444', cells: [[0, 0, 0], [1, 0, 0], [0, 1, 0]] },
  { id: 'L', name: 'L (4)', color: '#f97316', cells: [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0]] },
  { id: 'T', name: 'T (4)', color: '#eab308', cells: [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 1, 0]] },
  { id: 'Z', name: 'Z (4)', color: '#22c55e', cells: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [2, 1, 0]] },
  { id: 'A', name: 'A (4)', color: '#06b6d4', cells: [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]] },
  { id: 'B', name: 'B (4)', color: '#3b82f6', cells: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 1, 1]] },
  { id: 'P', name: 'P (4)', color: '#a855f7', cells: [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 0, 1]] },
];

type FaceKey = 'U' | 'D' | 'F' | 'B' | 'L' | 'R';
const FACE_COLORS: Record<FaceKey, string> = {
  U: '#ffffff',
  D: '#facc15',
  F: '#22c55e',
  B: '#3b82f6',
  L: '#f97316',
  R: '#ef4444',
};

function solvedCube(): Record<FaceKey, FaceKey[]> {
  return {
    U: Array(9).fill('U'),
    D: Array(9).fill('D'),
    F: Array(9).fill('F'),
    B: Array(9).fill('B'),
    L: Array(9).fill('L'),
    R: Array(9).fill('R'),
  };
}

function rotateFaceCW(arr: FaceKey[]): FaceKey[] {
  return [arr[6], arr[3], arr[0], arr[7], arr[4], arr[1], arr[8], arr[5], arr[2]];
}

function applyCubeTurn(state: Record<FaceKey, FaceKey[]>, move: FaceKey): Record<FaceKey, FaceKey[]> {
  const s: Record<FaceKey, FaceKey[]> = {
    U: [...state.U],
    D: [...state.D],
    F: [...state.F],
    B: [...state.B],
    L: [...state.L],
    R: [...state.R],
  };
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

function applyMoveSeq(state: Record<FaceKey, FaceKey[]>, seq: string): Record<FaceKey, FaceKey[]> {
  let cur = state;
  for (const tok of seq.trim().split(/\s+/)) {
    if (!tok) continue;
    const face = tok[0] as FaceKey;
    const times = tok.endsWith("'") ? 3 : tok.endsWith('2') ? 2 : 1;
    for (let i = 0; i < times; i++) cur = applyCubeTurn(cur, face);
  }
  return cur;
}

export function PuzzlesEngine({
  game,
  tutorialPreset,
  showAnalysis,
  onMoveMade,
  demoTrigger = 0,
}: GameEngineProps) {
  const variant = game.variant;

  // 15-Puzzle state
  const [tiles, setTiles] = useState<number[]>([
    1, 2, 3, 4,
    5, 6, 7, 8,
    9, 10, 11, 12,
    13, 15, 14, 0, // Starts with solvable or Sam Loyd preset
  ]);
  const [fifteenSize, setFifteenSize] = useState(4);

  // Rubik's Cube state
  const [cube, setCube] = useState<Record<FaceKey, FaceKey[]>>(solvedCube);
  const [cubeMoves, setCubeMoves] = useState<string[]>([]);

  // Soma Cube state (3x3x3 grid of piece IDs or null)
  const [somaGrid, setSomaGrid] = useState<Array<Array<Array<string | null>>>>(() =>
    Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => Array(3).fill(null)))
  );
  const [activePieceIdx, setActivePieceIdx] = useState(0);
  const [pieceShape, setPieceShape] = useState<Array<[number, number, number]>>(SOMA_PIECES[0].cells);

  // Hanoi & Chinese Rings state
  const [hanoiMode, setHanoiMode] = useState<'hanoi' | 'rings'>('hanoi');
  const [hanoiDiskCount, setHanoiDiskCount] = useState(4);
  const [ringCount, setRingCount] = useState(5);
  const [pegs, setPegs] = useState<number[][]>([[4, 3, 2, 1], [], []]);
  const [selPeg, setSelPeg] = useState<number | null>(null);
  const [rings, setRings] = useState<boolean[]>([true, true, true, true, true]);
  const [movesCount, setMovesCount] = useState(0);
  const [makerOpen, setMakerOpen] = useState(false);
  const [scrambleSteps, setScrambleSteps] = useState(30);
  const [allowUnsolvable, setAllowUnsolvable] = useState(false);
  const [swapFirstIdx, setSwapFirstIdx] = useState<number | null>(null);
  const [scrambleLen, setScrambleLen] = useState(12);
  const [lastSlide, setLastSlide] = useState<{ idx: number; dirClass: string } | null>(null);
  const [changedStickers, setChangedStickers] = useState<Set<string>>(() => new Set());
  const [lastSomaCells, setLastSomaCells] = useState<Set<string>>(() => new Set());
  const [lastHanoiDisk, setLastHanoiDisk] = useState<{ peg: number; disk: number } | null>(null);
  const [lastRingIdx, setLastRingIdx] = useState<number | null>(null);

  const lastDemoRef = useRef(demoTrigger);
  const animTimerRef = useRef<number | null>(null);
  const customStartRef = useRef<
    | { kind: 'fifteen'; size: number; tiles: number[] }
    | { kind: 'rubiks'; cube: Record<FaceKey, FaceKey[]> }
    | { kind: 'hanoi'; diskCount: number; pegs: number[][] }
    | { kind: 'rings'; rings: boolean[] }
    | null
  >(null);

  useEffect(() => {
    return () => {
      if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
    };
  }, []);

  const clearAnims = () => {
    if (animTimerRef.current !== null) {
      clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
    setLastSlide(null);
    setChangedStickers(new Set());
    setLastSomaCells(new Set());
    setLastHanoiDisk(null);
    setLastRingIdx(null);
  };

  const cloneCube = (c: Record<FaceKey, FaceKey[]>): Record<FaceKey, FaceKey[]> => ({
    U: [...c.U],
    D: [...c.D],
    F: [...c.F],
    B: [...c.B],
    L: [...c.L],
    R: [...c.R],
  });

  const makerUndo = useMakerUndo<{
    fifteenSize: number;
    tiles: number[];
    cube: Record<FaceKey, FaceKey[]>;
    hanoiDiskCount: number;
    pegs: number[][];
    ringCount: number;
    rings: boolean[];
    customStart: typeof customStartRef.current;
  }>({
    active: makerOpen && variant !== 'soma',
    resetKey: `${game.id}:${variant}:${hanoiMode}`,
    snapshotKey:
      makerOpen && variant !== 'soma'
        ? variant === 'fifteen'
          ? JSON.stringify({ fifteenSize, tiles })
          : variant === 'rubiks'
            ? JSON.stringify(cube)
            : hanoiMode === 'hanoi'
              ? JSON.stringify({ hanoiDiskCount, pegs })
              : JSON.stringify({ ringCount, rings })
        : '',
    getSnapshot: () => ({
      fifteenSize,
      tiles: [...tiles],
      cube: cloneCube(cube),
      hanoiDiskCount,
      pegs: pegs.map((p) => [...p]),
      ringCount,
      rings: [...rings],
      customStart:
        customStartRef.current === null
          ? null
          : customStartRef.current.kind === 'fifteen'
            ? {
                kind: 'fifteen',
                size: customStartRef.current.size,
                tiles: [...customStartRef.current.tiles],
              }
            : customStartRef.current.kind === 'rubiks'
              ? { kind: 'rubiks', cube: cloneCube(customStartRef.current.cube) }
              : customStartRef.current.kind === 'hanoi'
                ? {
                    kind: 'hanoi',
                    diskCount: customStartRef.current.diskCount,
                    pegs: customStartRef.current.pegs.map((p) => [...p]),
                  }
                : { kind: 'rings', rings: [...customStartRef.current.rings] },
    }),
    applySnapshot: (snap) => {
      clearAnims();
      setSwapFirstIdx(null);
      setSelPeg(null);
      setMovesCount(0);
      setCubeMoves([]);
      setFifteenSize(snap.fifteenSize);
      setTiles([...snap.tiles]);
      setCube(cloneCube(snap.cube));
      setHanoiDiskCount(snap.hanoiDiskCount);
      setPegs(snap.pegs.map((p) => [...p]));
      setRingCount(snap.ringCount);
      setRings([...snap.rings]);
      customStartRef.current =
        snap.customStart === null
          ? null
          : snap.customStart.kind === 'fifteen'
            ? {
                kind: 'fifteen',
                size: snap.customStart.size,
                tiles: [...snap.customStart.tiles],
              }
            : snap.customStart.kind === 'rubiks'
              ? { kind: 'rubiks', cube: cloneCube(snap.customStart.cube) }
              : snap.customStart.kind === 'hanoi'
                ? {
                    kind: 'hanoi',
                    diskCount: snap.customStart.diskCount,
                    pegs: snap.customStart.pegs.map((p) => [...p]),
                  }
                : { kind: 'rings', rings: [...snap.customStart.rings] };
    },
  });

  const resetAll = (useCustom = true) => {
    clearAnims();
    setSwapFirstIdx(null);
    const cust = useCustom ? customStartRef.current : null;
    if (variant === 'fifteen') {
      if (cust?.kind === 'fifteen') {
        setFifteenSize(cust.size);
        setTiles([...cust.tiles]);
      } else {
        const sz = (tutorialPreset?.size as number) ?? 4;
        setFifteenSize(sz);
        const def =
          sz === 3
            ? [1, 2, 3, 4, 5, 6, 0, 7, 8]
            : sz === 5
              ? Array.from({ length: 25 }, (_, i) => (i === 24 ? 0 : i + 1))
              : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 0, 13, 14, 11, 15];
        setTiles((tutorialPreset?.tiles as number[]) ?? def);
      }
      setMovesCount(0);
    } else if (variant === 'rubiks') {
      if (cust?.kind === 'rubiks') {
        setCube({
          U: [...cust.cube.U],
          D: [...cust.cube.D],
          F: [...cust.cube.F],
          B: [...cust.cube.B],
          L: [...cust.cube.L],
          R: [...cust.cube.R],
        });
      } else {
        const seq = tutorialPreset?.seq as string | undefined;
        setCube(seq ? applyMoveSeq(solvedCube(), seq) : solvedCube());
      }
      setCubeMoves([]);
    } else if (variant === 'soma') {
      setSomaGrid(Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => Array(3).fill(null))));
      setActivePieceIdx(0);
      setPieceShape(SOMA_PIECES[0].cells);
    } else if (variant === 'hanoi-rings') {
      if (tutorialPreset?.hanoiMode) setHanoiMode(tutorialPreset.hanoiMode as 'hanoi' | 'rings');
      if (cust?.kind === 'hanoi') {
        setHanoiDiskCount(cust.diskCount);
        setPegs(cust.pegs.map((p) => [...p]));
      } else {
        const pPegs = (tutorialPreset?.pegs as number[][] | undefined) ?? [[4, 3, 2, 1], [], []];
        const totalDisks = pPegs.reduce((a, b) => a + b.length, 0) || 4;
        setHanoiDiskCount(totalDisks);
        setPegs(pPegs.map((p) => [...p]));
      }
      setSelPeg(null);
      if (cust?.kind === 'rings') {
        setRingCount(cust.rings.length);
        setRings([...cust.rings]);
      } else {
        const pRings = (tutorialPreset?.rings as boolean[] | undefined) ?? [true, true, true, true, true];
        setRingCount(pRings.length);
        setRings([...pRings]);
      }
      setMovesCount(0);
    }
  };

  useEffect(() => {
    setMakerOpen(false);
    customStartRef.current = null;
    resetAll(false);
  }, [game.id, tutorialPreset]);

  // 15-Puzzle logic
  const invInfo = useMemo(() => fifteenPuzzleInvariants(tiles, fifteenSize), [tiles, fifteenSize]);
  const fifteenSolved = useMemo(() => {
    for (let i = 0; i < tiles.length - 1; i++) if (tiles[i] !== i + 1) return false;
    return tiles[tiles.length - 1] === 0;
  }, [tiles]);

  const slideTile = (idx: number, byUser: boolean) => {
    const blank = tiles.indexOf(0);
    const r1 = Math.floor(idx / fifteenSize);
    const c1 = idx % fifteenSize;
    const r2 = Math.floor(blank / fifteenSize);
    const c2 = blank % fifteenSize;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;
    const nxt = [...tiles];
    [nxt[idx], nxt[blank]] = [nxt[blank], nxt[idx]];
    const dirClass =
      r1 < r2
        ? 'animate-ww-slide-in-down'
        : r1 > r2
          ? 'animate-ww-slide-in-up'
          : c1 < c2
            ? 'animate-ww-slide-in-right'
            : 'animate-ww-slide-in-left';
    if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
    setLastSlide({ idx: blank, dirClass });
    animTimerRef.current = window.setTimeout(() => setLastSlide(null), 260);
    setTiles(nxt);
    setMovesCount((m) => m + 1);
    playSound('slide', { pitch: 0.9 + ((tiles[idx] % 6) * 0.04) });
    if (byUser && onMoveMade) {
      const done = nxt.slice(0, -1).every((v, i) => v === i + 1);
      onMoveMade({ action: done ? 'win' : 'slide', valid: true, isOptimal: true });
    }
  };

  // Soma rotation helper
  const runCubeSeq = (seq: string, moveLabel?: string, actionName = 'turn') => {
    const nextCube = applyMoveSeq(cube, seq);
    const turnedFaces = new Set(
      seq
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((tok) => tok[0] as FaceKey)
    );
    const diff = new Set<string>();
    (['U', 'D', 'F', 'B', 'L', 'R'] as FaceKey[]).forEach((fk) => {
      for (let i = 0; i < 9; i++) {
        if (nextCube[fk][i] !== cube[fk][i] || (turnedFaces.has(fk) && i === 4)) {
          diff.add(`${fk}-${i}`);
        }
      }
    });
    if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
    setChangedStickers(diff);
    animTimerRef.current = window.setTimeout(() => setChangedStickers(new Set()), 280);
    setCube(nextCube);
    setCubeMoves((ms) => [...ms, moveLabel ?? seq]);
    playSound('cube-twist', {
      count: seq.trim().split(/\s+/).filter(Boolean).length || 1,
    });
    if (onMoveMade) onMoveMade({ action: actionName, valid: true, isOptimal: true });
  };

  // Soma rotation helper
  const normalizeCells = (cells: Array<[number, number, number]>): Array<[number, number, number]> => {
    const minX = Math.min(...cells.map((c) => c[0]));
    const minY = Math.min(...cells.map((c) => c[1]));
    const minZ = Math.min(...cells.map((c) => c[2]));
    return cells.map(([x, y, z]) => [x - minX, y - minY, z - minZ]);
  };

  const rotatePiece = (axis: 'x' | 'y' | 'z') => {
    const rot = pieceShape.map(([x, y, z]): [number, number, number] => {
      if (axis === 'x') return [x, -z, y];
      if (axis === 'y') return [z, y, -x];
      return [-y, x, z];
    });
    setPieceShape(normalizeCells(rot));
    playSound('select');
  };

  const placedPieces = useMemo(() => {
    const s = new Set<string>();
    somaGrid.forEach((layer) => layer.forEach((row) => row.forEach((cell) => cell && s.add(cell))));
    return s;
  }, [somaGrid]);

  // Chinese Rings legality: Ring 0 can always toggle; Ring k > 0 can toggle iff Ring k-1 is ON and Rings 0..k-2 are OFF!
  const canToggleRing = (k: number) => {
    if (k === 0) return true;
    if (!rings[k - 1]) return false;
    for (let i = 0; i < k - 1; i++) if (rings[i]) return false;
    return true;
  };

  const grayValueOf = (state: boolean[]): number => {
    let binary = 0;
    let g = 0;
    for (let i = state.length - 1; i >= 0; i--) {
      g ^= state[i] ? 1 : 0;
      binary = (binary << 1) | g;
    }
    return binary;
  };

  // Gray code value for Chinese Rings
  const grayStepsRemaining = useMemo(() => grayValueOf(rings), [rings]);

  useEffect(() => {
    if (demoTrigger > lastDemoRef.current) {
      lastDemoRef.current = demoTrigger;
      if (variant === 'fifteen') {
        const blank = tiles.indexOf(0);
        const br = Math.floor(blank / fifteenSize);
        const bc = blank % fifteenSize;
        const dirs = [
          [0, -1],
          [0, 1],
          [-1, 0],
          [1, 0],
        ];
        const cands = dirs
          .map(([dr, dc]) => ({ r: br + dr, c: bc + dc }))
          .filter((p) => p.r >= 0 && p.r < fifteenSize && p.c >= 0 && p.c < fifteenSize)
          .map((p) => p.r * fifteenSize + p.c);
        if (cands.length > 0) slideTile(cands[0], true);
      } else if (variant === 'rubiks') {
        runCubeSeq('R', 'R', 'turn');
      } else if (variant === 'hanoi-rings') {
        if (hanoiMode === 'rings') {
          const legalIdxs = rings.map((_, i) => i).filter((i) => canToggleRing(i));
          const bestK =
            legalIdxs.find((k) => {
              const nxt = [...rings];
              nxt[k] = !nxt[k];
              return grayValueOf(nxt) < grayStepsRemaining;
            }) ?? legalIdxs[0];
          if (bestK !== undefined) {
            const nxt = [...rings];
            nxt[bestK] = !nxt[bestK];
            if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
            setLastRingIdx(bestK);
            animTimerRef.current = window.setTimeout(() => setLastRingIdx(null), 320);
            setRings(nxt);
            setMovesCount((m) => m + 1);
            playSound('ring-clink', { pitch: 0.84 + bestK * 0.08 });
            if (onMoveMade) onMoveMade({ action: 'toggle-ring', valid: true, isOptimal: true });
          }
        } else {
          // Move smallest or legal top disk
          for (let f = 0; f < 3; f++) {
            if (pegs[f].length === 0) continue;
            const d = pegs[f][pegs[f].length - 1];
            for (let t = 0; t < 3; t++) {
              if (f === t) continue;
              const topT = pegs[t][pegs[t].length - 1];
              if (topT === undefined || d < topT) {
                const nxt = pegs.map((p) => [...p]);
                nxt[f].pop();
                nxt[t].push(d);
                if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
                setLastHanoiDisk({ peg: t, disk: d });
                animTimerRef.current = window.setTimeout(() => setLastHanoiDisk(null), 340);
                setPegs(nxt);
                setMovesCount((m) => m + 1);
                playSound('hanoi-disk', { pitch: Math.max(0.65, 1.38 - (d - 1) * 0.11) });
                if (onMoveMade) onMoveMade({ action: 'hanoi-move', valid: true, isOptimal: true });
                return;
              }
            }
          }
        }
      }
    }
  }, [demoTrigger]);

  const winnerText =
    variant === 'fifteen' && fifteenSolved
      ? `Solved in ${movesCount} slides!`
      : variant === 'soma' && placedPieces.size === 7
        ? 'Solved! All 7 Soma pieces assembled into the 3×3×3 cube!'
        : variant === 'hanoi-rings' &&
            ((hanoiMode === 'hanoi' && pegs[2].length === hanoiDiskCount) ||
              (hanoiMode === 'rings' && rings.every((r) => !r)))
          ? `Solved in ${movesCount} moves!`
          : null;

  return (
    <div className="panel-card p-4 sm:p-5 space-y-4">
      <EngineToolbar
        turnLabel={
          variant === 'fifteen'
            ? `15-Puzzle (${fifteenSize}×${fifteenSize}) · Slides: ${movesCount}`
            : variant === 'rubiks'
              ? `Rubik's Cube · Moves: ${cubeMoves.length}`
              : variant === 'soma'
                ? `Soma Cube · Placed ${placedPieces.size} / 7 pieces`
                : `${hanoiMode === 'hanoi' ? `Tower of Hanoi (${hanoiDiskCount} disks)` : `Chinese Rings (${rings.length} rings)`} · Moves: ${movesCount}`
        }
        winnerText={winnerText}
        aiAvailable={false}
        onReset={() => resetAll(true)}
        makerOpen={variant === 'soma' ? false : makerOpen}
        onToggleMaker={
          variant === 'soma'
            ? undefined
            : () => {
                setSwapFirstIdx(null);
                setSelPeg(null);
                setMakerOpen((v) => !v);
              }
        }
        extraControls={
          variant === 'fifteen' ? (
            <div className="flex gap-1.5 ml-auto">
              <button
                type="button"
                onClick={() => {
                  clearAnims();
                  customStartRef.current = null;
                  setFifteenSize(4);
                  setTiles([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14, 0]);
                  setMovesCount(0);
                }}
                className="btn-secondary text-xs px-2.5 py-1"
              >
                Sam Loyd 14–15 (Unsolvable!)
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAnims();
                  customStartRef.current = null;
                  setFifteenSize(4);
                  setTiles([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 0, 15]);
                  setMovesCount(0);
                }}
                className="btn-secondary text-xs px-2.5 py-1"
              >
                1 Move from Solved
              </button>
            </div>
          ) : variant === 'hanoi-rings' ? (
            <div className="inline-flex rounded border border-[var(--border)] overflow-hidden ml-auto">
              <button
                type="button"
                onClick={() => setHanoiMode('hanoi')}
                className={`text-xs px-2.5 py-1 ${hanoiMode === 'hanoi' ? 'bg-[var(--left)] text-white' : 'bg-[var(--surface-alt)]'}`}
              >
                Tower of Hanoi
              </button>
              <button
                type="button"
                onClick={() => setHanoiMode('rings')}
                className={`text-xs px-2.5 py-1 ${hanoiMode === 'rings' ? 'bg-[var(--left)] text-white' : 'bg-[var(--surface-alt)]'}`}
              >
                Chinese Rings
              </button>
            </div>
          ) : undefined
        }
      />

      {makerOpen && variant !== 'soma' && (
        <GameMakerPanel
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          title={
            variant === 'fifteen'
              ? 'Sliding Puzzle Builder'
              : variant === 'rubiks'
                ? 'Cube Scrambler & Editor'
                : hanoiMode === 'hanoi'
                  ? 'Tower of Hanoi Builder'
                  : 'Chinese Rings Builder'
          }
          hint={
            variant === 'fifteen'
              ? 'Choose grid size, scramble by legal slides or allow unsolvable parity, or click two tiles below to swap them.'
              : variant === 'rubiks'
                ? 'Generate a random scramble or use the face-turn buttons below, then click Play Position.'
                : hanoiMode === 'hanoi'
                  ? 'Set the disk count, distribute disks legally onto pegs, or click pegs below to rearrange.'
                  : 'Set ring count or click rings freely below to toggle ON/OFF.'
          }
          onRandomize={() => {
            clearAnims();
            setSwapFirstIdx(null);
            if (variant === 'fifteen') {
              const total = fifteenSize * fifteenSize;
              const arr = Array.from({ length: total }, (_, i) => (i === total - 1 ? 0 : i + 1));
              let blank = total - 1;
              let prevBlank = -1;
              for (let step = 0; step < scrambleSteps; step++) {
                const br = Math.floor(blank / fifteenSize);
                const bc = blank % fifteenSize;
                const nbrs: number[] = [];
                if (br > 0) nbrs.push(blank - fifteenSize);
                if (br < fifteenSize - 1) nbrs.push(blank + fifteenSize);
                if (bc > 0) nbrs.push(blank - 1);
                if (bc < fifteenSize - 1) nbrs.push(blank + 1);
                const filtered = nbrs.filter((x) => x !== prevBlank);
                const choices = filtered.length > 0 ? filtered : nbrs;
                const pick = choices[Math.floor(Math.random() * choices.length)];
                [arr[blank], arr[pick]] = [arr[pick], arr[blank]];
                prevBlank = blank;
                blank = pick;
              }
              if (allowUnsolvable) {
                const nonBlank = arr.map((v, i) => (v !== 0 ? i : -1)).filter((i) => i >= 0);
                if (nonBlank.length >= 2) {
                  const a = nonBlank[0];
                  const b = nonBlank[1];
                  [arr[a], arr[b]] = [arr[b], arr[a]];
                }
              }
              customStartRef.current = { kind: 'fifteen', size: fifteenSize, tiles: arr };
              setTiles(arr);
              setMovesCount(0);
            } else if (variant === 'rubiks') {
              const faces: FaceKey[] = ['U', 'D', 'L', 'R', 'F', 'B'];
              const suffixes = ['', "'", '2'];
              let nextC = solvedCube();
              let prevFace: FaceKey | null = null;
              for (let i = 0; i < scrambleLen; i++) {
                const avail = faces.filter((f) => f !== prevFace);
                const f = avail[Math.floor(Math.random() * avail.length)];
                prevFace = f;
                const suf = suffixes[Math.floor(Math.random() * suffixes.length)];
                nextC = applyMoveSeq(nextC, `${f}${suf}`);
              }
              customStartRef.current = { kind: 'rubiks', cube: nextC };
              setCube(nextC);
              setCubeMoves([]);
            } else if (hanoiMode === 'hanoi') {
              const np: number[][] = [[], [], []];
              for (let d = hanoiDiskCount; d >= 1; d--) {
                np[Math.floor(Math.random() * 3)].push(d);
              }
              if (np[2].length === hanoiDiskCount && np[2].length > 0) {
                const top = np[2].pop()!;
                np[0].push(top);
              }
              customStartRef.current = { kind: 'hanoi', diskCount: hanoiDiskCount, pegs: np };
              setPegs(np);
              setSelPeg(null);
              setMovesCount(0);
            } else {
              const nr = Array.from({ length: ringCount }, () => Math.random() < 0.5);
              if (nr.every((x) => !x)) nr[0] = true;
              customStartRef.current = { kind: 'rings', rings: nr };
              setRings(nr);
              setMovesCount(0);
            }
          }}
          onClear={() => {
            clearAnims();
            setSwapFirstIdx(null);
            if (variant === 'fifteen') {
              const total = fifteenSize * fifteenSize;
              const solved = Array.from({ length: total }, (_, i) => (i === total - 1 ? 0 : i + 1));
              customStartRef.current = { kind: 'fifteen', size: fifteenSize, tiles: solved };
              setTiles(solved);
              setMovesCount(0);
            } else if (variant === 'rubiks') {
              const sc = solvedCube();
              customStartRef.current = { kind: 'rubiks', cube: sc };
              setCube(sc);
              setCubeMoves([]);
            } else if (hanoiMode === 'hanoi') {
              const initP = [Array.from({ length: hanoiDiskCount }, (_, i) => hanoiDiskCount - i), [], []];
              customStartRef.current = { kind: 'hanoi', diskCount: hanoiDiskCount, pegs: initP };
              setPegs(initP);
              setSelPeg(null);
              setMovesCount(0);
            } else {
              const allOn = Array(ringCount).fill(true);
              customStartRef.current = { kind: 'rings', rings: allOn };
              setRings(allOn);
              setMovesCount(0);
            }
          }}
          onDone={() => {
            setSwapFirstIdx(null);
            setSelPeg(null);
            if (variant === 'fifteen') {
              customStartRef.current = { kind: 'fifteen', size: fifteenSize, tiles: [...tiles] };
              setMovesCount(0);
            } else if (variant === 'rubiks') {
              customStartRef.current = {
                kind: 'rubiks',
                cube: {
                  U: [...cube.U],
                  D: [...cube.D],
                  F: [...cube.F],
                  B: [...cube.B],
                  L: [...cube.L],
                  R: [...cube.R],
                },
              };
              setCubeMoves([]);
            } else if (hanoiMode === 'hanoi') {
              customStartRef.current = {
                kind: 'hanoi',
                diskCount: hanoiDiskCount,
                pegs: pegs.map((p) => [...p]),
              };
              setMovesCount(0);
            } else {
              customStartRef.current = { kind: 'rings', rings: [...rings] };
              setMovesCount(0);
            }
            setMakerOpen(false);
          }}
        >
          <div className="flex flex-wrap items-center gap-4">
            {variant === 'fifteen' && (
              <>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[var(--ink-muted)]">Grid Size:</span>
                  <select
                    value={fifteenSize}
                    onChange={(e) => {
                      const sz = Number(e.target.value);
                      const solved = Array.from({ length: sz * sz }, (_, i) => (i === sz * sz - 1 ? 0 : i + 1));
                      customStartRef.current = { kind: 'fifteen', size: sz, tiles: solved };
                      setFifteenSize(sz);
                      setTiles(solved);
                      setSwapFirstIdx(null);
                      setMovesCount(0);
                    }}
                    className="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--surface)]"
                  >
                    <option value={3}>3×3 (8-Puzzle)</option>
                    <option value={4}>4×4 (15-Puzzle)</option>
                    <option value={5}>5×5 (24-Puzzle)</option>
                  </select>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[var(--ink-muted)]">Scramble Steps ({scrambleSteps}):</span>
                  <input
                    type="range"
                    min={10}
                    max={80}
                    step={5}
                    value={scrambleSteps}
                    onChange={(e) => setScrambleSteps(Number(e.target.value))}
                    className="w-24"
                  />
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allowUnsolvable}
                    onChange={(e) => setAllowUnsolvable(e.target.checked)}
                  />
                  <span>Flip parity (make unsolvable)</span>
                </label>
                <span className={`font-mono font-semibold ${invInfo.solvable ? 'text-emerald-600' : 'text-red-600'}`}>
                  {invInfo.solvable ? 'Even Parity (Solvable)' : 'Odd Parity (Unsolvable)'}
                </span>
              </>
            )}

            {variant === 'rubiks' && (
              <label className="inline-flex items-center gap-1.5">
                <span className="text-[var(--ink-muted)]">Scramble Length ({scrambleLen} turns):</span>
                <input
                  type="range"
                  min={4}
                  max={25}
                  value={scrambleLen}
                  onChange={(e) => setScrambleLen(Number(e.target.value))}
                  className="w-28"
                />
              </label>
            )}

            {variant === 'hanoi-rings' && hanoiMode === 'hanoi' && (
              <label className="inline-flex items-center gap-1.5">
                <span className="text-[var(--ink-muted)]">Disks ({hanoiDiskCount}):</span>
                <input
                  type="range"
                  min={3}
                  max={7}
                  value={hanoiDiskCount}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    const initP = [Array.from({ length: n }, (_, i) => n - i), [], []];
                    customStartRef.current = { kind: 'hanoi', diskCount: n, pegs: initP };
                    setHanoiDiskCount(n);
                    setPegs(initP);
                    setSelPeg(null);
                    setMovesCount(0);
                  }}
                  className="w-28"
                />
              </label>
            )}

            {variant === 'hanoi-rings' && hanoiMode === 'rings' && (
              <label className="inline-flex items-center gap-1.5">
                <span className="text-[var(--ink-muted)]">Rings ({ringCount}):</span>
                <input
                  type="range"
                  min={3}
                  max={8}
                  value={ringCount}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    const nr = Array.from({ length: n }, (_, i) => rings[i] ?? true);
                    customStartRef.current = { kind: 'rings', rings: nr };
                    setRingCount(n);
                    setRings(nr);
                    setMovesCount(0);
                  }}
                  className="w-28"
                />
              </label>
            )}
          </div>
        </GameMakerPanel>
      )}

      {variant === 'fifteen' && (
        <div className="panel-subtle p-4 flex flex-col items-center gap-3">
          {makerOpen && (
            <p className="text-xs text-[var(--ink-muted)]">
              {swapFirstIdx === null
                ? 'Click any two tiles below to swap them freely.'
                : `Selected position #${swapFirstIdx + 1} — click a second tile to swap.`}
            </p>
          )}
          <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${fifteenSize}, 56px)` }}>
            {tiles.map((t, idx) => (
              <button
                key={idx}
                type="button"
                disabled={!makerOpen && t === 0}
                onClick={() => {
                  if (makerOpen) {
                    if (swapFirstIdx === null) {
                      setSwapFirstIdx(idx);
                    } else if (swapFirstIdx === idx) {
                      setSwapFirstIdx(null);
                    } else {
                      const nxt = [...tiles];
                      [nxt[swapFirstIdx], nxt[idx]] = [nxt[idx], nxt[swapFirstIdx]];
                      customStartRef.current = { kind: 'fifteen', size: fifteenSize, tiles: nxt };
                      setTiles(nxt);
                      setSwapFirstIdx(null);
                    }
                    return;
                  }
                  slideTile(idx, true);
                }}
                className={`w-14 h-14 rounded-lg border-2 font-mono text-lg font-bold flex items-center justify-center transition-colors ${
                  swapFirstIdx === idx
                    ? 'ring-2 ring-amber-500 border-amber-500 bg-amber-100 dark:bg-amber-950/60'
                    : t === 0
                      ? 'bg-transparent border-dashed border-[var(--border)] cursor-default'
                      : t === idx + 1
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-200 cursor-pointer'
                        : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--left)] cursor-pointer'
                } ${t !== 0 && lastSlide?.idx === idx ? lastSlide.dirClass : ''}`}
              >
                {t || ''}
              </button>
            ))}
          </div>
        </div>
      )}

      {variant === 'rubiks' && (
        <div className="panel-subtle p-4 space-y-4">
          {/* Unfolded 2D Net */}
          <div className="flex flex-col items-center gap-1 overflow-x-auto">
            {(['U', 'MID', 'D'] as const).map((band) => {
              if (band === 'MID') {
                return (
                  <div key="mid" className="flex gap-1">
                    {(['L', 'F', 'R', 'B'] as FaceKey[]).map((fk) => (
                      <div key={fk} className="grid grid-cols-3 gap-0.5 p-1 bg-zinc-900 rounded">
                        {cube[fk].map((col, idx) => (
                          <div
                            key={idx}
                            className={`w-6 h-6 rounded-sm border border-black/30 transition-colors duration-150 ${
                              changedStickers.has(`${fk}-${idx}`) ? 'animate-ww-cube-turn' : ''
                            }`}
                            style={{ backgroundColor: FACE_COLORS[col] }}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                );
              }
              return (
                <div key={band} className="grid grid-cols-3 gap-0.5 p-1 bg-zinc-900 rounded -ml-[78px]">
                  {cube[band].map((col, idx) => (
                    <div
                      key={idx}
                      className={`w-6 h-6 rounded-sm border border-black/30 transition-colors duration-150 ${
                        changedStickers.has(`${band}-${idx}`) ? 'animate-ww-cube-turn' : ''
                      }`}
                      style={{ backgroundColor: FACE_COLORS[col] }}
                    />
                  ))}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap justify-center gap-1.5">
            {(['U', 'D', 'L', 'R', 'F', 'B'] as FaceKey[]).flatMap((f) => [
              f,
              `${f}'`,
            ]).map((mv) => (
              <button
                key={mv}
                type="button"
                onClick={() => runCubeSeq(mv, mv, 'turn')}
                className="btn-secondary font-mono text-xs px-2.5 py-1"
              >
                {mv}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-2 pt-2 border-t border-[var(--border)]">
            {[
              { label: 'Commutator [R, U] (R U R′ U′)', seq: "R U R' U'" },
              { label: '3-Edge Cycle (F2 U L R′ F2 L′ R U F2)', seq: "F F U L R' F F L' R U F F" },
              { label: 'Scramble', seq: "R U F' L2 D R' B U2" },
            ].map((mac) => (
              <button
                key={mac.label}
                type="button"
                onClick={() => runCubeSeq(mac.seq, mac.label, 'macro')}
                className="text-xs px-2.5 py-1 rounded bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200 border border-amber-300 dark:border-amber-800"
              >
                {mac.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {variant === 'soma' && (
        <div className="panel-subtle p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {SOMA_PIECES.map((p, idx) => {
              const used = placedPieces.has(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    playSound('select');
                    setActivePieceIdx(idx);
                    setPieceShape(p.cells);
                  }}
                  className={`text-xs font-mono px-2.5 py-1 rounded border flex items-center gap-1.5 ${
                    activePieceIdx === idx
                      ? 'ring-2 ring-blue-500 border-transparent bg-[var(--surface)]'
                      : 'bg-[var(--surface)] border-[var(--border)]'
                  } ${used ? 'opacity-50' : ''}`}
                >
                  <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: p.color }} />
                  <span>{p.name}</span>
                </button>
              );
            })}
            <div className="flex gap-1 ml-2">
              {(['x', 'y', 'z'] as const).map((ax) => (
                <button
                  key={ax}
                  type="button"
                  onClick={() => rotatePiece(ax)}
                  className="btn-secondary text-xs px-2 py-1"
                >
                  Rot {ax.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* 3 Layers of the 3x3x3 Cube */}
          <div className="flex flex-wrap justify-center gap-6">
            {somaGrid.map((layer, z) => (
              <div key={z} className="space-y-1 text-center">
                <div className="text-xs font-mono text-[var(--ink-muted)]">Layer z={z + 1}</div>
                <div className="grid grid-cols-3 gap-1">
                  {layer.map((row, y) =>
                    row.map((cell, x) => {
                      const activeP = SOMA_PIECES[activePieceIdx];
                      const canPlace = pieceShape.every(([dx, dy, dz]) => {
                        const nx = x + dx;
                        const ny = y + dy;
                        const nz = z + dz;
                        return (
                          nx >= 0 &&
                          nx < 3 &&
                          ny >= 0 &&
                          ny < 3 &&
                          nz >= 0 &&
                          nz < 3 &&
                          somaGrid[nz][ny][nx] === null
                        );
                      });
                      const pColor = cell ? SOMA_PIECES.find((p) => p.id === cell)?.color : undefined;
                      return (
                        <button
                          key={`${x}-${y}-${z}`}
                          type="button"
                          onClick={() => {
                            if (cell) {
                              playSound('undo');
                              // Remove entire piece
                              setSomaGrid((g) =>
                                g.map((l) => l.map((r) => r.map((v) => (v === cell ? null : v))))
                              );
                            } else if (!placedPieces.has(activeP.id) && canPlace) {
                              const nxt = somaGrid.map((l) => l.map((r) => [...r]));
                              const placed = new Set<string>();
                              for (const [dx, dy, dz] of pieceShape) {
                                nxt[z + dz][y + dy][x + dx] = activeP.id;
                                placed.add(`${x + dx}-${y + dy}-${z + dz}`);
                              }
                              if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
                              setLastSomaCells(placed);
                              animTimerRef.current = window.setTimeout(() => setLastSomaCells(new Set()), 320);
                              setSomaGrid(nxt);
                              playSound('domino');
                              if (onMoveMade) onMoveMade({ action: 'place-soma', valid: true, isOptimal: true });
                            }
                          }}
                          className={`w-11 h-11 rounded border border-[var(--border)] text-xs font-bold flex items-center justify-center transition-colors ${
                            lastSomaCells.has(`${x}-${y}-${z}`) ? 'animate-ww-domino-snap' : ''
                          }`}
                          style={{
                            backgroundColor: pColor ?? 'var(--surface)',
                            color: pColor ? '#ffffff' : 'var(--ink-muted)',
                          }}
                        >
                          {cell ?? (canPlace && !placedPieces.has(activeP.id) ? '+' : '')}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {variant === 'hanoi-rings' && (
        <div className="panel-subtle p-4 space-y-4">
          {hanoiMode === 'hanoi' ? (
            <div className="grid grid-cols-3 gap-3 items-end">
              {pegs.map((peg, pIdx) => (
                <button
                  key={pIdx}
                  type="button"
                  onClick={() => {
                    if (selPeg === null) {
                      if (peg.length > 0) {
                        playSound('select');
                        setSelPeg(pIdx);
                      }
                    } else if (selPeg === pIdx) {
                      setSelPeg(null);
                    } else {
                      const d = pegs[selPeg][pegs[selPeg].length - 1];
                      const topT = peg[peg.length - 1];
                      if (topT === undefined || d < topT) {
                        const nxt = pegs.map((p) => [...p]);
                        nxt[selPeg].pop();
                        nxt[pIdx].push(d);
                        if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
                        setLastHanoiDisk({ peg: pIdx, disk: d });
                        animTimerRef.current = window.setTimeout(() => setLastHanoiDisk(null), 340);
                        setPegs(nxt);
                        setSelPeg(null);
                        setMovesCount((m) => m + 1);
                        playSound('hanoi-disk', { pitch: Math.max(0.65, 1.38 - (d - 1) * 0.11) });
                        if (onMoveMade) onMoveMade({ action: 'hanoi-move', valid: true, isOptimal: true });
                      } else {
                        setSelPeg(null);
                      }
                    }
                  }}
                  className={`panel-card p-3 min-h-[150px] flex flex-col-reverse items-center gap-1.5 border-2 ${
                    selPeg === pIdx ? 'border-amber-500' : 'border-[var(--border)] hover:border-[var(--left)]'
                  }`}
                >
                  <span className="text-[11px] font-mono text-[var(--ink-muted)]">Peg {pIdx + 1}</span>
                  {peg.map((disk) => (
                    <div
                      key={disk}
                      className={`h-5 rounded-full bg-blue-600 text-white text-[10px] font-mono flex items-center justify-center ${
                        lastHanoiDisk?.peg === pIdx && lastHanoiDisk.disk === disk ? 'animate-ww-disk-drop' : ''
                      }`}
                      style={{ width: `${Math.max(20, disk * (hanoiDiskCount > 5 ? 18 : 24) + 12)}px` }}
                    >
                      {disk}
                    </div>
                  ))}
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-3 text-center">
              <div className="flex flex-wrap justify-center gap-3">
                {rings.map((on, idx) => {
                      const legal = makerOpen || canToggleRing(idx);
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={!legal}
                          onClick={() => {
                            const nxt = [...rings];
                            nxt[idx] = !nxt[idx];
                            if (makerOpen) {
                              customStartRef.current = { kind: 'rings', rings: nxt };
                              setRings(nxt);
                              return;
                            }
                            const nxtBinary = grayValueOf(nxt);
                        if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
                        setLastRingIdx(idx);
                        animTimerRef.current = window.setTimeout(() => setLastRingIdx(null), 320);
                        setRings(nxt);
                        setMovesCount((m) => m + 1);
                        playSound('ring-clink', { pitch: 0.84 + idx * 0.08 });
                        if (onMoveMade) {
                          onMoveMade({
                            action: 'toggle-ring',
                            valid: true,
                            isOptimal: nxtBinary < grayStepsRemaining,
                            summary: `Toggled Ring ${idx + 1}`,
                          });
                        }
                      }}
                      className={`w-14 h-20 rounded-xl border-2 flex flex-col items-center justify-center gap-1 transition-all ${
                        on
                          ? 'bg-amber-100 border-amber-500 text-amber-950 dark:bg-amber-950/60 dark:text-amber-200'
                          : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)]'
                      } ${legal ? 'ring-2 ring-emerald-500 cursor-pointer' : 'opacity-50 cursor-not-allowed'} ${
                        lastRingIdx === idx ? 'animate-ww-ring-swing' : ''
                      }`}
                    >
                      <span className="text-xs font-mono">Ring {idx + 1}</span>
                      <span className="text-sm font-bold">{on ? 'ON' : 'OFF'}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[var(--ink-muted)]">
                Ring 1 toggles freely; Ring k toggles only when Ring k−1 is ON and all earlier rings are OFF.
              </p>
            </div>
          )}
        </div>
      )}

      {showAnalysis && (
        <div className="panel-subtle p-3.5 border-l-4 border-l-amber-500 text-xs font-mono space-y-1">
          {variant === 'fifteen' && (
            <div>
              Inversions: <strong>{invInfo.inversions}</strong> | Blank row from bottom:{' '}
              <strong>{invInfo.blankRowFromBottom}</strong> | Status:{' '}
              <strong className={invInfo.solvable ? 'text-emerald-600' : 'text-red-600'}>
                {invInfo.solvable ? 'SOLVABLE (even parity)' : 'MATHEMATICALLY UNSOLVABLE (odd parity!)'}
              </strong>
            </div>
          )}
          {variant === 'rubiks' && (
            <div>
              Cube Invariants (Ch. 24): Corner twist sum ≡ 0 (mod 3), Edge flip sum ≡ 0 (mod 2), Permutation parity of corners = Permutation parity of edges!
            </div>
          )}
          {variant === 'soma' && (
            <div>
              Conway’s Corner Parity: A 3×3×3 cube has 8 corners; the T-piece must cover an EVEN number of corners (2 or 0) in every valid solution!
            </div>
          )}
          {variant === 'hanoi-rings' && (
            <div>
              {hanoiMode === 'hanoi'
                ? `Optimal length for ${hanoiDiskCount} disks: 2^${hanoiDiskCount} - 1 = ${(1 << hanoiDiskCount) - 1} moves (current: ${movesCount}).`
                : `Reflected Gray Code state [${rings.map((r) => (r ? 1 : 0)).join('')}] → Exact minimum moves to clear all rings: ${grayStepsRemaining}`}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
