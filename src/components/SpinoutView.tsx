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
/**
 * Dial radius. Every cutout is a circle of this same radius centred on the
 * adjacent dial, so a spun lobe mates exactly with the neighbouring bite.
 */
export const SPINOUT_DIAL_RADIUS = 28;
/** Centre distance between adjacent dials (the cutout-circle distance). */
export const SPINOUT_DIAL_SPACING = 1.5 * SPINOUT_DIAL_RADIUS;
const R = SPINOUT_DIAL_RADIUS;
const SPACING = SPINOUT_DIAL_SPACING;
const COVER_X = 48;
const COVER_W = 484;

const SIDES = {
  up: { x: 0, y: -R },
  right: { x: R, y: 0 },
  down: { x: 0, y: R },
  left: { x: -R, y: 0 },
} as const;
type Side = keyof typeof SIDES;

/** Total row width for n dials, including the end lobes. */
function rowWidth(n: number): number {
  return (n - 1) * SPACING + 2 * R;
}

/** Horizontal position of a dial. Ring index 0 is the leftmost (free) dial. */
export function spinoutDialX(ringIdx: number, n: number): number {
  const start = (560 - rowWidth(n)) / 2 + R;
  return start + ringIdx * SPACING;
}

/** Displayed dial number: numbers increase left-to-right, starting at 1. */
export function spinoutDialNumber(ringIdx: number, _n: number): number {
  return ringIdx + 1;
}

/**
 * ThinkFun / Binary Arts "Spinout" representation of Chinese Rings.
 *
 * Each dial is shaped like the patented disc: one convex lobe and three
 * concave bites. Dial centres are exactly two radii apart, so a sideways lobe
 * lands exactly in the neighbouring dial's bite. The cover has a rounded
 * opening that slides to the dial whose turn is legal.
 *
 * The layout is mirrored from the physical toy: dial 1 (leftmost) is free.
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
      <rect x={COVER_X} y={44} width={COVER_W} height={82} rx={18} fill={`url(#${uid}-cover)`} />
      <rect x={COVER_X + 8} y={52} width={COVER_W - 16} height={66} rx={13} fill="#18181b" opacity={0.5} />

      {/* Rounded opening in the top rail, sliding to the legal dial.
          It is the upper half of a circle matching the dial, so the lobe can
          sweep up through it while the bottom rail stays intact. */}
      <g
        style={{
          transform: `translateX(${featuredX}px)`,
          transition: 'transform 380ms ease',
        }}
      >
        <path
          d={`M ${-R} ${BAR_Y} A ${R} ${R} 0 0 1 ${R} ${BAR_Y} Z`}
          fill="var(--surface-alt)"
        />
        <path
          d={`M ${-R} ${BAR_Y} A ${R} ${R} 0 0 1 ${R} ${BAR_Y}`}
          fill="none"
          stroke="#10b981"
          strokeWidth={2.5}
          opacity={0.9}
        />
        <text
          x={0}
          y={44}
          textAnchor="middle"
          className="fill-emerald-600 dark:fill-emerald-400 text-[9px] font-mono font-semibold"
        >
          WINDOW
        </text>
      </g>

      {/* Sliding bar with handle at the open (left) end */}
      <g transform={`translate(${solved ? -36 : 0}, 0)`}>
        <rect x={44} y={BAR_Y - 9} width={476} height={18} rx={9} fill={`url(#${uid}-bar)`} />
        <rect x={44} y={BAR_Y - 9} width={476} height={5} rx={2.5} fill="#ffffff66" />
        <circle cx={40} cy={BAR_Y} r={10} fill="#f59e0b" stroke="#92400e" strokeWidth={2} />
        <circle cx={40} cy={BAR_Y} r={3.5} fill="#78350f" />
      </g>

      {/* Dials */}
      {rings.map((on, idx) => {
        const x = xOf(idx);
        const legal = editable || canToggle(idx);
        // The shape is always drawn with its lobe up; a horizontal dial is the
        // same shape rotated -90°, animated in place.
        const slots: Side[] = ['right', 'down', 'left'];
        const maskId = `${uid}-dial-${idx}`;
        const color = on ? '#f97316' : '#94a3b8';
        const displayNumber = spinoutDialNumber(idx, n);
        const title = `Dial ${displayNumber} is ${on ? 'vertical' : 'horizontal'}. ${
          legal ? 'Click to turn it.' : 'It is locked by the dial to its left.'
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
                x={-R - 20}
                y={-R - 20}
                width={2 * (R + 20)}
                height={2 * (R + 20)}
              >
                <circle cx={0} cy={0} r={R} fill="white" />
                {slots.map((side) => (
                  <circle
                    key={side}
                    cx={SIDES[side].x}
                    cy={SIDES[side].y}
                    r={R}
                    fill="black"
                  />
                ))}
              </mask>
            </defs>

            {lastRingIdx === idx && (
              <circle
                cx={x}
                cy={BAR_Y}
                r={R + 4}
                fill="none"
                stroke="#f59e0b"
                strokeWidth={3}
                className="animate-pulse"
              />
            )}

            {legal && (
              <circle
                cx={x}
                cy={BAR_Y}
                r={R + 8}
                fill="none"
                stroke="#10b981"
                strokeWidth={5}
                opacity={0.35}
              />
            )}

            <g transform={`translate(${x}, ${BAR_Y})`}>
              <g
                style={{
                  transform: `rotate(${on ? 0 : -90}deg)`,
                  transition: 'transform 380ms cubic-bezier(0.34, 1.2, 0.64, 1)',
                  transformBox: 'fill-box',
                  transformOrigin: 'center',
                }}
              >
                {/* Symmetric invisible bounds keep the transform origin at the dial center. */}
                <circle r={R} fill="transparent" />
                <g mask={`url(#${maskId})`}>
                  <circle r={R + 1.6} fill="#27272a" />
                  <circle r={R} fill={color} />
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
          : 'Each dial is a circle with three equal-circle bites. A dial turns only when the dial to its left is vertical and all further left are horizontal.'}
      </text>
    </svg>
  );
}
