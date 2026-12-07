import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { TextAnswer } from '../types/game';
import { MathText } from './MathText';

/** Normalizes notation input: ignores spaces, backticks, and minus-sign variants. */
export function normalizeTextAnswer(raw: string): string {
  return raw
    .replace(/[−–—]/g, '-')
    .replace(/[`\u2018\u2019\u201c\u201d]/g, '')
    .replace(/\s+/g, '')
    .trim();
}

export function matchesTextAnswer(raw: string, accepted: string[]): boolean {
  const value = normalizeTextAnswer(raw);
  if (!value) return false;
  return accepted.some((answer) => normalizeTextAnswer(answer) === value);
}

interface TextEntryProps {
  text: TextAnswer;
  onResult?: (correct: boolean, submitted: string) => void;
  disabled?: boolean;
}

/** A short free-text answer with normalized comparison and inline feedback. */
export function TextEntry({ text, onResult, disabled = false }: TextEntryProps) {
  const [raw, setRaw] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const submit = () => {
    if (disabled) return;
    const trimmed = raw.trim();
    const ok = matchesTextAnswer(trimmed, text.accepted);
    setStatus(ok ? 'correct' : 'wrong');
    onResult?.(ok, trimmed);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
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
          placeholder={text.placeholder ?? 'Type your answer'}
          aria-label="Typed answer"
          className="w-56 max-w-full px-2.5 py-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] text-sm font-mono"
        />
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
      {status === 'wrong' && (
        <p className="text-xs font-medium text-red-700 dark:text-red-300 inline-flex items-start gap-1">
          <X className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>
            Not quite.{' '}
            {text.hint ? <MathText text={text.hint} /> : 'Check the notation and try again.'}
          </span>
        </p>
      )}
    </div>
  );
}
