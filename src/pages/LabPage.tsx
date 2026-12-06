import { useEffect, useMemo, useRef, useState } from 'react';
import {
  GAME_ZERO,
  addGames,
  canonicalize,
  cmpGame,
  computeThermograph,
  formatGame,
  outcomeClass,
  parseGameExpr,
} from '../math/cgt';
import { nimMul, nimMulTable, nimSum, solveOctal } from '../math/impartial';
import { evaluateBlueRedString } from '../math/specialized';
import { MathNotation, OutcomeBadge } from '../components/MathNotation';
import { ThermographSvg } from '../components/ThermographSvg';

const SURREAL_PRESETS = [
  { label: 'Hot Switch {2 | -2}', a: '{2 | -2}', b: '1' },
  { label: 'Up + Star (↑ + *)', a: '^', b: '*' },
  { label: 'Tiny + Miny (+_1 + -_1)', a: '+_1', b: '-_1' },
  { label: 'Nested Hot {{4 | 0} | -2}', a: '{{4 | 0} | -2}', b: '*' },
  { label: 'Domineering 2×2 + 1/2', a: '{1 | -1}', b: '{0 | 1}' },
];

export function LabPage() {
  const [tab, setTab] = useState<'surreal' | 'octal' | 'sum'>('surreal');

  // --- Tab 1: Surreal & Thermograph Calculator ---
  const [exprA, setExprA] = useState('{2 | -2}');
  const [exprB, setExprB] = useState('{0 | 1}');

  const surrealEval = useMemo(() => {
    try {
      const gA = parseGameExpr(exprA);
      const gB = parseGameExpr(exprB);
      const sum = canonicalize(addGames(gA, gB));
      return {
        ok: true as const,
        canonA: formatGame(gA),
        canonB: formatGame(gB),
        sumStr: formatGame(sum),
        outcomeA: outcomeClass(gA),
        outcomeSum: outcomeClass(sum),
        relation: cmpGame(gA, gB),
        thermoA: computeThermograph(gA),
        thermoSum: computeThermograph(sum),
      };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : 'Invalid expression',
      };
    }
  }, [exprA, exprB]);

  // --- Tab 2: Octal & Nim-Arithmetic Lab ---
  const [nimA, setNimA] = useState(4);
  const [nimB, setNimB] = useState(8);
  const [octalCode, setOctalCode] = useState('.77');
  const [octalMax, setOctalMax] = useState(28);

  const mulGrid = useMemo(() => nimMulTable(16), []);
  const octalResult = useMemo(() => {
    try {
      return { ok: true as const, sol: solveOctal(octalCode, octalMax) };
    } catch (err) {
      return { ok: false as const, error: err instanceof Error ? err.message : 'Invalid octal code' };
    }
  }, [octalCode, octalMax]);

  // --- Tab 3: Live Disjunctive Sum Arena ---
  const [hackStr, setHackStr] = useState<Array<'B' | 'R'>>(['B', 'R', 'B']);
  const [toadStrip, setToadStrip] = useState<Array<'T' | 'F' | '.'>>(['T', '.', 'F', '.']);
  const [nimHeap, setNimHeap] = useState<number>(3);
  const [turn, setTurn] = useState<'L' | 'R'>('L');
  const [arenaLog, setArenaLog] = useState<string[]>(['Disjunctive sum started: Hackenbush + Toads&Frogs + Nim']);
  const [fallingStalk, setFallingStalk] = useState<{
    items: Array<{ idx: number; color: 'B' | 'R'; chopped: boolean }>;
    seq: number;
  } | null>(null);
  const [tfAnim, setTfAnim] = useState<{
    from: number;
    to: number;
    glyph: 'T→' | '←F';
    isJump: boolean;
    dir: 'right' | 'left';
    seq: number;
  } | null>(null);
  const [nimDelta, setNimDelta] = useState<{ taken: number; seq: number } | null>(null);
  const arenaSeqRef = useRef(0);
  const arenaTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (arenaTimerRef.current !== null) clearTimeout(arenaTimerRef.current);
    };
  }, []);

  const clearArenaAnims = () => {
    if (arenaTimerRef.current !== null) {
      clearTimeout(arenaTimerRef.current);
      arenaTimerRef.current = null;
    }
    setFallingStalk(null);
    setTfAnim(null);
    setNimDelta(null);
  };

  const resetArena = () => {
    clearArenaAnims();
    setHackStr(['B', 'R', 'B']);
    setToadStrip(['T', '.', 'F', '.']);
    setNimHeap(3);
    setTurn('L');
    setArenaLog(['Reset Disjunctive Sum Arena']);
  };

  // Compute exact CGT value of the 3-component disjunctive sum
  const arenaSummary = useMemo(() => {
    const hackVal = evaluateBlueRedString(hackStr).value;
    // Toads-and-Frogs recursive small solver
    const solveTF = (arr: Array<'T' | 'F' | '.'>): ReturnType<typeof parseGameExpr> => {
      const L: ReturnType<typeof parseGameExpr>[] = [];
      const R: ReturnType<typeof parseGameExpr>[] = [];
      for (let i = 0; i < arr.length; i++) {
        if (arr[i] === 'T') {
          if (i + 1 < arr.length && arr[i + 1] === '.') {
            const nxt = [...arr];
            nxt[i] = '.';
            nxt[i + 1] = 'T';
            L.push(solveTF(nxt));
          } else if (i + 2 < arr.length && arr[i + 1] === 'F' && arr[i + 2] === '.') {
            const nxt = [...arr];
            nxt[i] = '.';
            nxt[i + 2] = 'T';
            L.push(solveTF(nxt));
          }
        } else if (arr[i] === 'F') {
          if (i - 1 >= 0 && arr[i - 1] === '.') {
            const nxt = [...arr];
            nxt[i] = '.';
            nxt[i - 1] = 'F';
            R.push(solveTF(nxt));
          } else if (i - 2 >= 0 && arr[i - 1] === 'T' && arr[i - 2] === '.') {
            const nxt = [...arr];
            nxt[i] = '.';
            nxt[i - 2] = 'F';
            R.push(solveTF(nxt));
          }
        }
      }
      return canonicalize({ L, R });
    };
    const gHack = parseGameExpr(
      hackVal.denPow === 0 ? String(hackVal.num) : `${hackVal.num}/${2 ** hackVal.denPow}`
    );
    const gTF = solveTF(toadStrip);
    const gNim = nimHeap === 0 ? GAME_ZERO : parseGameExpr(`*${nimHeap}`);
    const total = canonicalize(addGames(addGames(gHack, gTF), gNim));
    return {
      hackStrVal: formatGame(gHack),
      tfVal: formatGame(gTF),
      nimVal: nimHeap === 0 ? '0' : nimHeap === 1 ? '*' : `*${nimHeap}`,
      totalStr: formatGame(total),
      outcome: outcomeClass(total),
    };
  }, [hackStr, toadStrip, nimHeap]);

  const chopHack = (idx: number) => {
    const c = hackStr[idx];
    if ((turn === 'L' && c !== 'B') || (turn === 'R' && c !== 'R')) return;
    const dropped = hackStr.slice(idx).map((color, offset) => ({
      idx: idx + offset,
      color,
      chopped: offset === 0,
    }));
    arenaSeqRef.current += 1;
    const seq = arenaSeqRef.current;
    clearArenaAnims();
    setFallingStalk({ items: dropped, seq });
    arenaTimerRef.current = window.setTimeout(() => setFallingStalk(null), 460);

    const next = hackStr.slice(0, idx);
    setHackStr(next);
    setArenaLog((l) => [...l, `${turn} chopped Hackenbush edge #${idx + 1} (${c})`]);
    setTurn(turn === 'L' ? 'R' : 'L');
  };

  const moveTF = (idx: number) => {
    const ch = toadStrip[idx];
    if (turn === 'L' && ch === 'T') {
      const nxt = [...toadStrip];
      let to = -1;
      let isJump = false;
      if (idx + 1 < nxt.length && nxt[idx + 1] === '.') {
        nxt[idx] = '.';
        nxt[idx + 1] = 'T';
        to = idx + 1;
      } else if (idx + 2 < nxt.length && nxt[idx + 1] === 'F' && nxt[idx + 2] === '.') {
        nxt[idx] = '.';
        nxt[idx + 2] = 'T';
        to = idx + 2;
        isJump = true;
      } else return;
      arenaSeqRef.current += 1;
      clearArenaAnims();
      setTfAnim({ from: idx, to, glyph: 'T→', isJump, dir: 'right', seq: arenaSeqRef.current });
      arenaTimerRef.current = window.setTimeout(() => setTfAnim(null), 380);
      setToadStrip(nxt);
      setArenaLog((l) => [...l, `Left moved Toad at ${idx}`]);
      setTurn('R');
    } else if (turn === 'R' && ch === 'F') {
      const nxt = [...toadStrip];
      let to = -1;
      let isJump = false;
      if (idx - 1 >= 0 && nxt[idx - 1] === '.') {
        nxt[idx] = '.';
        nxt[idx - 1] = 'F';
        to = idx - 1;
      } else if (idx - 2 >= 0 && nxt[idx - 1] === 'T' && nxt[idx - 2] === '.') {
        nxt[idx] = '.';
        nxt[idx - 2] = 'F';
        to = idx - 2;
        isJump = true;
      } else return;
      arenaSeqRef.current += 1;
      clearArenaAnims();
      setTfAnim({ from: idx, to, glyph: '←F', isJump, dir: 'left', seq: arenaSeqRef.current });
      arenaTimerRef.current = window.setTimeout(() => setTfAnim(null), 380);
      setToadStrip(nxt);
      setArenaLog((l) => [...l, `Right moved Frog at ${idx}`]);
      setTurn('L');
    }
  };

  const takeNim = (newSize: number) => {
    if (newSize >= nimHeap || newSize < 0) return;
    const taken = nimHeap - newSize;
    arenaSeqRef.current += 1;
    clearArenaAnims();
    setNimDelta({ taken, seq: arenaSeqRef.current });
    arenaTimerRef.current = window.setTimeout(() => setNimDelta(null), 600);
    setNimHeap(newSize);
    setArenaLog((l) => [...l, `${turn} reduced Nim heap to ${newSize}`]);
    setTurn(turn === 'L' ? 'R' : 'L');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-title font-bold text-3xl text-[var(--ink)]">
            Combinatorial Game Theory Workbench Lab
          </h1>
          <p className="text-sm text-[var(--ink-muted)] mt-1">
            Compute canonical game forms, plot thermographs, explore Conway’s Nim-multiplication field, and play a live disjunctive sum.
          </p>
        </div>

        <div className="inline-flex rounded-lg p-1 bg-[var(--surface-alt)] border border-[var(--border)]">
          {[
            { id: 'surreal' as const, label: 'Surreal & Thermographs' },
            { id: 'octal' as const, label: 'Octal & Nim-Arithmetic' },
            { id: 'sum' as const, label: 'Disjunctive Sum Arena' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                tab === t.id
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'surreal' && (
        <div className="space-y-5">
          <div className="panel-card p-5 space-y-4">
            <div className="flex flex-wrap gap-2">
              {SURREAL_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setExprA(p.a);
                    setExprB(p.b);
                  }}
                  className="btn-secondary text-xs px-2.5 py-1"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
                  Game G (use {'{L | R}'}, fractions 1/2, *, *2, ^, v, +_1, -)
                </label>
                <input
                  type="text"
                  value={exprA}
                  onChange={(e) => setExprA(e.target.value)}
                  className="w-full px-3 py-2 font-mono text-sm rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
                  Game H (for comparison G vs H and sum G + H)
                </label>
                <input
                  type="text"
                  value={exprB}
                  onChange={(e) => setExprB(e.target.value)}
                  className="w-full px-3 py-2 font-mono text-sm rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]"
                />
              </div>
            </div>

            {!surrealEval.ok ? (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-xs font-mono">
                Parse error: {surrealEval.error}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="panel-subtle p-3 space-y-1">
                    <div className="text-xs text-[var(--ink-muted)]">Canonical Form of G</div>
                    <div className="text-lg">
                      <MathNotation expr={surrealEval.canonA} />
                    </div>
                    <OutcomeBadge outcome={surrealEval.outcomeA} />
                  </div>
                  <div className="panel-subtle p-3 space-y-1">
                    <div className="text-xs text-[var(--ink-muted)]">Order Comparison</div>
                    <div className="font-mono text-lg font-bold text-[var(--ink)]">
                      G {surrealEval.relation} H
                    </div>
                    <div className="text-xs font-mono text-[var(--ink-muted)]">
                      H = {surrealEval.canonB}
                    </div>
                  </div>
                  <div className="panel-subtle p-3 space-y-1">
                    <div className="text-xs text-[var(--ink-muted)]">Disjunctive Sum G + H</div>
                    <div className="text-lg">
                      <MathNotation expr={surrealEval.sumStr} />
                    </div>
                    <OutcomeBadge outcome={surrealEval.outcomeSum} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <ThermographSvg thermo={surrealEval.thermoA} title={`G = ${surrealEval.canonA}`} />
                  <ThermographSvg thermo={surrealEval.thermoSum} title={`G + H = ${surrealEval.sumStr}`} />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'octal' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="panel-card p-5 space-y-4">
            <h2 className="font-serif-title font-bold text-xl text-[var(--ink)]">
              Nim-Addition (⊕) &amp; Nim-Multiplication (⊗)
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-xs font-medium">
                a:
                <input
                  type="number"
                  min={0}
                  max={63}
                  value={nimA}
                  onChange={(e) => setNimA(Math.max(0, Math.min(63, Number(e.target.value) || 0)))}
                  className="ml-1.5 w-16 px-2 py-1 rounded border border-[var(--border)] bg-[var(--bg)] font-mono text-sm"
                />
              </label>
              <label className="text-xs font-medium">
                b:
                <input
                  type="number"
                  min={0}
                  max={63}
                  value={nimB}
                  onChange={(e) => setNimB(Math.max(0, Math.min(63, Number(e.target.value) || 0)))}
                  className="ml-1.5 w-16 px-2 py-1 rounded border border-[var(--border)] bg-[var(--bg)] font-mono text-sm"
                />
              </label>
              <div className="panel-subtle px-3 py-1.5 text-xs font-mono">
                {nimA} ⊕ {nimB} = <strong>{nimSum([nimA, nimB])}</strong> &nbsp;|&nbsp; {nimA} ⊗ {nimB} ={' '}
                <strong className="text-amber-600 dark:text-amber-400">{nimMul(nimA, nimB)}</strong>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center font-mono text-[11px] border-collapse">
                <thead>
                  <tr>
                    <th className="p-1 border border-[var(--border)] bg-[var(--surface-alt)]">⊗</th>
                    {mulGrid[0].map((_, j) => (
                      <th key={j} className="p-1 border border-[var(--border)] bg-[var(--surface-alt)]">
                        {j}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {mulGrid.map((row, i) => (
                    <tr key={i}>
                      <th className="p-1 border border-[var(--border)] bg-[var(--surface-alt)]">{i}</th>
                      {row.map((val, j) => (
                        <td
                          key={j}
                          className={`p-1 border border-[var(--border)] ${
                            i === nimA && j === nimB
                              ? 'bg-amber-200 dark:bg-amber-800 font-bold'
                              : ''
                          }`}
                        >
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="panel-card p-5 space-y-4">
            <h2 className="font-serif-title font-bold text-xl text-[var(--ink)]">
              Guy–Smith Octal Game Sequence Solver
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Kayles (.77)', code: '.77' },
                { label: "Dawson's (.07)", code: '.07' },
                { label: 'Guiles (.15)', code: '.15' },
                { label: 'Treblecross (.007)', code: '.007' },
                { label: 'Officers (.6)', code: '.6' },
                { label: '.33', code: '.33' },
              ].map((p) => (
                <button
                  key={p.code}
                  type="button"
                  onClick={() => setOctalCode(p.code)}
                  className="btn-secondary text-xs px-2.5 py-1"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="text-xs font-medium">
                Octal Code:
                <input
                  type="text"
                  value={octalCode}
                  onChange={(e) => setOctalCode(e.target.value)}
                  className="ml-2 w-28 px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--bg)] font-mono text-sm"
                />
              </label>
              <label className="text-xs font-medium">
                Max Heap n:
                <input
                  type="number"
                  min={10}
                  max={80}
                  value={octalMax}
                  onChange={(e) => setOctalMax(Math.max(10, Math.min(80, Number(e.target.value) || 20)))}
                  className="ml-2 w-20 px-2 py-1 rounded border border-[var(--border)] bg-[var(--bg)] font-mono text-sm"
                />
              </label>
            </div>

            {!octalResult.ok ? (
              <div className="text-xs text-red-600 font-mono">{octalResult.error}</div>
            ) : (
              <div className="space-y-3">
                <div className="panel-subtle p-3 text-xs font-mono flex flex-wrap gap-4">
                  <span>
                    Code: <strong>{octalResult.sol.code}</strong>
                  </span>
                  <span>
                    Period:{' '}
                    <strong>
                      {octalResult.sol.period !== null
                        ? `${octalResult.sol.period} (preperiod ${octalResult.sol.preperiod})`
                        : 'Not detected within n'}
                    </strong>
                  </span>
                </div>
                <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5 font-mono text-xs">
                  {octalResult.sol.grundy.map((g, n) => (
                    <div
                      key={n}
                      className={`p-1.5 rounded border text-center ${
                        g === 0
                          ? 'bg-emerald-50 border-emerald-300 dark:bg-emerald-950/50 dark:border-emerald-800'
                          : 'bg-[var(--surface-alt)] border-[var(--border)]'
                      }`}
                    >
                      <div className="text-[10px] text-[var(--ink-muted)]">n={n}</div>
                      <div className="font-bold">*{g}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'sum' && (
        <div className="panel-card p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
            <div>
              <h2 className="font-serif-title font-bold text-xl text-[var(--ink)]">
                Live Disjunctive Sum: Hackenbush + Toads-and-Frogs + Nim
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Current Turn:{' '}
                <strong className={turn === 'L' ? 'text-[var(--left)]' : 'text-[var(--right)]'}>
                  {turn === 'L' ? 'Left (Blue / Toads)' : 'Right (Red / Frogs)'}
                </strong>{' '}
                — choose a legal move in ANY one component!
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="panel-subtle px-3 py-1.5 text-xs font-mono">
                Total Value: <MathNotation expr={arenaSummary.totalStr} />{' '}
                <OutcomeBadge outcome={arenaSummary.outcome} />
              </div>
              <button type="button" onClick={resetArena} className="btn-secondary text-xs px-3 py-1.5">
                Reset Arena
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Component 1: Blue-Red Hackenbush */}
            <div className="panel-subtle p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">1. Blue-Red Stalk</span>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)]">
                  Val = {arenaSummary.hackStrVal}
                </span>
              </div>
              <div className="flex flex-col-reverse items-center gap-1.5 py-2">
                <div className="w-28 h-2 rounded bg-[var(--ink)] opacity-40" />
                {hackStr.length === 0 && !fallingStalk ? (
                  <span className="text-xs text-[var(--ink-muted)] py-4">Empty (= 0)</span>
                ) : (
                  <>
                    {hackStr.map((c, idx) => {
                      const canChop = (turn === 'L' && c === 'B') || (turn === 'R' && c === 'R');
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={!canChop}
                          onClick={() => chopHack(idx)}
                          className={`w-4 h-9 rounded-full transition-transform ${
                            c === 'B' ? 'bg-blue-600' : 'bg-red-600'
                          } ${canChop ? 'hover:scale-110 cursor-pointer ring-2 ring-amber-400/50' : 'opacity-65 cursor-not-allowed'}`}
                          title={`Chop edge #${idx + 1} (${c})`}
                        />
                      );
                    })}
                    {fallingStalk?.items.map((item) => (
                      <div
                        key={`fall-${item.idx}-${fallingStalk.seq}`}
                        className={`w-4 h-9 rounded-full pointer-events-none ${
                          item.color === 'B' ? 'bg-blue-600' : 'bg-red-600'
                        } ${item.chopped ? 'animate-ww-chop-flash' : 'animate-ww-fall-away'}`}
                      />
                    ))}
                  </>
                )}
              </div>
            </div>

            {/* Component 2: Toads and Frogs */}
            <div className="panel-subtle p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">2. Toads &amp; Frogs</span>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)]">
                  Val = {arenaSummary.tfVal}
                </span>
              </div>
              <div className="flex items-center justify-center gap-2 py-6">
                {toadStrip.map((cell, idx) => {
                  const isLanding = tfAnim?.to === idx && cell !== '.';
                  const isVacated = tfAnim?.from === idx && cell === '.';
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => moveTF(idx)}
                      className={`w-12 h-12 rounded-lg border-2 font-bold text-sm flex items-center justify-center transition-colors ${
                        cell === 'T'
                          ? 'bg-blue-100 border-blue-500 text-blue-800 dark:bg-blue-950 dark:text-blue-200'
                          : cell === 'F'
                            ? 'bg-red-100 border-red-500 text-red-800 dark:bg-red-950 dark:text-red-200'
                            : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {cell !== '.' ? (
                        <span
                          key={isLanding ? `tf-${idx}-${tfAnim?.seq}` : `tf-${idx}`}
                          className={
                            isLanding
                              ? tfAnim?.isJump
                                ? 'inline-block animate-ww-hop-arc'
                                : tfAnim?.dir === 'right'
                                  ? 'inline-block animate-ww-slide-in-right'
                                  : 'inline-block animate-ww-slide-in-left'
                              : undefined
                          }
                        >
                          {cell === 'T' ? 'T→' : '←F'}
                        </span>
                      ) : isVacated && tfAnim ? (
                        <span
                          key={`tfv-${idx}-${tfAnim.seq}`}
                          className={`inline-block animate-ww-trail-fade ${
                            tfAnim.glyph === 'T→' ? 'text-blue-500' : 'text-red-500'
                          }`}
                        >
                          {tfAnim.glyph}
                        </span>
                      ) : (
                        '·'
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Component 3: Nim Heap */}
            <div
              key={nimDelta ? `nim-card-${nimDelta.seq}` : 'nim-card'}
              className={`panel-subtle p-4 space-y-3 relative ${nimDelta ? 'animate-ww-heap-pulse' : ''}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">3. Nim Heap</span>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)]">
                  Val = {arenaSummary.nimVal}
                </span>
              </div>
              {nimDelta && (
                <span
                  key={`nim-d-${nimDelta.seq}`}
                  className="absolute right-4 top-11 font-mono text-xs font-bold text-red-500 animate-ww-float-up pointer-events-none"
                >
                  −{nimDelta.taken}
                </span>
              )}
              <div className="flex items-center justify-center gap-1.5 py-4 min-h-[72px]">
                {nimHeap === 0 ? (
                  <span className="text-xs text-[var(--ink-muted)]">Heap empty (= 0)</span>
                ) : (
                  Array.from({ length: nimHeap }, (_, k) => (
                    <div
                      key={k}
                      className="w-6 h-6 rounded-full bg-emerald-600 border border-emerald-300"
                    />
                  ))
                )}
              </div>
              <div className="flex flex-wrap justify-center gap-1.5">
                {Array.from({ length: nimHeap }, (_, newSize) => (
                  <button
                    key={newSize}
                    type="button"
                    onClick={() => takeNim(newSize)}
                    className="btn-secondary text-xs px-2.5 py-1"
                  >
                    Take {nimHeap - newSize} (leave {newSize})
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="text-xs font-mono text-[var(--ink-muted)] bg-[var(--surface-alt)] rounded-lg p-3 max-h-28 overflow-y-auto space-y-0.5">
            {arenaLog.map((entry, idx) => (
              <div key={idx}>• {entry}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
