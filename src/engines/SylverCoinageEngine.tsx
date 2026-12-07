import { useEffect, useMemo, useRef, useState } from 'react';
import { GameEngineProps } from '../types/game';
import { computeFrobeniusState, findSylverWinningMove } from '../math/specialized';
import { GameMakerPanel } from '../components/GameMakerPanel';
import { EngineToolbar } from './EngineToolbar';
import { playSound } from '../audio/soundEngine';
import { useMakerUndo } from '../hooks/useMakerUndo';

export function SylverCoinageEngine({
  game,
  tutorialPreset,
  showAnalysis,
  onMoveMade,
  demoTrigger = 0,
}: GameEngineProps) {
  const [coins, setCoins] = useState<number[]>([]);
  const [turn, setTurn] = useState<'L' | 'R'>('L');
  const [vsAI, setVsAI] = useState(true);
  const [winner, setWinner] = useState<string | null>(null);
  const [limit, setLimit] = useState(72);
  const [makerOpen, setMakerOpen] = useState(false);
  const [seedCount, setSeedCount] = useState(2);
  const [justMinted, setJustMinted] = useState<number | null>(null);
  const [newlyEliminated, setNewlyEliminated] = useState<number[]>([]);
  const lastDemoRef = useRef(demoTrigger);
  const animTimerRef = useRef<number | null>(null);
  const customStartRef = useRef<number[] | null>(null);

  useEffect(() => {
    return () => {
      if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
    };
  }, []);

  const clearAnim = () => {
    if (animTimerRef.current !== null) {
      clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
    setJustMinted(null);
    setNewlyEliminated([]);
  };

  const reset = (useCustom = true) => {
    clearAnim();
    setCoins(
      useCustom && customStartRef.current
        ? [...customStartRef.current]
        : (tutorialPreset?.coins as number[]) ?? []
    );
    setTurn('L');
    setWinner(null);
  };

  useEffect(() => {
    setMakerOpen(false);
    customStartRef.current = null;
    reset(false);
  }, [tutorialPreset]);

  const makerUndo = useMakerUndo<{
    coins: number[];
    customStart: number[] | null;
  }>({
    active: makerOpen,
    resetKey: game.id,
    snapshotKey: makerOpen ? coins.join(',') : '',
    getSnapshot: () => ({
      coins: [...coins],
      customStart: customStartRef.current ? [...customStartRef.current] : null,
    }),
    applySnapshot: (snap) => {
      clearAnim();
      setCoins([...snap.coins]);
      setTurn('L');
      setWinner(null);
      customStartRef.current = snap.customStart ? [...snap.customStart] : null;
    },
  });

  const frob = useMemo(() => computeFrobeniusState(coins, Math.max(limit, 80)), [coins, limit]);

  const mintCoin = (n: number, byUser: boolean) => {
    if (winner || frob.reachable.has(n) || n < 1) return;
    const nxt = [...coins, n];
    const nextFrob = computeFrobeniusState(nxt, Math.max(limit, 80));
    const hadWin = findSylverWinningMove(coins) !== null;
    const leavesOppWin = findSylverWinningMove(nxt) !== null;
    const isOpt = n !== 1 && (!hadWin || !leavesOppWin);
    const added: number[] = [];
    for (let k = 1; k <= limit; k++) {
      if (k !== n && nextFrob.reachable.has(k) && !frob.reachable.has(k)) {
        added.push(k);
      }
    }
    if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
    setJustMinted(n);
    setNewlyEliminated(added);
    animTimerRef.current = window.setTimeout(() => {
      setJustMinted(null);
      setNewlyEliminated([]);
    }, 680);

    setCoins(nxt);
    const actor = byUser ? 'user' : 'ai';
    if (n === 1) {
      playSound('loony', { actor });
      // Naming 1 leaves only 0 unrepresentable -> immediate loss for the player who named 1!
      setWinner(`Player ${turn === 'L' ? 2 : 1} wins! (Player ${turn === 'L' ? 1 : 2} was forced to mint 1)`);
    } else {
      playSound('mint', {
        actor,
        pitch: Math.max(0.75, Math.min(1.25, 1.24 - Math.min(n, 50) * 0.009)),
      });
      setTurn((t) => (t === 'L' ? 'R' : 'L'));
    }
    if (byUser && onMoveMade) {
      onMoveMade({
        action: n === 1 ? 'lose-1' : 'mint',
        valid: true,
        isOptimal: isOpt,
        summary: `Minted ${n}`,
      });
    }
  };

  useEffect(() => {
    if (!vsAI || turn !== 'R' || winner || makerOpen) return;
    const timer = setTimeout(() => {
      const m =
        findSylverWinningMove(coins) ??
        frob.unrepresentable.find((n) => n > 1) ??
        frob.unrepresentable[0] ??
        null;
      if (m !== null) mintCoin(m, false);
    }, 380);
    return () => clearTimeout(timer);
  }, [turn, vsAI, winner, coins, frob, makerOpen]);

  useEffect(() => {
    if (demoTrigger > lastDemoRef.current) {
      lastDemoRef.current = demoTrigger;
      const m = findSylverWinningMove(coins) ?? frob.unrepresentable[0];
      if (m) mintCoin(m, true);
    }
  }, [demoTrigger]);

  return (
    <div className="panel-card p-4 sm:p-5 space-y-4">
      <EngineToolbar
        turnLabel={`Turn: Player ${turn === 'L' ? '1' : '2'} — Mint an unshaded coin (minting 1 loses!)`}
        turnColorClass="text-emerald-600 dark:text-emerald-400"
        winnerText={winner}
        vsAI={vsAI}
        onToggleAI={() => setVsAI((v) => !v)}
        onReset={() => reset(true)}
        presets={[
          { id: 'empty', label: 'Fresh Game' },
          { id: '4-5', label: 'Start [4, 5]' },
          { id: '5-7', label: 'Start [5, 7]' },
        ]}
        selectedPreset=""
        onSelectPreset={(id) => {
          customStartRef.current = null;
          setMakerOpen(false);
          clearAnim();
          setCoins(id === '4-5' ? [4, 5] : id === '5-7' ? [5, 7] : []);
          setTurn('L');
          setWinner(null);
        }}
        makerOpen={makerOpen}
        onToggleMaker={() => setMakerOpen((v) => !v)}
        extraControls={
          <button
            type="button"
            onClick={() => setLimit((l) => (l < 120 ? 120 : 72))}
            className="btn-secondary text-xs px-2.5 py-1 ml-auto"
          >
            Grid: 1..{limit}
          </button>
        }
      />

      {makerOpen && (
        <GameMakerPanel
          title="Sylver Coinage Opening Builder"
          hint="Click any coin ≥ 2 in the grid below to include/remove it directly, or randomize starting coins."
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          onRandomize={() => {
            const count = Math.max(1, Math.min(4, seedCount));
            const pool = Array.from({ length: 13 }, (_, i) => i + 3).sort(() => Math.random() - 0.5);
            const chosen = pool.slice(0, count).sort((a, b) => a - b);
            customStartRef.current = chosen;
            reset(true);
          }}
          onClear={() => {
            customStartRef.current = [];
            reset(true);
          }}
          onDone={() => setMakerOpen(false)}
        >
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Grid Limit ({limit}):</span>
              <input
                type="range"
                min={36}
                max={120}
                step={12}
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
                className="w-24"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--ink-muted)]">Random Coins ({seedCount}):</span>
              <input
                type="range"
                min={1}
                max={4}
                value={seedCount}
                onChange={(e) => setSeedCount(Number(e.target.value))}
                className="w-20"
              />
            </label>
          </div>
        </GameMakerPanel>
      )}

      <div className="panel-subtle p-4 space-y-3">
        <div className="text-xs font-mono">
          Minted Coins:{' '}
          <strong>{coins.length === 0 ? 'None yet' : coins.join(', ')}</strong>
        </div>

        <div className="grid grid-cols-9 sm:grid-cols-12 gap-1.5">
          {Array.from({ length: limit }, (_, idx) => {
            const n = idx + 1;
            const isMinted = coins.includes(n);
            const isEliminated = frob.reachable.has(n);
            const isJustMinted = justMinted === n;
            const elimPos = newlyEliminated.indexOf(n);
            return (
              <button
                key={n}
                type="button"
                disabled={makerOpen ? n === 1 : isEliminated || !!winner}
                onClick={() => {
                  if (makerOpen) {
                    if (n < 2) return;
                    clearAnim();
                    const nxt = isMinted
                      ? coins.filter((c) => c !== n)
                      : [...coins, n].sort((a, b) => a - b);
                    customStartRef.current = nxt;
                    setCoins(nxt);
                    setTurn('L');
                    setWinner(null);
                    return;
                  }
                  mintCoin(n, true);
                }}
                style={elimPos >= 0 ? { animationDelay: `${Math.min(elimPos, 14) * 20}ms` } : undefined}
                className={`h-9 rounded-md font-mono text-xs font-semibold border transition-colors ${
                  isMinted
                    ? 'bg-amber-400 border-amber-700 text-amber-950 font-bold'
                    : isEliminated
                      ? 'bg-[var(--surface-alt)] border-transparent text-[var(--ink-muted)] opacity-35 line-through'
                      : n === 1
                        ? 'bg-red-50 border-red-300 text-red-700 dark:bg-red-950/40 dark:border-red-800 dark:text-red-300 hover:bg-red-100 cursor-pointer'
                        : 'bg-[var(--surface)] border-[var(--border)] hover:border-emerald-500 cursor-pointer'
                } ${isJustMinted ? 'animate-ww-mint-stamp' : elimPos >= 0 ? 'animate-ww-forbid-wave' : ''}`}
              >
                {n}
              </button>
            );
          })}
        </div>
      </div>

      {showAnalysis && (
        <div className="panel-subtle p-3.5 border-l-4 border-l-amber-500 text-xs font-mono space-y-1">
          <div>
            GCD of Coins: <strong>{frob.gcd || '—'}</strong> |{' '}
            Frobenius Number (largest forbidden ≥ 1):{' '}
            <strong>{frob.frobeniusNumber !== null ? frob.frobeniusNumber : 'Infinite (gcd ≠ 1)'}</strong>
          </div>
          <div className="text-[var(--ink-muted)]">
            Unrepresentable numbers ≤ {limit}: [{frob.unrepresentable.slice(0, 20).join(', ')}
            {frob.unrepresentable.length > 20 ? ', …' : ''}]
          </div>
        </div>
      )}
    </div>
  );
}
