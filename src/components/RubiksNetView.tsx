import {
  ActiveCubeTurn,
  CubeState,
  FACE_COLORS,
  FACE_TEXT_COLORS,
  FaceKey,
  getNetStickerShift,
} from './rubiksCube';

export interface RubiksNetViewProps {
  cube: CubeState;
  activeTurn?: ActiveCubeTurn | null;
  changedStickers?: Set<string>;
}

/**
 * Unfolded 2D cross net (`U` on top; `L F R B` middle band; `D` bottom) with a
 * persistent `TOP (U)` badge, face center labels, rotating active face grid,
 * and sliding adjacent edge-band stickers synchronized with the 3D turns.
 */
export function RubiksNetView({
  cube,
  activeTurn = null,
  changedStickers,
}: RubiksNetViewProps) {
  const isTurning = Boolean(activeTurn && activeTurn.progress > 0 && activeTurn.progress < 1);

  const renderFace = (fk: FaceKey) => {
    const faceTurning = isTurning && activeTurn?.face === fk;
    const faceDeg = faceTurning
      ? activeTurn!.progress * activeTurn!.quarterTurns * 90
      : 0;

    return (
      <div
        key={fk}
        className={`relative grid grid-cols-3 gap-0.5 p-1 bg-zinc-900 rounded overflow-visible ${
          faceTurning ? 'ring-2 ring-amber-400' : ''
        }`}
        style={{
          transform: faceTurning ? `rotate(${faceDeg}deg)` : undefined,
          zIndex: faceTurning ? 10 : undefined,
        }}
      >
        {cube[fk].map((col, idx) => {
          const shift = getNetStickerShift(fk, idx, activeTurn);
          const pop =
            !isTurning && Boolean(changedStickers?.has(`${fk}-${idx}`))
              ? 'animate-ww-cube-turn'
              : '';

          return (
            <div
              key={idx}
              className={`relative w-6 h-6 rounded-sm border border-black/30 flex items-center justify-center ${pop} ${
                shift.active ? 'ring-2 ring-amber-400/90' : ''
              }`}
              style={{
                backgroundColor: FACE_COLORS[col],
                transform: shift.active ? `translate(${shift.x}px, ${shift.y}px)` : undefined,
                zIndex: shift.active ? 5 : undefined,
              }}
            >
              {idx === 4 && (
                <span
                  className="text-[10px] font-mono font-bold leading-none select-none pointer-events-none"
                  style={{ color: FACE_TEXT_COLORS[col] }}
                >
                  {col}
                </span>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div
      className="flex flex-col items-center gap-1.5 overflow-x-auto overflow-y-visible px-2 py-1 select-none"
      role="img"
      aria-label="Unfolded 2D Rubik's Cube net with U (white) marked as Top"
    >
      <div className="grid grid-cols-4 gap-1.5 items-end overflow-visible">
        <div />
        <div className="flex justify-center">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wide bg-amber-100 text-amber-900 border border-amber-400 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-700">
            ▲ TOP (U)
          </span>
        </div>
        <div />
        <div />
      </div>

      <div className="grid grid-cols-4 gap-1.5 overflow-visible">
        <div />
        {renderFace('U')}
        <div />
        <div />
      </div>

      <div className="grid grid-cols-4 gap-1.5 overflow-visible">
        {(['L', 'F', 'R', 'B'] as FaceKey[]).map((fk) => renderFace(fk))}
      </div>

      <div className="grid grid-cols-4 gap-1.5 overflow-visible">
        <div />
        {renderFace('D')}
        <div />
        <div />
      </div>
    </div>
  );
}
