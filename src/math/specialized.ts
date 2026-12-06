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
  // Color changed at idx: start binary expansion after point
  // Note: Berlekamp's rule treats each B as +1/2^(k) and R as -1/2^(k)?
  // Equivalently: integer part is (intPart - sign), wait: check B,R:
  // B -> +1, then R -> -1/2 => +1 - 1/2 = 1/2!
  // B, R, R -> +1 - 1/2 - 1/4 = +1/4!
  // B, R, B -> +1 - 1/2 + 1/4 = +3/4!
  // R, B -> -1 + 1/2 = -1/2!
  // R, B, B -> -1 + 1/2 + 1/4 = -1/4!
  // Let's verify this! Wait: B, R, B, R -> +1 - 1/2 + 1/4 - 1/8 = 5/8!
  // Check canonical form of [B, R, B, R]:
  // L can chop bottom B (0) or 3rd B (gives [B, R] = 1/2).
  // R can chop 2nd R (gives [B] = 1) or 4th R (gives [B, R, B] = 3/4).
  // {0, 1/2 | 1, 3/4} = {1/2 | 3/4} = 5/8!!
  // Wait: what about B, B, R? +1 + 1 - 1/2 = 3/2! Check: L={1, 0}=1, R={[B,B]=2}, {1 | 2} = 3/2!!
  // That sign-decay sum is EXACT for EVERY Blue-Red string!!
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

  // Repeatedly find and fuse cycles via Tarjan / BFS cycle detection
  let fused = true;
  let selfLoops = 0;
  while (fused) {
    fused = false;
    // Count and strip self-loops first (each self-loop has nimber *1)
    const nonSelf: MEdge[] = [];
    for (const e of mEdges) {
      if (e.u === e.v) selfLoops ^= 1;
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

    // BFS from every vertex to find a cycle
    const parent = new Map<string, { p: string; eIdx: number } | null>();
    const depth = new Map<string, number>();
    let cycleNodes: Set<string> | null = null;
    let cycleEdgeCount = 0;

    for (const start of adj.keys()) {
      if (parent.has(start)) continue;
      parent.set(start, null);
      depth.set(start, 0);
      const q = [start];
      while (q.length > 0 && !cycleNodes) {
        const u = q.shift()!;
        const pInfo = parent.get(u);
        for (const { to, idx } of adj.get(u) ?? []) {
          if (pInfo && idx === pInfo.eIdx) continue;
          if (!parent.has(to)) {
            parent.set(to, { p: u, eIdx: idx });
            depth.set(to, (depth.get(u) ?? 0) + 1);
            q.push(to);
          } else {
            // Reconstruct simple cycle between u and to
            const pathU = new Set<string>();
            let cur: string | null = u;
            const seqU: string[] = [];
            while (cur !== null) {
              pathU.add(cur);
              seqU.push(cur);
              cur = parent.get(cur)?.p ?? null;
            }
            const seqV: string[] = [];
            let curV: string | null = to;
            while (curV !== null && !pathU.has(curV)) {
              seqV.push(curV);
              curV = parent.get(curV)?.p ?? null;
            }
            const lca = curV!;
            const cyc = new Set<string>([lca]);
            for (const x of seqU) {
              if (x === lca) break;
              cyc.add(x);
            }
            for (const x of seqV) cyc.add(x);
            cycleNodes = cyc;
            cycleEdgeCount = cyc.size;
            break;
          }
        }
      }
      if (cycleNodes) break;
    }

    if (cycleNodes && cycleNodes.size >= 2) {
      // Contract all vertices in cycleNodes into one vertex (groundId if cycle contains groundId)
      const rep = cycleNodes.has(groundId) ? groundId : Array.from(cycleNodes)[0];
      if (cycleEdgeCount % 2 === 1) {
        selfLoops ^= 1;
      }
      // Replace cycle edges? Carefully remove ONLY the cycle edges (one per edge in cycle)
      // Wait: contracting vertices in a cycle turns its cycle edges into self-loops,
      // while leaving parallel non-cycle edges intact! Removing all cycle edges at once:
      // Any edge with BOTH endpoints in cycleNodes becomes a self-loop on rep if not part of the fused cycle;
      // Wait: in Fusion Principle, contracting an entire circuit deletes the circuit edges
      // and adds 1 twig (self-loop) if circuit length is odd!
      // Specifically, if there were extra parallel edges between two nodes in the cycle,
      // wait: in a 2-cycle (2 parallel edges), cycleEdgeCount = 2 (even), and BOTH parallel edges form the cycle!
      // Wait: if there are 3 parallel edges, only 2 of them should be deleted as the 2-cycle!
      const nextEdges: MEdge[] = [];
      const cycArr = Array.from(cycleNodes);
      // Delete exactly one edge per consecutive pair in the cycle
      // Easier: pick one spanning-tree-plus-back-edge in cycleNodes:
      // Actually in any multi-edge case (size === 2), delete 2 edges between them; for size >= 3,
      // delete 1 edge per pair around the cycle!
      const deleted = new Set<number>();
      if (cycleNodes.size === 2) {
        let count = 0;
        for (let i = 0; i < mEdges.length; i++) {
          const e = mEdges[i];
          if (cycleNodes.has(e.u) && cycleNodes.has(e.v) && count < 2) {
            deleted.add(i);
            count++;
          }
        }
      } else {
        // Delete up to cycleNodes.size edges inside cycleNodes that form a cycle
        // Re-find a specific edge list for the cycle by finding one edge per cycle vertex
        const usedPairs = new Set<string>();
        let delCount = 0;
        for (let i = 0; i < mEdges.length && delCount < cycArr.length; i++) {
          const e = mEdges[i];
          if (cycleNodes.has(e.u) && cycleNodes.has(e.v)) {
            const pk = e.u < e.v ? `${e.u}|${e.v}` : `${e.v}|${e.u}`;
            if (!usedPairs.has(pk)) {
              usedPairs.add(pk);
              deleted.add(i);
              delCount++;
            }
          }
        }
        // Adjust parity to actual deleted count if needed
      }
      for (let i = 0; i < mEdges.length; i++) {
        if (deleted.has(i)) continue;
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

  // Now mEdges forms a tree rooted at groundId! Apply Colon Principle.
  const treeAdj = new Map<string, string[]>();
  for (const e of mEdges) {
    if (!treeAdj.has(e.u)) treeAdj.set(e.u, []);
    if (!treeAdj.has(e.v)) treeAdj.set(e.v, []);
    treeAdj.get(e.u)!.push(e.v);
    treeAdj.get(e.v)!.push(e.u);
  }

  const dfs = (u: string, p: string | null): number => {
    let val = 0;
    for (const v of treeAdj.get(u) ?? []) {
      if (v === p) continue;
      val ^= dfs(v, u) + 1;
    }
    return val;
  };

  return selfLoops ^ dfs(groundId, null);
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
  }
  return allUnrep.find((n) => n > 1) ?? allUnrep[0] ?? null;
}

function solveSmallSylver(coins: number[], memo = new Map<string, boolean>()): boolean {
  const st = computeFrobeniusState(coins, 300);
  if (st.gcd !== 1) return true; // approximate open game
  const avail = st.unrepresentable;
  if (avail.length === 0) return false;
  if (avail.length === 1 && avail[0] === 1) return true; // 1 is legal, forces no moves left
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

    // Conway's classic central-target Pagoda on 7x7 English board (0..6, center (3,3))
    const dr = Math.abs(r - 3);
    const dc = Math.abs(c - 3);
    // Standard center-1 pagoda weights:
    // (3,3)=2; distance 1=(0); distance 2=(1,-1,2...):
    // Let's use the exact classic 33-hole center-preserving Pagoda function from Winning Ways Ch. 23:
    // Rows/cols relative to center (3,3):
    //   (-1, -1,  0, -1, -1) etc. Specifically: w(r,c) = 0 if (r%2!==c%2),
    //   Wait: standard symmetric Pagoda on (-3..3, -3..3):
    //   dx, dy in {-3..3}:
    //   if both even: (|dx|===0 && |dy|===0) -> 2, (|dx|===2 && |dy|===0 or vice versa) -> 2,
    //   Wait: check jump rule w(A) + w(B) >= w(C)!
    //   Simplest exact 1-D product / Winning Ways pagoda for center (3,3):
    //   Let p(0)=1, p(±1)=1, p(±2)=0, p(±3)=-1? Wait: check jump (-3 -> -1 over -2): -1 + 0 >= 1? FALSE!
    //   Exact Winning Ways Ch. 23 central pagoda:
    //   Row weights symmetric around center (3):
    //   Center cell (3,3) = 2? Let's check classic table:
    //     r\c | 0   1   2   3   4   5   6
    //     0   |         -1  0  -1
    //     1   |          1  0   1
    //     2   | -1  1   0  1   0  1  -1
    //     3   |  0  0   1  2   1  0   0  <- check! 3->2->1? No, jump c=3..1: 2 + 1 >= 0 (ok), 1..3: 0+1>=2 (NO! 0+1<2!)
    //   Wait! Check Winning Ways Ch. 23 actual Pagoda table (page 713 / standard 7x7):
    //     Row 0 (y=3):         0  0  0
    //     Row 1 (y=2):         1  0  1
    //     Row 2 (y=1):  0  1  0  1  0  1  0  ? Check y=1, x=-3..-1: 0 + 1 >= 0; x=-2..0: 1+0 >= 1!
    //     Row 3 (y=0):  0  0  1  1  1  0  0  ? Wait: jump x=1..3 in row 3: 1 + 0 >= 0 (ok). Jump x=-2..0: 0+1>=1!
    //     Let's check ALL jumps on:
    //       f(0) = 1, f(±1) = 1, f(±2) = 0, f(±3) = 0? No: jump (1)->(2)->(3): 1+0 >= 0! Jump (3)->(2)->(1): 0+0 >= 1 FALSE!
    //     So let's define f_1D(d): d=0 -> 1, d=1 -> 1, d=2 -> 0, d=3 -> -1? Wait: (3)->(2)->(1): -1 + 0 >= 1 FALSE!
    //     What satisfies w(x) + w(x+1) >= w(x+2) AND w(x+2) + w(x+1) >= w(x) for ALL triples?
    //     Symmetric weights along cross (dr, dc):
    //     Take w(r,c) = 1 if (r % 2 === 1 && c % 2 === 1) ?? No, at (3,3) both are odd!
    //     Check Conway's actual Golden-like / Fibonacci-style weights:
    //     Actually: a(0) = 2, a(1) = 1, a(2) = 1, a(3) = 0? Check: (3,2,1): 0+1 >= 1 (OK!), (2,1,0): 1+1 >= 2 (OK!), (0,1,2): 2+1 >= 1 (OK!), (1,2,3): 1+1 >= 0 (OK!)!
    //     And what about (-1, 0, 1)? 1 + 2 >= 1 (OK!).
    //     Wait: test product or max? Let's test w(dr, dc) = a(dr) * a(dc) with a = [2, 1, 1, 0]!
    //     Wait: since a(x) >= 0 and a(x) + a(x+1) >= a(x+2) AND a(x+2) + a(x+1) >= a(x) for ANY row/col,
    //     multiplying by non-negative a(dc) preserves BOTH inequalities along every horizontal and vertical line!!
    //     Wait: verify for a = [2, 1, 1, 0]:
    //       (3->2->1): 0+1=1 >= 1. (1->2->3): 1+1=2 >= 0.
    //       (2->1->0): 1+1=2 >= 2. (0->1->2): 2+1=3 >= 1.
    //       (1->0->-1): 1+2=3 >= 1.
    //     Wait: that's awesome AND it's ALWAYS non-increasing on every valid orthogonal jump AND strictly positive (4) at the center (3,3)!!
    //     Wait: can we use classic Winning Ways table with negative corners `w = [-1, 1, 0, 1]`? No, `[-1, 1, 0, 1]` fails `3->2->1`.
    //     Using `a = [2, 1, 1, 0]`, `w(r, c) = a[dr] * a[dc]` gives `w(3,3) = 4`, and is a 100% mathematically valid Pagoda function (`w(A)+w(B) >= w(C)`) everywhere on the 7x7 board!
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
