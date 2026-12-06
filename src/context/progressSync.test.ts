import { describe, expect, test } from 'bun:test';
import {
  ProgressSnapshot,
  decodeProgress,
  encodeProgress,
  mergeProgress,
  packGameProgress,
  unpackGameProgress,
} from './progressSync';

const sample: ProgressSnapshot = {
  games: {
    nim: { played: true, won: true, learnDone: true, analyzeDone: false },
    kayles: { played: true, won: false, learnDone: false, analyzeDone: true },
  },
};

describe('progress sync codes', () => {
  test('round-trips every progress flag', () => {
    const code = encodeProgress(sample);
    const decoded = decodeProgress(code);
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;
    expect(decoded.progress.games.nim).toEqual(sample.games.nim);
    expect(decoded.progress.games.kayles).toEqual(sample.games.kayles);
    expect(decoded.exportedAt).toBeInstanceOf(Date);
  });

  test('packs flags into a 4-bit mask', () => {
    expect(packGameProgress({ played: true, won: true, learnDone: true, analyzeDone: true })).toBe(15);
    expect(packGameProgress({ played: false, won: false, learnDone: false, analyzeDone: false })).toBe(0);
    expect(unpackGameProgress(15)).toEqual({
      played: true,
      won: true,
      learnDone: true,
      analyzeDone: true,
    });
    expect(unpackGameProgress(5)).toEqual({
      played: true,
      won: false,
      learnDone: true,
      analyzeDone: false,
    });
  });

  test('stays compact for a full catalog of progress', () => {
    const games: ProgressSnapshot['games'] = {};
    for (let i = 0; i < 71; i++) {
      games[`game-${i}`] = { played: true, won: i % 2 === 0, learnDone: true, analyzeDone: i % 3 === 0 };
    }
    const code = encodeProgress({ games });
    expect(code.length).toBeLessThan(1800);
  });

  test('merging is a union and never removes progress', () => {
    const other: ProgressSnapshot = {
      games: {
        nim: { played: false, won: false, learnDone: false, analyzeDone: true },
        sprouts: { played: true, won: true, learnDone: true, analyzeDone: true },
      },
    };
    const merged = mergeProgress(sample, other);
    expect(merged.games.nim).toEqual({
      played: true,
      won: true,
      learnDone: true,
      analyzeDone: true,
    });
    expect(merged.games.kayles.analyzeDone).toBe(true);
    expect(merged.games.sprouts.won).toBe(true);
  });

  test('rejects empty, malformed, and wrong-version codes', () => {
    expect(decodeProgress('').ok).toBe(false);
    expect(decodeProgress('not a real code').ok).toBe(false);
    const wrongVersion = btoa(JSON.stringify({ v: 99, g: {} }));
    const result = decodeProgress(wrongVersion);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('unsupported version');
  });

  test('ignores invalid entries instead of corrupting progress', () => {
    const payload = btoa(JSON.stringify({ v: 1, g: { nim: 3, bad: 99, 'bad id': 1 } }));
    const decoded = decodeProgress(payload);
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;
    expect(decoded.progress.games.nim.played).toBe(true);
    expect(decoded.progress.games.bad).toBeUndefined();
    expect(decoded.progress.games['bad id']).toBeUndefined();
  });
});
