import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { NumericAnswer } from '../types/game';

interface NumericEntryProps {
  numeric: NumericAnswer;
  onResult?: (correct: boolean, submitted: string) => void;
  disabled?: boolean;
}

/** Parses integers, decimals, simple fractions (a/b), and optional nimber prefix (*n). */
export function parseNumeric(raw: string): number | null {
  const cleaned = raw
    .replace(/[−–]/g, '-')
    .replace(/,/g, '.')
    .replace(/[`*]/g, '')
    .trim();
  if (!cleaned) return null;
  const frac = /^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/.exec(cleaned);
  if (frac) {
    const num = Number(frac[1]);
    const den = Number(frac[2]);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null;
    return num / den;
  }
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

/** A short numeric-answer input with tolerance and inline feedback. */
export function NumericEntry({ numeric, onResult, disabled = false }: NumericEntryProps) {
  const [raw, setRaw] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong' | 'invalid'>('idle');

  const submit = () => {
    if (disabled) return;
    const trimmed = raw.trim();
    const value = parseNumeric(trimmed);
    if (value === null) {
      setStatus('invalid');
      return;
    }
    const ok = Math.abs(value - numeric.answer) <= (numeric.tolerance ?? 1e-9);
    setStatus(ok ? 'correct' : 'wrong');
    onResult?.(ok, trimmed);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          inputMode="text"
          value={raw}
          disabled={disabled}
          onChange={(e) => {
            setRaw(e.target.value);
            setStatus('idle');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={numeric.placeholder ?? 'Type a number'}
          aria-label="Numeric answer"
          className="w-28 px-2.5 py-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] text-sm font-mono"
        />
        {numeric.unit && (
          <span className="text-xs text-[var(--ink-muted)]">{numeric.unit}</span>
        )}
        <button
          type="button"
          onClick={submit}
          disabled={disabled || !raw.trim()}
          className="btn-primary text-xs px-3 py-1.5"
        >
          Check
        </button>
      </div>
      {status === 'correct' && (
        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1">
          <Check className="w-3.5 h-3.5" /> Correct!
        </p>
      )}
      {status === 'invalid' && (
        <p className="text-xs font-medium text-amber-700 dark:text-amber-300 inline-flex items-center gap-1">
          Enter a valid number (e.g. 2, -1, 1/2, or *3) — this does not count as an attempt.
        </p>
      )}
      {status === 'wrong' && (
        <p className="text-xs font-medium text-red-700 dark:text-red-300 inline-flex items-center gap-1">
          <X className="w-3.5 h-3.5" /> Not quite — recheck the arithmetic and try again.
        </p>
      )}
    </div>
  );
}
