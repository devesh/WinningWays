export interface ChineseRingsViewProps {
  rings: boolean[];
  canToggle: (idx: number) => boolean;
  onToggle: (idx: number) => void;
  lastRingIdx?: number | null;
  /** Builder mode: every ring is freely editable. */
  editable?: boolean;
}

const ROD_Y = 86;
const ROD_X0 = 28;
const ROD_X1 = 532;
const RING_RX = 15;
const RING_RY = 25;

/**
 * Physical drawing of the Chinese Rings puzzle: a horizontal rod with rings
 * threaded on it (ON) or parked below it (OFF). Rings that may legally be
 * toggled get a green halo, so the legal move is visible at a glance.
 */
export function ChineseRingsView({
  rings,
  canToggle,
  onToggle,
  lastRingIdx = null,
  editable = false,
}: ChineseRingsViewProps) {
  const n = Math.max(1, rings.length);
  const gap = n === 1 ? 0 : 420 / (n - 1);
  const xOf = (idx: number) => 70 + idx * gap;

  return (
    <svg
      viewBox="0 0 560 215"
      className="w-full max-w-[620px] mx-auto select-none"
      role="group"
      aria-label="Chinese rings on a rod"
    >
      <defs>
        <linearGradient id="cr-rod" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d4d4d8" />
          <stop offset="45%" stopColor="#a1a1aa" />
          <stop offset="100%" stopColor="#52525b" />
        </linearGradient>
        <linearGradient id="cr-ring-on" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id="cr-ring-off" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a1a1aa" />
          <stop offset="100%" stopColor="#52525b" />
        </linearGradient>
      </defs>

      {/* Rod */}
      <rect x={ROD_X0} y={ROD_Y - 4} width={ROD_X1 - ROD_X0} height={8} rx={4} fill="url(#cr-rod)" />
      <rect x={ROD_X0} y={ROD_Y - 4} width={ROD_X1 - ROD_X0} height={2.5} rx={1.2} fill="#ffffff88" />

      {rings.map((on, idx) => {
        const x = xOf(idx);
        const legal = editable || canToggle(idx);
        const ringY = on ? ROD_Y : 142;
        const stroke = on ? 'url(#cr-ring-on)' : 'url(#cr-ring-off)';
        const title = on
          ? `Ring ${idx + 1} is ON. ${legal ? 'Click to take it off.' : 'Locked.'}`
          : `Ring ${idx + 1} is OFF. ${legal ? 'Click to put it on.' : 'Locked.'}`;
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
              <ellipse
                cx={x}
                cy={ringY}
                rx={RING_RX + 5}
                ry={RING_RY + 5}
                fill="none"
                stroke="#10b981"
                strokeWidth={7}
                opacity={0.3}
              />
            )}

            {/* Ring */}
            <ellipse
              cx={x}
              cy={ringY}
              rx={RING_RX}
              ry={RING_RY}
              fill="none"
              stroke={stroke}
              strokeWidth={6}
              strokeDasharray={on ? undefined : '5 4'}
              opacity={on ? 1 : 0.65}
              className={lastRingIdx === idx ? 'animate-ww-ring-swing' : undefined}
            />

            {/* Fake threading: the rod hides the ring's side arcs when ON */}
            {on && (
              <rect
                x={x - RING_RX - 2}
                y={ROD_Y - 4}
                width={2 * RING_RX + 4}
                height={8}
                rx={3}
                fill="url(#cr-rod)"
              />
            )}

            {/* Parked ring hook when OFF */}
            {!on && (
              <line
                x1={x}
                y1={ROD_Y + 4}
                x2={x}
                y2={ringY - RING_RY}
                stroke="var(--border)"
                strokeWidth={2}
                strokeDasharray="3 3"
              />
            )}

            <text
              x={x}
              y={on ? ROD_Y + 58 : ringY + 50}
              textAnchor="middle"
              className="fill-[var(--ink)] text-[10px] font-mono font-semibold"
            >
              {idx + 1}
            </text>
            <text
              x={x}
              y={on ? ROD_Y + 70 : ringY + 62}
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
    </svg>
  );
}
