import React from 'react';
import { Check, Shuffle, SlidersHorizontal, Trash2 } from 'lucide-react';

interface GameMakerPanelProps {
  title: string;
  hint?: string;
  onRandomize: () => void;
  onClear?: () => void;
  onDone: () => void;
  children: React.ReactNode;
}

export function GameMakerPanel({
  title,
  hint,
  onRandomize,
  onClear,
  onDone,
  children,
}: GameMakerPanelProps) {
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
