import { useEffect, useMemo, useRef, useState } from 'react';
import { GameEngineProps } from '../types/game';
import { computeFrobeniusState, findSylverWinningMove } from '../math/specialized';
import { EngineToolbar } from './EngineToolbar';

export function SylverCoinageEngine({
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
  const [justMinted, setJustMinted] = useState<number | null>(null);
  const [newlyEliminated, setNewlyEliminated] = useState<number[]>([]);
  const lastDemoRef = useRef(demoTrigger);
  const animTimerRef = useRef<number | null>(null);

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

  const reset = () => {
    clearAnim();
    setCoins((tutorialPreset?.coins as number[]) ?? []);
    setTurn('L');
    setWinner(null);
  };

  useEffect(() => {
    reset();
  }, [tutorialPreset]);

  const frob = useMemo(() => computeFrobeniusState(coins, Math.max(limit, 80)), [coins, limit]);

  const mintCoin = (n: number, byUser: boolean) => {
    if (winner || frob.reachable.has(n) || n < 1) return;
    const nxt = [...coins, n];
    const nextFrob = computeFrobeniusState(nxt, Math.max(limit, 80));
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
    if (n === 1) {
      // Naming 1 leaves only 0 unrepresentable -> immediate loss for the player who named 1!
      setWinner(`Player ${turn === 'L' ? 2 : 1} wins! (Player ${turn === 'L' ? 1 : 2} was forced to mint 1)`);
    } else {
      setTurn((t) => (t === 'L' ? 'R' : 'L'));
    }
    if (byUser && onMoveMade) {
      onMoveMade({ action: n === 1 ? 'lose-1' : 'mint', valid: true, isOptimal: n !== 1, summary: `Minted ${n}` });
    }
  };

  useEffect(() => {
    if (!vsAI || turn !== 'R' || winner) return;
    const timer = setTimeout(() => {
      const m = findSylverWinningMove(coins);
      if (m !== null) mintCoin(m, false);
    }, 380);
    return () => clearTimeout(timer);
  }, [turn, vsAI, winner, coins]);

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
        onReset={reset}
        presets={[
          { id: 'empty', label: 'Fresh Game' },
          { id: '4-5', label: 'Start [4, 5]' },
          { id: '5-7', label: 'Start [5, 7]' },
        ]}
        selectedPreset=""
        onSelectPreset={(id) => {
          clearAnim();
          setCoins(id === '4-5' ? [4, 5] : id === '5-7' ? [5, 7] : []);
          setTurn('L');
          setWinner(null);
        }}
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
                disabled={isEliminated || !!winner}
                onClick={() => mintCoin(n, true)}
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
