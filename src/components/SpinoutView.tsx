import { useEffect, useId, useRef, useState } from 'react';
import { playSound } from '../audio/soundEngine';

export interface SpinoutViewProps {
  rings: boolean[];
  canToggle: (idx: number) => boolean;
  onToggle: (idx: number) => void;
  lastRingIdx?: number | null;
  /** Dial that the housing's bottom notch aligns under by default. */
  featuredIdx?: number;
  /** Builder mode: every dial is freely editable. */
  editable?: boolean;
  /** Optional callback fired after the slide phase when a tap hits a physical block. */
  onBlocked?: (attempt: Extract<SpinoutAttempt, { kind: 'dial-blocked' | 'rail-blocked' }>) => void;
  /** Imperative request (e.g. Demo Move) to animate sliding to and spinning a dial. */
  demoRequest?: { idx: number; seq: number } | null;
}

export type SpinoutAttempt =
  | { kind: 'spin'; targetNotchIdx: number }
  | { kind: 'dial-blocked'; targetNotchIdx: number; blockerIdx: number; shakenIdxs: [number, number] }
  | { kind: 'rail-blocked'; targetNotchIdx: number; blockerIdx: number; shakenIdxs: [number] };

const SPIN_DURATION_MS = 340;
const SHAKE_DURATION_MS = 420;
const SOLVED_BAR_SHIFT = -48;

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
 * Furthest right dial index that the bottom notch can physically reach before
 * the first vertical dial hits the stepped-down left top rail.
 */
export function spinoutMaxReachableNotchIdx(rings: boolean[]): number {
  const n = rings.length;
  if (n <= 1) return 0;
  const firstVerticalIdx = rings.indexOf(true);
  return firstVerticalIdx === -1 ? n - 1 : Math.min(firstVerticalIdx + 1, n - 1);
}

/**
 * Plans the two-phase physical response when the user taps dial `idx`:
 * 1) Slide the bottom notch to `targetNotchIdx` (clamped if stopped by the top rail).
 * 2) Either spin the dial, rattle both it and its horizontal left neighbour,
 *    or rattle the vertical dial hitting the stepped-down left top rail.
 */
export function planSpinoutAttempt(rings: boolean[], idx: number): SpinoutAttempt {
  const clampedIdx = Math.max(0, Math.min(idx, Math.max(0, rings.length - 1)));
  const maxReachable = spinoutMaxReachableNotchIdx(rings);
  const firstVerticalIdx = rings.indexOf(true);

  if (clampedIdx > maxReachable && firstVerticalIdx !== -1) {
    return {
      kind: 'rail-blocked',
      targetNotchIdx: maxReachable,
      blockerIdx: firstVerticalIdx,
      shakenIdxs: [firstVerticalIdx],
    };
  }
  if (clampedIdx > 0 && !rings[clampedIdx - 1]) {
    return {
      kind: 'dial-blocked',
      targetNotchIdx: clampedIdx,
      blockerIdx: clampedIdx - 1,
      shakenIdxs: [clampedIdx - 1, clampedIdx],
    };
  }
  return {
    kind: 'spin',
    targetNotchIdx: clampedIdx,
  };
}

/** Computes the slide duration (ms) for moving the housing notch between dials. */
export function computeSpinoutSlideMs(
  fromIdx: number,
  toIdx: number,
  extraBarSlide = false
): number {
  const dist = Math.abs(toIdx - fromIdx);
  if (dist === 0) return extraBarSlide ? 240 : 0;
  return Math.min(340, 180 + dist * 45);
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
}

type BlockedAnimState =
  | { kind: 'dial-blocked'; targetIdx: number; blockerIdx: number }
  | { kind: 'rail-blocked'; blockerIdx: number };

/**
 * ThinkFun / Binary Arts "Spinout" representation of Chinese Rings (mirrored
 * left-to-right from the physical toy so Dial 1 is leftmost and always free).
 *
 * Each charcoal dial is a circle with three same-radius circular bites from
 * left, right, and bottom, rotated +90 deg clockwise when horizontal so its
 * convex lobe seats inside the bite of the dial to its right. Tapping any dial
 * slides the cream-white outer housing first as close to the dial as the
 * stepped-down top rail allows, and only then spins the dial or plays a
 * physical blocked rattle.
 */
export function SpinoutView({
  rings,
  canToggle,
  onToggle,
  lastRingIdx = null,
  featuredIdx,
  editable = false,
  onBlocked,
  demoRequest = null,
}: SpinoutViewProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null);

  const n = Math.max(1, rings.length);
  const viewW = spinoutViewBoxWidth(n);
  const xOf = (ringIdx: number) => spinoutDialX(ringIdx, n);
  const solved = rings.every((r) => !r);
  const maxReachableNotchIdx = spinoutMaxReachableNotchIdx(rings);
  const legalIdxs = rings.map((_, i) => i).filter((i) => editable || canToggle(i));
  const featured = featuredIdx ?? legalIdxs[0] ?? 0;
  const initialNotchIdx = Math.min(featured, maxReachableNotchIdx);

  const [notchIdx, setNotchIdx] = useState<number>(initialNotchIdx);
  const [slideDurationMs, setSlideDurationMs] = useState<number>(240);
  const [solvedSlideOut, setSolvedSlideOut] = useState<boolean>(solved);
  const [blockedAnim, setBlockedAnim] = useState<BlockedAnimState | null>(null);

  const phaseTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const solvedTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const slideEndsAtRef = useRef<number>(0);
  const notchIdxRef = useRef<number>(initialNotchIdx);
  const solvedSlideOutRef = useRef<boolean>(solved);
  const selfTogglePendingRef = useRef<boolean>(false);
  const prevRingsRef = useRef<boolean[]>(rings);
  const prevSolvedRef = useRef<boolean>(solved);
  const lastDemoSeqRef = useRef<number>(demoRequest?.seq ?? 0);
  const activateDialRef = useRef<(idx: number) => void>(() => {});

  const clearPhaseTimer = () => {
    if (phaseTimerRef.current !== null) {
      clearTimeout(phaseTimerRef.current);
      phaseTimerRef.current = null;
    }
  };

  const clearShakeAnim = () => {
    if (shakeTimerRef.current !== null) {
      clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
    if (rafRef.current !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setBlockedAnim(null);
  };

  const clearSolvedTimer = () => {
    if (solvedTimerRef.current !== null) {
      clearTimeout(solvedTimerRef.current);
      solvedTimerRef.current = null;
    }
  };

  const clearAllTimers = () => {
    clearPhaseTimer();
    clearShakeAnim();
    clearSolvedTimer();
  };

  useEffect(() => {
    return () => {
      if (phaseTimerRef.current !== null) clearTimeout(phaseTimerRef.current);
      if (shakeTimerRef.current !== null) clearTimeout(shakeTimerRef.current);
      if (solvedTimerRef.current !== null) clearTimeout(solvedTimerRef.current);
      if (rafRef.current !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const triggerBlockedShake = (next: BlockedAnimState) => {
    playSound('blocked', { pitch: next.kind === 'rail-blocked' ? 0.92 : 1.04 });
    if (shakeTimerRef.current !== null) {
      clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
    if (rafRef.current !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (blockedAnim !== null && typeof window !== 'undefined' && window.requestAnimationFrame) {
      setBlockedAnim(null);
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        setBlockedAnim(next);
      });
    } else {
      setBlockedAnim(next);
    }

    const duration = prefersReducedMotion() ? 0 : SHAKE_DURATION_MS;
    if (duration === 0) {
      setBlockedAnim(null);
      return;
    }
    shakeTimerRef.current = window.setTimeout(() => {
      shakeTimerRef.current = null;
      setBlockedAnim(null);
    }, duration);
  };

  const activateDial = (idx: number) => {
    clearPhaseTimer();

    if (editable) {
      clearShakeAnim();
      notchIdxRef.current = idx;
      setNotchIdx(idx);
      setSlideDurationMs(prefersReducedMotion() ? 0 : 200);
      slideEndsAtRef.current = 0;
      selfTogglePendingRef.current = true;
      onToggle(idx);
      return;
    }

    const attempt = planSpinoutAttempt(rings, idx);
    const targetNotchIdx = attempt.targetNotchIdx;
    const curNotch = notchIdxRef.current;
    const needsBarReturn =
      solvedSlideOutRef.current && attempt.kind === 'spin' && targetNotchIdx === 0;
    const now = Date.now();
    const reduced = prefersReducedMotion();

    let slideMs = 0;
    if (curNotch !== targetNotchIdx || needsBarReturn) {
      clearShakeAnim();
      slideMs = reduced ? 0 : computeSpinoutSlideMs(curNotch, targetNotchIdx, needsBarReturn);
      setSlideDurationMs(slideMs);
      notchIdxRef.current = targetNotchIdx;
      setNotchIdx(targetNotchIdx);
      slideEndsAtRef.current = now + slideMs;
      if (needsBarReturn) {
        solvedSlideOutRef.current = false;
        setSolvedSlideOut(false);
      }
      if (slideMs > 0) {
        playSound('slide', {
          pitch: 0.92 + Math.min(Math.abs(targetNotchIdx - curNotch), 5) * 0.03,
        });
      }
    } else {
      slideMs = reduced ? 0 : Math.max(0, slideEndsAtRef.current - now);
    }

    const runPhase2 = () => {
      if (attempt.kind === 'spin') {
        if (canToggle(idx)) {
          selfTogglePendingRef.current = true;
          onToggle(idx);
        }
      } else if (attempt.kind === 'dial-blocked') {
        triggerBlockedShake({
          kind: 'dial-blocked',
          targetIdx: idx,
          blockerIdx: attempt.blockerIdx,
        });
        onBlocked?.(attempt);
      } else {
        triggerBlockedShake({
          kind: 'rail-blocked',
          blockerIdx: attempt.blockerIdx,
        });
        onBlocked?.(attempt);
      }
    };

    if (slideMs === 0) {
      runPhase2();
    } else {
      phaseTimerRef.current = window.setTimeout(() => {
        phaseTimerRef.current = null;
        runPhase2();
      }, slideMs);
    }
  };

  activateDialRef.current = activateDial;

  // Reset notch/timers on external state changes (reset, undo, ring count change, preset switch).
  useEffect(() => {
    if (prevRingsRef.current === rings) return;
    prevRingsRef.current = rings;
    if (selfTogglePendingRef.current) {
      selfTogglePendingRef.current = false;
      return;
    }
    clearAllTimers();
    const nextIdx = Math.min(featured, maxReachableNotchIdx);
    setSlideDurationMs(prefersReducedMotion() ? 0 : 240);
    notchIdxRef.current = nextIdx;
    setNotchIdx(nextIdx);
    slideEndsAtRef.current = 0;
    solvedSlideOutRef.current = solved;
    setSolvedSlideOut(solved);
  }, [rings, featured, maxReachableNotchIdx, solved]);

  // Wait for the final spin to complete before sliding the red bar out to the left.
  useEffect(() => {
    const wasSolved = prevSolvedRef.current;
    prevSolvedRef.current = solved;
    if (!wasSolved && solved) {
      clearSolvedTimer();
      if (!solvedSlideOutRef.current) {
        const delay = prefersReducedMotion() ? 0 : SPIN_DURATION_MS;
        if (delay === 0) {
          solvedSlideOutRef.current = true;
          setSolvedSlideOut(true);
        } else {
          solvedTimerRef.current = window.setTimeout(() => {
            solvedTimerRef.current = null;
            solvedSlideOutRef.current = true;
            setSolvedSlideOut(true);
            playSound('slide', { pitch: 0.88 });
          }, delay);
        }
      }
    } else if (wasSolved && !solved) {
      clearSolvedTimer();
      solvedSlideOutRef.current = false;
      setSolvedSlideOut(false);
    }
  }, [solved]);

  useEffect(() => {
    if (demoRequest && demoRequest.seq !== lastDemoSeqRef.current) {
      lastDemoSeqRef.current = demoRequest.seq;
      activateDialRef.current(demoRequest.idx);
    }
  }, [demoRequest]);

  const safeNotchIdx = Math.max(0, Math.min(notchIdx, n - 1));
  const housingX =
    xOf(safeNotchIdx) + (solvedSlideOut && safeNotchIdx > 0 ? SOLVED_BAR_SHIFT : 0);
  const isRailBlockedAnim = blockedAnim?.kind === 'rail-blocked';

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
          transform: `translateX(${housingX}px)`,
          transition: `transform ${slideDurationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`,
        }}
      >
        <g className={isRailBlockedAnim ? 'animate-ww-spinout-housing-bump' : undefined}>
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
      </g>

      {/* Layer 2: Red slider bar + interlocking charcoal-grey dials (slide left together when solved) */}
      <g
        style={{
          transform: `translateX(${solvedSlideOut ? SOLVED_BAR_SHIFT : 0}px)`,
          transition: `transform ${solvedSlideOut ? 480 : 240}ms cubic-bezier(0.22, 1, 0.36, 1)`,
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
          const isKeyboardFocused = focusedIdx === idx;
          const displayNumber = spinoutDialNumber(idx, n);
          const attempt = planSpinoutAttempt(rings, idx);
          const title = editable
            ? `Dial ${displayNumber} is ${on ? 'vertical' : 'horizontal'}. Click to toggle it.`
            : attempt.kind === 'spin'
              ? `Dial ${displayNumber} is ${on ? 'vertical' : 'horizontal'}. Click to turn it.`
              : attempt.kind === 'dial-blocked'
                ? `Dial ${displayNumber} is ${on ? 'vertical' : 'horizontal'}. Blocked by horizontal Dial ${spinoutDialNumber(attempt.blockerIdx, n)} to its left.`
                : `Dial ${displayNumber} is ${on ? 'vertical' : 'horizontal'}. Blocked from reaching the notch by vertical Dial ${spinoutDialNumber(attempt.blockerIdx, n)} hitting the top rail.`;

          const isBlockedTarget =
            blockedAnim?.kind === 'dial-blocked' && blockedAnim.targetIdx === idx;
          const isDialBlocker =
            blockedAnim?.kind === 'dial-blocked' && blockedAnim.blockerIdx === idx;
          const isRailBlocker =
            blockedAnim?.kind === 'rail-blocked' && blockedAnim.blockerIdx === idx;
          const isShaking = isBlockedTarget || isDialBlocker || isRailBlocker;
          const shakeClassName = isRailBlocker
            ? 'animate-ww-spinout-rail-hit'
            : isBlockedTarget
              ? on
                ? 'animate-ww-spinout-jam-cw'
                : 'animate-ww-spinout-jam-ccw'
              : isDialBlocker
                ? 'animate-ww-spinout-blocker-shake'
                : undefined;

          const dialStroke = isShaking
            ? '#ef4444'
            : lastRingIdx === idx
              ? '#f59e0b'
              : isKeyboardFocused
                ? '#0ea5e9'
                : legal && isHovered
                  ? '#10b981'
                  : '#26292e';
          const dialStrokeWidth =
            isShaking || lastRingIdx === idx || isKeyboardFocused
              ? 2.4
              : legal && isHovered
                ? 2.2
                : 1.5;

          return (
            <g
              key={idx}
              role="button"
              tabIndex={0}
              aria-label={title}
              style={{ outline: 'none' }}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx((cur) => (cur === idx ? null : cur))}
              onFocus={(e) => {
                if (e.currentTarget.matches?.(':focus-visible')) {
                  setFocusedIdx(idx);
                }
              }}
              onBlur={() => setFocusedIdx((cur) => (cur === idx ? null : cur))}
              onClick={() => activateDial(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  activateDial(idx);
                }
              }}
              className="cursor-pointer outline-none focus:outline-none focus-visible:outline-none"
            >
              <title>{title}</title>

              <g transform={`translate(${x}, ${BAR_Y})`}>
                <g className={shakeClassName}>
                  <g
                    style={{
                      transform: `rotate(${on ? 0 : 90}deg)`,
                      transition: `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.34, 1.15, 0.64, 1)`,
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
          transform: `translateX(${housingX}px)`,
          transition: `transform ${slideDurationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`,
        }}
      >
        <g className={isRailBlockedAnim ? 'animate-ww-spinout-housing-bump' : undefined}>
          <path
            d={topRailPath}
            fill={`url(#${uid}-rail)`}
            stroke="#b8b2a2"
            strokeWidth={1.1}
            strokeLinejoin="round"
          />
          {isRailBlockedAnim && (
            <path
              d={`M -63 ${TOP_HIGH} C -69 ${TOP_HIGH} -71 ${TOP_LOW} -77 ${TOP_LOW} L ${housingLeft} ${TOP_LOW}`}
              fill="none"
              stroke="#ef4444"
              strokeWidth={2.6}
              strokeLinecap="round"
            />
          )}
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
