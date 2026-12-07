import { useEffect, useMemo, useRef, useState } from 'react';
import { GameEngineProps } from '../types/game';
import {
  findOctalWinningMove,
  mex,
  misereNimGenus,
  nimSum,
  parseOctalCode,
  solveMisereNim,
  solveOctal,
} from '../math/impartial';
import { GameMakerPanel } from '../components/GameMakerPanel';
import { EngineToolbar } from './EngineToolbar';
import { playSound } from '../audio/soundEngine';
import { useMakerUndo } from '../hooks/useMakerUndo';

const SUB_SETS = [
  { id: '123', label: 'Take {1, 2, 3}', set: [1, 2, 3] },
  { id: '134', label: 'Take {1, 3, 4}', set: [1, 3, 4] },
  { id: '147', label: 'Take {1, 4, 7}', set: [1, 4, 7] },
];

const OCTAL_CODES = [
  { id: '.77', label: 'Kayles (.77)' },
  { id: '.07', label: "Dawson's (.07)" },
  { id: '.15', label: 'Guiles (.15)' },
  { id: '.6', label: 'Officers (.6)' },
  { id: '.33', label: 'Code .33' },
];

function computeDimOrPrimGrundy(mode: 'dim' | 'prim', maxN: number): number[] {
  const g = [0];
  for (let n = 1; n <= maxN; n++) {
    const reach = new Set<number>();
    if (mode === 'dim') {
      // Remove proper divisor d of n (including 1, d < n)
      for (let d = 1; d < n; d++) {
        if (n % d === 0) reach.add(g[n - d]);
      }
    } else {
      // Prim: remove k coprime to n (1 <= k <= n)
      const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
      for (let k = 1; k <= n; k++) {
        if (gcd(n, k) === 1) reach.add(g[n - k]);
      }
    }
    g.push(mex(reach));
  }
  return g;
}

function hasLegalOctalMove(code: string, arr: number[]): boolean {
  const { digits } = parseOctalCode(code);
  for (const h of arr) {
    if (h <= 0) continue;
    for (let k = 1; k <= Math.min(h, digits.length); k++) {
      const mask = digits[k - 1];
      const rem = h - k;
      if (rem === 0 && (mask & 1) !== 0) return true;
      if (rem > 0 && (mask & 2) !== 0) return true;
      if (rem > 1 && (mask & 4) !== 0) return true;
    }
  }
  return false;
}

export function TakeAndBreakEngine({
  game,
  tutorialPreset,
  showAnalysis,
  onMoveMade,
  demoTrigger = 0,
}: GameEngineProps) {
  const variant = game.variant;
  const isMisere = variant === 'misere-lab';
  const isPinRow =
    variant === 'kayles' ||
    variant === 'dawsons-kayles' ||
    variant === 'guiles' ||
    variant === 'dawsons-chess' ||
    variant === 'octal-lab';

  const defaultHeaps = (): number[] => {
    if (variant === 'nim' || variant === 'poker-nim' || isMisere) return [3, 4, 5];
    if (variant === 'moores-nim') return [3, 5, 6, 4];
    if (variant === 'subtraction') return [10, 7];
    if (variant === 'grundy' || variant === 'lasker') return [8];
    if (variant === 'dim-prim') return [12, 9];
    if (variant === 'rims-rayles') return [5, 4];
    return [9];
  };

  const [heaps, setHeaps] = useState<number[]>(defaultHeaps);
  const [octalCode, setOctalCode] = useState(
    variant === 'dawsons-kayles' || variant === 'dawsons-chess'
      ? '.07'
      : variant === 'guiles'
        ? '.15'
        : '.77'
  );
  const [subSet, setSubSet] = useState<number[]>([1, 2, 3]);
  const [mooreK, setMooreK] = useState(2);
  const [mooreSelection, setMooreSelection] = useState<Record<number, number>>({});
  const [dimMode, setDimMode] = useState<'dim' | 'prim'>('dim');
  const [rimsRaylesMode, setRimsRaylesMode] = useState<'rims' | 'rayles'>('rayles');
  const [pokerPocket, setPokerPocket] = useState<{ L: number; R: number }>({ L: 3, R: 3 });

  const [turn, setTurn] = useState<'L' | 'R'>('L');
  const [vsAI, setVsAI] = useState(true);
  const [winner, setWinner] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [makerOpen, setMakerOpen] = useState(false);
  const [makerHeapCount, setMakerHeapCount] = useState(() => defaultHeaps().length);
  const [makerMaxHeap, setMakerMaxHeap] = useState(12);
  const [makerPocket, setMakerPocket] = useState(3);
  const [octalInput, setOctalInput] = useState(
    variant === 'dawsons-kayles' || variant === 'dawsons-chess'
      ? '.07'
      : variant === 'guiles'
        ? '.15'
        : '.77'
  );
  const [moveFeedback, setMoveFeedback] = useState<{
    seq: number;
    heapIdx: number;
    label: string;
    isSplit: boolean;
  } | null>(null);
  const lastDemoRef = useRef(demoTrigger);
  const fbTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const customStartRef = useRef<number[] | null>(null);

  const resetGame = (customHeaps?: number[], pocketCount?: number) => {
    const p = pocketCount ?? makerPocket;
    setHeaps(customHeaps ? [...customHeaps] : defaultHeaps());
    setTurn('L');
    setWinner(null);
    setHistory([]);
    setMooreSelection({});
    setPokerPocket({ L: p, R: p });
    setMoveFeedback(null);
  };

  useEffect(() => {
    setMakerOpen(false);
    customStartRef.current = null;
    setMakerPocket(3);
    const code =
      variant === 'dawsons-kayles' || variant === 'dawsons-chess'
        ? '.07'
        : variant === 'guiles'
          ? '.15'
          : (tutorialPreset?.octalCode as string) ?? '.77';
    setOctalCode(code);
    setOctalInput(code);
    if (tutorialPreset?.subSet) setSubSet(tutorialPreset.subSet as number[]);
    if (tutorialPreset?.mooreK) setMooreK(tutorialPreset.mooreK as number);
    if (tutorialPreset?.dimMode) setDimMode(tutorialPreset.dimMode as 'dim' | 'prim');
    const init = (tutorialPreset?.heaps as number[] | undefined) ?? defaultHeaps();
    setMakerHeapCount(init.length);
    resetGame(tutorialPreset?.heaps as number[] | undefined, 3);
  }, [game.id, tutorialPreset]);

  const makerUndo = useMakerUndo<{
    heaps: number[];
    octalCode: string;
    subSet: number[];
    mooreK: number;
    dimMode: 'dim' | 'prim';
    rimsRaylesMode: 'rims' | 'rayles';
    makerPocket: number;
    customStart: number[] | null;
  }>({
    active: makerOpen,
    resetKey: game.id,
    snapshotKey: makerOpen
      ? JSON.stringify({
          heaps,
          octalCode,
          subSet,
          mooreK,
          dimMode,
          rimsRaylesMode,
          makerPocket,
        })
      : '',
    getSnapshot: () => ({
      heaps: [...heaps],
      octalCode,
      subSet: [...subSet],
      mooreK,
      dimMode,
      rimsRaylesMode,
      makerPocket,
      customStart: customStartRef.current ? [...customStartRef.current] : null,
    }),
    applySnapshot: (snap) => {
      customStartRef.current = snap.customStart ? [...snap.customStart] : null;
      setOctalCode(snap.octalCode);
      setOctalInput(snap.octalCode);
      setSubSet([...snap.subSet]);
      setMooreK(snap.mooreK);
      setDimMode(snap.dimMode);
      setRimsRaylesMode(snap.rimsRaylesMode);
      setMakerPocket(snap.makerPocket);
      resetGame(snap.heaps, snap.makerPocket);
    },
  });

  // Grundy table for current variant
  const grundyTable = useMemo(() => {
    const maxN = Math.max(20, ...heaps, 16);
    if (isPinRow) return solveOctal(octalCode, maxN).grundy;
    if (variant === 'rims-rayles') {
      return rimsRaylesMode === 'rayles'
        ? solveOctal('.77', maxN).grundy
        : Array.from({ length: maxN + 1 }, (_, i) => i);
    }
    if (variant === 'subtraction') {
      const g = [0];
      for (let n = 1; n <= maxN; n++) {
        const s = new Set<number>();
        for (const d of subSet) if (n >= d) s.add(g[n - d]);
        g.push(mex(s));
      }
      return g;
    }
    if (variant === 'grundy') {
      const g = [0];
      for (let n = 1; n <= maxN; n++) {
        const s = new Set<number>();
        for (let a = 1; a < n / 2; a++) s.add(g[a] ^ g[n - a]);
        g.push(mex(s));
      }
      return g;
    }
    if (variant === 'lasker') {
      // Lasker's Nim formula: g(4k+1)=4k+1, g(4k+2)=4k+2, g(4k+3)=4k+4, g(4k+4)=4k+3
      const g = [0];
      for (let n = 1; n <= maxN; n++) {
        const s = new Set<number>();
        for (let a = 0; a < n; a++) s.add(g[a]);
        for (let a = 1; a <= Math.floor(n / 2); a++) s.add(g[a] ^ g[n - a]);
        g.push(mex(s));
      }
      return g;
    }
    if (variant === 'dim-prim') {
      return computeDimOrPrimGrundy(dimMode, maxN);
    }
    return Array.from({ length: maxN + 1 }, (_, i) => i);
  }, [variant, heaps, octalCode, subSet, dimMode, rimsRaylesMode, isPinRow]);

  const baseKColumnBadBits = (arr: number[], k: number) => {
    let badBits = 0;
    for (let bit = 0; bit < 8; bit++) {
      let col = 0;
      for (const h of arr) if ((h & (1 << bit)) !== 0) col++;
      if (col % (k + 1) !== 0) badBits |= 1 << bit;
    }
    return badBits;
  };

  const currentNimber = useMemo(() => {
    if (variant === 'moores-nim') {
      return baseKColumnBadBits(heaps, mooreK);
    }
    return nimSum(heaps.map((h) => grundyTable[h] ?? 0));
  }, [heaps, grundyTable, variant, mooreK]);

  const commitHeaps = (nextHeaps: number[], desc: string, byUser: boolean, explicitOpt?: boolean) => {
    const cleaned = nextHeaps.filter((h) => h > 0);
    let isOpt = explicitOpt;
    if (isOpt === undefined) {
      if (isMisere) {
        const hadWin = solveMisereNim(heaps).isWinning;
        isOpt = !hadWin || !solveMisereNim(cleaned.length > 0 ? cleaned : [0]).isWinning;
      } else if (variant === 'moores-nim') {
        isOpt = currentNimber === 0 || baseKColumnBadBits(cleaned, mooreK) === 0;
      } else {
        const nextXor = nimSum(cleaned.map((h) => grundyTable[h] ?? h));
        isOpt = currentNimber === 0 || nextXor === 0;
      }
    }
    // Detect which heap changed for visual feedback
    let changedIdx = 0;
    for (let i = 0; i < Math.max(heaps.length, nextHeaps.length); i++) {
      if (heaps[i] !== nextHeaps[i]) {
        changedIdx = i;
        break;
      }
    }
    const isSplit = cleaned.length > heaps.filter((h) => h > 0).length;
    const oldVal = heaps[changedIdx] ?? 0;
    const newVal = nextHeaps[changedIdx] ?? 0;
    const badgeLabel = isSplit
      ? 'Split!'
      : newVal > oldVal
        ? `+${newVal - oldVal}`
        : `-${oldVal - newVal}`;
    if (fbTimerRef.current) clearTimeout(fbTimerRef.current);
    setMoveFeedback({ seq: Date.now(), heapIdx: changedIdx, label: badgeLabel, isSplit });
    fbTimerRef.current = setTimeout(() => setMoveFeedback(null), 550);

    setHeaps(cleaned.length > 0 ? cleaned : [0]);
    setHistory((h) => [...h, `P${turn === 'L' ? 1 : 2}: ${desc}`]);

    const actor = byUser ? 'user' : 'ai';
    if (isSplit || isPinRow || (variant === 'rims-rayles' && rimsRaylesMode === 'rayles')) {
      playSound('split', { actor });
    } else {
      playSound('take', { actor, pitch: newVal > oldVal ? 1.18 : 1.0 });
    }

    const emptyNow = cleaned.length === 0;
    // Also check if no legal moves exist (e.g. Grundy heap <= 2 or Dawson's heap <= 1)
    let anyLegal = !emptyNow;
    if (!emptyNow) {
      if (variant === 'grundy') anyLegal = cleaned.some((h) => h >= 3);
      else if (variant === 'subtraction') anyLegal = cleaned.some((h) => subSet.some((s) => h >= s));
      else if (isPinRow) anyLegal = hasLegalOctalMove(octalCode, cleaned);
      else if (variant === 'rims-rayles' && rimsRaylesMode === 'rayles') {
        anyLegal = hasLegalOctalMove('.77', cleaned);
      }
    }

    if (!anyLegal) {
      if (isMisere) {
        // Player who JUST took the last object loses in Misère!
        setWinner(`Player ${turn === 'L' ? 2 : 1} wins! (P${turn === 'L' ? 1 : 2} forced to make last move)`);
      } else {
        setWinner(`Player ${turn === 'L' ? 1 : 2} wins!`);
      }
    } else {
      setTurn((t) => (t === 'L' ? 'R' : 'L'));
    }

    if (byUser && onMoveMade) {
      onMoveMade({
        action: !anyLegal && !isMisere ? 'win' : 'move',
        valid: true,
        isOptimal: isOpt,
        summary: desc,
      });
    }
  };

  // Find an optimal move for AI / Hint / Demo
  const bestMoveFn = (): (() => void) | null => {
    const active = heaps.filter((h) => h > 0);
    if (active.length === 0) return null;

    if (isMisere) {
      const sol = solveMisereNim(heaps);
      if (sol.move) {
        const { heapIndex, newSize } = sol.move;
        return () => {
          const nxt = [...heaps];
          nxt[heapIndex] = newSize;
          commitHeaps(nxt, `Heap ${heapIndex + 1} → ${newSize}`, false, true);
        };
      }
    } else if (isPinRow || (variant === 'rims-rayles' && rimsRaylesMode === 'rayles')) {
      const activeCode = isPinRow ? octalCode : '.77';
      const om = findOctalWinningMove(activeCode, heaps);
      if (om) {
        return () => {
          const nxt = [...heaps];
          const parts = [om.splitLeft, om.splitRight].filter((x) => x > 0);
          nxt.splice(om.heapIndex, 1, ...parts);
          commitHeaps(nxt, `Removed ${om.removeCount}`, false, true);
        };
      }
    } else if (variant === 'nim' || variant === 'poker-nim') {
      const xr = nimSum(heaps);
      if (xr !== 0) {
        for (let i = 0; i < heaps.length; i++) {
          const tgt = heaps[i] ^ xr;
          if (tgt < heaps[i]) {
            return () => {
              const nxt = [...heaps];
              nxt[i] = tgt;
              commitHeaps(nxt, `Heap ${i + 1}: ${heaps[i]} → ${tgt}`, false, true);
            };
          }
        }
      }
    }

    // Generic Grundy fallback: search for move leaving 0 XOR
    for (let i = 0; i < heaps.length; i++) {
      const h = heaps[i];
      if (h === 0) continue;
      if (variant === 'grundy') {
        for (let a = 1; a < h / 2; a++) {
          const nxt = [...heaps];
          nxt.splice(i, 1, a, h - a);
          if (nimSum(nxt.map((x) => grundyTable[x] ?? 0)) === 0) {
            return () => commitHeaps(nxt, `Split ${h} into ${a} + ${h - a}`, false, true);
          }
        }
      } else if (variant === 'subtraction') {
        for (const d of subSet) {
          if (h >= d) {
            const nxt = [...heaps];
            nxt[i] = h - d;
            if (nimSum(nxt.map((x) => grundyTable[x] ?? 0)) === 0) {
              return () => commitHeaps(nxt, `Take ${d} from ${h}`, false, true);
            }
          }
        }
      }
    }

    // Legal default move
    for (let i = 0; i < heaps.length; i++) {
      const h = heaps[i];
      if (h === 0) continue;
      if (variant === 'grundy') {
        if (h >= 3) {
          return () => {
            const nxt = [...heaps];
            nxt.splice(i, 1, 1, h - 1);
            commitHeaps(nxt, `Split ${h} into 1 + ${h - 1}`, false, currentNimber === 0);
          };
        }
      } else if (variant === 'subtraction') {
        const d = subSet.find((x) => h >= x);
        if (d) {
          return () => {
            const nxt = [...heaps];
            nxt[i] = h - d;
            commitHeaps(nxt, `Take ${d} from ${h}`, false, currentNimber === 0);
          };
        }
      } else if (isPinRow || (variant === 'rims-rayles' && rimsRaylesMode === 'rayles')) {
        const activeCode = isPinRow ? octalCode : '.77';
        const { digits } = parseOctalCode(activeCode);
        for (let k = 1; k <= Math.min(h, digits.length); k++) {
          const mask = digits[k - 1];
          const rem = h - k;
          if (rem === 0 && (mask & 1) !== 0) {
            return () => {
              const nxt = [...heaps];
              nxt[i] = 0;
              commitHeaps(nxt, `Removed ${k} from heap ${i + 1}`, false, currentNimber === 0);
            };
          }
          if (rem > 0 && (mask & 2) !== 0) {
            return () => {
              const nxt = [...heaps];
              nxt[i] = rem;
              commitHeaps(nxt, `Removed ${k} from heap ${i + 1}`, false, currentNimber === 0);
            };
          }
          if (rem > 1 && (mask & 4) !== 0) {
            return () => {
              const nxt = [...heaps];
              nxt.splice(i, 1, 1, rem - 1);
              commitHeaps(nxt, `Removed ${k} & split ${h} → 1+${rem - 1}`, false, currentNimber === 0);
            };
          }
        }
      } else {
        return () => {
          const nxt = [...heaps];
          nxt[i] = h - 1;
          commitHeaps(nxt, `Take 1 from heap ${i + 1}`, false, currentNimber === 0);
        };
      }
    }
    return null;
  };

  useEffect(() => {
    if (!vsAI || turn !== 'R' || winner || makerOpen) return;
    const fn = bestMoveFn();
    if (!fn) return;
    const timer = setTimeout(fn, 360);
    return () => clearTimeout(timer);
  }, [turn, vsAI, winner, heaps, makerOpen]);

  useEffect(() => {
    if (demoTrigger > lastDemoRef.current) {
      lastDemoRef.current = demoTrigger;
      const fn = bestMoveFn();
      if (fn && onMoveMade) {
        // Trigger as user demo
        const active = heaps.filter((h) => h > 0);
        if (active.length > 0) {
          fn();
          onMoveMade({ action: 'demo', valid: true, isOptimal: true, summary: 'Demonstrated optimal move' });
        }
      }
    }
  }, [demoTrigger]);

  // Interactive pin knock for pin rows (click 1 pin or 2 adjacent pins)
  const knockPin = (heapIdx: number, pinPos: number, count: 1 | 2) => {
    if (winner || makerOpen) return;
    const h = heaps[heapIdx];
    if (pinPos + count > h) return;
    const leftLen = pinPos;
    const rightLen = h - (pinPos + count);
    const parts = [leftLen, rightLen].filter((x) => x > 0);
    const nxt = [...heaps];
    nxt.splice(heapIdx, 1, ...parts);
    const prevXor = currentNimber;
    const nextXor = nimSum(nxt.map((x) => grundyTable[x] ?? 0));
    commitHeaps(nxt, `Knocked ${count} pin(s) at pos ${pinPos + 1}`, true, prevXor === 0 || nextXor === 0);
  };

  const misereInfo = useMemo(() => (isMisere ? misereNimGenus(heaps) : null), [isMisere, heaps]);

  return (
    <div className="panel-card p-4 sm:p-5 space-y-4">
      <EngineToolbar
        turnLabel={`Turn: Player ${turn === 'L' ? '1' : '2'} ${isMisere ? '(MISÈRE: last move LOSES!)' : ''}`}
        turnColorClass="text-emerald-600 dark:text-emerald-400"
        winnerText={winner}
        vsAI={vsAI}
        onToggleAI={() => setVsAI((v) => !v)}
        onReset={() => resetGame(customStartRef.current ?? undefined)}
        makerOpen={makerOpen}
        onToggleMaker={() => setMakerOpen((v) => !v)}
        extraControls={
          <div className="flex flex-wrap items-center gap-2">
            {variant === 'octal-lab' && (
              <div className="flex flex-wrap gap-1">
                {OCTAL_CODES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setOctalCode(c.id);
                      resetGame([9]);
                    }}
                    className={`text-xs px-2 py-1 rounded border ${
                      octalCode === c.id ? 'bg-[var(--left)] text-white border-transparent' : 'bg-[var(--surface-alt)] border-[var(--border)]'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            )}
            {variant === 'subtraction' && (
              <div className="flex gap-1">
                {SUB_SETS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setSubSet(s.set);
                      resetGame([10, 7]);
                    }}
                    className={`text-xs px-2 py-1 rounded border ${
                      JSON.stringify(subSet) === JSON.stringify(s.set)
                        ? 'bg-[var(--left)] text-white border-transparent'
                        : 'bg-[var(--surface-alt)] border-[var(--border)]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}
            {variant === 'dim-prim' && (
              <div className="flex gap-1">
                {(['dim', 'prim'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setDimMode(m);
                      resetGame([12, 9]);
                    }}
                    className={`text-xs px-2.5 py-1 rounded border uppercase ${
                      dimMode === m ? 'bg-[var(--left)] text-white border-transparent' : 'bg-[var(--surface-alt)] border-[var(--border)]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}
            {variant === 'rims-rayles' && (
              <div className="flex gap-1">
                {(['rayles', 'rims'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setRimsRaylesMode(m);
                      resetGame([5, 4]);
                    }}
                    className={`text-xs px-2.5 py-1 rounded border capitalize ${
                      rimsRaylesMode === m ? 'bg-[var(--left)] text-white border-transparent' : 'bg-[var(--surface-alt)] border-[var(--border)]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}
          </div>
        }
      />

      {makerOpen && (
        <GameMakerPanel
          title={isPinRow ? 'Pin Row & Rules Builder' : 'Heap & Rule Builder'}
          hint="Configure heap counts, individual sizes, and game parameters manually or randomize a fresh position."
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          onRandomize={() => {
            const count = Math.max(1, Math.min(8, makerHeapCount));
            const minH = variant === 'grundy' ? 3 : variant === 'dim-prim' ? 2 : 1;
            const maxH = Math.max(minH + 1, Math.min(24, makerMaxHeap));
            const next = Array.from(
              { length: count },
              () => minH + Math.floor(Math.random() * (maxH - minH + 1))
            );
            customStartRef.current = next;
            resetGame(next);
          }}
          onDone={() => setMakerOpen(false)}
        >
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Random Heaps ({makerHeapCount}):</span>
              <input
                type="range"
                min={1}
                max={8}
                value={makerHeapCount}
                onChange={(e) => setMakerHeapCount(Number(e.target.value))}
                className="w-20"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Max Size ({makerMaxHeap}):</span>
              <input
                type="range"
                min={3}
                max={24}
                value={makerMaxHeap}
                onChange={(e) => setMakerMaxHeap(Number(e.target.value))}
                className="w-24"
              />
            </label>
            {variant === 'poker-nim' && (
              <label className="inline-flex items-center gap-1.5">
                <span className="text-[var(--ink-muted)]">Starting Pocket ({makerPocket}):</span>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={makerPocket}
                  onChange={(e) => {
                    const p = Number(e.target.value);
                    setMakerPocket(p);
                    resetGame(customStartRef.current ?? heaps, p);
                  }}
                  className="w-20"
                />
              </label>
            )}
            {variant === 'moores-nim' && (
              <div className="inline-flex items-center gap-1">
                <span className="text-[var(--ink-muted)]">k (max heaps/turn):</span>
                {[1, 2, 3, 4].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setMooreK(k)}
                    className={`px-2 py-0.5 rounded border font-mono ${
                      mooreK === k
                        ? 'bg-[var(--ink)] text-[var(--surface)] border-transparent font-bold'
                        : 'border-[var(--border)] bg-[var(--surface)]'
                    }`}
                  >
                    k={k}
                  </button>
                ))}
              </div>
            )}
            {variant === 'dim-prim' && (
              <div className="inline-flex items-center gap-1">
                <span className="text-[var(--ink-muted)]">Mode:</span>
                {(['dim', 'prim'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDimMode(m)}
                    className={`px-2 py-0.5 rounded border uppercase ${
                      dimMode === m
                        ? 'bg-[var(--ink)] text-[var(--surface)] border-transparent font-bold'
                        : 'border-[var(--border)] bg-[var(--surface)]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}
            {variant === 'rims-rayles' && (
              <div className="inline-flex items-center gap-1">
                <span className="text-[var(--ink-muted)]">Rule:</span>
                {(['rayles', 'rims'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setRimsRaylesMode(m)}
                    className={`px-2 py-0.5 rounded border capitalize ${
                      rimsRaylesMode === m
                        ? 'bg-[var(--ink)] text-[var(--surface)] border-transparent font-bold'
                        : 'border-[var(--border)] bg-[var(--surface)]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}
          </div>

          {variant === 'subtraction' && (
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-[var(--ink-muted)] mr-1">Allowed removals:</span>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
                const active = subSet.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      const next = active
                        ? subSet.length > 1
                          ? subSet.filter((x) => x !== d)
                          : subSet
                        : [...subSet, d].sort((a, b) => a - b);
                      setSubSet(next);
                    }}
                    className={`w-6 h-6 rounded border font-mono font-bold ${
                      active
                        ? 'bg-[var(--left)] text-white border-transparent'
                        : 'border-[var(--border)] bg-[var(--surface)]'
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          )}

          {variant === 'octal-lab' && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[var(--ink-muted)]">Custom Octal Code:</span>
              <input
                type="text"
                value={octalInput}
                onChange={(e) => setOctalInput(e.target.value)}
                placeholder=".77"
                className="w-24 px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--surface)] font-mono"
              />
              <button
                type="button"
                onClick={() => {
                  const trimmed = octalInput.trim();
                  const normalized = trimmed.startsWith('.') ? trimmed : `.${trimmed}`;
                  if (/^\.[0-7]+$/.test(normalized)) {
                    setOctalCode(normalized);
                    setOctalInput(normalized);
                  }
                }}
                className="btn-secondary text-xs px-2.5 py-0.5"
              >
                Apply Code
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {heaps.map((h, i) => (
              <div
                key={i}
                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border)] bg-[var(--surface)]"
              >
                <span className="font-mono text-[var(--ink-muted)]">#{i + 1}:</span>
                <button
                  type="button"
                  onClick={() => {
                    const minV = variant === 'grundy' ? 3 : 1;
                    const nxt = heaps.map((val, idx) => (idx === i ? Math.max(minV, val - 1) : val));
                    customStartRef.current = nxt;
                    resetGame(nxt);
                  }}
                  className="px-1.5 border border-[var(--border)] rounded font-bold"
                >
                  -
                </button>
                <span className="font-mono font-bold w-5 text-center">{h}</span>
                <button
                  type="button"
                  onClick={() => {
                    const nxt = heaps.map((val, idx) => (idx === i ? Math.min(24, val + 1) : val));
                    customStartRef.current = nxt;
                    resetGame(nxt);
                  }}
                  className="px-1.5 border border-[var(--border)] rounded font-bold"
                >
                  +
                </button>
                {heaps.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const nxt = heaps.filter((_, idx) => idx !== i);
                      customStartRef.current = nxt;
                      resetGame(nxt);
                    }}
                    className="ml-0.5 text-red-600 font-bold"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
            {heaps.length < 8 && (
              <button
                type="button"
                onClick={() => {
                  const nxt = [...heaps, variant === 'grundy' ? 5 : 4];
                  customStartRef.current = nxt;
                  resetGame(nxt);
                }}
                className="btn-secondary text-xs px-2.5 py-1"
              >
                + Add Heap
              </button>
            )}
          </div>
        </GameMakerPanel>
      )}

      {/* Visual Heaps / Pin Alleys / Dawson Pawns */}
      <div className="panel-subtle p-4 space-y-4">
        {isPinRow ? (
          <div className="space-y-4">
            {heaps.map((h, hIdx) => {
              if (h === 0) return null;
              const isAnimRow = moveFeedback?.heapIdx === hIdx;
              return (
                <div
                  key={isAnimRow && moveFeedback ? `${hIdx}-${moveFeedback.seq}` : hIdx}
                  className={`relative panel-card p-3 space-y-2 ${
                    isAnimRow ? (moveFeedback?.isSplit ? 'animate-ww-cake-pop' : 'animate-ww-heap-pulse') : ''
                  }`}
                >
                  {isAnimRow && moveFeedback && (
                    <span
                      key={`fb-pin-${moveFeedback.seq}`}
                      className="absolute right-3 top-2 text-xs font-mono font-bold text-amber-600 dark:text-amber-400 animate-ww-float-up pointer-events-none"
                    >
                      {moveFeedback.label}
                    </span>
                  )}
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span>
                      Row #{hIdx + 1} (length {h})
                    </span>
                    {showAnalysis && <span>Grundy = *{grundyTable[h]}</span>}
                  </div>

                  {/* Dawson's Chess 3xN board visual above pins */}
                  {variant === 'dawsons-chess' && (
                    <div className="overflow-x-auto pb-1">
                      <div className="inline-grid gap-1" style={{ gridTemplateColumns: `repeat(${h}, 26px)` }}>
                        {Array.from({ length: h }, (_, i) => (
                          <div key={`w-${i}`} className="w-6 h-6 rounded bg-blue-100 dark:bg-blue-950 border border-blue-400 text-[10px] flex items-center justify-center">
                            ♙
                          </div>
                        ))}
                        {Array.from({ length: h }, (_, i) => (
                          <div key={`e-${i}`} className="w-6 h-5 rounded bg-[var(--surface-alt)] border border-[var(--border)] text-[9px] flex items-center justify-center opacity-50">
                            ·
                          </div>
                        ))}
                        {Array.from({ length: h }, (_, i) => (
                          <div key={`b-${i}`} className="w-6 h-6 rounded bg-red-100 dark:bg-red-950 border border-red-400 text-[10px] flex items-center justify-center">
                            ♟
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-1.5">
                    {Array.from({ length: h }, (_, pIdx) => {
                      const canSingle = octalCode !== '.07' && !(octalCode === '.15' && h > 1);
                      const canDouble = pIdx + 1 < h;
                      const canTriple = octalCode === '.33' && pIdx + 2 < h;
                      return (
                        <div key={pIdx} className="flex flex-col items-center gap-1">
                          <button
                            type="button"
                            disabled={!!winner || !canSingle}
                            onClick={() => knockPin(hIdx, pIdx, 1)}
                            className={`w-8 h-11 rounded-t-full rounded-b-md border-2 font-mono text-xs font-bold flex items-center justify-center transition-transform ${
                              canSingle
                                ? 'bg-amber-100 border-amber-500 text-amber-900 dark:bg-amber-950 dark:text-amber-200 hover:-translate-y-0.5 cursor-pointer'
                                : 'bg-[var(--surface-alt)] border-[var(--border)] opacity-75'
                            }`}
                            title={canSingle ? `Knock pin ${pIdx + 1}` : 'Cannot take single pin here'}
                          >
                            {pIdx + 1}
                          </button>
                          {canDouble && !winner && (
                            <button
                              type="button"
                              onClick={() => knockPin(hIdx, pIdx, 2)}
                              className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface-alt)] border border-[var(--border)] hover:border-[var(--left)]"
                              title={`Knock pins ${pIdx + 1} & ${pIdx + 2}`}
                            >
                              {canTriple ? '2+' : 'Pair'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {heaps.map((h, hIdx) => {
              const isAnimHeap = moveFeedback?.heapIdx === hIdx;
              return (
              <div
                key={isAnimHeap && moveFeedback ? `${hIdx}-${moveFeedback.seq}` : hIdx}
                className={`relative panel-card p-3 space-y-2.5 ${
                  isAnimHeap ? (moveFeedback?.isSplit ? 'animate-ww-cake-pop' : 'animate-ww-heap-pulse') : ''
                }`}
              >
                {isAnimHeap && moveFeedback && (
                  <span
                    key={`fb-h-${moveFeedback.seq}`}
                    className="absolute right-3 top-2 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 animate-ww-float-up pointer-events-none"
                  >
                    {moveFeedback.label}
                  </span>
                )}
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold">
                    Heap #{hIdx + 1}: {h}
                  </span>
                  {showAnalysis && (
                    <span className="text-emerald-600 dark:text-emerald-400">
                      *{grundyTable[h] ?? h} ({h.toString(2).padStart(4, '0')}₂)
                    </span>
                  )}
                </div>

                {/* Counters visualization */}
                <div className="flex flex-wrap gap-1 min-h-[28px]">
                  {h === 0 ? (
                    <span className="text-xs text-[var(--ink-muted)]">Empty (0)</span>
                  ) : (
                    Array.from({ length: Math.min(h, 24) }, (_, i) => (
                      <span
                        key={i}
                        className="w-4 h-4 rounded-full bg-emerald-600 border border-emerald-300"
                      />
                    ))
                  )}
                </div>

                {/* Action buttons per variant */}
                {!winner && h > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {variant === 'grundy' &&
                      Array.from({ length: Math.floor((h - 1) / 2) }, (_, idx) => {
                        const a = idx + 1;
                        return (
                          <button
                            key={a}
                            type="button"
                            onClick={() => {
                              const nxt = [...heaps];
                              nxt.splice(hIdx, 1, a, h - a);
                              commitHeaps(nxt, `Split ${h} → ${a} + ${h - a}`, true);
                            }}
                            className="btn-secondary text-[11px] px-2 py-0.5"
                          >
                            {a}+{h - a}
                          </button>
                        );
                      })}

                    {variant === 'subtraction' &&
                      subSet
                        .filter((d) => d <= h)
                        .map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => {
                              const nxt = [...heaps];
                              nxt[hIdx] = h - d;
                              commitHeaps(nxt, `Take ${d} from ${h}`, true);
                            }}
                            className="btn-secondary text-[11px] px-2 py-0.5"
                          >
                            -{d}
                          </button>
                        ))}

                    {variant === 'dim-prim' &&
                      Array.from({ length: h }, (_, idx) => idx + 1)
                        .filter((k) => {
                          if (dimMode === 'dim') return k < h && h % k === 0;
                          const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
                          return gcd(h, k) === 1;
                        })
                        .slice(0, 8)
                        .map((k) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => {
                              const nxt = [...heaps];
                              nxt[hIdx] = h - k;
                              commitHeaps(nxt, `Take ${k} from ${h}`, true);
                            }}
                            className="btn-secondary text-[11px] px-2 py-0.5"
                          >
                            -{k}
                          </button>
                        ))}

                    {variant === 'moores-nim' && (
                      <div className="flex flex-wrap items-center gap-1 w-full">
                        {Array.from({ length: h }, (_, idx) => idx + 1).map((take) => {
                          const picked = mooreSelection[hIdx] === take;
                          return (
                            <button
                              key={take}
                              type="button"
                              onClick={() => {
                                setMooreSelection((prev) => {
                                  const next = { ...prev };
                                  if (picked) delete next[hIdx];
                                  else if (Object.keys(next).length < mooreK || hIdx in next) next[hIdx] = take;
                                  return next;
                                });
                              }}
                              className={`text-[11px] px-2 py-0.5 rounded border ${
                                picked ? 'bg-amber-500 text-white border-transparent' : 'bg-[var(--surface-alt)] border-[var(--border)]'
                              }`}
                            >
                              -{take}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {variant === 'rims-rayles' && rimsRaylesMode === 'rayles' && (
                      <>
                        {[1, 2]
                          .filter((k) => k <= h)
                          .flatMap((k) => {
                            const rem = h - k;
                            const btns = [
                              <button
                                key={`ray-take-${k}`}
                                type="button"
                                onClick={() => {
                                  const nxt = [...heaps];
                                  nxt[hIdx] = rem;
                                  commitHeaps(nxt, `Rayles loop through ${k} adjacent dot(s) in region ${hIdx + 1} (${h} → ${rem})`, true);
                                }}
                                className="btn-secondary text-[11px] px-2 py-0.5"
                              >
                                -{k} → {rem}
                              </button>,
                            ];
                            for (let a = 1; a <= Math.floor(rem / 2); a++) {
                              btns.push(
                                <button
                                  key={`ray-split-${k}-${a}`}
                                  type="button"
                                  onClick={() => {
                                    const nxt = [...heaps];
                                    nxt.splice(hIdx, 1, a, rem - a);
                                    commitHeaps(
                                      nxt,
                                      `Rayles split ${h} (-${k}) → ${a}+${rem - a}`,
                                      true
                                    );
                                  }}
                                  className="text-[11px] px-2 py-0.5 rounded bg-blue-50 border border-blue-300 text-blue-800 dark:bg-blue-950 dark:border-blue-800 dark:text-blue-200"
                                >
                                  -{k} → {a}+{rem - a}
                                </button>
                              );
                            }
                            return btns;
                          })}
                      </>
                    )}

                    {(variant === 'nim' ||
                      variant === 'poker-nim' ||
                      variant === 'lasker' ||
                      (variant === 'rims-rayles' && rimsRaylesMode === 'rims') ||
                      isMisere) && (
                      <>
                        {Array.from({ length: h }, (_, newSize) => (
                          <button
                            key={newSize}
                            type="button"
                            onClick={() => {
                              const nxt = [...heaps];
                              nxt[hIdx] = newSize;
                              commitHeaps(nxt, `Heap ${hIdx + 1}: ${h} → ${newSize}`, true);
                            }}
                            className="btn-secondary text-[11px] px-2 py-0.5"
                          >
                            →{newSize}
                          </button>
                        ))}
                        {variant === 'lasker' &&
                          Array.from({ length: Math.floor(h / 2) }, (_, idx) => idx + 1).map((a) => (
                            <button
                              key={`split-${a}`}
                              type="button"
                              onClick={() => {
                                const nxt = [...heaps];
                                nxt.splice(hIdx, 1, a, h - a);
                                commitHeaps(nxt, `Split ${h} → ${a}+${h - a}`, true);
                              }}
                              className="text-[11px] px-2 py-0.5 rounded bg-blue-50 border border-blue-300 text-blue-800 dark:bg-blue-950 dark:border-blue-800 dark:text-blue-200"
                            >
                              {a}+{h - a}
                            </button>
                          ))}
                        {variant === 'poker-nim' && pokerPocket[turn] > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setPokerPocket((p) => ({ ...p, [turn]: p[turn] - 1 }));
                              const nxt = [...heaps];
                              nxt[hIdx] = h + 1;
                              commitHeaps(nxt, `Added +1 from pocket to heap ${hIdx + 1}`, true);
                            }}
                            className="text-[11px] px-2 py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-900 dark:bg-amber-950 dark:text-amber-200"
                          >
                            +1 (pocket: {pokerPocket[turn]})
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            );})}
          </div>
        )}

        {variant === 'moores-nim' && !winner && (
          <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
            <span className="text-xs text-[var(--ink-muted)]">
              Selected {Object.keys(mooreSelection).length} / max {mooreK} heaps to reduce simultaneously.
            </span>
            <button
              type="button"
              disabled={Object.keys(mooreSelection).length === 0}
              onClick={() => {
                const nxt = heaps.map((h, i) => h - (mooreSelection[i] ?? 0));
                setMooreSelection({});
                commitHeaps(nxt, `Reduced ${Object.keys(mooreSelection).length} heap(s)`, true);
              }}
              className="btn-primary text-xs px-3 py-1.5"
            >
              Commit Moore's Move
            </button>
          </div>
        )}
      </div>

      {/* Live Analysis HUD */}
      {showAnalysis && (
        <div className="panel-subtle p-3.5 space-y-2 border-l-4 border-l-amber-500">
          {misereInfo ? (
            <div className="text-xs font-mono space-y-1">
              <div>
                Normal Nim-sum: <strong>*{misereInfo.normalG}</strong> &nbsp;|&nbsp; Misère Outcome:{' '}
                <strong className={misereInfo.misereWin ? 'text-emerald-600' : 'text-red-600'}>
                  {misereInfo.misereWin ? 'N-position (Next wins)' : 'P-position (Previous wins)'}
                </strong>
              </div>
              <div>
                Conway Tame Genus: <strong>{misereInfo.genus}</strong>
              </div>
            </div>
          ) : (
            <div className="text-xs font-mono flex flex-wrap items-center gap-4">
              <span>
                Total {variant === 'moores-nim' ? `Base-${mooreK + 1} Sum` : 'Nim-Sum'}:{' '}
                <strong>*{currentNimber}</strong>
              </span>
              <span className={currentNimber === 0 ? 'text-emerald-600' : 'text-amber-600'}>
                {currentNimber === 0 ? 'P-position (2nd player wins)' : 'N-position (1st player wins)'}
              </span>
            </div>
          )}

          {grundyTable.length <= 25 && variant !== 'nim' && variant !== 'poker-nim' && variant !== 'moores-nim' && !isMisere && (
            <div className="flex flex-wrap gap-1 pt-1">
              {grundyTable.slice(0, 16).map((g, n) => (
                <span
                  key={n}
                  className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)]"
                >
                  g({n})=*{g}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {history.length > 0 && (
        <div className="text-[11px] font-mono text-[var(--ink-muted)]">
          Last move: {history[history.length - 1]}
        </div>
      )}
    </div>
  );
}
