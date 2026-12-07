import { useId } from 'react';

export interface SpinoutViewProps {
  rings: boolean[];
  canToggle: (idx: number) => boolean;
  onToggle: (idx: number) => void;
  lastRingIdx?: number | null;
  /** Dial that the cover's opening should slide over. */
  featuredIdx?: number;
  /** Builder mode: every dial is freely editable. */
  editable?: boolean;
}

const BAR_Y = 84;
const R = 15;
const BITE = 6;

/** Horizontal position of a dial; ring index 0 is the rightmost dial. */
export function spinoutDialX(ringIdx: number, n: number): number {
  const gap = n <= 1 ? 0 : 380 / (n - 1);
  return 470 - ringIdx * gap;
}

/** Displayed dial number: numbers increase left-to-right. */
export function spinoutDialNumber(ringIdx: number, n: number): number {
  return n - ringIdx;
}

const SIDES = {
  up: { x: 0, y: -R },
  right: { x: R, y: 0 },
  down: { x: 0, y: R },
  left: { x: -R, y: 0 },
} as const;
type Side = keyof typeof SIDES;

/**
 * ThinkFun / Binary Arts "Spinout" representation of Chinese Rings.
 *
 * Each dial is shaped like the patented disc: one convex lobe and three
 * concave bites. A dial can turn only when its neighbours present bites to
 * its lobe. The cover has a single opening that slides to the dial whose turn
 * is legal, making the move rule visible.
 *
 * Ring index 0 is the rightmost dial, matching the puzzle's open end.
 */
export function SpinoutView({
  rings,
  canToggle,
  onToggle,
  lastRingIdx = null,
  featuredIdx,
  editable = false,
}: SpinoutViewProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const n = Math.max(1, rings.length);
  const xOf = (ringIdx: number) => spinoutDialX(ringIdx, n);
  const solved = rings.every((r) => !r);
  const legalIdxs = rings.map((_, i) => i).filter((i) => editable || canToggle(i));
  const featured = featuredIdx ?? legalIdxs[0] ?? 0;
  const featuredX = xOf(featured);

  return (
    <svg
      viewBox="0 0 560 215"
      className="w-full max-w-[620px] mx-auto select-none"
      role="group"
      aria-label="Spinout puzzle with a sliding bar and interlocking dials"
    >
      <defs>
        <linearGradient id={`${uid}-cover`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#52525b" />
          <stop offset="55%" stopColor="#3f3f46" />
          <stop offset="100%" stopColor="#27272a" />
        </linearGradient>
        <linearGradient id={`${uid}-bar`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="50%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>

      {/* Cover / frame */}
      <rect x={22} y={44} width={516} height={82} rx={18} fill={`url(#${uid}-cover)`} />
      <rect x={30} y={52} width={500} height={66} rx={13} fill="#18181b" opacity={0.5} />

      {/* Sliding opening in the top rail */}
      <g
        style={{
          transform: `translateX(${featuredX}px)`,
          transition: 'transform 380ms ease',
        }}
      >
        <rect x={-31} y={48} width={62} height={22} rx={9} fill="#09090b" />
        <rect
          x={-31}
          y={48}
          width={62}
          height={22}
          rx={9}
          fill="none"
          stroke="#10b981"
          strokeWidth={2.5}
          opacity={0.9}
        />
        <path d="M -8 70 L 0 80 L 8 70 Z" fill="#10b981" opacity={0.9} />
        <text
          x={0}
          y={42}
          textAnchor="middle"
          className="fill-emerald-600 dark:fill-emerald-400 text-[9px] font-mono font-semibold"
        >
          WINDOW
        </text>
      </g>

      {/* Sliding bar with handle */}
      <g transform={`translate(${solved ? 54 : 0}, 0)`}>
        <rect x={40} y={BAR_Y - 9} width={500} height={18} rx={9} fill={`url(#${uid}-bar)`} />
        <rect x={40} y={BAR_Y - 9} width={500} height={5} rx={2.5} fill="#ffffff66" />
        <circle cx={530} cy={BAR_Y} r={10} fill="#f59e0b" stroke="#92400e" strokeWidth={2} />
        <circle cx={530} cy={BAR_Y} r={3.5} fill="#78350f" />
      </g>

      {/* Dials */}
      {rings.map((on, idx) => {
        const x = xOf(idx);
        const legal = editable || canToggle(idx);
        const tab: Side = on ? 'up' : 'left';
        const slots = (Object.keys(SIDES) as Side[]).filter((s) => s !== tab);
        const maskId = `${uid}-dial-${idx}`;
        const color = on ? '#f97316' : '#94a3b8';
        const displayNumber = spinoutDialNumber(idx, n);
        const title = `Dial ${displayNumber} is ${on ? 'vertical' : 'horizontal'}. ${
          legal ? 'Click to turn it.' : 'It is locked by the dial to its right.'
        }`;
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
            <defs>
              <mask
                id={maskId}
                maskUnits="userSpaceOnUse"
                x={-40}
                y={-40}
                width={80}
                height={80}
              >
                <circle cx={0} cy={0} r={R} fill="white" />
                <circle cx={SIDES[tab].x} cy={SIDES[tab].y} r={BITE} fill="white" />
                {slots.map((side) => (
                  <circle
                    key={side}
                    cx={SIDES[side].x}
                    cy={SIDES[side].y}
                    r={BITE}
                    fill="black"
                  />
                ))}
              </mask>
            </defs>

            {legal && (
              <circle
                cx={x}
                cy={BAR_Y}
                r={R + 9}
                fill="none"
                stroke="#10b981"
                strokeWidth={5}
                opacity={0.35}
              />
            )}

            <g transform={`translate(${x}, ${BAR_Y})`}>
              <g className={lastRingIdx === idx ? 'animate-ww-ring-swing' : undefined}>
                <g mask={`url(#${maskId})`}>
                  <circle r={R + 1.6} fill="#27272a" />
                  <circle
                    cx={SIDES[tab].x}
                    cy={SIDES[tab].y}
                    r={BITE + 1.6}
                    fill="#27272a"
                  />
                  <circle r={R} fill={color} />
                  <circle cx={SIDES[tab].x} cy={SIDES[tab].y} r={BITE} fill={color} />
                </g>
                <circle r={4} fill="#27272a" />
              </g>
            </g>

            <text
              x={x}
              y={154}
              textAnchor="middle"
              className="fill-[var(--ink)] text-[11px] font-mono font-semibold"
            >
              {displayNumber}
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

      <text x={280} y={198} textAnchor="middle" className="fill-[var(--ink-muted)] text-[10px]">
        {solved
          ? 'All dials horizontal — the bar slides out!'
          : 'One lobe, three bites per dial. A dial turns only when the dial to its right is vertical and all further right are horizontal.'}
      </text>
    </svg>
  );
}
