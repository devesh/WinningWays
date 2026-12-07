import { useId, useState } from 'react';

export interface SpinoutViewProps {
  rings: boolean[];
  canToggle: (idx: number) => boolean;
  onToggle: (idx: number) => void;
  lastRingIdx?: number | null;
  /** Dial that the housing's bottom notch aligns under by default. */
  featuredIdx?: number;
  /** Builder mode: every dial is freely editable. */
  editable?: boolean;
}

/**
 * Dial radius. Every cutout is a circle of this same radius centred on the
 * adjacent dial's axis, so a spun lobe mates flush with the neighbouring bite.
 */
export const SPINOUT_DIAL_RADIUS = 28;
/** Centre distance between adjacent dials (the cutout-circle distance). */
export const SPINOUT_DIAL_SPACING = 1.5 * SPINOUT_DIAL_RADIUS;

const R = SPINOUT_DIAL_RADIUS;
const SPACING = SPINOUT_DIAL_SPACING;
const A = SPACING / 2;

const BAR_Y = 76;
const TOP_OUTER = BAR_Y - R - 15;
const TOP_HIGH = BAR_Y - R - 1;
const TOP_LOW = BAR_Y - A - 1;
const BOT_INNER = BAR_Y + A + 1;
const BOT_OUTER = BAR_Y + R + 17;
const NOTCH_R = R + 2;
const NOTCH_HALF_W = Math.sqrt(Math.max(0, NOTCH_R * NOTCH_R - (A + 1) * (A + 1)));

const LEFT_POCKET = 96;
const RIGHT_CAP = R + 18;
const PAD = 18;

/**
 * Builds the exact SVG path for a dial of radius `r` with three same-radius
 * circular cutouts at `(-spacing, 0)`, `(+spacing, 0)`, and `(0, +spacing)`,
 * leaving the single convex lobe pointing up (`-y`).
 */
export function spinoutDialPath(r: number, spacing: number): string {
  const a = spacing / 2;
  const b = Math.sqrt(Math.max(0, r * r - a * a));
  const f = (v: number) => Number(v.toFixed(3));
  return [
    `M ${f(-a)} ${f(-b)}`,
    `A ${r} ${r} 0 0 1 ${f(a)} ${f(-b)}`,
    `A ${r} ${r} 0 0 0 ${f(a)} ${f(b)}`,
    `A ${r} ${r} 0 0 1 ${f(b)} ${f(a)}`,
    `A ${r} ${r} 0 0 0 ${f(-b)} ${f(a)}`,
    `A ${r} ${r} 0 0 1 ${f(-a)} ${f(b)}`,
    `A ${r} ${r} 0 0 0 ${f(-a)} ${f(-b)}`,
    'Z',
  ].join(' ');
}

const DIAL_PATH = spinoutDialPath(R, SPACING);

/** Total SVG viewBox width accommodating all slider and housing excursions. */
export function spinoutViewBoxWidth(n: number): number {
  const count = Math.max(1, n);
  return Math.max(560, LEFT_POCKET + 2 * (count - 1) * SPACING + RIGHT_CAP + 2 * PAD);
}

/** Horizontal position of a dial. Ring index 0 is the leftmost (free) dial. */
export function spinoutDialX(ringIdx: number, n: number): number {
  const count = Math.max(1, n);
  const totalExcursion = LEFT_POCKET + 2 * (count - 1) * SPACING + RIGHT_CAP;
  const startX = Math.round((spinoutViewBoxWidth(count) - totalExcursion) / 2) + LEFT_POCKET;
  return startX + ringIdx * SPACING;
}

/** Displayed dial number: numbers increase left-to-right, starting at 1. */
export function spinoutDialNumber(ringIdx: number, _n: number): number {
  return ringIdx + 1;
}

/**
 * ThinkFun / Binary Arts "Spinout" representation of Chinese Rings (mirrored
 * left-to-right from the physical toy so Dial 1 is leftmost and always free).
 *
 * Each charcoal dial is a circle with three same-radius circular bites from
 * left, right, and bottom, rotated +90 deg clockwise when horizontal so its
 * convex lobe seats inside the bite of the dial to its right. The cream-white
 * outer housing has a bottom semicircular rotation notch and stepped-down left
 * top rail, gliding smoothly under whichever legal dial is active or hovered.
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
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null);

  const n = Math.max(1, rings.length);
  const viewW = spinoutViewBoxWidth(n);
  const xOf = (ringIdx: number) => spinoutDialX(ringIdx, n);
  const solved = rings.every((r) => !r);
  const legalIdxs = rings.map((_, i) => i).filter((i) => editable || canToggle(i));
  const featured = featuredIdx ?? legalIdxs[0] ?? 0;
  const activeNotchIdx =
    hoveredIdx !== null && (editable || canToggle(hoveredIdx)) ? hoveredIdx : featured;
  const notchX = xOf(solved ? 0 : activeNotchIdx);

  const housingLeft = -LEFT_POCKET;
  const housingRight = (n - 1) * SPACING + RIGHT_CAP;
  const housingW = housingRight - housingLeft;
  const housingH = BOT_OUTER - TOP_OUTER;

  const barLeft = xOf(0) - R - 12;
  const barRight = xOf(n - 1) + R + 12;
  const barW = barRight - barLeft;

  const f = (v: number) => Number(v.toFixed(3));
  const topRailPath = [
    `M ${housingLeft} ${TOP_OUTER}`,
    `L ${housingRight} ${TOP_OUTER}`,
    `L ${housingRight} ${TOP_HIGH}`,
    `L -63 ${TOP_HIGH}`,
    `C -69 ${TOP_HIGH} -71 ${TOP_LOW} -77 ${TOP_LOW}`,
    `L ${housingLeft} ${TOP_LOW}`,
    'Z',
  ].join(' ');

  const bottomRailPath = [
    `M ${housingLeft} ${BOT_INNER}`,
    `L ${f(-NOTCH_HALF_W)} ${BOT_INNER}`,
    `A ${NOTCH_R} ${NOTCH_R} 0 0 0 ${f(NOTCH_HALF_W)} ${BOT_INNER}`,
    `L ${housingRight} ${BOT_INNER}`,
    `L ${housingRight} ${BOT_OUTER}`,
    `L ${housingLeft} ${BOT_OUTER}`,
    'Z',
  ].join(' ');

  return (
    <svg
      viewBox={`0 0 ${viewW} 202`}
      className="w-full max-w-[680px] mx-auto select-none"
      role="group"
      aria-label="Spinout puzzle with cream outer housing, red slider bar, and interlocking charcoal dials"
    >
      <defs>
        <linearGradient id={`${uid}-housing`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f4f1e8" />
          <stop offset="52%" stopColor="#e5e0d2" />
          <stop offset="100%" stopColor="#d4cfc0" />
        </linearGradient>
        <linearGradient id={`${uid}-rail`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f7f4ec" />
          <stop offset="48%" stopColor="#e7e2d5" />
          <stop offset="100%" stopColor="#d3cebf" />
        </linearGradient>
        <linearGradient id={`${uid}-bar`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f2382f" />
          <stop offset="50%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#b91c1c" />
        </linearGradient>
        <linearGradient id={`${uid}-dial`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#70757e" />
          <stop offset="55%" stopColor="#555a62" />
          <stop offset="100%" stopColor="#43474f" />
        </linearGradient>
        <linearGradient id={`${uid}-spine`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#868c96" />
          <stop offset="50%" stopColor="#656b75" />
          <stop offset="100%" stopColor="#4b5059" />
        </linearGradient>
        <radialGradient id={`${uid}-rivet`} cx="35%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#ff7a72" />
          <stop offset="55%" stopColor="#ef2b24" />
          <stop offset="100%" stopColor="#991b1b" />
        </radialGradient>
        <clipPath id={`${uid}-dial-clip`}>
          <path d={DIAL_PATH} />
        </clipPath>
      </defs>

      {/* Layer 1: Sliding cream-white outer housing backplate */}
      <g
        className="pointer-events-none"
        style={{
          transform: `translateX(${notchX}px)`,
          transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <rect
          x={housingLeft - 2}
          y={TOP_OUTER + 2}
          width={housingW + 4}
          height={housingH + 3}
          rx={6}
          fill="#00000028"
        />
        <rect
          x={housingLeft}
          y={TOP_OUTER}
          width={housingW}
          height={housingH}
          rx={5}
          fill={`url(#${uid}-housing)`}
          stroke="#b8b2a2"
          strokeWidth={1.2}
        />
        <rect
          x={housingLeft}
          y={TOP_HIGH}
          width={housingW - 10}
          height={BOT_INNER - TOP_HIGH}
          fill="#ebe7da"
        />
        <line
          x1={housingLeft}
          y1={BOT_INNER}
          x2={housingRight - 10}
          y2={BOT_INNER}
          stroke="#cfc9b9"
          strokeWidth={1}
        />
      </g>

      {/* Layer 2: Red slider bar + interlocking charcoal-grey dials (slide left together when solved) */}
      <g
        style={{
          transform: `translateX(${solved ? -48 : 0}px)`,
          transition: 'transform 480ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <rect
          x={barLeft}
          y={TOP_HIGH}
          width={barW}
          height={BOT_OUTER - TOP_HIGH - 16}
          rx={4}
          fill={`url(#${uid}-bar)`}
          stroke="#991b1b"
          strokeWidth={1.1}
        />
        <rect
          x={barLeft + 2}
          y={TOP_HIGH + 1}
          width={barW - 4}
          height={3}
          rx={1.5}
          fill="#ffffff38"
        />
        {rings.map((_, idx) => (
          <circle
            key={`well-${idx}`}
            cx={xOf(idx)}
            cy={BAR_Y}
            r={R + 1}
            fill="none"
            stroke="#991b1b"
            strokeOpacity={0.35}
            strokeWidth={1.4}
          />
        ))}

        {rings.map((on, idx) => {
          const x = xOf(idx);
          const legal = editable || canToggle(idx);
          const isHovered = hoveredIdx === idx;
          const isKeyboardFocused = legal && focusedIdx === idx;
          const displayNumber = spinoutDialNumber(idx, n);
          const title = `Dial ${displayNumber} is ${on ? 'vertical' : 'horizontal'}. ${
            legal ? 'Click to turn it.' : 'It is locked by the dial to its left.'
          }`;
          const dialStroke =
            lastRingIdx === idx
              ? '#f59e0b'
              : isKeyboardFocused
                ? '#0ea5e9'
                : legal && isHovered
                  ? '#10b981'
                  : '#26292e';
          const dialStrokeWidth =
            lastRingIdx === idx || isKeyboardFocused ? 2.4 : legal && isHovered ? 2.2 : 1.5;

          return (
            <g
              key={idx}
              role="button"
              tabIndex={legal ? 0 : -1}
              aria-label={title}
              style={{ outline: 'none' }}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx((cur) => (cur === idx ? null : cur))}
              onFocus={(e) => {
                if (legal && e.currentTarget.matches?.(':focus-visible')) {
                  setFocusedIdx(idx);
                }
              }}
              onBlur={() => setFocusedIdx((cur) => (cur === idx ? null : cur))}
              onClick={() => legal && onToggle(idx)}
              onKeyDown={(e) => {
                if (legal && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onToggle(idx);
                }
              }}
              className={`${legal ? 'cursor-pointer' : 'cursor-not-allowed'} outline-none focus:outline-none focus-visible:outline-none`}
            >
              <title>{title}</title>

              <g transform={`translate(${x}, ${BAR_Y})`}>
                <g
                  style={{
                    transform: `rotate(${on ? 0 : 90}deg)`,
                    transition: 'transform 380ms cubic-bezier(0.34, 1.15, 0.64, 1)',
                    transformBox: 'fill-box',
                    transformOrigin: 'center',
                  }}
                >
                  {/* Symmetric invisible circle anchors the transform origin cleanly at (0, 0). */}
                  <circle cx={0} cy={0} r={R + 2} fill="transparent" />
                  <path
                    d={DIAL_PATH}
                    fill={`url(#${uid}-dial)`}
                    stroke={dialStroke}
                    strokeWidth={dialStrokeWidth}
                  />
                  <g clipPath={`url(#${uid}-dial-clip)`} className="pointer-events-none">
                    <rect
                      x={-7.5}
                      y={-R - 2}
                      width={15}
                      height={2 * R + 4}
                      fill={`url(#${uid}-spine)`}
                    />
                    <rect x={-7.5} y={-R - 2} width={1.6} height={2 * R + 4} fill="#ffffff38" />
                    <rect x={5.9} y={-R - 2} width={1.6} height={2 * R + 4} fill="#18181b70" />
                  </g>
                  <path
                    d={DIAL_PATH}
                    fill="none"
                    stroke={dialStroke}
                    strokeWidth={dialStrokeWidth}
                    className="pointer-events-none"
                  />
                </g>

                {/* Fixed glossy red center rivet */}
                <circle cx={0} cy={0} r={7.6} fill="#26292e" className="pointer-events-none" />
                <circle
                  cx={0}
                  cy={0}
                  r={6.8}
                  fill={`url(#${uid}-rivet)`}
                  className="pointer-events-none"
                />
                <circle cx={-2} cy={-2} r={1.8} fill="#ffffff88" className="pointer-events-none" />
              </g>
            </g>
          );
        })}
      </g>

      {/* Layer 3: Synchronized sliding cream-white foreground rails, step-down lip, bottom notch, & right cap */}
      <g
        className="pointer-events-none"
        style={{
          transform: `translateX(${notchX}px)`,
          transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <path
          d={topRailPath}
          fill={`url(#${uid}-rail)`}
          stroke="#b8b2a2"
          strokeWidth={1.1}
          strokeLinejoin="round"
        />
        <line
          x1={housingLeft + 2}
          y1={TOP_OUTER + 2}
          x2={housingRight - 2}
          y2={TOP_OUTER + 2}
          stroke="#ffffff99"
          strokeWidth={1.5}
        />

        <path
          d={bottomRailPath}
          fill={`url(#${uid}-rail)`}
          stroke="#b8b2a2"
          strokeWidth={1.1}
          strokeLinejoin="round"
        />
        <line
          x1={housingLeft + 2}
          y1={BOT_OUTER - 2}
          x2={housingRight - 2}
          y2={BOT_OUTER - 2}
          stroke="#9c9585"
          strokeWidth={1.2}
        />

        {/* Closed right endcap */}
        <rect
          x={housingRight - 10}
          y={TOP_OUTER}
          width={10}
          height={housingH}
          rx={2.5}
          fill={`url(#${uid}-housing)`}
          stroke="#b8b2a2"
          strokeWidth={1.1}
        />
      </g>

      {/* Layer 4: Dial numbers, legality status labels, and rule caption */}
      {rings.map((_, idx) => {
        const x = xOf(idx);
        const legal = editable || canToggle(idx);
        return (
          <g key={`label-${idx}`} className="pointer-events-none">
            <text
              x={x}
              y={144}
              textAnchor="middle"
              className="fill-[var(--ink)] text-[11px] font-mono font-semibold"
            >
              {spinoutDialNumber(idx, n)}
            </text>
            <text
              x={x}
              y={157}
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

      <text x={viewW / 2} y={186} textAnchor="middle" className="fill-[var(--ink-muted)] text-[10px]">
        {solved
          ? 'All dials horizontal — the red bar slides out to the left!'
          : 'A dial turns only over the bottom notch: the dial to its left must be vertical, and every dial further left must be horizontal to clear the top rail.'}
      </text>
    </svg>
  );
}
