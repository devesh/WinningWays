import { describe, expect, test } from 'bun:test';
import {
  GAME_STAR,
  GAME_UP,
  GAME_ZERO,
  addGames,
  canonicalize,
  cmpGame,
  computeThermograph,
  dyadic,
  formatDyadic,
  formatGame,
  gameFromDyadic,
  nimber,
  outcomeClass,
  parseGameExpr,
  simplestBetween,
} from './cgt';
import {
  findOctalWinningMove,
  findWelterWinningMove,
  misereNimGenus,
  nimMul,
  nimSum,
  solveLoopyImpartial,
  solveMisereNim,
  solveOctal,
  welterValue,
} from './impartial';
import {
  GOLDEN_SIGMA,
  computeFrobeniusState,
  conwaySoldiersPagoda,
  evaluateBlueRedString,
  evaluateGreenHackenbush,
  evaluateHackenbushGraph,
  fifteenPuzzleInvariants,
  findSylverWinningMove,
  pegSolitaireInvariants,
} from './specialized';
import { exactCakeShortGame } from '../engines/CakeAndGridPolyEngine';
import { SOLDIER_PRESETS } from '../engines/PegSolitaireEngine';

describe('CGT Surreal Numbers & Canonical Forms', () => {
  test('Conway Simplicity Rule produces simplest dyadic rational', () => {
    expect(formatDyadic(simplestBetween(null, null))).toBe('0');
    expect(formatDyadic(simplestBetween(dyadic(0), null))).toBe('1');
    expect(formatDyadic(simplestBetween(null, dyadic(0)))).toBe('-1');
    expect(formatDyadic(simplestBetween(dyadic(0), dyadic(1)))).toBe('1/2');
    expect(formatDyadic(simplestBetween(dyadic(-1), dyadic(2)))).toBe('0');
    expect(formatDyadic(simplestBetween(dyadic(1, 1), dyadic(1)))).toBe('3/4');
    expect(formatDyadic(simplestBetween(dyadic(-1), dyadic(-1, 1)))).toBe('-3/4');
  });

  test('Canonicalization eliminates dominated and reversible moves', () => {
    const g1 = canonicalize({
      L: [gameFromDyadic(dyadic(1)), gameFromDyadic(dyadic(2))],
      R: [GAME_ZERO],
    });
    expect(formatGame(g1)).toBe('{2 | 0}');

    const up = canonicalize({ L: [GAME_ZERO], R: [GAME_STAR] });
    expect(formatGame(up)).toBe('↑');
    expect(outcomeClass(up)).toBe('L');

    // Double up > *
    const twoUp = canonicalize(addGames(GAME_UP, GAME_UP));
    expect(cmpGame(twoUp, GAME_STAR)).toBe('>');

    // +_1 + (-_1) = 0
    const tiny1 = parseGameExpr('+_1');
    const miny1 = parseGameExpr('-_1');
    expect(formatGame(addGames(tiny1, miny1))).toBe('0');

    // Unicode minus, switches, and safety guards in parseGameExpr
    expect(formatGame(parseGameExpr('−1/2'))).toBe('-1/2');
    expect(formatGame(parseGameExpr('±2'))).toBe(formatGame(parseGameExpr('{2 | -2}')));
    expect(formatGame(parseGameExpr('{2 | −2}'))).toBe('{2 | -2}');
    expect(() => parseGameExpr('1/2 ^')).toThrow();
    expect(() => parseGameExpr('*20')).toThrow();
    expect(() => parseGameExpr('1/128')).toThrow();
  });

  test('Thermographs compute exact temperature and mean value', () => {
    const hot = parseGameExpr('{2 | -2}');
    const th1 = computeThermograph(hot);
    expect(th1.mean).toBe(0);
    expect(th1.temperature).toBe(2);

    const switch2 = parseGameExpr('{3 | 1}');
    const th2 = computeThermograph(switch2);
    expect(th2.mean).toBe(2);
    expect(th2.temperature).toBe(1);

    const nested = parseGameExpr('{{4 | 0} | -2}');
    const th3 = computeThermograph(nested);
    expect(th3.mean).toBe(0);
    expect(th3.temperature).toBe(2);
  });
});

describe('Impartial Games, Octal, Nim-Mul, Welter & Loopy', () => {
  test('Kayles (.77) first 20 nimbers match Winning Ways Ch. 4', () => {
    const sol = solveOctal('.77', 20);
    expect(sol.grundy.slice(0, 20)).toEqual([
      0, 1, 2, 3, 1, 4, 3, 2, 1, 4, 2, 6, 4, 1, 2, 7, 1, 4, 3, 2,
    ]);
  });

  test('Dawsons Kayles (.07) and Treblecross (.007) nimbers and winning moves', () => {
    const dawson = solveOctal('.07', 12);
    expect(dawson.grundy.slice(0, 11)).toEqual([0, 0, 1, 1, 2, 0, 3, 1, 1, 0, 3]);

    const treble = solveOctal('.007', 10);
    expect(treble.grundy.slice(0, 10)).toEqual([0, 0, 0, 1, 1, 1, 2, 2, 0, 3]);

    const move = findOctalWinningMove('.77', [5, 2]);
    expect(move).not.toBeNull();
  });

  test('Nim-multiplication satisfies finite field identities', () => {
    expect(nimMul(2, 2)).toBe(3);
    expect(nimMul(2, 3)).toBe(1);
    expect(nimMul(4, 4)).toBe(6);
    expect(nimMul(4, 5)).toBe(2);
    expect(nimMul(4, 8)).toBe(11);
    // Distributivity over nim-addition: a ⊗ (b ^ c) = (a ⊗ b) ^ (a ⊗ c)
    for (let a = 0; a < 10; a++) {
      for (let b = 0; b < 10; b++) {
        for (let c = 0; c < 10; c++) {
          expect(nimMul(a, b ^ c)).toBe(nimMul(a, b) ^ nimMul(a, c));
        }
      }
    }
  });

  test('Welter function matches exact square states', () => {
    expect(welterValue([0, 1])).toBe(0);
    expect(welterValue([0, 2])).toBe(1);
    expect(welterValue([1, 2])).toBe(2);
    expect(welterValue([0, 1, 2])).toBe(0);
    expect(welterValue([0, 1, 3])).toBe(1);
    expect(welterValue([1, 2, 3])).toBe(3);

    const wMove = findWelterWinningMove([1, 2, 3]);
    expect(wMove).toEqual({ from: 3, to: 0 });
  });

  test('Misère Nim and Loopy C.A.B. Smith solvers', () => {
    expect(solveMisereNim([1, 1, 1]).isWinning).toBe(false);
    expect(solveMisereNim([1, 1]).isWinning).toBe(true);
    expect(solveMisereNim([3, 1, 1]).isWinning).toBe(true);
    expect(solveMisereNim([3, 1, 1]).move).toEqual({ heapIndex: 0, newSize: 1 });
    expect(nimSum([3, 4, 7])).toBe(0);

    // 3-node loopy graph: 0 <-> 1, 1 -> 2 (terminal)
    const loopy = solveLoopyImpartial(3, [
      [0, 1],
      [1, 0],
      [1, 2],
    ]);
    expect(loopy[2].label).toBe('P');
    expect(loopy[1].label).toBe('N');
    expect(loopy[0].label).toBe('P');
  });
});

describe('Specialized Winning Ways Solvers', () => {
  test('Blue-Red Hackenbush string evaluation', () => {
    expect(formatDyadic(evaluateBlueRedString(['B']).value)).toBe('1');
    expect(formatDyadic(evaluateBlueRedString(['B', 'R']).value)).toBe('1/2');
    expect(formatDyadic(evaluateBlueRedString(['B', 'R', 'R']).value)).toBe('1/4');
    expect(formatDyadic(evaluateBlueRedString(['B', 'R', 'B']).value)).toBe('3/4');
    expect(formatDyadic(evaluateBlueRedString(['R', 'B']).value)).toBe('-1/2');
  });

  test('Green Hackenbush Fusion & Colon principles agree with general solver', () => {
    // Grounded triangle of 3 green edges -> odd cycle fuses to 1 twig = *1
    const nodes = [
      { id: 'g', x: 100, y: 200, grounded: true },
      { id: 'a', x: 70, y: 120 },
      { id: 'b', x: 130, y: 120 },
    ];
    const edges = [
      { id: 'e1', u: 'g', v: 'a', color: 'G' as const },
      { id: 'e2', u: 'a', v: 'b', color: 'G' as const },
      { id: 'e3', u: 'b', v: 'g', color: 'G' as const },
    ];
    expect(evaluateGreenHackenbush(nodes, edges)).toBe(1);
    const general = evaluateHackenbushGraph(nodes, edges);
    expect(general && formatGame(general)).toBe(formatGame(nimber(1)));
  });

  test('Misère Nim genus matches Conway Ch. 13 values', () => {
    expect(misereNimGenus([3, 4, 5])).toEqual({
      normalG: 2,
      misereWin: true,
      genus: '2^{20}',
    });
    expect(misereNimGenus([3, 1, 1])).toEqual({
      normalG: 3,
      misereWin: true,
      genus: '3^{31}',
    });
    expect(misereNimGenus([1, 1])).toEqual({
      normalG: 0,
      misereWin: true,
      genus: '0^{120}',
    });
    expect(misereNimGenus([1, 1, 1])).toEqual({
      normalG: 1,
      misereWin: false,
      genus: '1^{031}',
    });
  });

  test('exactCakeShortGame evaluates Cutcake and Baked Alaska positions', () => {
    const cc22 = exactCakeShortGame(2, 2, 'cutcake');
    expect(cc22 && formatGame(cc22)).toBe('0');
    const cc42 = exactCakeShortGame(4, 2, 'cutcake');
    expect(cc42 && formatGame(cc42)).toBe('1');

    const ba43 = exactCakeShortGame(4, 3, 'baked-alaska');
    expect(ba43 && formatGame(ba43)).toBe('{2 | 1}');
    expect(ba43 && outcomeClass(ba43)).toBe('L');

    const ba23 = exactCakeShortGame(2, 3, 'baked-alaska');
    expect(ba23 && formatGame(ba23)).toBe('1');
    const ba21 = exactCakeShortGame(2, 1, 'baked-alaska');
    expect(ba21 && formatGame(ba21)).toBe('0');
  });

  test('Green Hackenbush cycle fusion matches brute-force mex over 200 random graphs', () => {
    let seed = 0x5eed2026;
    const rand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const randInt = (n: number) => Math.floor(rand() * n);

    const bruteForce = (
      nodes: Array<{ id: string; grounded?: boolean }>,
      edges: Array<{ id: string; u: string; v: string }>
    ): number => {
      const m = edges.length;
      const groundedIds = new Set(nodes.filter((n) => n.grounded).map((n) => n.id));
      const prune = (mask: number): number => {
        const reach = new Set(groundedIds);
        let changed = true;
        while (changed) {
          changed = false;
          for (let i = 0; i < m; i++) {
            if (!(mask & (1 << i))) continue;
            const { u, v } = edges[i];
            if (reach.has(u) && !reach.has(v)) {
              reach.add(v);
              changed = true;
            } else if (reach.has(v) && !reach.has(u)) {
              reach.add(u);
              changed = true;
            }
          }
        }
        let live = 0;
        for (let i = 0; i < m; i++) {
          if ((mask & (1 << i)) && reach.has(edges[i].u) && reach.has(edges[i].v)) {
            live |= 1 << i;
          }
        }
        return live;
      };

      const memo = new Map<number, number>();
      const solve = (mask: number): number => {
        const live = prune(mask);
        if (live === 0) return 0;
        const cached = memo.get(live);
        if (cached !== undefined) return cached;
        const seen = new Set<number>();
        for (let i = 0; i < m; i++) {
          if (live & (1 << i)) seen.add(solve(live & ~(1 << i)));
        }
        let g = 0;
        while (seen.has(g)) g++;
        memo.set(live, g);
        return g;
      };
      return solve((1 << m) - 1);
    };

    for (let trial = 0; trial < 200; trial++) {
      const nVerts = 2 + randInt(5); // 2..6 nodes (node 0 grounded; optional extra ground node)
      const nEdges = 1 + randInt(7); // 1..7 edges including cycles, multi-edges, self-loops
      const extraGround = rand() < 0.25 && nVerts > 2 ? 1 : -1;
      const nodes = Array.from({ length: nVerts }, (_, idx) => ({
        id: `n${idx}`,
        x: idx * 20,
        y: idx === 0 || idx === extraGround ? 200 : 100,
        grounded: idx === 0 || idx === extraGround,
      }));
      const edges = Array.from({ length: nEdges }, (_, idx) => ({
        id: `e${idx}`,
        u: `n${randInt(nVerts)}`,
        v: `n${randInt(nVerts)}`,
        color: 'G' as const,
      }));
      expect(evaluateGreenHackenbush(nodes, edges)).toBe(bruteForce(nodes, edges));
    }
  });

  test('SOLDIER_PRESETS satisfy Pagoda feasibility and valid forward jumps', () => {
    const verifyForwardSequence = (
      startPegs: Array<[number, number]>,
      moves: Array<[number, number, number, number]>,
      targetRow: number
    ) => {
      const board = new Set(startPegs.map(([r, c]) => `${r},${c}`));
      for (const [r1, c1, r2, c2] of moves) {
        expect(Math.abs(r2 - r1) + Math.abs(c2 - c1)).toBe(2);
        expect((r1 === r2 && Math.abs(c2 - c1) === 2) || (c1 === c2 && Math.abs(r2 - r1) === 2)).toBe(true);
        const mr = (r1 + r2) / 2;
        const mc = (c1 + c2) / 2;
        expect(board.has(`${r1},${c1}`)).toBe(true);
        expect(board.has(`${mr},${mc}`)).toBe(true);
        expect(board.has(`${r2},${c2}`)).toBe(false);
        board.delete(`${r1},${c1}`);
        board.delete(`${mr},${mc}`);
        board.add(`${r2},${c2}`);
      }
      expect(board.has(`${targetRow},0`)).toBe(true);
    };

    for (const id of ['row2', 'row3', 'row4']) {
      const preset = SOLDIER_PRESETS.find((p) => p.id === id)!;
      expect(preset).toBeDefined();
      const pagoda = conwaySoldiersPagoda(
        preset.pegs.map(([r, c]) => ({ r, c })),
        preset.targetRow,
        0
      );
      expect(pagoda).toBeGreaterThanOrEqual(1 - 1e-9);
    }

    const row2 = SOLDIER_PRESETS.find((p) => p.id === 'row2')!;
    verifyForwardSequence(row2.pegs, [[-1, 0, 1, 0], [0, -2, 0, 0], [0, 0, 2, 0]], 2);

    const row3 = SOLDIER_PRESETS.find((p) => p.id === 'row3')!;
    verifyForwardSequence(
      row3.pegs,
      [[-1, 0, 1, 0], [0, -2, 0, 0], [-1, 1, 1, 1], [-1, 2, 1, 2], [0, 0, 2, 0], [1, 2, 1, 0], [1, 0, 3, 0]],
      3
    );

    const row5 = SOLDIER_PRESETS.find((p) => p.id === 'row5')!;
    expect(
      conwaySoldiersPagoda(
        row5.pegs.map(([r, c]) => ({ r, c })),
        row5.targetRow,
        0
      )
    ).toBeLessThan(1);
  });

  test('Sylver Coinage Frobenius calculation', () => {
    const st = computeFrobeniusState([4, 5], 30);
    expect(st.gcd).toBe(1);
    expect(st.frobeniusNumber).toBe(11);
    expect(st.unrepresentable).toEqual([1, 2, 3, 6, 7, 11]);
    expect(findSylverWinningMove([4, 5])).toBe(11);
    expect(findSylverWinningMove([2])).toBe(3);
  });

  test('Conway Soldiers Golden Ratio Pagoda proves Row 5 is impossible', () => {
    // Full infinite half-plane sum relative to (5, 0) equals:
    // sum_{r <= 0} sum_{c in Z} sigma^(5 - r + |c|)
    // Even finite approximation r in [-12..0], c in [-12..12] is strictly < 1
    const pegs: Array<{ r: number; c: number }> = [];
    for (let r = -12; r <= 0; r++) {
      for (let c = -12; c <= 12; c++) {
        pegs.push({ r, c });
      }
    }
    const weight = conwaySoldiersPagoda(pegs, 5, 0);
    expect(weight).toBeLessThan(1);
    expect(GOLDEN_SIGMA ** 2 + GOLDEN_SIGMA).toBeCloseTo(1, 10);

    // Also test Peg Solitaire invariant
    const inv = pegSolitaireInvariants([
      { r: 3, c: 3, hasPeg: true },
      { r: 3, c: 2, hasPeg: true },
    ]);
    expect(inv.pegCount).toBe(2);
    expect(inv.pagodaValue).toBe(6);
  });

  test('15-Puzzle solvability invariant catches Sam Loyd 14-15 swap', () => {
    const solved = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];
    expect(fifteenPuzzleInvariants(solved, 4).solvable).toBe(true);

    const samLoyd = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14, 0];
    expect(fifteenPuzzleInvariants(samLoyd, 4).solvable).toBe(false);
  });
});
