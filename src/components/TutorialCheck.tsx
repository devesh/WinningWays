import { useState } from 'react';
import { TutorialQuiz } from '../types/game';
import { NumericEntry } from './NumericEntry';
import { MathText } from './MathText';
import { playSound } from '../audio/soundEngine';

interface TutorialCheckProps {
  check: TutorialQuiz;
  onSolved: () => void;
}

/**
 * A small consolidation question shown after a direct explanation. Accepts
 * either a numeric answer or multiple choice and reports when it is solved.
 */
export function TutorialCheck({ check, onSolved }: TutorialCheckProps) {
  const [wrongOptions, setWrongOptions] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);

  if (check.numeric) {
    return (
      <NumericEntry
        numeric={check.numeric}
        onResult={(ok) => {
          playSound(ok ? 'correct' : 'wrong');
          if (ok) onSolved();
        }}
      />
    );
  }

  const options = check.options ?? [];
  return (
    <div className="space-y-1.5">
      {options.map((opt, idx) => {
        const isCorrect = idx === check.correctIndex;
        const wasWrong = wrongOptions.includes(idx);
        const isPicked = picked === idx;
        let cls =
          'w-full text-left text-xs px-3 py-2 rounded-md border transition-colors ';
        if (wasWrong) {
          cls +=
            'bg-red-50 border-red-300 text-red-900 dark:bg-red-950/50 dark:border-red-800 opacity-75 cursor-not-allowed';
        } else if (isPicked && isCorrect) {
          cls +=
            'bg-emerald-50 border-emerald-400 text-emerald-900 dark:bg-emerald-950/60 dark:border-emerald-700 font-semibold';
        } else {
          cls +=
            'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--left)] cursor-pointer';
        }
        return (
          <button
            key={opt}
            type="button"
            disabled={wasWrong}
            onClick={() => {
              playSound(isCorrect ? 'correct' : 'wrong');
              setPicked(idx);
              if (isCorrect) onSolved();
              else setWrongOptions((prev) => [...prev, idx]);
            }}
            className={cls}
          >
            <MathText text={opt} />
          </button>
        );
      })}
      {picked !== null && (
        <p className="text-xs text-[var(--ink-muted)] leading-relaxed pt-1 border-t border-[var(--border)]">
          <MathText text={check.explanation} />
        </p>
      )}
    </div>
  );
}
