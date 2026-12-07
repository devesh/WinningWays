import React, { useEffect } from 'react';
import { Check, Shuffle, SlidersHorizontal, Trash2, Undo2 } from 'lucide-react';
import { playSound } from '../audio/soundEngine';

interface GameMakerPanelProps {
  title: string;
  hint?: string;
  onUndo?: () => void;
  canUndo?: boolean;
  onRandomize: () => void;
  onClear?: () => void;
  onDone: () => void;
  children: React.ReactNode;
}

export function GameMakerPanel({
  title,
  hint,
  onUndo,
  canUndo = false,
  onRandomize,
  onClear,
  onDone,
  children,
}: GameMakerPanelProps) {
  useEffect(() => {
    if (!onUndo || !canUndo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        if (
          e.target instanceof HTMLTextAreaElement ||
          (e.target instanceof HTMLInputElement &&
            (e.target.type === 'text' || e.target.type === 'search' || e.target.type === 'number'))
        ) {
          return;
        }
        e.preventDefault();
        playSound('undo');
        onUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onUndo, canUndo]);

  return (
    <div className="panel-subtle p-3.5 border border-amber-400/70 dark:border-amber-700/70 bg-amber-50/40 dark:bg-amber-950/20 rounded-xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5">
        <div className="space-y-0.5">
          <div className="text-xs font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{title}</span>
          </div>
          {hint && <p className="text-[11px] text-[var(--ink-muted)]">{hint}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {onUndo && (
            <button
              type="button"
              onClick={() => {
                playSound('undo');
                onUndo();
              }}
              disabled={!canUndo}
              title="Undo last builder edit (Ctrl+Z)"
              className="btn-secondary text-xs px-2.5 py-1 inline-flex items-center gap-1 disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Undo2 className="w-3 h-3" /> Undo
            </button>
          )}
          <button
            type="button"
            onClick={onRandomize}
            className="btn-secondary text-xs px-2.5 py-1 inline-flex items-center gap-1"
          >
            <Shuffle className="w-3 h-3" /> Randomize
          </button>
          {onClear && (
            <button
              type="button"
              onClick={onClear}
              className="btn-secondary text-xs px-2.5 py-1 inline-flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" /> Clear
            </button>
          )}
          <button
            type="button"
            onClick={onDone}
            className="btn-primary text-xs px-3 py-1 inline-flex items-center gap-1"
          >
            <Check className="w-3 h-3" /> Play Position
          </button>
        </div>
      </div>

      <div className="space-y-2.5 text-xs">{children}</div>
    </div>
  );
}
