export type SomaGrid = Array<Array<Array<string | null>>>;

export interface SomaIsoViewProps {
  /** grid[z][y][x] = piece id or null */
  grid: SomaGrid;
  pieceColors: Record<string, string>;
  activeColor?: string;
  canPlaceAt: (x: number, y: number, z: number) => boolean;
  onCellClick: (x: number, y: number, z: number, cell: string | null) => void;
  lastCells?: Set<string>;
}

const S = 24;
const CENTER_X = 190;
const TOP_Y = 52;
const LAYER_GAP = 102;

/** Isometric projection of a layer coordinate: x goes right-down, y left-down. */
export function somaProject(x: number, y: number): { px: number; py: number } {
  return { px: (x - y) * S, py: (x + y) * (S / 2) };
}

function shade(hex: string, factor: number): string {
  const n = Number.parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((n & 255) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Exploded isometric view of the 3×3×3 Soma board. Every layer is drawn as a
 * 3D slab, stacked with a gap so interior cells stay visible and clickable.
 */
export function SomaIsoView({
  grid,
  pieceColors,
  activeColor,
  canPlaceAt,
  onCellClick,
  lastCells = new Set(),
}: SomaIsoViewProps) {
  const cells: Array<{ x: number; y: number }> = [];
  for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) cells.push({ x, y });
  cells.sort((a, b) => a.x + a.y - (b.x + b.y) || a.x - b.x);

  return (
    <svg
      viewBox="0 0 380 350"
      className="w-full max-w-[420px] mx-auto select-none"
      role="group"
      aria-label="3D Soma cube board, exploded into three layers"
    >
      {[0, 1, 2].map((z) => {
        const offsetY = TOP_Y + (2 - z) * LAYER_GAP;
        return (
          <g key={z} transform={`translate(${CENTER_X}, ${offsetY})`}>
            <text x={-172} y={14} className="fill-[var(--ink-muted)] text-[10px] font-mono">
              {z === 2 ? 'Layer 3 (top)' : z === 1 ? 'Layer 2 (middle)' : 'Layer 1 (bottom)'}
            </text>
            {cells.map(({ x, y }) => {
              const cell = grid[z][y][x];
              const { px, py } = somaProject(x, y);
              const color = cell ? pieceColors[cell] : undefined;
              const placeable = !cell && canPlaceAt(x, y, z);
              const isLast = lastCells.has(`${x}-${y}-${z}`);

              const top = `${px},${py - S / 2} ${px + S},${py} ${px},${py + S / 2} ${px - S},${py}`;
              const left = `${px - S},${py} ${px},${py + S / 2} ${px},${py + S / 2 + S} ${px - S},${py + S}`;
              const right = `${px},${py + S / 2} ${px + S},${py} ${px + S},${py + S} ${px},${py + S / 2 + S}`;

              const label = cell
                ? `Remove Soma piece ${cell}`
                : placeable
                  ? `Place the selected piece at column ${x + 1}, row ${y + 1}, layer ${z + 1}`
                  : `Empty slot at column ${x + 1}, row ${y + 1}, layer ${z + 1}`;

              return (
                <g
                  key={`${x}-${y}-${z}`}
                  role="button"
                  tabIndex={cell || placeable ? 0 : -1}
                  aria-label={label}
                  onClick={() => onCellClick(x, y, z, cell)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onCellClick(x, y, z, cell);
                    }
                  }}
                  className={cell || placeable ? 'cursor-pointer' : 'cursor-default'}
                >
                  <title>{label}</title>
                  {cell && color ? (
                    <>
                      <polygon points={left} fill={shade(color, 0.68)} stroke="#00000033" strokeWidth={1} />
                      <polygon points={right} fill={shade(color, 0.84)} stroke="#00000033" strokeWidth={1} />
                      <polygon
                        points={top}
                        fill={color}
                        stroke={isLast ? '#f59e0b' : '#00000033'}
                        strokeWidth={isLast ? 2.5 : 1}
                      />
                    </>
                  ) : (
                    <>
                      <polygon
                        points={left}
                        fill="var(--surface-alt)"
                        opacity={0.45}
                        stroke="var(--border)"
                        strokeWidth={0.7}
                      />
                      <polygon
                        points={right}
                        fill="var(--surface-alt)"
                        opacity={0.3}
                        stroke="var(--border)"
                        strokeWidth={0.7}
                      />
                      <polygon
                        points={top}
                        fill={placeable ? (activeColor ?? 'var(--left)') : 'var(--surface)'}
                        fillOpacity={placeable ? 0.35 : 0.7}
                        stroke={placeable ? (activeColor ?? 'var(--left)') : 'var(--border)'}
                        strokeWidth={placeable ? 1.6 : 0.8}
                        strokeDasharray={placeable ? undefined : '3 3'}
                      />
                      {placeable && (
                        <text
                          x={px}
                          y={py + 4}
                          textAnchor="middle"
                          className="fill-[var(--ink)] text-[13px] font-bold pointer-events-none"
                        >
                          +
                        </text>
                      )}
                    </>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
