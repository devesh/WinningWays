import { describe, expect, test } from 'bun:test';
import {
  MAX_MAKER_HISTORY,
  MakerHistoryEntry,
  recordMakerHistory,
  undoMakerHistory,
} from './useMakerUndo';

describe('useMakerUndo pure history helpers', () => {
  test('seeds initial snapshot and ignores duplicate consecutive keys', () => {
    const s0: MakerHistoryEntry<string>[] = [];
    const s1 = recordMakerHistory(s0, 'k1', 'v1');
    expect(s1).toEqual([{ key: 'k1', value: 'v1' }]);

    const s1Dup = recordMakerHistory(s1, 'k1', 'v1-dup');
    expect(s1Dup).toBe(s1);
  });

  test('records multiple edits, steps back sequentially, and stops at base snapshot', () => {
    let stack = recordMakerHistory<number[]>([], 's0', [3, 4]);
    stack = recordMakerHistory(stack, 's1', [3, 5]);
    stack = recordMakerHistory(stack, 's2', [4, 5]);
    expect(stack.length).toBe(3);

    const u1 = undoMakerHistory(stack);
    expect(u1.target).toEqual([3, 5]);
    expect(u1.nextStack.length).toBe(2);

    // Re-recording the restored top key is idempotent (post-undo / StrictMode safety).
    expect(recordMakerHistory(u1.nextStack, 's1', [3, 5])).toBe(u1.nextStack);

    const u2 = undoMakerHistory(u1.nextStack);
    expect(u2.target).toEqual([3, 4]);
    expect(u2.nextStack.length).toBe(1);

    const u3 = undoMakerHistory(u2.nextStack);
    expect(u3.target).toBeNull();
    expect(u3.nextStack).toBe(u2.nextStack);
  });

  test('supports clean branching after an undo followed by a new edit', () => {
    let stack = recordMakerHistory<string>([], 'a', 'A');
    stack = recordMakerHistory(stack, 'b', 'B');
    stack = recordMakerHistory(stack, 'c', 'C');

    const undone = undoMakerHistory(stack);
    expect(undone.target).toBe('B');

    const branched = recordMakerHistory(undone.nextStack, 'd', 'D');
    expect(branched.map((e) => e.value)).toEqual(['A', 'B', 'D']);
  });

  test('caps stack length to maxSize', () => {
    let stack: MakerHistoryEntry<number>[] = [];
    for (let i = 0; i < MAX_MAKER_HISTORY + 15; i++) {
      stack = recordMakerHistory(stack, `k-${i}`, i);
    }
    expect(stack.length).toBe(MAX_MAKER_HISTORY);
    expect(stack[0]).toEqual({ key: 'k-15', value: 15 });
    expect(stack[stack.length - 1]).toEqual({
      key: `k-${MAX_MAKER_HISTORY + 14}`,
      value: MAX_MAKER_HISTORY + 14,
    });
  });
});
