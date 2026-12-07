export interface SpinoutViewProps {
  rings: boolean[];
  canToggle: (idx: number) => boolean;
  onToggle: (idx: number) => void;
  lastRingIdx?: number | null;
  /** Builder mode: every dial is freely editable. */
  editable?: boolean;
}

const BAR_Y = 82;

/** Horizontal position of a dial; ring index 0 is the rightmost dial. */
export function spinoutDialX(ringIdx: number, n: number): number {
  const gap = n <= 1 ? 0 : 380 / (n - 1);
  return 470 - ringIdx * gap;
}

/**
 * ThinkFun / Binary Arts "Spinout" representation of Chinese Rings: a sliding
 * bar held by a row of turnable dials. A dial may turn only when the dial to
 * its right is vertical and every dial further right is horizontal. Ring index
 * 0 is the rightmost dial, matching the physical puzzle's free end.
 */
export function SpinoutView({
  rings,
  canToggle,
  onToggle,
  lastRingIdx = null,
  editable = false,
}: SpinoutViewProps) {
  const n = Math.max(1, rings.length);
  const xOf = (ringIdx: number) => spinoutDialX(ringIdx, n);
  const solved = rings.every((r) => !r);

  return (
    <svg
      viewBox="0 0 560 215"
      className="w-full max-w-[620px] mx-auto select-none"
      role="group"
      aria-label="Spinout puzzle with a sliding bar and turnable dials"
    >
      <defs>
        <linearGradient id="so-cover" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#52525b" />
          <stop offset="55%" stopColor="#3f3f46" />
          <stop offset="100%" stopColor="#27272a" />
        </linearGradient>
        <linearGradient id="so-bar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="50%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>

      {/* Cover */}
      <rect x={22} y={44} width={516} height={78} rx={18} fill="url(#so-cover)" />
      <rect x={30} y={52} width={500} height={62} rx={13} fill="#18181b" opacity={0.45} />

      {/* Sliding bar with handle */}
      <g transform={`translate(${solved ? 54 : 0}, 0)`}>
        <rect x={40} y={BAR_Y - 9} width={500} height={18} rx={9} fill="url(#so-bar)" />
        <rect x={40} y={BAR_Y - 9} width={500} height={5} rx={2.5} fill="#ffffff66" />
        <circle cx={530} cy={BAR_Y} r={10} fill="#f59e0b" stroke="#92400e" strokeWidth={2} />
        <circle cx={530} cy={BAR_Y} r={3.5} fill="#78350f" />
      </g>

      {/* Dials */}
      {rings.map((on, idx) => {
        const x = xOf(idx);
        const legal = editable || canToggle(idx);
        const title = on
          ? `Dial ${idx + 1} is vertical. ${legal ? 'Click to turn it horizontal.' : 'Locked.'}`
          : `Dial ${idx + 1} is horizontal. ${legal ? 'Click to turn it vertical.' : 'Locked.'}`;
        return (
          <g
            key={idx}
            role="button"
            tabIndex={legal ? 0 : -1}
            aria-label={title}
            onClick={() => legal && onToggle(idx)}
            onKeyDown={(e) => {
              if (legal && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                onToggle(idx);
              }
            }}
            className={legal ? 'cursor-pointer' : 'cursor-not-allowed'}
          >
            <title>{title}</title>
            {legal && (
              <rect
                x={x - 25}
                y={BAR_Y - 34}
                width={50}
                height={68}
                rx={12}
                fill="none"
                stroke="#10b981"
                strokeWidth={5}
                opacity={0.35}
              />
            )}
            <g className={lastRingIdx === idx ? 'animate-ww-ring-swing' : undefined}>
              {on ? (
                <rect
                  x={x - 9}
                  y={BAR_Y - 28}
                  width={18}
                  height={56}
                  rx={8}
                  fill="#f97316"
                  stroke="#7c2d12"
                  strokeWidth={2}
                />
              ) : (
                <rect
                  x={x - 22}
                  y={BAR_Y - 9}
                  width={44}
                  height={18}
                  rx={8}
                  fill="#94a3b8"
                  stroke="#475569"
                  strokeWidth={2}
                />
              )}
              <circle cx={x} cy={BAR_Y} r={4.5} fill="#27272a" />
            </g>
            <text
              x={x}
              y={154}
              textAnchor="middle"
              className="fill-[var(--ink)] text-[10px] font-mono font-semibold"
            >
              {idx + 1}
            </text>
            <text
              x={x}
              y={166}
              textAnchor="middle"
              className={`text-[9px] font-mono ${
                legal ? 'fill-emerald-600 dark:fill-emerald-400' : 'fill-[var(--ink-muted)]'
              }`}
            >
              {editable ? 'EDIT' : legal ? 'FREE' : 'LOCKED'}
            </text>
          </g>
        );
      })}

      <text x={280} y={196} textAnchor="middle" className="fill-[var(--ink-muted)] text-[10px]">
        {solved
          ? 'All dials horizontal — the bar slides out!'
          : 'Vertical dials block the bar. Turn a dial when the one to its right is vertical and the rest are horizontal.'}
      </text>
    </svg>
  );
}
