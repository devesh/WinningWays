/**
 * Fox & Geese rules and AI.
 *
 * The board is a size x size checkerboard played on the dark squares:
 *  - the Fox steps one square diagonally in any direction,
 *  - each Goose steps one square diagonally "forward" (toward row 0),
 *  - the Fox wins by reaching the last row or by slipping behind every Goose,
 *  - the Geese win by leaving the Fox with no legal move.
 *
 * The AI is a depth-limited minimax (Geese maximize, Fox minimizes) with
 * alpha-beta pruning, iterative deepening and a transposition table.
 */

export interface FGCoord {
  r: number;
  c: number;
}

export interface FGGooseMove {
  /** Index into the geese array of the piece that should move. */
  index: number;
  from: FGCoord;
  to: FGCoord;
}

const FOX_DIRS = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
] as const;

/** Mate score; ply is subtracted so shorter mates are preferred. */
const WIN_SCORE = 1_000_000;

const squareIndex = (p: FGCoord, size: number) => p.r * size + p.c;

export function foxLegalMoves(fox: FGCoord, geese: FGCoord[], size: number): FGCoord[] {
  const blocked = new Set<number>(geese.map((g) => squareIndex(g, size)));
  const out: FGCoord[] = [];
  for (const [dr, dc] of FOX_DIRS) {
    const r = fox.r + dr;
    const c = fox.c + dc;
    if (r < 0 || r >= size || c < 0 || c >= size) continue;
    if (blocked.has(r * size + c)) continue;
    out.push({ r, c });
  }
  return out;
}

export function gooseLegalMoves(fox: FGCoord, geese: FGCoord[], size: number): FGGooseMove[] {
  const blocked = new Set<number>([squareIndex(fox, size), ...geese.map((g) => squareIndex(g, size))]);
  const out: FGGooseMove[] = [];
  for (let i = 0; i < geese.length; i++) {
    const g = geese[i];
    for (const dc of [-1, 1] as const) {
      const r = g.r - 1;
      const c = g.c + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      if (blocked.has(r * size + c)) continue;
      out.push({ index: i, from: g, to: { r, c } });
    }
  }
  return out;
}

/** True once the Fox is below every Goose, so no Goose can ever catch it again. */
export function foxIsBehindAllGeese(fox: FGCoord, geese: FGCoord[]): boolean {
  return geese.every((g) => g.r < fox.r);
}

export function foxHasWon(fox: FGCoord, geese: FGCoord[], size: number): boolean {
  return fox.r === size - 1 || foxIsBehindAllGeese(fox, geese);
}

export function geeseHaveWon(fox: FGCoord, geese: FGCoord[], size: number): boolean {
  return foxLegalMoves(fox, geese, size).length === 0;
}

/**
 * Shortest number of Fox steps to reach the last row treating the Geese as
 * static walls; Infinity when the Fox is completely walled off.
 */
function foxDistanceToGoal(fox: FGCoord, geese: FGCoord[], size: number): number {
  const blocked = new Set<number>(geese.map((g) => squareIndex(g, size)));
  const dist = new Int16Array(size * size).fill(-1);
  const start = squareIndex(fox, size);
  dist[start] = 0;
  const queue: number[] = [start];
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head];
    const r = (cur / size) | 0;
    const c = cur % size;
    if (r === size - 1) return dist[cur];
    for (const [dr, dc] of FOX_DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      const ni = nr * size + nc;
      if (dist[ni] !== -1 || blocked.has(ni)) continue;
      dist[ni] = dist[cur] + 1;
      queue.push(ni);
    }
  }
  return Infinity;
}

/** Static score from the Geese's point of view (positive is good for Geese). */
function evaluate(fox: FGCoord, geese: FGCoord[], size: number, foxMoveCount: number): number {
  const distance = foxDistanceToGoal(fox, geese, size);
  let score = -foxMoveCount * 20;
  score -= fox.r * 5;
  score += distance === Infinity ? 120 : -distance * 14;
  for (const g of geese) {
    const gap = Math.max(Math.abs(g.r - fox.r), Math.abs(g.c - fox.c));
    if (g.r > fox.r) {
      // Still in the Fox's path: the closer the better.
      score += Math.max(0, 7 - gap);
    } else if (g.r < fox.r) {
      // Has advanced past the Fox and can never come back.
      score -= 7;
    }
  }
  return score;
}

type Turn = 'fox' | 'geese';

interface TTEntry {
  depth: number;
  value: number;
  flag: 'exact' | 'lower' | 'upper';
}

interface SearchContext {
  size: number;
  deadline: number;
  nodes: number;
  aborted: boolean;
  tt: Map<string, TTEntry>;
  path: Set<string>;
}

function positionKey(fox: FGCoord, geese: FGCoord[], turn: Turn): string {
  const squares = geese.map((g) => g.r * 64 + g.c).sort((a, b) => a - b);
  return `${turn}:${fox.r * 64 + fox.c}:${squares.join('.')}`;
}

function search(
  ctx: SearchContext,
  fox: FGCoord,
  geese: FGCoord[],
  turn: Turn,
  depth: number,
  ply: number,
  alpha: number,
  beta: number
): number {
  ctx.nodes++;
  if ((ctx.nodes & 1023) === 0 && performance.now() > ctx.deadline) ctx.aborted = true;
  if (ctx.aborted) return 0;

  const key = positionKey(fox, geese, turn);
  if (ctx.path.has(key)) return 0; // repetition: treat as a draw

  const foxMoves = foxLegalMoves(fox, geese, ctx.size);
  if (fox.r === ctx.size - 1 || foxIsBehindAllGeese(fox, geese)) return -WIN_SCORE + ply;
  if (foxMoves.length === 0) return WIN_SCORE - ply;

  if (depth <= 0) return evaluate(fox, geese, ctx.size, foxMoves.length);

  const alphaOrig = alpha;
  const betaOrig = beta;
  const entry = ctx.tt.get(key);
  if (entry && entry.depth >= depth) {
    if (entry.flag === 'exact') return entry.value;
    if (entry.flag === 'lower') alpha = Math.max(alpha, entry.value);
    else beta = Math.min(beta, entry.value);
    if (alpha >= beta) return entry.value;
  }

  ctx.path.add(key);
  let best: number;
  if (turn === 'geese') {
    const moves = gooseLegalMoves(fox, geese, ctx.size);
    if (moves.length === 0) {
      ctx.path.delete(key);
      return -WIN_SCORE + ply;
    }
    // Try moves that bring a Goose closer to the Fox first.
    moves.sort(
      (a, b) =>
        Math.max(Math.abs(a.to.r - fox.r), Math.abs(a.to.c - fox.c)) -
        Math.max(Math.abs(b.to.r - fox.r), Math.abs(b.to.c - fox.c))
    );
    best = -Infinity;
    for (const mv of moves) {
      const next = geese.map((g, i) => (i === mv.index ? mv.to : g));
      const value = search(ctx, fox, next, 'fox', depth - 1, ply + 1, alpha, beta);
      if (ctx.aborted) break;
      if (value > best) best = value;
      if (value > alpha) alpha = value;
      if (alpha >= beta) break;
    }
  } else {
    // Try forward Fox moves first.
    foxMoves.sort((a, b) => b.r - a.r || b.c - a.c);
    best = Infinity;
    for (const to of foxMoves) {
      const value = search(ctx, to, geese, 'geese', depth - 1, ply + 1, alpha, beta);
      if (ctx.aborted) break;
      if (value < best) best = value;
      if (value < beta) beta = value;
      if (alpha >= beta) break;
    }
  }
  ctx.path.delete(key);

  // Mate scores carry a ply offset, so keep them out of the table.
  if (!ctx.aborted && Math.abs(best) < WIN_SCORE - 1000) {
    const flag = best <= alphaOrig ? 'upper' : best >= betaOrig ? 'lower' : 'exact';
    ctx.tt.set(key, { depth, value: best, flag });
  }
  return best;
}

export interface GooseAIOptions {
  /** Soft wall-clock budget in milliseconds (default 220). */
  timeMs?: number;
  /** Hard cap on iterative-deepening plies (default 14). */
  maxDepth?: number;
}

/**
 * Pick the strongest Goose move for the given position, or null when the
 * Geese have no legal move.
 */
export function chooseGooseMove(
  fox: FGCoord,
  geese: FGCoord[],
  size: number,
  options: GooseAIOptions = {}
): FGGooseMove | null {
  const moves = gooseLegalMoves(fox, geese, size);
  if (moves.length === 0) return null;

  const ctx: SearchContext = {
    size,
    deadline: performance.now() + (options.timeMs ?? 220),
    nodes: 0,
    aborted: false,
    tt: new Map(),
    path: new Set([positionKey(fox, geese, 'geese')]),
  };

  const maxDepth = options.maxDepth ?? 14;
  let ordered = [...moves];
  let best = ordered[0];

  for (let depth = 1; depth <= maxDepth; depth++) {
    let alpha = -Infinity;
    let iterBest: FGGooseMove | null = null;
    const scored: Array<{ move: FGGooseMove; value: number }> = [];
    for (const move of ordered) {
      const next = geese.map((g, i) => (i === move.index ? move.to : g));
      const value = search(ctx, fox, next, 'fox', depth - 1, 1, alpha, Infinity);
      if (ctx.aborted) break;
      scored.push({ move, value });
      if (value > alpha) {
        alpha = value;
        iterBest = move;
      }
    }
    if (!iterBest) break;
    best = iterBest;
    ordered = scored.sort((a, b) => b.value - a.value).map((s) => s.move);
    if (alpha >= WIN_SCORE - 1000) break; // forced win found
    if (performance.now() > ctx.deadline) break;
  }

  return { index: best.index, from: { ...best.from }, to: { ...best.to } };
}
