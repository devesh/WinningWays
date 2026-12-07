import React, { useEffect, useRef } from 'react';
import { Bot, RotateCcw, SlidersHorizontal, Undo2, Users } from 'lucide-react';
import { classifyOutcome, playSound } from '../audio/soundEngine';

interface EngineToolbarProps {
  turnLabel: string;
  turnColorClass?: string;
  winnerText?: string | null;
  vsAI?: boolean;
  onToggleAI?: () => void;
  aiAvailable?: boolean;
  onUndo?: () => void;
  canUndo?: boolean;
  onReset: () => void;
  makerOpen?: boolean;
  onToggleMaker?: () => void;
  makerLabel?: string;
  presets?: Array<{ id: string; label: string }>;
  selectedPreset?: string;
  onSelectPreset?: (id: string) => void;
  extraControls?: React.ReactNode;
}

export function EngineToolbar({
  turnLabel,
  turnColorClass = 'text-[var(--ink)]',
  winnerText,
  vsAI,
  onToggleAI,
  aiAvailable = true,
  onUndo,
  canUndo = false,
  onReset,
  makerOpen = false,
  onToggleMaker,
  makerLabel,
  presets,
  selectedPreset,
  onSelectPreset,
  extraControls,
}: EngineToolbarProps) {
  const prevWinnerRef = useRef<string | null | undefined>(winnerText);

  useEffect(() => {
    if (!prevWinnerRef.current && winnerText) {
      playSound(classifyOutcome(winnerText, vsAI), { delayMs: 110 });
    }
    prevWinnerRef.current = winnerText;
  }, [winnerText, vsAI]);

  return (
    <div className="space-y-3 border-b border-[var(--border)] pb-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {winnerText ? (
            <span className="animate-ww-winner px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700">
              {winnerText}
            </span>
          ) : (
            <span className={`inline-flex items-center gap-2 text-sm font-semibold ${turnColorClass}`}>
              <span className="w-2 h-2 rounded-full bg-current animate-pulse shrink-0" aria-hidden="true" />
              <span>{turnLabel}</span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {aiAvailable && onToggleAI && (
            <button
              type="button"
              onClick={() => {
                playSound('select');
                onToggleAI();
              }}
              className="btn-secondary text-xs px-2.5 py-1.5 inline-flex items-center gap-1"
            >
              {vsAI ? <Bot className="w-3.5 h-3.5" /> : <Users className="w-3.5 h-3.5" />}
              <span>{vsAI ? 'vs Optimal AI' : '2P Local'}</span>
            </button>
          )}
          {onUndo && (
            <button
              type="button"
              onClick={() => {
                playSound('undo');
                onUndo();
              }}
              disabled={!canUndo}
              className="btn-secondary text-xs px-2.5 py-1.5 inline-flex items-center gap-1"
            >
              <Undo2 className="w-3.5 h-3.5" /> Undo
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              playSound('reset');
              onReset();
            }}
            className="btn-secondary text-xs px-2.5 py-1.5 inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          {onToggleMaker && (
            <button
              type="button"
              onClick={onToggleMaker}
              aria-pressed={makerOpen}
              className={`text-xs px-2.5 py-1.5 rounded-lg border inline-flex items-center gap-1 font-medium transition-colors ${
                makerOpen
                  ? 'bg-amber-600 text-white border-amber-700 hover:bg-amber-700'
                  : 'bg-[var(--surface-alt)] border-[var(--border)] text-[var(--ink)] hover:border-amber-500'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{makerLabel ?? 'Game Maker'}</span>
            </button>
          )}
        </div>
      </div>

      {(presets?.length || extraControls) && (
        <div className="flex flex-wrap items-center gap-2">
          {presets && onSelectPreset && (
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-[11px] font-medium text-[var(--ink-muted)] mr-1">Preset:</span>
              {presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    playSound('select');
                    onSelectPreset(p.id);
                  }}
                  className={`text-xs px-2.5 py-1 rounded-md border transition-colors ${
                    selectedPreset === p.id
                      ? 'bg-[var(--left)] text-white border-transparent'
                      : 'bg-[var(--surface-alt)] border-[var(--border)] text-[var(--ink)] hover:border-[var(--left)]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}
          {extraControls}
        </div>
      )}
    </div>
  );
}
