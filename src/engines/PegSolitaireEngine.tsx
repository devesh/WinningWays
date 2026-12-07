import { useEffect, useMemo, useRef, useState } from 'react';
import { GameEngineProps } from '../types/game';
import {
  GOLDEN_SIGMA,
  conwaySoldiersPagoda,
  pegSolitaireInvariants,
} from '../math/specialized';
import { GameMakerPanel } from '../components/GameMakerPanel';
import { EngineToolbar } from './EngineToolbar';
import { playSound } from '../audio/soundEngine';
import { useMakerUndo } from '../hooks/useMakerUndo';

type BoardType = 'english' | 'european' | 'mini';

const BOARD_TYPES: BoardType[] = ['english', 'european', 'mini'];

const BOARD_LABELS: Record<BoardType, string> = {
  english: 'English (33)',
  european: 'European (37)',
  mini: 'Mini 5×5 (25)',
};

function isEnglishValid(r: number, c: number): boolean {
  if (r < 0 || r >= 7 || c < 0 || c >= 7) return false;
  return !((r < 2 || r > 4) && (c < 2 || c > 4));
}

function isEuropeanValid(r: number, c: number): boolean {
  if (!isEnglishValid(r, c)) return false || (
    r >= 1 && r <= 5 && c >= 1 && c <= 5
  );
  return true;
}

function isMiniValid(r: number, c: number): boolean {
  return r >= 1 && r <= 5 && c >= 1 && c <= 5;
}

function isValidFor(bt: BoardType, r: number, c: number): boolean {
  if (bt === 'english') return isEnglishValid(r, c);
  if (bt === 'european') return isEuropeanValid(r, c);
  return isMiniValid(r, c);
}

const ORTHO_DIRS: Array<[number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

/**
 * Builds a guaranteed-solvable position: start from a single peg at the centre
 * and apply random reverse jumps (peg at A, B and C empty in line A-B-C ->
 * remove A, add B and C). Playing the forward jumps in reverse order solves it.
 */
function randomSolvablePosition(bt: BoardType, steps: number): Set<string> {
  const s = new Set<string>(['3,3']);
  for (let i = 0; i < steps; i++) {
    const cands: Array<{ a: string; b: string; c: string }> = [];
    for (const key of s) {
      const [r, c] = key.split(',').map(Number);
      for (const [dr, dc] of ORTHO_DIRS) {
        const br = r + dr;
        const bc = c + dc;
        const cr = r + 2 * dr;
        const cc = c + 2 * dc;
        const bKey = `${br},${bc}`;
        const cKey = `${cr},${cc}`;
        if (
          isValidFor(bt, br, bc) &&
          isValidFor(bt, cr, cc) &&
          !s.has(bKey) &&
          !s.has(cKey)
        ) {
          cands.push({ a: key, b: bKey, c: cKey });
        }
      }
    }
    if (cands.length === 0) break;
    const pick = cands[Math.floor(Math.random() * cands.length)];
    s.delete(pick.a);
    s.add(pick.b);
    s.add(pick.c);
  }
  return s;
}

type CustomStart =
  | { mode: 'solitaire'; boardType: BoardType; pegs: string[] }
  | { mode: 'soldiers'; targetRow: number; soldiers: string[] };

const SOLITAIRE_PRESETS = [
  { id: 'central', label: 'Central Solitaire (32 pegs)' },
  { id: 'cross', label: 'Cross (9 pegs)' },
  { id: 'plus', label: 'Plus (5 pegs)' },
  { id: 'fools', label: "Fool's Solitaire (6-move end)" },
];

export const SOLDIER_PRESETS: Array<{ id: string; label: string; targetRow: number; pegs: Array<[number, number]> }> = [
  {
    id: 'row2',
    label: 'Reach Row 2 (4 soldiers)',
    targetRow: 2,
    pegs: [[0, 0], [-1, 0], [0, -1], [0, -2]],
  },
  {
    id: 'row3',
    label: 'Reach Row 3 (8 soldiers)',
    targetRow: 3,
    pegs: [[0, -2], [0, -1], [0, 0], [-1, 0], [0, 1], [-1, 1], [0, 2], [-1, 2]],
  },
  {
    id: 'row4',
    label: 'Reach Row 4 (20 soldiers)',
    targetRow: 4,
    pegs: [
      [0, -2], [0, -1], [0, 0], [-1, 0], [0, 1], [-1, 1], [0, 2], [-1, 2],
      [-2, 0], [-3, 0], [-1, -1], [-2, -1], [-1, -2], [-2, -2],
      [0, 3], [0, 4], [-2, 1], [-3, 1], [-2, 2], [-2, 3],
    ],
  },
  {
    id: 'row5',
    label: 'Attempt Row 5 (Impossible!)',
    targetRow: 5,
    pegs: [
      [0, -3], [0, -2], [0, -1], [0, 0], [0, 1], [0, 2], [0, 3],
      [-1, -3], [-1, -2], [-1, -1], [-1, 0], [-1, 1], [-1, 2], [-1, 3],
      [-2, -2], [-2, -1], [-2, 0], [-2, 1], [-2, 2],
      [-3, -1], [-3, 0], [-3, 1],
      [-4, 0],
    ],
  },
];

export function PegSolitaireEngine({
  game,
  tutorialPreset,
  showAnalysis,
  onMoveMade,
  demoTrigger = 0,
}: GameEngineProps) {
  const isSoldiers = game.variant === 'conways-soldiers';

  // Peg Solitaire state (7x7)
  const [boardType, setBoardType] = useState<BoardType>('english');
  const [presetId, setPresetId] = useState('central');
  const [pegs, setPegs] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(null);
  const [undoStack, setUndoStack] = useState<Set<string>[]>([]);

  // Conway's Soldiers state: rows +5 down to -4, cols -4..+4
  const [soldierPresetId, setSoldierPresetId] = useState('row2');
  const [targetRow, setTargetRow] = useState(2);
  const [soldiers, setSoldiers] = useState<Set<string>>(new Set());
  const [makerOpen, setMakerOpen] = useState(false);
  const [targetSteps, setTargetSteps] = useState(8);
  const [armyCount, setArmyCount] = useState(8);
  const customStartRef = useRef<CustomStart | null>(null);
  const [lastJump, setLastJump] = useState<{
    fr: number;
    fc: number;
    tr: number;
    tc: number;
    mr: number;
    mc: number;
    seq: number;
  } | null>(null);

  const lastDemoRef = useRef(demoTrigger);
  const jumpSeqRef = useRef(0);
  const jumpTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (jumpTimerRef.current !== null) clearTimeout(jumpTimerRef.current);
    };
  }, []);

  const clearJumpAnim = () => {
    if (jumpTimerRef.current !== null) {
      clearTimeout(jumpTimerRef.current);
      jumpTimerRef.current = null;
    }
    setLastJump(null);
  };

  const initSolitaire = (pid = presetId, bt = boardType) => {
    clearJumpAnim();
    setPresetId(pid);
    setBoardType(bt);
    const s = new Set<string>();
    const valid = (r: number, c: number) => isValidFor(bt, r, c);
    if (pid === 'central') {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          if (valid(r, c) && !(r === 3 && c === 3)) s.add(`${r},${c}`);
        }
      }
    } else if (pid === 'cross') {
      for (const [r, c] of [[1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [3, 1], [3, 2], [3, 4], [3, 5]]) {
        s.add(`${r},${c}`);
      }
    } else if (pid === 'plus') {
      for (const [r, c] of [[2, 3], [3, 2], [3, 3], [3, 4], [4, 3]]) s.add(`${r},${c}`);
    } else if (pid === 'fools') {
      for (const [r, c] of [[3, 2], [3, 3], [3, 4], [2, 3], [4, 3], [1, 3]]) s.add(`${r},${c}`);
    }
    setPegs(s);
    setSelected(null);
    setUndoStack([]);
  };

  const initSoldiers = (pid = soldierPresetId) => {
    clearJumpAnim();
    const p = SOLDIER_PRESETS.find((x) => x.id === pid) ?? SOLDIER_PRESETS[0];
    setSoldierPresetId(p.id);
    setTargetRow(p.targetRow);
    setSoldiers(new Set(p.pegs.map(([r, c]) => `${r},${c}`)));
    setSelected(null);
    setUndoStack([]);
  };

  /** Restores the custom start position (if any). Returns true when restored. */
  const restoreCustomStart = (): boolean => {
    const cs = customStartRef.current;
    if (!cs) return false;
    clearJumpAnim();
    if (cs.mode === 'solitaire') {
      if (isSoldiers) return false;
      setBoardType(cs.boardType);
      setPegs(new Set(cs.pegs));
    } else {
      if (!isSoldiers) return false;
      setTargetRow(cs.targetRow);
      setSoldiers(new Set(cs.soldiers));
    }
    setSelected(null);
    setUndoStack([]);
    return true;
  };

  /** Applies a maker edit: updates the position, saves it as the custom start, resets history. */
  const commitSolitaireEdit = (nextPegs: Set<string>, bt: BoardType = boardType) => {
    clearJumpAnim();
    setBoardType(bt);
    setPegs(nextPegs);
    setSelected(null);
    setUndoStack([]);
    customStartRef.current = { mode: 'solitaire', boardType: bt, pegs: Array.from(nextPegs) };
  };

  const commitSoldiersEdit = (nextSoldiers: Set<string>, tRow: number = targetRow) => {
    clearJumpAnim();
    setTargetRow(tRow);
    setSoldiers(nextSoldiers);
    setSelected(null);
    setUndoStack([]);
    customStartRef.current = { mode: 'soldiers', targetRow: tRow, soldiers: Array.from(nextSoldiers) };
  };

  /** Changes board shape while keeping only pegs that are valid on the new board. */
  const switchMakerBoard = (bt: BoardType) => {
    setBoardType(bt);
    setPegs((prev) => {
      const next = new Set<string>();
      for (const key of prev) {
        const [r, c] = key.split(',').map(Number);
        if (isValidFor(bt, r, c)) next.add(key);
      }
      return next;
    });
    setSelected(null);
    setUndoStack([]);
  };

  const finishMaker = () => {
    if (isSoldiers) commitSoldiersEdit(new Set(soldiers), targetRow);
    else commitSolitaireEdit(new Set(pegs), boardType);
    setMakerOpen(false);
  };

  const randomizeMaker = () => {
    if (isSoldiers) {
      const cells: string[] = [];
      for (let r = -4; r <= 0; r++) {
        for (let c = -4; c <= 4; c++) cells.push(`${r},${c}`);
      }
      for (let i = cells.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cells[i], cells[j]] = [cells[j], cells[i]];
      }
      const count = Math.max(2, Math.min(20, armyCount));
      commitSoldiersEdit(new Set(cells.slice(0, count)), targetRow);
    } else {
      const steps = Math.max(4, Math.min(14, targetSteps));
      commitSolitaireEdit(randomSolvablePosition(boardType, steps), boardType);
    }
  };

  const makerUndo = useMakerUndo<{
    boardType: BoardType;
    pegs: string[];
    targetRow: number;
    soldiers: string[];
    customStart: CustomStart | null;
  }>({
    active: makerOpen,
    resetKey: `${game.id}:${isSoldiers ? 'soldiers' : 'solitaire'}`,
    snapshotKey: makerOpen
      ? isSoldiers
        ? `${targetRow}:${Array.from(soldiers).sort().join('|')}`
        : `${boardType}:${Array.from(pegs).sort().join('|')}`
      : '',
    getSnapshot: () => ({
      boardType,
      pegs: Array.from(pegs),
      targetRow,
      soldiers: Array.from(soldiers),
      customStart:
        customStartRef.current === null
          ? null
          : customStartRef.current.mode === 'solitaire'
            ? {
                mode: 'solitaire',
                boardType: customStartRef.current.boardType,
                pegs: [...customStartRef.current.pegs],
              }
            : {
                mode: 'soldiers',
                targetRow: customStartRef.current.targetRow,
                soldiers: [...customStartRef.current.soldiers],
              },
    }),
    applySnapshot: (snap) => {
      clearJumpAnim();
      setBoardType(snap.boardType);
      setPegs(new Set(snap.pegs));
      setTargetRow(snap.targetRow);
      setSoldiers(new Set(snap.soldiers));
      setSelected(null);
      setUndoStack([]);
      customStartRef.current =
        snap.customStart === null
          ? null
          : snap.customStart.mode === 'solitaire'
            ? {
                mode: 'solitaire',
                boardType: snap.customStart.boardType,
                pegs: [...snap.customStart.pegs],
              }
            : {
                mode: 'soldiers',
                targetRow: snap.customStart.targetRow,
                soldiers: [...snap.customStart.soldiers],
              };
    },
  });

  useEffect(() => {
    setMakerOpen(false);
    customStartRef.current = null;
    if (isSoldiers) {
      if (tutorialPreset?.soldiers) {
        setSoldiers(new Set(tutorialPreset.soldiers as string[]));
        setTargetRow((tutorialPreset.targetRow as number) ?? 2);
      } else {
        initSoldiers();
      }
    } else {
      if (tutorialPreset?.pegs) {
        setPegs(new Set(tutorialPreset.pegs as string[]));
        setSelected(null);
        setUndoStack([]);
      } else {
        initSolitaire((tutorialPreset?.presetId as string) ?? 'central');
      }
    }
  }, [game.id, tutorialPreset]);

  const activeSet = isSoldiers ? soldiers : pegs;

  const isCellAllowed = (r: number, c: number) => {
    if (isSoldiers) return r >= -4 && r <= 5 && c >= -4 && c <= 4;
    return isValidFor(boardType, r, c);
  };

  const jumpTargetsFor = (r: number, c: number) => {
    const dirs = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];
    const out: Array<{ r: number; c: number; midR: number; midC: number }> = [];
    for (const [dr, dc] of dirs) {
      const mr = r + dr;
      const mc = c + dc;
      const tr = r + 2 * dr;
      const tc = c + 2 * dc;
      if (
        isCellAllowed(tr, tc) &&
        activeSet.has(`${mr},${mc}`) &&
        !activeSet.has(`${tr},${tc}`)
      ) {
        out.push({ r: tr, c: tc, midR: mr, midC: mc });
      }
    }
    return out;
  };

  const allLegalJumps = useMemo(() => {
    const out: Array<{ fr: number; fc: number; tr: number; tc: number; mr: number; mc: number }> = [];
    for (const key of activeSet) {
      const [r, c] = key.split(',').map(Number);
      for (const t of jumpTargetsFor(r, c)) {
        out.push({ fr: r, fc: c, tr: t.r, tc: t.c, mr: t.midR, mc: t.midC });
      }
    }
    return out;
  }, [activeSet, boardType, isSoldiers]);

  const performJump = (fr: number, fc: number, tr: number, tc: number, mr: number, mc: number, byUser: boolean) => {
    const nxt = new Set(activeSet);
    nxt.delete(`${fr},${fc}`);
    nxt.delete(`${mr},${mc}`);
    nxt.add(`${tr},${tc}`);
    jumpSeqRef.current += 1;
    const seq = jumpSeqRef.current;
    if (jumpTimerRef.current !== null) clearTimeout(jumpTimerRef.current);
    setLastJump({ fr, fc, tr, tc, mr, mc, seq });
    jumpTimerRef.current = window.setTimeout(() => setLastJump(null), 440);
    setUndoStack((st) => [...st, new Set(activeSet)]);
    if (isSoldiers) setSoldiers(nxt);
    else setPegs(nxt);
    setSelected(null);
    playSound('peg-jump');

    if (byUser && onMoveMade) {
      const won = isSoldiers ? tr >= targetRow : nxt.size === 1;
      onMoveMade({
        action: won ? 'win' : 'jump',
        valid: true,
        isOptimal: true,
        summary: `Jumped (${fr},${fc}) → (${tr},${tc})`,
      });
    }
  };

  useEffect(() => {
    if (demoTrigger > lastDemoRef.current) {
      lastDemoRef.current = demoTrigger;
      if (!makerOpen && allLegalJumps.length > 0) {
        const j = allLegalJumps[0];
        performJump(j.fr, j.fc, j.tr, j.tc, j.mr, j.mc, true);
      }
    }
  }, [demoTrigger]);

  // Invariants
  const solInvariants = useMemo(() => {
    if (isSoldiers) return null;
    const coords: Array<{ r: number; c: number; hasPeg: boolean }> = [];
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        if (isCellAllowed(r, c)) coords.push({ r, c, hasPeg: pegs.has(`${r},${c}`) });
      }
    }
    return pegSolitaireInvariants(coords);
  }, [isSoldiers, pegs, boardType]);

  const soldierPagodaTotal = useMemo(() => {
    if (!isSoldiers) return 0;
    const list = Array.from(soldiers).map((k) => {
      const [r, c] = k.split(',').map(Number);
      return { r, c };
    });
    return conwaySoldiersPagoda(list, targetRow, 0);
  }, [isSoldiers, soldiers, targetRow]);

  const reachedGoal = makerOpen
    ? false
    : isSoldiers
    ? Array.from(soldiers).some((k) => Number(k.split(',')[0]) >= targetRow)
    : pegs.size === 1;

  const winnerText = reachedGoal
    ? isSoldiers
      ? `Success! A soldier reached Row ${targetRow}!`
      : pegs.has('3,3')
        ? 'Solved! Single peg left right in the center (3,3)!'
        : 'Solved! Only 1 peg remaining!'
    : !makerOpen && allLegalJumps.length === 0
      ? `No jumps remaining (${activeSet.size} pegs left).`
      : null;

  return (
    <div className="panel-card p-4 sm:p-5 space-y-4">
      <EngineToolbar
        turnLabel={
          isSoldiers
            ? `Goal: Jump a soldier to Row ${targetRow} | Soldiers: ${soldiers.size}`
            : `Pegs remaining: ${pegs.size} | Legal jumps: ${allLegalJumps.length}`
        }
        winnerText={winnerText}
        aiAvailable={false}
        onUndo={() => {
          const prev = undoStack[undoStack.length - 1];
          if (!prev) return;
          clearJumpAnim();
          if (isSoldiers) setSoldiers(prev);
          else setPegs(prev);
          setUndoStack((u) => u.slice(0, -1));
          setSelected(null);
        }}
        canUndo={undoStack.length > 0}
        onReset={() => {
          if (!restoreCustomStart()) {
            if (isSoldiers) initSoldiers(soldierPresetId);
            else initSolitaire(presetId, boardType);
          }
        }}
        makerOpen={makerOpen}
        onToggleMaker={() => setMakerOpen((m) => !m)}
        makerLabel="Game Maker"
        presets={
          isSoldiers
            ? SOLDIER_PRESETS.map((p) => ({ id: p.id, label: p.label }))
            : SOLITAIRE_PRESETS
        }
        selectedPreset={isSoldiers ? soldierPresetId : presetId}
        onSelectPreset={(id) => (isSoldiers ? initSoldiers(id) : initSolitaire(id, boardType))}
        extraControls={
          isSoldiers ? undefined : (
            <div className="inline-flex rounded border border-[var(--border)] overflow-hidden ml-auto">
              {BOARD_TYPES.map((bt) => (
                <button
                  key={bt}
                  type="button"
                  onClick={() => initSolitaire(presetId, bt)}
                  className={`text-xs px-2.5 py-1 capitalize ${
                    boardType === bt ? 'bg-[var(--left)] text-white' : 'bg-[var(--surface-alt)]'
                  }`}
                >
                  {bt}
                </button>
              ))}
            </div>
          )
        }
      />

      {makerOpen && (
        <GameMakerPanel
          title={isSoldiers ? "Conway's Soldiers Position Maker" : 'Peg Solitaire Position Maker'}
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          hint={
            isSoldiers
              ? 'Place soldiers below the frontier line, then jump them up the board.'
              : 'Toggle holes, pick a board shape, or roll a guaranteed-solvable position.'
          }
          onRandomize={randomizeMaker}
          onClear={() => {
            clearJumpAnim();
            if (isSoldiers) setSoldiers(new Set());
            else setPegs(new Set());
            setSelected(null);
            setUndoStack([]);
          }}
          onDone={finishMaker}
        >
          {isSoldiers ? (
            <>
              <label className="flex flex-wrap items-center gap-2">
                <span className="font-medium">Target row:</span>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={targetRow}
                  onChange={(e) =>
                    setTargetRow(Math.max(1, Math.min(5, Number(e.target.value) || 1)))
                  }
                  className="w-16 px-2 py-1 rounded border border-[var(--border)] bg-[var(--surface)]"
                />
                <span className="text-[var(--ink-muted)]">Reach this row to win.</span>
              </label>
              <label className="flex flex-wrap items-center gap-2">
                <span className="font-medium">Random army size:</span>
                <input
                  type="range"
                  min={2}
                  max={20}
                  value={armyCount}
                  onChange={(e) => setArmyCount(Number(e.target.value))}
                />
                <span className="font-mono">{armyCount}</span>
              </label>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">Board shape:</span>
                {BOARD_TYPES.map((bt) => (
                  <button
                    key={bt}
                    type="button"
                    onClick={() => switchMakerBoard(bt)}
                    className={`px-2.5 py-1 rounded-md border transition-colors ${
                      boardType === bt
                        ? 'bg-[var(--left)] text-white border-transparent'
                        : 'bg-[var(--surface-alt)] border-[var(--border)] hover:border-[var(--left)]'
                    }`}
                  >
                    {BOARD_LABELS[bt]}
                  </button>
                ))}
              </div>
              <label className="flex flex-wrap items-center gap-2">
                <span className="font-medium">Random position difficulty:</span>
                <input
                  type="range"
                  min={4}
                  max={14}
                  value={targetSteps}
                  onChange={(e) => setTargetSteps(Number(e.target.value))}
                />
                <span className="font-mono">{targetSteps} reverse jumps</span>
              </label>
            </>
          )}
          <p className="text-[11px] text-[var(--ink-muted)]">
            {isSoldiers
              ? 'Click cells below the red frontier line to add or remove soldiers.'
              : 'Click any hole on the board to add or remove a peg.'}
          </p>
        </GameMakerPanel>
      )}

      {!isSoldiers ? (
        <div className="panel-subtle p-4 flex flex-col items-center gap-2">
          <div className="grid gap-1.5" style={{ gridTemplateColumns: 'repeat(7, 42px)' }}>
            {Array.from({ length: 7 }, (_, r) =>
              Array.from({ length: 7 }, (_, c) => {
                const valid = isCellAllowed(r, c);
                if (!valid) return <div key={`${r}-${c}`} className="w-10 h-10" />;
                const hasPeg = pegs.has(`${r},${c}`);
                const isSel = selected?.r === r && selected?.c === c;
                const jumpTgt = selected
                  ? jumpTargetsFor(selected.r, selected.c).find((t) => t.r === r && t.c === c)
                  : undefined;

                const a = [2, 1, 1, 0];
                const cellPagoda = (a[Math.abs(r - 3)] ?? 0) * (a[Math.abs(c - 3)] ?? 0);
                const isLanding = lastJump !== null && lastJump.tr === r && lastJump.tc === c && hasPeg;
                const isJumpedMid = lastJump !== null && lastJump.mr === r && lastJump.mc === c && !hasPeg;
                const isVacatedOrig = lastJump !== null && lastJump.fr === r && lastJump.fc === c && !hasPeg;

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => {
                      if (makerOpen) {
                        clearJumpAnim();
                        const key = `${r},${c}`;
                        const nxt = new Set(pegs);
                        if (nxt.has(key)) nxt.delete(key);
                        else nxt.add(key);
                        setPegs(nxt);
                        setSelected(null);
                        setUndoStack([]);
                        return;
                      }
                      if (jumpTgt && selected) {
                        performJump(selected.r, selected.c, r, c, jumpTgt.midR, jumpTgt.midC, true);
                      } else if (hasPeg) {
                        playSound('select');
                        setSelected({ r, c });
                      } else {
                        setSelected(null);
                      }
                    }}
                    className={`w-10 h-10 rounded-full border-2 flex flex-col items-center justify-center transition-all ${
                      isSel
                        ? 'bg-amber-500 border-amber-800 text-white scale-110'
                        : jumpTgt
                          ? 'bg-emerald-200 border-emerald-600 cursor-pointer'
                          : hasPeg
                            ? 'bg-blue-600 border-blue-800 text-white cursor-pointer'
                            : 'bg-[var(--surface)] border-[var(--border)]'
                    }`}
                  >
                    <span className="text-[11px] font-bold">
                      {hasPeg ? (
                        <span
                          key={isLanding ? `sp-${r}-${c}-${lastJump?.seq}` : `sp-${r}-${c}`}
                          className={isLanding ? 'inline-block animate-ww-hop-arc' : undefined}
                        >
                          ●
                        </span>
                      ) : isJumpedMid ? (
                        <span
                          key={`spm-${r}-${c}-${lastJump?.seq}`}
                          className="relative inline-flex items-center justify-center"
                        >
                          <span className="animate-ww-trail-fade text-blue-500">●</span>
                          <span className="absolute -inset-1.5 rounded-full border-2 border-amber-500 animate-ww-peg-poof pointer-events-none" />
                        </span>
                      ) : isVacatedOrig ? (
                        <span
                          key={`spo-${r}-${c}-${lastJump?.seq}`}
                          className="inline-block animate-ww-trail-fade text-blue-500"
                        >
                          ●
                        </span>
                      ) : r === 3 && c === 3 ? (
                        '◎'
                      ) : (
                        ''
                      )}
                    </span>
                    {showAnalysis && (
                      <span className="text-[8px] font-mono opacity-75">{cellPagoda}</span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : (
        <div className="panel-subtle p-4 flex flex-col items-center gap-2 overflow-x-auto">
          <div className="space-y-1">
            {Array.from({ length: 10 }, (_, idx) => {
              const r = 5 - idx; // rows +5 down to -4
              return (
                <div key={r}>
                  {r === 0 && (
                    <div className="border-t-4 border-red-500 my-1.5 relative">
                      <span className="text-[10px] font-mono text-red-600 dark:text-red-400 bg-[var(--surface-alt)] px-1.5">
                        FRONTIER LINE (Soldiers start at Row ≤ 0)
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <span className="w-8 text-right pr-1 text-[10px] font-mono text-[var(--ink-muted)]">
                      {r > 0 ? `+${r}` : r}
                    </span>
                    {Array.from({ length: 9 }, (_, cIdx) => {
                      const c = cIdx - 4;
                      const key = `${r},${c}`;
                      const hasPeg = soldiers.has(key);
                      const isTargetGoal = r === targetRow && c === 0;
                      const isSel = selected?.r === r && selected?.c === c;
                      const jumpTgt = selected
                        ? jumpTargetsFor(selected.r, selected.c).find((t) => t.r === r && t.c === c)
                        : undefined;
                      const dist = Math.abs(r - targetRow) + Math.abs(c);
                      const weight = GOLDEN_SIGMA ** dist;
                      const isLanding = lastJump !== null && lastJump.tr === r && lastJump.tc === c && hasPeg;
                      const isJumpedMid = lastJump !== null && lastJump.mr === r && lastJump.mc === c && !hasPeg;
                      const isVacatedOrig = lastJump !== null && lastJump.fr === r && lastJump.fc === c && !hasPeg;

                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            if (makerOpen) {
                              if (r > 0) return;
                              clearJumpAnim();
                              const nxt = new Set(soldiers);
                              if (nxt.has(key)) nxt.delete(key);
                              else nxt.add(key);
                              setSoldiers(nxt);
                              return;
                            }
                            if (jumpTgt && selected) {
                              performJump(selected.r, selected.c, r, c, jumpTgt.midR, jumpTgt.midC, true);
                            } else if (hasPeg) {
                              playSound('select');
                              setSelected({ r, c });
                            } else {
                              setSelected(null);
                            }
                          }}
                          className={`w-9 h-9 rounded border text-[10px] font-mono flex flex-col items-center justify-center transition-colors ${
                            isSel
                              ? 'bg-amber-500 text-white border-amber-800'
                              : jumpTgt
                                ? 'bg-emerald-200 border-emerald-600 cursor-pointer'
                                : hasPeg
                                  ? 'bg-blue-600 text-white border-blue-900'
                                  : isTargetGoal
                                    ? 'bg-amber-100 border-amber-500 dark:bg-amber-950/60 font-bold'
                                    : r > 0
                                      ? 'bg-[var(--surface)] border-[var(--border)]'
                                      : 'bg-[var(--surface-alt)] border-[var(--border)]'
                          }`}
                        >
                          <span>
                            {hasPeg ? (
                              <span
                                key={isLanding ? `ss-${r}-${c}-${lastJump?.seq}` : `ss-${r}-${c}`}
                                className={isLanding ? 'inline-block animate-ww-hop-arc' : undefined}
                              >
                                ♟
                              </span>
                            ) : isJumpedMid ? (
                              <span
                                key={`ssm-${r}-${c}-${lastJump?.seq}`}
                                className="relative inline-flex items-center justify-center"
                              >
                                <span className="animate-ww-trail-fade text-blue-500">♟</span>
                                <span className="absolute -inset-1 rounded-full border-2 border-amber-500 animate-ww-peg-poof pointer-events-none" />
                              </span>
                            ) : isVacatedOrig ? (
                              <span
                                key={`sso-${r}-${c}-${lastJump?.seq}`}
                                className="inline-block animate-ww-trail-fade text-blue-500"
                              >
                                ♟
                              </span>
                            ) : isTargetGoal ? (
                              '★'
                            ) : (
                              ''
                            )}
                          </span>
                          {showAnalysis && (
                            <span className="text-[8px] opacity-75">
                              {weight >= 0.01 ? weight.toFixed(2) : '·'}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {showAnalysis && (
        <div className="panel-subtle p-3.5 border-l-4 border-l-amber-500 text-xs font-mono space-y-1">
          {isSoldiers ? (
            <>
              <div>
                Golden Ratio Pagoda Total toward Row {targetRow}:{' '}
                <strong className={soldierPagodaTotal >= 1 ? 'text-emerald-600' : 'text-red-600'}>
                  {soldierPagodaTotal.toFixed(4)}
                </strong>{' '}
                (Need ≥ 1.0000 to reach target!)
              </div>
              <div className="text-[var(--ink-muted)]">
                Since σ² + σ = 1 with σ = (√5−1)/2 ≈ 0.618, jumping never increases Pagoda sum. Even the ENTIRE infinite lower half-plane sums to &lt; 1 for Row 5!
              </div>
            </>
          ) : (
            solInvariants && (
              <>
                <div>
                  Reiss 3-Color Position Class: <strong>{solInvariants.reissClass}</strong> | Center Pagoda Sum:{' '}
                  <strong>{solInvariants.pagodaValue}</strong>
                </div>
                <div className="text-[var(--ink-muted)]">
                  Target (3,3) alone has Pagoda weight 4; since Pagoda sum never increases on valid jumps, reaching (3,3) requires Pagoda ≥ 4!
                </div>
              </>
            )
          )}
        </div>
      )}
    </div>
  );
}
