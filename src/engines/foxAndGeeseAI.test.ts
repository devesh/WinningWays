import { describe, expect, test } from 'bun:test';
import {
  chooseGooseMove,
  foxIsBehindAllGeese,
  foxLegalMoves,
  geeseHaveWon,
  gooseLegalMoves,
  type FGCoord,
} from './foxAndGeeseAI';

const g = (r: number, c: number): FGCoord => ({ r, c });

describe('fox and geese rules', () => {
  test('fox moves one square diagonally in every direction', () => {
    const moves = foxLegalMoves(g(4, 3), [], 8);
    expect(moves).toHaveLength(4);
    expect(moves).toContainEqual(g(3, 2));
    expect(moves).toContainEqual(g(3, 4));
    expect(moves).toContainEqual(g(5, 2));
    expect(moves).toContainEqual(g(5, 4));
  });

  test('fox is blocked by geese and the board edge', () => {
    const moves = foxLegalMoves(g(0, 1), [g(1, 0)], 8);
    expect(moves).toEqual([g(1, 2)]);
  });

  test('geese only move forward (toward row 0)', () => {
    const geese = [g(5, 2)];
    const moves = gooseLegalMoves(g(0, 3), geese, 8);
    expect(moves).toHaveLength(2);
    for (const m of moves) {
      expect(m.index).toBe(0);
      expect(m.to.r).toBe(4);
    }
    expect(moves.map((m) => m.to)).toContainEqual(g(4, 1));
    expect(moves.map((m) => m.to)).toContainEqual(g(4, 3));
  });

  test('geese cannot walk off the top edge', () => {
    expect(gooseLegalMoves(g(4, 3), [g(0, 1)], 8)).toHaveLength(0);
  });

  test('fox is behind all geese only when every goose row is above it', () => {
    expect(foxIsBehindAllGeese(g(5, 1), [g(2, 3), g(4, 0)])).toBe(true);
    expect(foxIsBehindAllGeese(g(5, 1), [g(2, 3), g(6, 0)])).toBe(false);
    expect(foxIsBehindAllGeese(g(1, 1), [g(1, 3)])).toBe(false);
  });

  test('geese win when the fox has no legal move', () => {
    // Fox at (1, 0): its only exits are blocked by geese.
    expect(geeseHaveWon(g(1, 0), [g(0, 1), g(2, 1)], 8)).toBe(true);
    expect(geeseHaveWon(g(1, 0), [g(0, 1)], 8)).toBe(false);
  });
});

describe('fox and geese AI', () => {
  test('returns null when the geese have no legal move', () => {
    expect(chooseGooseMove(g(5, 1), [], 8)).toBeNull();
    expect(chooseGooseMove(g(5, 1), [g(0, 0)], 8)).toBeNull();
  });

  test('finds the move that traps the fox', () => {
    // The goose at (1, 2) can close the last escape square (0, 1).
    const fox = g(1, 0);
    const geese = [g(7, 0), g(2, 1), g(1, 2), g(7, 2)];
    const mv = chooseGooseMove(fox, geese, 8, { timeMs: Infinity, maxDepth: 8 });
    expect(mv).not.toBeNull();
    const after = geese.map((p, i) => (i === mv!.index ? mv!.to : p));
    expect(foxLegalMoves(fox, after, 8)).toHaveLength(0);
  });

  test('does not walk a goose off a square that is shielding the fox from the back rank', () => {
    // Fox at (6, 1) threatens (7, 0) and (7, 2); both are covered by geese.
    // Moving the goose at (7, 2) would open an immediate win, so the AI must not.
    const fox = g(6, 1);
    const geese = [g(7, 0), g(7, 2), g(5, 4), g(4, 2)];
    const mv = chooseGooseMove(fox, geese, 8, { timeMs: Infinity, maxDepth: 8 });
    expect(mv).not.toBeNull();
    const after = geese.map((p, i) => (i === mv!.index ? mv!.to : p));
    const foxReplies = foxLegalMoves(fox, after, 8);
    expect(foxReplies.some((m) => m.r === 7)).toBe(false);
  });

  test('beats a fox that greedily runs for the back rank', () => {
    // Deterministic self-play at a fixed depth; the geese should trap the fox.
    const size = 8;
    let fox = g(0, 3);
    let geese = [g(7, 0), g(7, 2), g(7, 4), g(7, 6)];
    let result = 'unfinished';
    for (let ply = 0; ply < 80; ply++) {
      if (fox.r === size - 1) {
        result = 'fox';
        break;
      }
      const foxMoves = foxLegalMoves(fox, geese, size);
      if (foxMoves.length === 0) {
        result = 'geese';
        break;
      }
      const mv = chooseGooseMove(fox, geese, size, { timeMs: Infinity, maxDepth: 8 });
      if (!mv) {
        result = 'fox';
        break;
      }
      geese = geese.map((p, i) => (i === mv.index ? mv.to : p));
      if (foxIsBehindAllGeese(fox, geese)) {
        result = 'fox';
        break;
      }
      if (foxLegalMoves(fox, geese, size).length === 0) {
        result = 'geese';
        break;
      }
      // Greedy fox: run downward, preferring the most central square.
      const replies = foxLegalMoves(fox, geese, size).sort(
        (a, b) => b.r - a.r || Math.abs(4 - a.c) - Math.abs(4 - b.c)
      );
      fox = replies[0];
    }
    expect(result).toBe('geese');
  });
});
