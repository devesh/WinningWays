import { useRef, useState } from 'react';
import {
  ActiveCubeTurn,
  CUBE_VIEW_SIZE,
  CubeState,
  DEFAULT_CUBE_ROTATION,
  FACE_TEXT_COLORS,
  Mat3,
  projectRubiksCube3D,
  spinCubeRotation,
} from './rubiksCube';

export interface RubiksCube3DViewProps {
  cube: CubeState;
  activeTurn?: ActiveCubeTurn | null;
  changedStickers?: Set<string>;
  /** Initial 3D orientation matrix (mainly useful for tests / previews). */
  initialRotation?: Mat3;
}

const DRAG_SENSITIVITY = 0.011;
const KEY_SPIN_RAD = (15 * Math.PI) / 180;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

/**
 * Interactive 3D perspective Rubik's Cube rendered in SVG. Users can spin it
 * with mouse/touch drag or arrow keys, reset the angle, watch true 3D slice
 * rotations, and always see a persistent `TOP (U)` indicator for move context.
 */
export function RubiksCube3DView({
  cube,
  activeTurn = null,
  changedStickers,
  initialRotation = DEFAULT_CUBE_ROTATION,
}: RubiksCube3DViewProps) {
  const [rotation, setRotation] = useState<Mat3>(initialRotation);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    lastX: number;
    lastY: number;
  }>({
    active: false,
    pointerId: null,
    lastX: 0,
    lastY: 0,
  });

  const { quads, topIndicator } = projectRubiksCube3D(cube, rotation, activeTurn);
  const isTurning = Boolean(activeTurn && activeTurn.progress > 0 && activeTurn.progress < 1);

  const arrowDx = topIndicator.tip.x - topIndicator.base.x;
  const arrowDy = topIndicator.tip.y - topIndicator.base.y;
  const arrowLen = Math.hypot(arrowDx, arrowDy);

  const bx = clamp(topIndicator.badge.x, 30, CUBE_VIEW_SIZE - 30);
  const by = clamp(topIndicator.badge.y, 14, CUBE_VIEW_SIZE - 14);

  let arrowHeadPoints = '';
  if (arrowLen >= 10) {
    const ux = arrowDx / arrowLen;
    const uy = arrowDy / arrowLen;
    const px = -uy;
    const py = ux;
    const tx = topIndicator.tip.x;
    const ty = topIndicator.tip.y;
    const b1x = tx - 7 * ux + 4 * px;
    const b1y = ty - 7 * uy + 4 * py;
    const b2x = tx - 7 * ux - 4 * px;
    const b2y = ty - 7 * uy - 4 * py;
    arrowHeadPoints = `${tx.toFixed(1)},${ty.toFixed(1)} ${b1x.toFixed(1)},${b1y.toFixed(1)} ${b2x.toFixed(1)},${b2y.toFixed(1)}`;
  }

  const topArrowEl =
    arrowLen >= 10 ? (
      <g
        className="pointer-events-none select-none"
        opacity={topIndicator.facingFront ? 1 : 0.72}
      >
        <line
          x1={topIndicator.base.x}
          y1={topIndicator.base.y}
          x2={topIndicator.tip.x}
          y2={topIndicator.tip.y}
          stroke="#d97706"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeDasharray={topIndicator.facingFront ? undefined : '3 3'}
        />
        <polygon points={arrowHeadPoints} fill="#d97706" />
      </g>
    ) : null;

  const topBadgeEl = (
    <g
      className="pointer-events-none select-none"
      opacity={topIndicator.facingFront ? 1 : 0.92}
    >
      <rect
        x={bx - 26}
        y={by - 9}
        width={52}
        height={18}
        rx={9}
        fill={topIndicator.facingFront ? '#fef3c7' : '#f4f4f5'}
        fillOpacity={topIndicator.facingFront ? 1 : 0.92}
        stroke="#d97706"
        strokeWidth={1.3}
        strokeDasharray={topIndicator.facingFront ? undefined : '3 2'}
      />
      <text
        x={bx}
        y={by + 3.5}
        textAnchor="middle"
        fill="#78350f"
        className="text-[10px] font-mono font-bold"
      >
        TOP (U)
      </text>
    </g>
  );

  const endDrag = (target: SVGSVGElement) => {
    if (dragRef.current.pointerId !== null) {
      target.releasePointerCapture?.(dragRef.current.pointerId);
    }
    dragRef.current.active = false;
    dragRef.current.pointerId = null;
    setDragging(false);
  };

  return (
    <div className="flex flex-col items-center gap-1.5 select-none">
      <svg
        viewBox={`0 0 ${CUBE_VIEW_SIZE} ${CUBE_VIEW_SIZE}`}
        className={`w-[240px] h-[240px] sm:w-[260px] sm:h-[260px] rounded-lg border border-[var(--border)] bg-[var(--surface)]/70 outline-none focus-visible:ring-2 focus-visible:ring-[var(--left)] ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{ touchAction: 'none' }}
        role="img"
        tabIndex={0}
        aria-label="Interactive 3D Rubik's Cube. Drag or use arrow keys to spin. White U face is the top side for moves."
        onPointerDown={(e) => {
          dragRef.current = {
            active: true,
            pointerId: e.pointerId,
            lastX: e.clientX,
            lastY: e.clientY,
          };
          setDragging(true);
          e.currentTarget.setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.lastX;
          const dy = e.clientY - dragRef.current.lastY;
          dragRef.current.lastX = e.clientX;
          dragRef.current.lastY = e.clientY;
          setRotation((r) => spinCubeRotation(r, dx * DRAG_SENSITIVITY, dy * DRAG_SENSITIVITY));
        }}
        onPointerUp={(e) => endDrag(e.currentTarget)}
        onPointerCancel={(e) => endDrag(e.currentTarget)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            setRotation((r) => spinCubeRotation(r, -KEY_SPIN_RAD, 0));
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            setRotation((r) => spinCubeRotation(r, KEY_SPIN_RAD, 0));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setRotation((r) => spinCubeRotation(r, 0, -KEY_SPIN_RAD));
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            setRotation((r) => spinCubeRotation(r, 0, KEY_SPIN_RAD));
          } else if (e.key === 'Home' || e.key === '0' || e.key === 'r' || e.key === 'R') {
            e.preventDefault();
            setRotation(DEFAULT_CUBE_ROTATION);
          }
        }}
      >
        {!topIndicator.facingFront && topArrowEl}

        {quads.map((quad) => {
          if (quad.isInteriorCap) {
            return (
              <polygon
                key={quad.id}
                points={quad.plasticPoints}
                fill="#18181b"
                stroke="#09090b"
                strokeWidth={0.8}
                strokeLinejoin="round"
              />
            );
          }
          const isHighlighted =
            (isTurning && quad.face === activeTurn?.face) ||
            (!isTurning &&
              quad.face !== undefined &&
              quad.idx !== undefined &&
              Boolean(changedStickers?.has(`${quad.face}-${quad.idx}`)));

          return (
            <g key={quad.id}>
              <polygon
                points={quad.plasticPoints}
                fill="#18181b"
                stroke="#09090b"
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
              <polygon
                points={quad.stickerPoints}
                fill={quad.shadedColor}
                stroke={isHighlighted ? '#f59e0b' : '#09090b'}
                strokeWidth={isHighlighted ? 1.5 : 0.7}
                strokeLinejoin="round"
              />
              {quad.isCenter && quad.colorKey && (
                <text
                  x={quad.center2d.x}
                  y={quad.center2d.y + 3.5}
                  textAnchor="middle"
                  fill={FACE_TEXT_COLORS[quad.colorKey]}
                  className="text-[10px] font-mono font-bold pointer-events-none select-none"
                >
                  {quad.colorKey}
                </text>
              )}
            </g>
          );
        })}

        {topIndicator.facingFront && topArrowEl}
        {topBadgeEl}
      </svg>

      <div className="flex items-center justify-center gap-3 text-[11px] text-[var(--ink-muted)]">
        <span>Drag to spin · White (U) = Top</span>
        <button
          type="button"
          onClick={() => setRotation(DEFAULT_CUBE_ROTATION)}
          className="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--left)] text-[var(--ink)] font-medium transition-colors"
        >
          Reset view
        </button>
      </div>
    </div>
  );
}
