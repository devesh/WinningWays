import { Thermograph } from '../math/cgt';

export function ThermographSvg({
  thermo,
  title,
  height = 210,
}: {
  thermo: Thermograph;
  title?: string;
  height?: number;
}) {
  const width = 340;
  const padL = 36;
  const padR = 20;
  const padT = 22;
  const padB = 34;

  const allVals = [
    ...thermo.leftWall.map((p) => p.v),
    ...thermo.rightWall.map((p) => p.v),
    thermo.mast,
    0,
  ];
  const minV = Math.floor(Math.min(...allVals) - 0.5);
  const maxV = Math.ceil(Math.max(...allVals) + 0.5);
  const spanV = Math.max(2, maxV - minV);
  const maxT = Math.max(2, thermo.maxT);

  // Winning Ways convention: positive (+) on the LEFT, negative (-) on the RIGHT
  const xForVal = (v: number) =>
    padL + ((maxV - v) / spanV) * (width - padL - padR);
  const yForT = (t: number) =>
    height - padB - (t / maxT) * (height - padT - padB);

  const toPoints = (pts: { t: number; v: number }[]) =>
    pts.map((p) => `${xForVal(p.v).toFixed(1)},${yForT(p.t).toFixed(1)}`).join(' ');

  const ticksV: number[] = [];
  const step = spanV > 8 ? 2 : 1;
  for (let v = minV; v <= maxV; v += step) ticksV.push(v);

  const ticksT: number[] = [];
  const tStep = maxT > 6 ? 2 : 1;
  for (let t = 0; t <= maxT; t += tStep) ticksT.push(t);

  return (
    <div className="panel-subtle p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs">
        <span className="font-semibold text-[var(--ink)]">
          {title ? `Thermograph: ${title}` : 'Thermograph'}
        </span>
        <div className="flex items-center gap-3 font-mono">
          <span>
            m(G) = <strong>{Number(thermo.mean.toFixed(3))}</strong>
          </span>
          <span>
            t(G) = <strong className="text-amber-600 dark:text-amber-400">{Number(thermo.temperature.toFixed(3))}</strong>
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Game thermograph"
      >
        {/* Grid lines */}
        {ticksT.map((t) => (
          <g key={`t-${t}`}>
            <line
              x1={padL}
              y1={yForT(t)}
              x2={width - padR}
              y2={yForT(t)}
              stroke="var(--border)"
              strokeDasharray={t === 0 ? undefined : '3 3'}
              strokeWidth={t === 0 ? 1.5 : 1}
            />
            <text
              x={padL - 6}
              y={yForT(t) + 3}
              textAnchor="end"
              className="fill-[var(--ink-muted)] text-[10px] font-mono"
            >
              {t}
            </text>
          </g>
        ))}

        {ticksV.map((v) => (
          <g key={`v-${v}`}>
            <line
              x1={xForVal(v)}
              y1={padT}
              x2={xForVal(v)}
              y2={height - padB}
              stroke="var(--border)"
              strokeDasharray={v === 0 ? '4 2' : '2 4'}
              strokeWidth={v === 0 ? 1.4 : 0.8}
            />
            <text
              x={xForVal(v)}
              y={height - padB + 14}
              textAnchor="middle"
              className="fill-[var(--ink-muted)] text-[10px] font-mono"
            >
              {v > 0 ? `+${v}` : v}
            </text>
          </g>
        ))}

        {/* Axis legend labels (Winning Ways: + Left, - Right) */}
        <text x={padL} y={height - 4} className="fill-blue-600 dark:fill-blue-400 text-[9px] font-semibold">
          ← Left (+)
        </text>
        <text
          x={width - padR}
          y={height - 4}
          textAnchor="end"
          className="fill-red-600 dark:fill-red-400 text-[9px] font-semibold"
        >
          Right (−) →
        </text>
        <text x={8} y={padT + 4} className="fill-[var(--ink-muted)] text-[9px] font-mono">
          t
        </text>

        {/* Mast dashed guide */}
        <line
          x1={xForVal(thermo.mast)}
          y1={yForT(0)}
          x2={xForVal(thermo.mast)}
          y2={yForT(maxT)}
          stroke="var(--gold)"
          strokeDasharray="2 3"
          strokeWidth={1}
          opacity={0.7}
          style={{ transition: 'all 260ms ease-out' }}
        />

        {/* Left Wall (Blue) */}
        <polyline
          fill="none"
          stroke="var(--left)"
          strokeWidth={2.5}
          strokeLinejoin="round"
          points={toPoints(thermo.leftWall)}
          style={{ transition: 'all 260ms ease-out' }}
        />
        {/* Right Wall (Red) */}
        <polyline
          fill="none"
          stroke="var(--right)"
          strokeWidth={2.5}
          strokeLinejoin="round"
          points={toPoints(thermo.rightWall)}
          style={{ transition: 'all 260ms ease-out' }}
        />

        {/* Mast intersection dot */}
        <circle
          cx={xForVal(thermo.mast)}
          cy={yForT(thermo.temperature)}
          r={4}
          fill="var(--gold)"
          stroke="var(--surface)"
          strokeWidth={1.5}
          style={{ transition: 'cx 260ms ease-out, cy 260ms ease-out' }}
        />
      </svg>
    </div>
  );
}
