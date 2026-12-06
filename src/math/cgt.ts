export interface Dyadic {
  num: number;
  denPow: number;
}

export function dyadic(num: number, denPow = 0): Dyadic {
  if (num === 0) return { num: 0, denPow: 0 };
  let n = Math.trunc(num);
  let p = Math.max(0, Math.trunc(denPow));
  while (p > 0 && n % 2 === 0) {
    n = n / 2;
    p -= 1;
  }
  return { num: n, denPow: p };
}

export function dyadicFromNumber(val: number, maxPow = 10): Dyadic {
  if (!Number.isFinite(val)) return { num: 0, denPow: 0 };
  for (let p = 0; p <= maxPow; p++) {
    const scaled = val * 2 ** p;
    if (Math.abs(scaled - Math.round(scaled)) < 1e-9) {
      return dyadic(Math.round(scaled), p);
    }
  }
  const scaled = Math.round(val * 2 ** maxPow);
  return dyadic(scaled, maxPow);
}

export function dyadicToNumber(d: Dyadic): number {
  return d.num / 2 ** d.denPow;
}

export function cmpDyadic(a: Dyadic, b: Dyadic): number {
  const maxP = Math.max(a.denPow, b.denPow);
  const lhs = a.num * 2 ** (maxP - a.denPow);
  const rhs = b.num * 2 ** (maxP - b.denPow);
  return lhs < rhs ? -1 : lhs > rhs ? 1 : 0;
}

export function addDyadic(a: Dyadic, b: Dyadic): Dyadic {
  const maxP = Math.max(a.denPow, b.denPow);
  const lhs = a.num * 2 ** (maxP - a.denPow);
  const rhs = b.num * 2 ** (maxP - b.denPow);
  return dyadic(lhs + rhs, maxP);
}

export function negDyadic(a: Dyadic): Dyadic {
  return { num: -a.num, denPow: a.denPow };
}

export function subDyadic(a: Dyadic, b: Dyadic): Dyadic {
  return addDyadic(a, negDyadic(b));
}

export function formatDyadic(d: Dyadic): string {
  if (d.denPow === 0) return String(d.num);
  return `${d.num}/${2 ** d.denPow}`;
}

/**
 * Conway's Simplicity Rule (Winning Ways Ch. 2):
 * Returns the simplest dyadic rational strictly between l and r.
 */
export function simplestBetween(l: Dyadic | null, r: Dyadic | null): Dyadic {
  if (l && r && cmpDyadic(l, r) >= 0) {
    throw new Error(`Invalid number cut: ${formatDyadic(l)} >= ${formatDyadic(r)}`);
  }
  if (!l && !r) return dyadic(0);
  if (!l && r) {
    const rv = dyadicToNumber(r);
    if (rv > 0) return dyadic(0);
    const n = Number.isInteger(rv) ? rv - 1 : Math.floor(rv);
    return dyadic(n);
  }
  if (l && !r) {
    const lv = dyadicToNumber(l);
    if (lv < 0) return dyadic(0);
    const n = Math.floor(lv) + 1;
    return dyadic(n);
  }
  const lv = dyadicToNumber(l!);
  const rv = dyadicToNumber(r!);
  if (lv < 0 && rv > 0) return dyadic(0);
  if (lv >= 0) {
    const n = Math.floor(lv) + 1;
    if (n < rv) return dyadic(n);
  } else if (rv <= 0) {
    const n = Number.isInteger(rv) ? rv - 1 : Math.floor(rv);
    if (n > lv) return dyadic(n);
  }
  for (let p = 1; p <= 24; p++) {
    const scale = 2 ** p;
    const m = Math.floor(lv * scale) + 1;
    if (m < rv * scale) {
      return dyadic(m, p);
    }
  }
  return dyadicFromNumber((lv + rv) / 2);
}

// ============================================================================
// Short Partizan Games & Canonical Forms
// ============================================================================

export interface ShortGame {
  L: ShortGame[];
  R: ShortGame[];
}

export type OutcomeClass = 'L' | 'R' | 'N' | 'P';

export const GAME_ZERO: ShortGame = { L: [], R: [] };
export const GAME_STAR: ShortGame = { L: [GAME_ZERO], R: [GAME_ZERO] };
export const GAME_UP: ShortGame = { L: [GAME_ZERO], R: [GAME_STAR] };
export const GAME_DOWN: ShortGame = { L: [GAME_STAR], R: [GAME_ZERO] };

const keyCache = new WeakMap<ShortGame, string>();

export function gameKey(g: ShortGame): string {
  const cached = keyCache.get(g);
  if (cached !== undefined) return cached;
  const lk = g.L.map(gameKey).sort().join(',');
  const rk = g.R.map(gameKey).sort().join(',');
  const k = `{${lk}|${rk}}`;
  keyCache.set(g, k);
  return k;
}

const leMemo = new Map<string, boolean>();

export function leGame(g: ShortGame, h: ShortGame): boolean {
  const kg = gameKey(g);
  const kh = gameKey(h);
  if (kg === kh) return true;
  const mk = `${kg}<=${kh}`;
  const cached = leMemo.get(mk);
  if (cached !== undefined) return cached;

  // G <= H iff no G^L >= H and no H^R <= G
  let res = true;
  for (const gl of g.L) {
    if (leGame(h, gl)) {
      res = false;
      break;
    }
  }
  if (res) {
    for (const hr of h.R) {
      if (leGame(hr, g)) {
        res = false;
        break;
      }
    }
  }
  if (leMemo.size > 50000) leMemo.clear();
  leMemo.set(mk, res);
  return res;
}

export function geGame(g: ShortGame, h: ShortGame): boolean {
  return leGame(h, g);
}

export function eqGame(g: ShortGame, h: ShortGame): boolean {
  return leGame(g, h) && leGame(h, g);
}

export function cmpGame(g: ShortGame, h: ShortGame): '<' | '>' | '=' | '||' {
  const le = leGame(g, h);
  const ge = leGame(h, g);
  if (le && ge) return '=';
  if (le) return '<';
  if (ge) return '>';
  return '||';
}

export function outcomeClass(g: ShortGame): OutcomeClass {
  const geZero = geGame(g, GAME_ZERO);
  const leZero = leGame(g, GAME_ZERO);
  if (geZero && leZero) return 'P';
  if (geZero) return 'L';
  if (leZero) return 'R';
  return 'N';
}

export function negGame(g: ShortGame): ShortGame {
  return {
    L: g.R.map(negGame),
    R: g.L.map(negGame),
  };
}

export function addGames(g: ShortGame, h: ShortGame): ShortGame {
  const L: ShortGame[] = [];
  const R: ShortGame[] = [];
  for (const gl of g.L) L.push(addGames(gl, h));
  for (const hl of h.L) L.push(addGames(g, hl));
  for (const gr of g.R) R.push(addGames(gr, h));
  for (const hr of h.R) R.push(addGames(g, hr));
  return { L, R };
}

function dedupeGames(opts: ShortGame[]): ShortGame[] {
  const seen = new Set<string>();
  const out: ShortGame[] = [];
  for (const o of opts) {
    const k = gameKey(o);
    if (!seen.has(k)) {
      seen.add(k);
      out.push(o);
    }
  }
  return out;
}

const canonMemo = new Map<string, ShortGame>();

/**
 * Computes the unique Conway canonical form by removing dominated options
 * and bypassing reversible options recursively (Winning Ways Ch. 3).
 */
export function canonicalize(g: ShortGame): ShortGame {
  const k = gameKey(g);
  const cached = canonMemo.get(k);
  if (cached) return cached;

  let L = dedupeGames(g.L.map(canonicalize));
  let R = dedupeGames(g.R.map(canonicalize));

  let changed = true;
  while (changed) {
    changed = false;

    // 1. Remove dominated Left options (keep maximal)
    const nextL: ShortGame[] = [];
    for (let i = 0; i < L.length; i++) {
      let dominated = false;
      for (let j = 0; j < L.length; j++) {
        if (i === j) continue;
        if (leGame(L[i], L[j])) {
          // If equal, keep the earlier index so we don't drop both
          if (!leGame(L[j], L[i]) || j < i) {
            dominated = true;
            break;
          }
        }
      }
      if (!dominated) nextL.push(L[i]);
      else changed = true;
    }
    L = nextL;

    // 2. Remove dominated Right options (keep minimal)
    const nextR: ShortGame[] = [];
    for (let i = 0; i < R.length; i++) {
      let dominated = false;
      for (let j = 0; j < R.length; j++) {
        if (i === j) continue;
        if (leGame(R[j], R[i])) {
          if (!leGame(R[i], R[j]) || j < i) {
            dominated = true;
            break;
          }
        }
      }
      if (!dominated) nextR.push(R[i]);
      else changed = true;
    }
    R = nextR;

    // 3. Bypass reversible Left options: if some G^LR <= G, replace G^L with G^{LR L}
    const current: ShortGame = { L, R };
    let bypassed = false;
    const revL: ShortGame[] = [];
    for (const gl of L) {
      let revTarget: ShortGame | null = null;
      for (const glr of gl.R) {
        if (leGame(glr, current)) {
          revTarget = glr;
          break;
        }
      }
      if (revTarget) {
        for (const glrl of revTarget.L) revL.push(glrl);
        bypassed = true;
        changed = true;
      } else {
        revL.push(gl);
      }
    }
    if (bypassed) {
      L = dedupeGames(revL);
      continue;
    }

    // 4. Bypass reversible Right options: if some G^RL >= G, replace G^R with G^{RL R}
    const revR: ShortGame[] = [];
    for (const gr of R) {
      let revTarget: ShortGame | null = null;
      for (const grl of gr.L) {
        if (leGame(current, grl)) {
          revTarget = grl;
          break;
        }
      }
      if (revTarget) {
        for (const grlr of revTarget.R) revR.push(grlr);
        bypassed = true;
        changed = true;
      } else {
        revR.push(gr);
      }
    }
    if (bypassed) {
      R = dedupeGames(revR);
    }
  }

  // Sort deterministically for clean canonical keys
  L.sort((a, b) => gameKey(a).localeCompare(gameKey(b)));
  R.sort((a, b) => gameKey(a).localeCompare(gameKey(b)));
  const res: ShortGame = { L, R };
  if (canonMemo.size > 20000) canonMemo.clear();
  canonMemo.set(k, res);
  return res;
}

export function gameFromDyadic(d: Dyadic): ShortGame {
  const v = dyadic(d.num, d.denPow);
  if (v.num === 0) return GAME_ZERO;
  if (v.denPow === 0) {
    if (v.num > 0) {
      let cur: ShortGame = GAME_ZERO;
      for (let i = 0; i < v.num; i++) cur = { L: [cur], R: [] };
      return cur;
    } else {
      let cur: ShortGame = GAME_ZERO;
      for (let i = 0; i < -v.num; i++) cur = { L: [], R: [cur] };
      return cur;
    }
  }
  const step = dyadic(1, v.denPow);
  const left = subDyadic(v, step);
  const right = addDyadic(v, step);
  return { L: [gameFromDyadic(left)], R: [gameFromDyadic(right)] };
}

const nimberMemo = new Map<number, ShortGame>();

export function nimber(n: number): ShortGame {
  const k = Math.max(0, Math.trunc(n));
  if (k > 15) {
    throw new Error(`Nimber *${k} exceeds canonical limit (max *15)`);
  }
  const cached = nimberMemo.get(k);
  if (cached) return cached;
  const opts: ShortGame[] = [];
  for (let i = 0; i < k; i++) opts.push(nimber(i));
  const res: ShortGame = { L: opts, R: opts };
  nimberMemo.set(k, res);
  return res;
}

export function upGame(n = 1): ShortGame {
  if (n <= 0) return GAME_ZERO;
  if (n > 10) {
    throw new Error(`Multiple ${n}↑ exceeds canonical limit (max 10↑)`);
  }
  if (n === 1) return GAME_UP;
  return canonicalize(addGames(GAME_UP, upGame(n - 1)));
}

export function tinyGame(x: ShortGame): ShortGame {
  return canonicalize({ L: [GAME_ZERO], R: [{ L: [GAME_ZERO], R: [negGame(x)] }] });
}

export function tryAsDyadic(g: ShortGame): Dyadic | null {
  const c = canonicalize(g);
  if (c.L.length === 0 && c.R.length === 0) return dyadic(0);
  if (c.L.length > 1 || c.R.length > 1) return null;
  const lVal = c.L.length === 1 ? tryAsDyadic(c.L[0]) : null;
  if (c.L.length === 1 && lVal === null) return null;
  const rVal = c.R.length === 1 ? tryAsDyadic(c.R[0]) : null;
  if (c.R.length === 1 && rVal === null) return null;
  if (lVal && rVal && cmpDyadic(lVal, rVal) >= 0) return null;
  return simplestBetween(lVal, rVal);
}

export function tryAsNimber(g: ShortGame): number | null {
  const c = canonicalize(g);
  if (c.L.length !== c.R.length) return null;
  const n = c.L.length;
  if (n === 0) return 0;
  const lk = c.L.map(gameKey).sort();
  const rk = c.R.map(gameKey).sort();
  for (let i = 0; i < n; i++) {
    if (lk[i] !== rk[i]) return null;
  }
  const seen = new Set<number>();
  for (const opt of c.L) {
    const v = tryAsNimber(opt);
    if (v === null) return null;
    seen.add(v);
  }
  for (let i = 0; i < n; i++) {
    if (!seen.has(i)) return null;
  }
  return n;
}

const upStar = canonicalize(addGames(GAME_UP, GAME_STAR));
const downStar = canonicalize(addGames(GAME_DOWN, GAME_STAR));

export function formatGame(g: ShortGame, depth = 0): string {
  const c = canonicalize(g);
  const d = tryAsDyadic(c);
  if (d !== null) return formatDyadic(d);
  const nim = tryAsNimber(c);
  if (nim !== null) return nim === 1 ? '*' : `*${nim}`;
  const k = gameKey(c);
  if (k === gameKey(GAME_UP)) return '↑';
  if (k === gameKey(GAME_DOWN)) return '↓';
  if (k === gameKey(upStar)) return '↑*';
  if (k === gameKey(downStar)) return '↓*';

  // Recognize 2↑..6↑ and ±2↑*
  for (let m = 2; m <= 6; m++) {
    const u = upGame(m);
    if (k === gameKey(u)) return `${m}↑`;
    const dn = canonicalize(negGame(u));
    if (k === gameKey(dn)) return `${m}↓`;
    const us = canonicalize(addGames(u, GAME_STAR));
    if (k === gameKey(us)) return `${m}↑*`;
    const ds = canonicalize(addGames(dn, GAME_STAR));
    if (k === gameKey(ds)) return `${m}↓*`;
  }

  // Recognize tiny_x and miny_x: +_x = {0 | {0 | -x}}
  if (
    c.L.length === 1 &&
    gameKey(c.L[0]) === gameKey(GAME_ZERO) &&
    c.R.length === 1 &&
    c.R[0].L.length === 1 &&
    gameKey(c.R[0].L[0]) === gameKey(GAME_ZERO) &&
    c.R[0].R.length === 1
  ) {
    const innerNeg = formatGame(negGame(c.R[0].R[0]), depth + 1);
    return `+_${innerNeg}`;
  }
  if (
    c.R.length === 1 &&
    gameKey(c.R[0]) === gameKey(GAME_ZERO) &&
    c.L.length === 1 &&
    c.L[0].R.length === 1 &&
    gameKey(c.L[0].R[0]) === gameKey(GAME_ZERO) &&
    c.L[0].L.length === 1
  ) {
    const inner = formatGame(c.L[0].L[0], depth + 1);
    return `-_${inner}`;
  }

  if (depth > 4) return '{…}';
  const lStr = c.L.map((x) => formatGame(x, depth + 1)).join(', ');
  const rStr = c.R.map((x) => formatGame(x, depth + 1)).join(', ');
  return `{${lStr} | ${rStr}}`;
}

// ============================================================================
// Expression Parser for the CGT Workbench Lab
// ============================================================================

export function parseGameExpr(input: string): ShortGame {
  const s = input.trim().replace(/[−–]/g, '-');
  if (!s) throw new Error('Empty game expression');

  const checkedDyadicGame = (num: number, pow: number): ShortGame => {
    if (pow > 6 || Math.abs(num) / 2 ** pow > 24) {
      throw new Error('Dyadic rational exceeds canonical limit (|x| ≤ 24, denom ≤ 64)');
    }
    return gameFromDyadic(dyadic(num, pow));
  };

  let pos = 0;
  const skipWs = () => {
    while (pos < s.length && /\s/.test(s[pos])) pos++;
  };

  const parseSum = (): ShortGame => {
    let left = parseUnary();
    while (true) {
      skipWs();
      if (s[pos] === '+') {
        pos++;
        left = canonicalize(addGames(left, parseUnary()));
      } else if (s[pos] === '-') {
        pos++;
        left = canonicalize(addGames(left, negGame(parseUnary())));
      } else {
        break;
      }
    }
    return left;
  };

  const parseUnary = (): ShortGame => {
    skipWs();
    if (s[pos] === '±') {
      pos++;
      const inner = parseUnary();
      return canonicalize({ L: [inner], R: [negGame(inner)] });
    }
    if (s[pos] === '-') {
      pos++;
      if (s[pos] === '_') {
        pos++;
        return canonicalize(negGame(tinyGame(parseUnary())));
      }
      return canonicalize(negGame(parseUnary()));
    }
    if (s[pos] === '+') {
      pos++;
      if (s[pos] === '_') {
        pos++;
        return tinyGame(parseUnary());
      }
      return parseUnary();
    }
    return parseAtom();
  };

  const parseList = (stopChars: string[]): ShortGame[] => {
    const items: ShortGame[] = [];
    skipWs();
    if (stopChars.includes(s[pos] ?? '')) return items;
    items.push(parseSum());
    while (true) {
      skipWs();
      if (s[pos] === ',') {
        pos++;
        skipWs();
        if (!stopChars.includes(s[pos] ?? '')) {
          items.push(parseSum());
        }
      } else {
        break;
      }
    }
    return items;
  };

  const parseAtom = (): ShortGame => {
    skipWs();
    const ch = s[pos];
    if (ch === '{') {
      pos++;
      const L = parseList(['|', '}']);
      skipWs();
      if (s[pos] !== '|') throw new Error(`Expected '|' at position ${pos}`);
      pos++;
      const R = parseList(['}']);
      skipWs();
      if (s[pos] !== '}') throw new Error(`Expected '}' at position ${pos}`);
      pos++;
      return canonicalize({ L, R });
    }
    if (ch === '(') {
      pos++;
      const inner = parseSum();
      skipWs();
      if (s[pos] !== ')') throw new Error(`Expected ')' at position ${pos}`);
      pos++;
      return inner;
    }
    if (ch === '*') {
      pos++;
      const numMatch = /^\d+/.exec(s.slice(pos));
      if (numMatch) {
        pos += numMatch[0].length;
        return nimber(parseInt(numMatch[0], 10));
      }
      return GAME_STAR;
    }
    if (ch === '^' || ch === '↑') {
      pos++;
      if (s[pos] === '*') {
        pos++;
        return upStar;
      }
      return GAME_UP;
    }
    if (ch === 'v' || ch === '↓') {
      pos++;
      if (s[pos] === '*') {
        pos++;
        return downStar;
      }
      return GAME_DOWN;
    }
    const numMatch = /^(\d+)(?:\/(\d+))?/.exec(s.slice(pos));
    if (numMatch) {
      pos += numMatch[0].length;
      const n = parseInt(numMatch[1], 10);
      if (numMatch[2]) {
        const d = parseInt(numMatch[2], 10);
        const pow = Math.log2(d);
        if (!Number.isInteger(pow)) {
          throw new Error(`Denominator ${d} must be a power of 2`);
        }
        return checkedDyadicGame(n, pow);
      }
      skipWs();
      if (s[pos] === '^' || s[pos] === '↑') {
        pos++;
        let res = upGame(n);
        if (s[pos] === '*') {
          pos++;
          res = canonicalize(addGames(res, GAME_STAR));
        }
        return res;
      }
      if (s[pos] === 'v' || s[pos] === '↓') {
        pos++;
        let res = canonicalize(negGame(upGame(n)));
        if (s[pos] === '*') {
          pos++;
          res = canonicalize(addGames(res, GAME_STAR));
        }
        return res;
      }
      return checkedDyadicGame(n, 0);
    }
    throw new Error(`Unexpected token '${s.slice(pos, pos + 8)}' at position ${pos}`);
  };

  const result = parseSum();
  skipWs();
  if (pos < s.length) {
    throw new Error(`Unexpected trailing input '${s.slice(pos)}'`);
  }
  return result;
}

// ============================================================================
// Thermography Engine (Winning Ways Ch. 6)
// ============================================================================

export interface ThermoPoint {
  t: number;
  v: number;
}

export interface Thermograph {
  leftWall: ThermoPoint[];
  rightWall: ThermoPoint[];
  mast: number;
  temperature: number;
  mean: number;
  maxT: number;
}

interface PLSeg {
  t0: number;
  v0: number;
  slope: number;
}

interface PLFunc {
  segs: PLSeg[]; // strictly increasing t0 starting at 0
}

const EPS = 1e-9;

function evalPL(f: PLFunc, t: number): number {
  let active = f.segs[0];
  for (let i = 1; i < f.segs.length; i++) {
    if (f.segs[i].t0 <= t + EPS) active = f.segs[i];
    else break;
  }
  return active.v0 + active.slope * (t - active.t0);
}

function slopePL(f: PLFunc, t: number): number {
  let active = f.segs[0];
  for (let i = 1; i < f.segs.length; i++) {
    if (f.segs[i].t0 <= t + EPS) active = f.segs[i];
    else break;
  }
  return active.slope;
}

function addSlopePL(f: PLFunc, ds: number): PLFunc {
  return {
    segs: f.segs.map((seg) => ({
      t0: seg.t0,
      v0: seg.v0 + ds * seg.t0,
      slope: seg.slope + ds,
    })),
  };
}

function combinePL(a: PLFunc, b: PLFunc, pickMax: boolean): PLFunc {
  const ts = new Set<number>([0]);
  for (const s of a.segs) ts.add(s.t0);
  for (const s of b.segs) ts.add(s.t0);

  const sortedT = Array.from(ts).sort((x, y) => x - y);
  const allT: number[] = [];
  for (let i = 0; i < sortedT.length; i++) {
    allT.push(sortedT[i]);
    if (i + 1 < sortedT.length) {
      const tA = sortedT[i];
      const tB = sortedT[i + 1];
      const va = evalPL(a, tA);
      const vb = evalPL(b, tA);
      const sa = slopePL(a, (tA + tB) / 2);
      const sb = slopePL(b, (tA + tB) / 2);
      if (Math.abs(sa - sb) > EPS) {
        const cross = tA + (vb - va) / (sa - sb);
        if (cross > tA + EPS && cross < tB - EPS) {
          allT.push(cross);
        }
      }
    } else {
      const tA = sortedT[i];
      const va = evalPL(a, tA);
      const vb = evalPL(b, tA);
      const sa = slopePL(a, tA + 1);
      const sb = slopePL(b, tA + 1);
      if (Math.abs(sa - sb) > EPS) {
        const cross = tA + (vb - va) / (sa - sb);
        if (cross > tA + EPS) allT.push(cross);
      }
    }
  }

  allT.sort((x, y) => x - y);
  const segs: PLSeg[] = [];
  for (let i = 0; i < allT.length; i++) {
    const t0 = allT[i];
    const tProbe = i + 1 < allT.length ? (t0 + allT[i + 1]) / 2 : t0 + 1;
    const va = evalPL(a, tProbe);
    const vb = evalPL(b, tProbe);
    const useA = pickMax ? va >= vb : va <= vb;
    const src = useA ? a : b;
    const v0 = evalPL(src, t0);
    const slope = slopePL(src, tProbe);
    if (
      segs.length > 0 &&
      Math.abs(segs[segs.length - 1].slope - slope) < EPS &&
      Math.abs(evalPL({ segs: [segs[segs.length - 1]] }, t0) - v0) < EPS
    ) {
      continue;
    }
    segs.push({ t0, v0, slope });
  }
  return { segs };
}

function buildThermoPL(g: ShortGame): { L: PLFunc; R: PLFunc; mast: number; temp: number } {
  const c = canonicalize(g);
  const d = tryAsDyadic(c);
  if (d !== null) {
    const x = dyadicToNumber(d);
    const f: PLFunc = { segs: [{ t0: 0, v0: x, slope: 0 }] };
    return { L: f, R: f, mast: x, temp: 0 };
  }

  let lWall: PLFunc = { segs: [{ t0: 0, v0: -1e9, slope: 0 }] };
  for (const gl of c.L) {
    const sub = buildThermoPL(gl);
    const cand = addSlopePL(sub.R, -1);
    lWall = c.L.indexOf(gl) === 0 ? cand : combinePL(lWall, cand, true);
  }

  let rWall: PLFunc = { segs: [{ t0: 0, v0: 1e9, slope: 0 }] };
  for (const gr of c.R) {
    const sub = buildThermoPL(gr);
    const cand = addSlopePL(sub.L, 1);
    rWall = c.R.indexOf(gr) === 0 ? cand : combinePL(rWall, cand, false);
  }

  if (c.L.length === 0) lWall = { segs: [{ t0: 0, v0: -1e6, slope: -1 }] };
  if (c.R.length === 0) rWall = { segs: [{ t0: 0, v0: 1e6, slope: 1 }] };

  // Find earliest t >= 0 where lWall(t) <= rWall(t)
  const ts = new Set<number>([0]);
  for (const s of lWall.segs) ts.add(s.t0);
  for (const s of rWall.segs) ts.add(s.t0);
  const sorted = Array.from(ts).sort((a, b) => a - b);

  let temp = 0;
  let mast = evalPL(lWall, 0);
  let found = false;

  if (evalPL(lWall, 0) <= evalPL(rWall, 0) + EPS) {
    temp = 0;
    mast = (evalPL(lWall, 0) + evalPL(rWall, 0)) / 2;
    found = true;
  } else {
    for (let i = 0; i < sorted.length; i++) {
      const tA = sorted[i];
      const tB = i + 1 < sorted.length ? sorted[i + 1] : Infinity;
      const la = evalPL(lWall, tA);
      const ra = evalPL(rWall, tA);
      const sl = slopePL(lWall, tA + EPS * 10);
      const sr = slopePL(rWall, tA + EPS * 10);
      const diffSlope = sl - sr;
      if (diffSlope < -EPS) {
        const cross = tA + (ra - la) / diffSlope;
        if (cross >= tA - EPS && cross <= tB + EPS) {
          temp = Math.max(0, cross);
          mast = evalPL(lWall, temp);
          found = true;
          break;
        }
      }
    }
  }

  if (!found) {
    temp = 0;
    mast = (evalPL(lWall, 0) + evalPL(rWall, 0)) / 2;
  }

  const clampAbove = (f: PLFunc): PLFunc => {
    const out: PLSeg[] = [];
    for (const seg of f.segs) {
      if (seg.t0 < temp - EPS) out.push(seg);
    }
    out.push({ t0: temp, v0: mast, slope: 0 });
    return { segs: out };
  };

  return {
    L: clampAbove(lWall),
    R: clampAbove(rWall),
    mast,
    temp,
  };
}

export function computeThermograph(g: ShortGame): Thermograph {
  const { L, R, mast, temp } = buildThermoPL(g);
  const maxT = Math.max(2, Math.ceil(temp + 1));

  const sampleWall = (f: PLFunc): ThermoPoint[] => {
    const pts: ThermoPoint[] = [];
    for (const seg of f.segs) {
      if (seg.t0 <= maxT + EPS) {
        pts.push({ t: Number(seg.t0.toFixed(6)), v: Number(seg.v0.toFixed(6)) });
      }
    }
    pts.push({ t: maxT, v: Number(evalPL(f, maxT).toFixed(6)) });
    return pts;
  };

  return {
    leftWall: sampleWall(L),
    rightWall: sampleWall(R),
    mast: Number(mast.toFixed(6)),
    temperature: Number(temp.toFixed(6)),
    mean: Number(mast.toFixed(6)),
    maxT,
  };
}
