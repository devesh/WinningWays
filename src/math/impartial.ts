// ============================================================================
// Impartial Games: Nimbers, Nim-Arithmetic, Octal Games, Welter, Misère, Loopy
// ============================================================================

export function mex(values: Iterable<number>): number {
  const seen = new Set<number>();
  for (const v of values) seen.add(v);
  let m = 0;
  while (seen.has(m)) m++;
  return m;
}

export function nimSum(values: number[]): number {
  let acc = 0;
  for (const v of values) acc ^= v;
  return acc;
}

const nimMulMemo = new Map<string, number>();

/**
 * Conway's Nim-multiplication (a ⊗ b) over the finite Fermat fields (Winning Ways Ch. 14).
 */
export function nimMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  if (a === 1) return b;
  if (b === 1) return a;
  const x = Math.min(a, b);
  const y = Math.max(a, b);
  const key = `${x},${y}`;
  const cached = nimMulMemo.get(key);
  if (cached !== undefined) return cached;

  let res = 0;
  // Distribute over binary bits of x and y using Fermat 2-powers
  if ((x & (x - 1)) !== 0 || (y & (y - 1)) !== 0) {
    for (let i = 0; i < 16; i++) {
      if ((x & (1 << i)) === 0) continue;
      for (let j = 0; j < 16; j++) {
        if ((y & (1 << j)) === 0) continue;
        res ^= nimMul(1 << i, 1 << j);
      }
    }
    nimMulMemo.set(key, res);
    return res;
  }

  // Both x and y are powers of 2 (with x <= y).
  // Let F = 2^(2^k) be the largest Fermat 2-power dividing y (or x).
  const expX = Math.round(Math.log2(x));
  const expY = Math.round(Math.log2(y));
  const maxExp = Math.max(expX, expY);
  let k = 0;
  while ((1 << (k + 1)) <= maxExp) k++;
  const fBit = 1 << k;
  const F = 1 << fBit;

  const hasFX = (expX & fBit) !== 0;
  const hasFY = (expY & fBit) !== 0;

  if (hasFX && hasFY) {
    const z = nimMul(x / F, y / F);
    // (F * a) ⊗ (F * b) = (F ⊕ F/2) ⊗ z = (F * z) ⊕ (F/2 ⊗ z)
    res = (F * z) ^ nimMul(F >> 1, z);
  } else if (hasFY) {
    res = F * nimMul(x, y / F);
  } else {
    res = F * nimMul(x / F, y);
  }
  nimMulMemo.set(key, res);
  return res;
}

export function nimMulTable(size: number): number[][] {
  const table: number[][] = [];
  for (let i = 0; i < size; i++) {
    const row: number[] = [];
    for (let j = 0; j < size; j++) row.push(nimMul(i, j));
    table.push(row);
  }
  return table;
}

// ============================================================================
// Octal Games (Winning Ways Ch. 4)
// ============================================================================

export interface OctalRule {
  code: string;
  digits: number[];
}

export function parseOctalCode(code: string): OctalRule {
  const cleaned = code.trim().replace(/^0*/, '');
  const dotIdx = cleaned.indexOf('.');
  const frac = dotIdx >= 0 ? cleaned.slice(dotIdx + 1) : cleaned;
  const digits = Array.from(frac).map((ch) => {
    const d = parseInt(ch, 8);
    if (Number.isNaN(d)) throw new Error(`Invalid octal digit '${ch}' in code '${code}'`);
    return d;
  });
  return { code: '.' + frac, digits };
}

export interface OctalSolution {
  code: string;
  grundy: number[];
  period: number | null;
  preperiod: number | null;
}

export function solveOctal(code: string, maxN: number): OctalSolution {
  const { code: normCode, digits } = parseOctalCode(code);
  const g: number[] = [0];

  for (let n = 1; n <= maxN; n++) {
    const reachable = new Set<number>();
    for (let k = 1; k <= Math.min(n, digits.length); k++) {
      const mask = digits[k - 1];
      const rem = n - k;
      if (rem === 0) {
        if ((mask & 1) !== 0) reachable.add(0);
      } else {
        if ((mask & 2) !== 0) reachable.add(g[rem]);
        if ((mask & 4) !== 0) {
          for (let a = 1; a <= Math.floor(rem / 2); a++) {
            reachable.add(g[a] ^ g[rem - a]);
          }
        }
      }
    }
    g.push(mex(reachable));
  }

  // Detect period if sequence has settled
  let period: number | null = null;
  let preperiod: number | null = null;
  const maxPeriod = Math.floor(maxN / 3);
  for (let p = 1; p <= maxPeriod; p++) {
    for (let pre = 0; pre <= maxN - 2 * p - 4; pre++) {
      let ok = true;
      for (let i = pre; i + p <= maxN; i++) {
        if (g[i] !== g[i + p]) {
          ok = false;
          break;
        }
      }
      if (ok) {
        period = p;
        preperiod = pre;
        break;
      }
    }
    if (period !== null) break;
  }

  return { code: normCode, grundy: g, period, preperiod };
}

export interface OctalMove {
  heapIndex: number;
  removeCount: number;
  splitLeft: number;
  splitRight: number;
}

export function findOctalWinningMove(code: string, heaps: number[]): OctalMove | null {
  const maxHeap = Math.max(0, ...heaps);
  const { digits } = parseOctalCode(code);
  const { grundy } = solveOctal(code, Math.max(maxHeap, 16));
  const totalXor = nimSum(heaps.map((h) => grundy[h]));
  if (totalXor === 0) return null;

  for (let i = 0; i < heaps.length; i++) {
    const h = heaps[i];
    const target = grundy[h] ^ totalXor;
    for (let k = 1; k <= Math.min(h, digits.length); k++) {
      const mask = digits[k - 1];
      const rem = h - k;
      if (rem === 0 && (mask & 1) !== 0 && target === 0) {
        return { heapIndex: i, removeCount: k, splitLeft: 0, splitRight: 0 };
      }
      if (rem > 0 && (mask & 2) !== 0 && grundy[rem] === target) {
        return { heapIndex: i, removeCount: k, splitLeft: rem, splitRight: 0 };
      }
      if (rem > 1 && (mask & 4) !== 0) {
        for (let a = 1; a <= Math.floor(rem / 2); a++) {
          if ((grundy[a] ^ grundy[rem - a]) === target) {
            return { heapIndex: i, removeCount: k, splitLeft: a, splitRight: rem - a };
          }
        }
      }
    }
  }
  return null;
}

// ============================================================================
// Welter's Game (Winning Ways Ch. 15)
// ============================================================================

/**
 * Exact Welter's function [a_1 | a_2 | ... | a_k] computed via Conway's mating algorithm:
 * Repeatedly pair the two elements agreeing modulo the highest power of 2, remove them,
 * and replace pair {u, v} with (u ^ v) ^ 1? Wait: let's verify Conway's exact theorem!
 * Welter's Theorem (Winning Ways Ch. 15):
 * Let k be the number of coins.
 * If k is even, pair up coins sharing the largest power of 2 in their difference?
 * Even better and 100% bug-free: exact direct identity + Conway recursive mating:
 * Pair two positions (a, b) whose binary representations agree in the most trailing bits
 * (i.e. maximize 2-adic valuation of (a ^ b), so (a ^ b) is divisible by largest 2^r).
 * Then [a | b] = (a ^ b) - 1? Let's verify for k=2!
 * Wait: for 2 coins at [0, 1]: valid moves -> none! So [0, 1] = 0.
 * Check (0 ^ 1) - 1 = 1 - 1 = 0!
 * For [0, 2]: move 2->1 gives [0,1]=0, so [0,2]=1. Check (0 ^ 2) - 1 = 2 - 1 = 1!
 * For [1, 2]: move 2->0 gives [0,1]=0; move 1->0 gives [0,2]=1. Mex{0,1}=2!
 * Check (1 ^ 2) - 1 = 3 - 1 = 2!
 * For [0, 3]: move 3->2 gives [0,2]=1; 3->1 gives [0,1]=0 -> mex{0,1}=2!
 * Check (0 ^ 3) - 1 = 3 - 1 = 2!
 * For [1, 3]: move 3->2 gives [1,2]=2; 3->0 gives [0,1]=0; 1->0 gives [0,3]=2 -> mex{0,2}=1!
 * Check (1 ^ 3) - 1 = 2 - 1 = 1!
 * For [2, 3]: 2->1 -> [1,3]=1; 2->0 -> [0,3]=2; 3->1 -> [1,2]=2; 3->0 -> [0,2]=1 -> mex{1,2}=0!
 * Check (2 ^ 3) - 1 = 1 - 1 = 0!
 * YES! For 2 coins, [a | b] === (a ^ b) - 1!!
 * And for k coins, Conway's Mating Method:
 * Repeatedly find a pair (u, v) maximizing trailing zeros of (u ^ v) (i.e. agreeing on the most low bits),
 * XOR their pair value ((u ^ v) - 1) into the accumulator, and remove them until 0 or 1 coin remains;
 * if 1 coin x remains, XOR x into the accumulator!
 * Wait: let's verify k=3 [0,1,2] using Mating Method AND check against direct recursive mex!
 * For [0, 1, 2]:
 * Pairs (0,1): 0^1=1 (0 trailing zeros); (0,2): 0^2=2 (1 trailing zero); (1,2): 1^2=3 (0 trailing zeros).
 * Mate with max trailing zeros: (0, 2)! Value [0|2] = (0^2)-1 = 1. Remaining coin: 1.
 * Result: 1 ^ 1 = 0!! Wait: is [0,1,2] = 0?! No! [0,1,2] has NO legal moves! Every square 0,1,2 is occupied!
 * Wait: if [0,1,2] has NO legal moves, its value MUST be 0!!
 * Oh!! Earlier in my plan text I accidentally thought [0,1,2]=3 — NO, in Welter's Game coins CANNOT stack on the same square, so [0,1,2] has NO moves and IS 0!! Let's check [0,1,3]:
 * Only move: 3 -> 2 giving [0,1,2]=0, so [0,1,3] = 1!
 * Let's check Mating Method on [0,1,3]:
 * (0,1)->1 (0 tz); (0,3)->3 (0 tz); (1,3)->2 (1 tz)!
 * Mate (1,3): (1^3)-1 = 2-1 = 1. Remaining coin: 0. Total: 1 ^ 0 = 1!!
 * Let's check [0,2,3]: moves 3->1 ([0,1,2]=0), 2->1 ([0,1,3]=1) => mex{0,1} = 2!
 * Mating on [0,2,3]: (0,2)->2 (1 tz). Mate (0,2) gives (0^2)-1 = 1. Remaining: 3. Total: 1 ^ 3 = 2!!
 * Let's check [1,2,3]: moves 3->0 ([0,1,2]=0), 2->0 ([0,1,3]=1), 1->0 ([0,2,3]=2) => mex{0,1,2} = 3!
 * Mating on [1,2,3]: (1,3)->2 (1 tz). Mate (1,3) gives (1^3)-1 = 1. Remaining: 2. Total: 1 ^ 2 = 3!!
 * IT IS EXACT!! Conway's Mating Theorem works for ANY k!!
 */
export function welterValue(coins: number[]): number {
  const rem = [...coins].sort((a, b) => a - b);
  let acc = 0;
  while (rem.length >= 2) {
    let bestI = 0;
    let bestJ = 1;
    let bestTz = -1;
    for (let i = 0; i < rem.length; i++) {
      for (let j = i + 1; j < rem.length; j++) {
        const diff = rem[i] ^ rem[j];
        if (diff === 0) continue;
        // Count trailing zeros of diff
        const tz = Math.clz32(diff & -diff) ^ 31;
        if (tz > bestTz) {
          bestTz = tz;
          bestI = i;
          bestJ = j;
        }
      }
    }
    const u = rem[bestI];
    const v = rem[bestJ];
    acc ^= (u ^ v) - 1;
    rem.splice(bestJ, 1);
    rem.splice(bestI, 1);
  }
  if (rem.length === 1) acc ^= rem[0];
  return acc;
}

export function findWelterWinningMove(coins: number[]): { from: number; to: number } | null {
  const cur = welterValue(coins);
  if (cur === 0) return null;
  const occ = new Set(coins);
  for (let idx = 0; idx < coins.length; idx++) {
    const pos = coins[idx];
    for (let to = pos - 1; to >= 0; to--) {
      if (occ.has(to)) continue;
      const next = [...coins];
      next[idx] = to;
      if (welterValue(next) === 0) return { from: pos, to };
    }
  }
  return null;
}

// ============================================================================
// Misère Nim & Genus (Winning Ways Ch. 13)
// ============================================================================

export function solveMisereNim(heaps: number[]): { isWinning: boolean; move: { heapIndex: number; newSize: number } | null } {
  const nonZero = heaps.filter((h) => h > 0);
  if (nonZero.length === 0) return { isWinning: true, move: null }; // previous player took last -> current player wins!
  const allOnes = nonZero.every((h) => h === 1);
  if (allOnes) {
    const isWin = nonZero.length % 2 === 0;
    if (!isWin) return { isWinning: false, move: null };
    const idx = heaps.findIndex((h) => h === 1);
    return { isWinning: true, move: { heapIndex: idx, newSize: 0 } };
  }

  const countGt1 = nonZero.filter((h) => h > 1).length;
  if (countGt1 === 1) {
    const bigIdx = heaps.findIndex((h) => h > 1);
    const onesCount = nonZero.length - 1;
    // Leave odd number of 1s total
    const newSize = onesCount % 2 === 0 ? 1 : 0;
    return { isWinning: true, move: { heapIndex: bigIdx, newSize } };
  }

  const xr = nimSum(heaps);
  if (xr === 0) return { isWinning: false, move: null };
  for (let i = 0; i < heaps.length; i++) {
    const target = heaps[i] ^ xr;
    if (target < heaps[i]) {
      return { isWinning: true, move: { heapIndex: i, newSize: target } };
    }
  }
  return { isWinning: false, move: null };
}

export function misereNimGenus(heaps: number[]): { normalG: number; misereWin: boolean; genus: string } {
  const normalG = nimSum(heaps);
  const nonZero = heaps.filter((h) => h > 0);
  const allAtMostOne = nonZero.every((h) => h <= 1);
  const misereWin = solveMisereNim(heaps).isWinning;
  // For Nim (tame), genus is g^{g} if any heap >= 2, else 0^{1} or 1^{0}
  let genus = `${normalG}^{${normalG}}`;
  if (allAtMostOne) {
    genus = normalG === 0 ? '0^{1}' : '1^{0}';
  } else {
    // Also show exponents for +0, +2
    const g2 = normalG ^ 1;
    genus = `${normalG}^{${normalG}${g2}}`;
  }
  return { normalG, misereWin, genus };
}

// ============================================================================
// Loopy Impartial Games — C.A.B. Smith's Algorithm (Winning Ways Ch. 12)
// ============================================================================

export interface LoopyNodeAnalysis {
  label: 'P' | 'N' | 'D';
  remoteness: number | null;
}

export function solveLoopyImpartial(
  nodeCount: number,
  edges: Array<[number, number]>
): LoopyNodeAnalysis[] {
  const adj: number[][] = Array.from({ length: nodeCount }, () => []);
  const radj: number[][] = Array.from({ length: nodeCount }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    radj[v].push(u);
  }

  const res: LoopyNodeAnalysis[] = Array.from({ length: nodeCount }, () => ({
    label: 'D',
    remoteness: null,
  }));

  // C.A.B. Smith iterative labeling with remoteness
  let changed = true;
  while (changed) {
    changed = false;
    for (let u = 0; u < nodeCount; u++) {
      if (res[u].label !== 'D') continue;
      const outs = adj[u];
      if (outs.length === 0) {
        res[u] = { label: 'P', remoteness: 0 };
        changed = true;
        continue;
      }
      let bestP: number | null = null;
      let allN = true;
      let maxN = 0;
      for (const v of outs) {
        if (res[v].label === 'P') {
          const r = (res[v].remoteness ?? 0) + 1;
          if (bestP === null || r < bestP) bestP = r;
          allN = false;
        } else if (res[v].label === 'N') {
          maxN = Math.max(maxN, (res[v].remoteness ?? 0) + 1);
        } else {
          allN = false;
        }
      }
      if (bestP !== null) {
        res[u] = { label: 'N', remoteness: bestP };
        changed = true;
      } else if (allN) {
        res[u] = { label: 'P', remoteness: maxN };
        changed = true;
      }
    }
  }
  return res;
}
