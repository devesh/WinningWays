import { useCallback, useEffect, useRef, useState } from 'react';

export interface MakerHistoryEntry<T> {
  key: string;
  value: T;
}

export const MAX_MAKER_HISTORY = 50;

export function recordMakerHistory<T>(
  stack: MakerHistoryEntry<T>[],
  key: string,
  value: T,
  maxSize = MAX_MAKER_HISTORY
): MakerHistoryEntry<T>[] {
  if (stack.length === 0) {
    return [{ key, value }];
  }
  if (stack[stack.length - 1].key === key) {
    return stack;
  }
  const next = [...stack, { key, value }];
  return next.length > maxSize ? next.slice(-maxSize) : next;
}

export function undoMakerHistory<T>(stack: MakerHistoryEntry<T>[]): {
  nextStack: MakerHistoryEntry<T>[];
  target: T | null;
} {
  if (stack.length <= 1) {
    return { nextStack: stack, target: null };
  }
  const nextStack = stack.slice(0, -1);
  return {
    nextStack,
    target: nextStack[nextStack.length - 1].value,
  };
}

export interface UseMakerUndoOptions<T> {
  active: boolean;
  resetKey?: string;
  snapshotKey: string;
  getSnapshot: () => T;
  applySnapshot: (snapshot: T) => void;
}

export function useMakerUndo<T>({
  active,
  resetKey,
  snapshotKey,
  getSnapshot,
  applySnapshot,
}: UseMakerUndoOptions<T>): {
  canUndo: boolean;
  undo: () => void;
  clearHistory: () => void;
} {
  const stackRef = useRef<MakerHistoryEntry<T>[]>([]);
  const [stack, setStack] = useState<MakerHistoryEntry<T>[]>([]);
  const getSnapshotRef = useRef(getSnapshot);
  const applySnapshotRef = useRef(applySnapshot);
  const prevResetKeyRef = useRef<string | undefined>(resetKey);

  getSnapshotRef.current = getSnapshot;
  applySnapshotRef.current = applySnapshot;

  useEffect(() => {
    if (!active) {
      stackRef.current = [];
      setStack((prev) => (prev.length === 0 ? prev : []));
      prevResetKeyRef.current = resetKey;
      return;
    }

    if (prevResetKeyRef.current !== resetKey) {
      prevResetKeyRef.current = resetKey;
      const initial = [{ key: snapshotKey, value: getSnapshotRef.current() }];
      stackRef.current = initial;
      setStack(initial);
      return;
    }

    const next = recordMakerHistory(stackRef.current, snapshotKey, getSnapshotRef.current());
    if (next !== stackRef.current) {
      stackRef.current = next;
      setStack(next);
    }
  }, [active, resetKey, snapshotKey]);

  const undo = useCallback(() => {
    const { nextStack, target } = undoMakerHistory(stackRef.current);
    if (target === null) return;
    stackRef.current = nextStack;
    setStack(nextStack);
    applySnapshotRef.current(target);
  }, []);

  const clearHistory = useCallback(() => {
    stackRef.current = [];
    setStack([]);
  }, []);

  return {
    canUndo: stack.length > 1,
    undo,
    clearHistory,
  };
}
