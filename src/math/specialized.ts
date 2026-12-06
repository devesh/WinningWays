import {
  Dyadic,
  ShortGame,
  GAME_ZERO,
  addDyadic,
  addGames,
  canonicalize,
  dyadic,
  gameFromDyadic,
  leGame,
  nimber,
} from './cgt';

// ============================================================================
// Hackenbush Solvers (Winning Ways Ch. 1, 5, 7)
// ============================================================================

export type HackColor = 'B' | 'R' | 'G';

export interface HackNode {
  id: string;
  x: number;
  y: number;
  grounded?: boolean;
}

export interface HackEdge {
  id: string;
  u: string;
  v: string;
  color: HackColor;
}

/**
 * Berlekamp's Rule for a Blue-Red Hackenbush string (bottom-to-top):
 * The first color sets sign (+1 for Blue, -1 for Red).
 * Until the first color change, each edge adds ±1.
 * After the color change (the "binary point"), subsequent edges supply binary digits:
 * Blue -> 1, Red -> 0, terminating with an implicit trailing 1 at weight 2^-(k).
 */
export function evaluateBlueRedString(colors: ('B' | 'R')[]): {
  value: Dyadic;
  steps: string[];
} {
  if (colors.length === 0) return { value: dyadic(0), steps: ['Empty string = 0'] };
  const first = colors[0];
  let idx = 0;
  let intPart = 0;
  while (idx < colors.length && colors[idx] === first) {
    intPart += first === 'B' ? 1 : -1;
    idx++;
  }
  const steps: string[] = [`Initial ${idx} ${first === 'B' ? 'Blue' : 'Red'} edge(s) -> integer base ${intPart}`];
  if (idx >= colors.length) {
    return { value: dyadic(intPart), steps };
  }
  // After the color change, each subsequent edge contributes ±1/2^k.
  let val = dyadic(intPart);
  let pow = 1;
  for (let i = idx; i < colors.length; i++) {
    const bit = colors[i] === 'B' ? 1 : -1;
    const term = dyadic(bit, pow);
    val = addDyadic(val, term);
    steps.push(`Edge ${i + 1} (${colors[i]}): ${bit > 0 ? '+' : '-'}1/${2 ** pow}`);
    pow++;
  }
  return { value: val, steps };
}

/**
 * Returns the set of edge IDs that remain grounded after removing `removedIds`.
 */
export function connectedHackEdges(
  nodes: HackNode[],
  edges: HackEdge[],
  removedIds: Set<string> = new Set()
): Set<string> {
  const groundedNodes = new Set(nodes.filter((n) => n.grounded).map((n) => n.id));
  const adj = new Map<string, HackEdge[]>();
  for (const e of edges) {
    if (removedIds.has(e.id)) continue;
    if (!adj.has(e.u)) adj.set(e.u, []);
    if (!adj.has(e.v)) adj.set(e.v, []);
    adj.get(e.u)!.push(e);
    adj.get(e.v)!.push(e);
  }
  const visitedNodes = new Set<string>(groundedNodes);
  const queue = Array.from(groundedNodes);
  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const e of adj.get(cur) ?? []) {
      const nxt = e.u === cur ? e.v : e.u;
      if (!visitedNodes.has(nxt)) {
        visitedNodes.add(nxt);
        queue.push(nxt);
      }
    }
  }
  const kept = new Set<string>();
  for (const e of edges) {
    if (!removedIds.has(e.id) && (visitedNodes.has(e.u) || visitedNodes.has(e.v))) {
      kept.add(e.id);
    }
  }
  return kept;
}

export function chopHackEdge(nodes: HackNode[], edges: HackEdge[], edgeId: string): HackEdge[] {
  const nextSet = connectedHackEdges(nodes, edges, new Set([edgeId]));
  return edges.filter((e) => nextSet.has(e.id));
}

/**
 * Green Hackenbush exact Sprague-Grundy nimber using Fusion Principle + Colon Principle.
 */
export function evaluateGreenHackenbush(nodes: HackNode[], edges: HackEdge[]): number {
  const kept = connectedHackEdges(nodes, edges);
  const liveEdges = edges.filter((e) => kept.has(e.id));
  if (liveEdges.length === 0) return 0;

  // Build multigraph contracted onto a single ground node
  const groundId = '__GROUND__';
  const groundedSet = new Set(nodes.filter((n) => n.grounded).map((n) => n.id));
  const mapNode = (id: string) => (groundedSet.has(id) ? groundId : id);

  interface MEdge {
    u: string;
    v: string;
  }
  let mEdges: MEdge[] = liveEdges.map((e) => ({ u: mapNode(e.u), v: mapNode(e.v) }));

  // Repeatedly fuse cycles onto a representative vertex, tracking petal (self-loop) parity per vertex.
  let fused = true;
  const petals = new Map<string, number>();
  const togglePetal = (u: string) => {
    petals.set(u, (petals.get(u) ?? 0) ^ 1);
  };
  while (fused) {
    fused = false;
    // Strip self-loops onto their endpoint vertex (a loop on u toggles a *1 petal at u).
    const nonSelf: MEdge[] = [];
    for (const e of mEdges) {
      if (e.u === e.v) togglePetal(e.u);
      else nonSelf.push(e);
    }
    mEdges = nonSelf;

    // Look for multi-edges (2-cycles) or longer simple cycles
    const adj = new Map<string, Array<{ to: string; idx: number }>>();
    for (let i = 0; i < mEdges.length; i++) {
      const e = mEdges[i];
      if (!adj.has(e.u)) adj.set(e.u, []);
      if (!adj.has(e.v)) adj.set(e.v, []);
      adj.get(e.u)!.push({ to: e.v, idx: i });
      adj.get(e.v)!.push({ to: e.u, idx: i });
    }

    // BFS from every vertex to find a simple cycle and its exact edge set
    const parent = new Map<string, { p: string; eIdx: number } | null>();
    let cycleNodes: Set<string> | null = null;
    let cycleEdgeIndices: Set<number> | null = null;

    for (const start of adj.keys()) {
      if (parent.has(start)) continue;
      parent.set(start, null);
      const q = [start];
      while (q.length > 0 && !cycleNodes) {
        const u = q.shift()!;
        const pInfo = parent.get(u);
        for (const { to, idx } of adj.get(u) ?? []) {
          if (pInfo && idx === pInfo.eIdx) continue;
          if (!parent.has(to)) {
            parent.set(to, { p: u, eIdx: idx });
            q.push(to);
          } else {
            // Reconstruct the simple cycle between u and to
            const chainU: Array<{ node: string; edgeIdx: number | null }> = [];
            const nodeIndex = new Map<string, number>();
            let cur: string | null = u;
            while (cur !== null) {
              const info: { p: string; eIdx: number } | null = parent.get(cur) ?? null;
              nodeIndex.set(cur, chainU.length);
              chainU.push({ node: cur, edgeIdx: info ? info.eIdx : null });
              cur = info ? info.p : null;
            }
            const cycNodes = new Set<string>();
            const cycEdges = new Set<number>([idx]);
            let curV: string | null = to;
            while (curV !== null && !nodeIndex.has(curV)) {
              const infoV = parent.get(curV);
              if (!infoV) break;
              cycNodes.add(curV);
              cycEdges.add(infoV.eIdx);
              curV = infoV.p;
            }
            const lca = curV!;
            const lcaIdx = nodeIndex.get(lca)!;
            cycNodes.add(lca);
            for (let ci = 0; ci < lcaIdx; ci++) {
              cycNodes.add(chainU[ci].node);
              if (chainU[ci].edgeIdx !== null) cycEdges.add(chainU[ci].edgeIdx!);
            }
            cycleNodes = cycNodes;
            cycleEdgeIndices = cycEdges;
            break;
          }
        }
      }
      if (cycleNodes) break;
    }

    if (cycleNodes && cycleEdgeIndices && cycleNodes.size >= 2) {
      // Contract cycleNodes into one vertex (keeping groundId if present).
      // Any unremoved chord or parallel edge remains as a self-loop on rep for the next pass.
      const rep = cycleNodes.has(groundId) ? groundId : Array.from(cycleNodes)[0];
      let mergedPetal = 0;
      for (const v of cycleNodes) {
        mergedPetal ^= petals.get(v) ?? 0;
        petals.delete(v);
      }
      if (cycleEdgeIndices.size % 2 === 1) {
        mergedPetal ^= 1;
      }
      if (mergedPetal) petals.set(rep, mergedPetal);

      const nextEdges: MEdge[] = [];
      for (let i = 0; i < mEdges.length; i++) {
        if (cycleEdgeIndices.has(i)) continue;
        const e = mEdges[i];
        nextEdges.push({
          u: cycleNodes.has(e.u) ? rep : e.u,
          v: cycleNodes.has(e.v) ? rep : e.v,
        });
      }
      mEdges = nextEdges;
      fused = true;
    }
  }

  // The contracted graph is now a tree rooted at groundId; apply the Colon Principle.
  const treeAdj = new Map<string, string[]>();
  for (const e of mEdges) {
    if (!treeAdj.has(e.u)) treeAdj.set(e.u, []);
    if (!treeAdj.has(e.v)) treeAdj.set(e.v, []);
    treeAdj.get(e.u)!.push(e.v);
    treeAdj.get(e.v)!.push(e.u);
  }

  const dfs = (u: string, p: string | null): number => {
    let val = petals.get(u) ?? 0;
    for (const v of treeAdj.get(u) ?? []) {
      if (v === p) continue;
      val ^= dfs(v, u) + 1;
    }
    return val;
  };

  return dfs(groundId, null);
}

/**
 * Exact canonical CGT value for small general Hackenbush graphs (Blue/Red/Green).
 */
export function evaluateHackenbushGraph(
  nodes: HackNode[],
  edges: HackEdge[],
  childish = false,
  maxStates = 800
): ShortGame | null {
  if (edges.length > 12) return null;
  if (!childish && edges.every((e) => e.color === 'G')) {
    return nimber(evaluateGreenHackenbush(nodes, edges));
  }

  const memo = new Map<string, ShortGame>();
  let visited = 0;

  const solve = (liveIds: Set<string>): ShortGame | null => {
    const key = Array.from(liveIds).sort().join(',');
    const cached = memo.get(key);
    if (cached) return cached;
    if (++visited > maxStates) return null;

    const currentEdges = edges.filter((e) => liveIds.has(e.id));
    if (currentEdges.length === 0) return GAME_ZERO;

    const L: ShortGame[] = [];
    const R: ShortGame[] = [];

    for (const e of currentEdges) {
      const rem = new Set(liveIds);
      rem.delete(e.id);
      const nextKept = connectedHackEdges(nodes, currentEdges, new Set([e.id]));
      if (childish && nextKept.size < liveIds.size - 1) continue;
      const sub = solve(nextKept);
      if (!sub) return null;
      if (e.color === 'B' || e.color === 'G') L.push(sub);
      if (e.color === 'R' || e.color === 'G') R.push(sub);
    }

    const res = canonicalize({ L, R });
    memo.set(key, res);
    return res;
  };

  const initialKept = connectedHackEdges(nodes, edges);
  return solve(initialKept);
}

export function findOptimalHackMove(
  nodes: HackNode[],
  edges: HackEdge[],
  player: 'L' | 'R',
  childish = false
): string | null {
  const kept = connectedHackEdges(nodes, edges);
  const live = edges.filter((e) => kept.has(e.id));
  const legal = live.filter((e) => {
    if (player === 'L' && e.color === 'R') return false;
    if (player === 'R' && e.color === 'B') return false;
    if (childish) {
      const after = connectedHackEdges(nodes, live, new Set([e.id]));
      if (after.size < live.length - 1) return false;
    }
    return true;
  });
  if (legal.length === 0) return null;

  if (!childish && live.every((e) => e.color === 'G')) {
    for (const e of legal) {
      const afterEdges = chopHackEdge(nodes, live, e.id);
      if (evaluateGreenHackenbush(nodes, afterEdges) === 0) return e.id;
    }
    return legal[0].id;
  }

  const gTotal = evaluateHackenbushGraph(nodes, live, childish, 1000);
  if (gTotal) {
    // Pick a move leaving a winning/best value for player
    for (const e of legal) {
      const afterEdges = chopHackEdge(nodes, live, e.id);
      const sub = evaluateHackenbushGraph(nodes, afterEdges, childish, 500);
      if (!sub) continue;
      if (player === 'L' && leGame(GAME_ZERO, sub)) return e.id;
      if (player === 'R' && leGame(sub, GAME_ZERO)) return e.id;
    }
  }
  return legal[0].id;
}

// ============================================================================
// Sylver Coinage / Frobenius Semigroup Solver (Winning Ways Ch. 18)
// ============================================================================

export interface FrobeniusState {
  reachable: Set<number>;
  unrepresentable: number[];
  gcd: number;
  frobeniusNumber: number | null;
}

function gcdTwo(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function computeFrobeniusState(coins: number[], limit = 160): FrobeniusState {
  const validCoins = coins.filter((c) => c > 0);
  if (validCoins.length === 0) {
    const all = Array.from({ length: limit }, (_, i) => i + 1);
    return { reachable: new Set(), unrepresentable: all, gcd: 0, frobeniusNumber: null };
  }

  let g = validCoins[0];
  for (let i = 1; i < validCoins.length; i++) g = gcdTwo(g, validCoins[i]);

  const reachable = new Set<number>([0]);
  const maxCheck = g === 1 ? Math.max(limit, Math.max(...validCoins) * Math.min(...validCoins)) : limit;
  const bound = Math.min(maxCheck, 2500);
  for (let x = 1; x <= bound; x++) {
    for (const c of validCoins) {
      if (x >= c && reachable.has(x - c)) {
        reachable.add(x);
        break;
      }
    }
  }
  reachable.delete(0);

  const unrepresentable: number[] = [];
  for (let x = 1; x <= limit; x++) {
    if (!reachable.has(x)) unrepresentable.push(x);
  }

  let frobeniusNumber: number | null = null;
  if (g === 1) {
    let maxUnrep = 0;
    for (let x = 1; x <= bound; x++) {
      if (!reachable.has(x)) maxUnrep = x;
    }
    frobeniusNumber = maxUnrep;
  }

  return { reachable, unrepresentable, gcd: g, frobeniusNumber };
}

export function findSylverWinningMove(coins: number[]): number | null {
  const state = computeFrobeniusState(coins, 120);
  if (coins.includes(1)) return null;
  if (coins.length === 0) return 5; // Classic Winning Ways winning opening: 4 or 5 or 6

  // If gcd > 1, try to pick a small number making gcd == 1 with finite small unrepresentables
  if (state.gcd !== 1) {
    // Prefer 4 if only 4? Wait: pick a valid move up to 24 and test endgame if small
    const cands = state.unrepresentable.filter((n) => n > 1 && n <= 30);
    for (const c of cands) {
      const next = computeFrobeniusState([...coins, c], 400);
      if (next.gcd === 1 && (next.frobeniusNumber ?? 999) <= 22) {
        const sub = solveSmallSylver([...coins, c]);
        if (sub === false) return c;
      }
    }
    return cands[0] ?? state.unrepresentable[0] ?? null;
  }

  const allUnrep = computeFrobeniusState(coins, Math.max(120, state.frobeniusNumber ?? 120)).unrepresentable;
  if (allUnrep.length <= 18) {
    for (const move of allUnrep) {
      if (move === 1) continue; // never give opponent a trivial win unless forced
      const next = solveSmallSylver([...coins, move]);
      if (next === false) return move;
    }
    return null;
  }
  return allUnrep.find((n) => n > 1) ?? allUnrep[0] ?? null;
}

function solveSmallSylver(coins: number[], memo = new Map<string, boolean>()): boolean {
  const st = computeFrobeniusState(coins, 300);
  if (st.gcd !== 1) return true; // approximate open game
  const avail = st.unrepresentable.filter((x) => x > 1);
  if (avail.length === 0) return false; // only 1 remains: forced to mint 1 and lose
  const key = avail.join(',');
  const cached = memo.get(key);
  if (cached !== undefined) return cached;

  for (const m of avail) {
    if (!solveSmallSylver([...coins, m], memo)) {
      memo.set(key, true);
      return true;
    }
  }
  memo.set(key, false);
  return false;
}

// ============================================================================
// Peg Solitaire & Conway's Soldiers Invariants (Winning Ways Ch. 23)
// ============================================================================

export function pegSolitaireInvariants(
  boardCoords: Array<{ r: number; c: number; hasPeg: boolean }>
): {
  pegCount: number;
  reissClass: string;
  pagodaValue: number;
} {
  let pegCount = 0;
  let f0 = 0,
    f1 = 0,
    f2 = 0;
  let b0 = 0,
    b1 = 0,
    b2 = 0;
  let pagoda = 0;

  for (const { r, c, hasPeg } of boardCoords) {
    if (!hasPeg) continue;
    pegCount++;
    const fc = (((r + c) % 3) + 3) % 3;
    const bc = (((r - c) % 3) + 3) % 3;
    if (fc === 0) f0 ^= 1;
    else if (fc === 1) f1 ^= 1;
    else f2 ^= 1;
    if (bc === 0) b0 ^= 1;
    else if (bc === 1) b1 ^= 1;
    else b2 ^= 1;

    // Central-target Pagoda on the 7x7 board using factorized weights w(r, c) = a[|r-3|] * a[|c-3|]
    // with a = [2, 1, 1, 0], preserving w(A) + w(B) >= w(C) on every orthogonal jump.
    const dr = Math.abs(r - 3);
    const dc = Math.abs(c - 3);
    const a = [2, 1, 1, 0];
    pagoda += (a[dr] ?? 0) * (a[dc] ?? 0);
  }

  const fVec = `${f0}${f1}${f2}`;
  const bVec = `${b0}${b1}${b2}`;
  return {
    pegCount,
    reissClass: `F(${fVec}) · B(${bVec})`,
    pagodaValue: pagoda,
  };
}

/**
 * Conway's Soldiers Golden Ratio Pagoda Function (Winning Ways Ch. 23):
 * For target square at (targetRow, targetCol), cell (r, c) has weight sigma^(|r-targetRow| + |c-targetCol|)
 * where sigma = (sqrt(5) - 1) / 2 satisfies sigma^2 + sigma = 1.
 */
export const GOLDEN_SIGMA = (Math.sqrt(5) - 1) / 2;

export function conwaySoldiersPagoda(
  pegs: Array<{ r: number; c: number }>,
  targetRow: number,
  targetCol = 0
): number {
  let sum = 0;
  for (const { r, c } of pegs) {
    const dist = Math.abs(r - targetRow) + Math.abs(c - targetCol);
    sum += GOLDEN_SIGMA ** dist;
  }
  return sum;
}

// ============================================================================
// 15-Puzzle Invariants (Winning Ways Ch. 24)
// ============================================================================

export function fifteenPuzzleInvariants(
  tiles: number[],
  size: number
): {
  inversions: number;
  blankRowFromBottom: number;
  solvable: boolean;
} {
  let inversions = 0;
  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i] === 0) continue;
    for (let j = i + 1; j < tiles.length; j++) {
      if (tiles[j] === 0) continue;
      if (tiles[i] > tiles[j]) inversions++;
    }
  }
  const blankIdx = tiles.indexOf(0);
  const blankRowTop = Math.floor(blankIdx / size);
  const blankRowFromBottom = size - blankRowTop;
  const solvable =
    size % 2 === 1
      ? inversions % 2 === 0
      : (inversions + blankRowFromBottom) % 2 === 1;
  return { inversions, blankRowFromBottom, solvable };
}

export function sumShortGames(games: ShortGame[]): ShortGame {
  let acc: ShortGame = GAME_ZERO;
  for (const g of games) acc = canonicalize(addGames(acc, g));
  return acc;
}

export function dyadicGame(num: number, denPow = 0): ShortGame {
  return gameFromDyadic(dyadic(num, denPow));
}
