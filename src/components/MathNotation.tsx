export function MathNotation({
  expr,
  className = '',
}: {
  expr: string;
  className?: string;
}) {
  // Highlight Left vs Right parts inside {L | R} expressions cleanly
  const trimmed = expr.trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}') && trimmed.includes('|')) {
    const barIdx = trimmed.indexOf('|');
    const leftPart = trimmed.slice(1, barIdx).trim();
    const rightPart = trimmed.slice(barIdx + 1, -1).trim();
    return (
      <span className={`font-mono inline-flex items-center gap-1 ${className}`}>
        <span className="opacity-70">{'{'}</span>
        <span className="text-blue-600 dark:text-blue-400 font-semibold">{leftPart || '∅'}</span>
        <span className="opacity-60">|</span>
        <span className="text-red-600 dark:text-red-400 font-semibold">{rightPart || '∅'}</span>
        <span className="opacity-70">{'}'}</span>
      </span>
    );
  }
  return <span className={`font-mono font-semibold ${className}`}>{expr}</span>;
}

export function OutcomeBadge({ outcome }: { outcome: 'L' | 'R' | 'N' | 'P' }) {
  const styles: Record<'L' | 'R' | 'N' | 'P', { label: string; cls: string }> = {
    L: {
      label: 'G > 0 (Left wins)',
      cls: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-300 dark:border-blue-800',
    },
    R: {
      label: 'G < 0 (Right wins)',
      cls: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 border-red-300 dark:border-red-800',
    },
    N: {
      label: 'G || 0 (Next player wins)',
      cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300 dark:border-amber-800',
    },
    P: {
      label: 'G = 0 (Previous player wins)',
      cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
    },
  };
  const info = styles[outcome];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono border ${info.cls}`}>
      {info.label}
    </span>
  );
}
