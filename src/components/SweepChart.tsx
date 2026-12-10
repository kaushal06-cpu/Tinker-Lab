import React from 'react';
import { TrendingUp } from 'lucide-react';
import type { SimVarTuple } from '../types/sim';
import { f } from '../utils/canvasHelpers';

export interface SweepChartData {
  kVar: string;
  label: string;
  min: number;
  max: number;
  unit: string;
  pts: Array<{ x: number; y: number }>;
  yMin: number;
  yMax: number;
  curX: number;
  curY: number;
}

interface SweepChartProps {
  sweepData: SweepChartData;
  mainLabel: string;
  mainUnit: string;
  vars: SimVarTuple[];
  onChangeSweepKey: (key: string) => void;
}

export const SweepChart: React.FC<SweepChartProps> = ({
  sweepData,
  mainLabel,
  mainUnit,
  vars,
  onChangeSweepKey,
}) => {
  const padL = 56;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const W = 540 - padL - padR;
  const H = 164 - padT - padB;
  const ySpan = sweepData.yMax - sweepData.yMin || 1;
  const xSpan = sweepData.max - sweepData.min || 1;
  const toX = (vx: number) => padL + ((vx - sweepData.min) / xSpan) * W;
  const toY = (vy: number) => padT + H - ((vy - sweepData.yMin) / ySpan) * H;
  const pathD = sweepData.pts
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${toX(pt.x).toFixed(1)},${toY(pt.y).toFixed(1)}`)
    .join(' ');
  const areaD = `${pathD} L${toX(sweepData.max).toFixed(1)},${(padT + H).toFixed(1)} L${toX(
    sweepData.min
  ).toFixed(1)},${(padT + H).toFixed(1)} Z`;
  const cx = toX(sweepData.curX);
  const cy = toY(sweepData.curY);

  return (
    <figure
      className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-4 space-y-2.5"
      aria-label={`Parameter sensitivity curve for ${sweepData.label} versus ${mainLabel}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <figcaption>
          <h3 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[var(--ac)]" aria-hidden="true" />
            How Changing “{sweepData.label}” Affects “{mainLabel}”
          </h3>
          <p className="text-xs text-[var(--mu)] mt-0.5">
            Right now: {sweepData.label} ={' '}
            <strong className="text-[var(--ink)]">
              {sweepData.curX}
              {sweepData.unit ? ` ${sweepData.unit}` : ''}
            </strong>{' '}
            → {mainLabel} ={' '}
            <strong className="text-[var(--ac)]">
              {f(sweepData.curY, 2)}
              {mainUnit ? ` ${mainUnit}` : ''}
            </strong>
          </p>
        </figcaption>
        {vars.length > 1 && (
          <select
            value={sweepData.kVar}
            onChange={(e) => onChangeSweepKey(e.target.value)}
            aria-label="Choose swept variable"
            className="px-2.5 py-1 text-xs font-medium rounded-md border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)]"
          >
            {vars.map(([kVar, lbl]) => (
              <option key={kVar} value={kVar}>
                Sweep {lbl}
              </option>
            ))}
          </select>
        )}
      </div>
      <svg
        viewBox="0 0 540 164"
        role="img"
        aria-label={`Curve showing ${mainLabel} from ${f(sweepData.yMin, 1)} to ${f(
          sweepData.yMax,
          1
        )} across ${sweepData.label}`}
        className="w-full h-40 bg-[var(--bg)] rounded-lg border border-[var(--ln)]"
      >
        <line
          x1={padL}
          y1={padT + H / 2}
          x2={padL + W}
          y2={padT + H / 2}
          stroke="var(--gr)"
          strokeDasharray="4 4"
          strokeWidth="1"
        />
        <line
          x1={padL + W / 2}
          y1={padT}
          x2={padL + W / 2}
          y2={padT + H}
          stroke="var(--gr)"
          strokeDasharray="4 4"
          strokeWidth="1"
        />
        <line x1={padL} y1={padT} x2={padL} y2={padT + H} stroke="var(--ln)" strokeWidth="1.5" />
        <line x1={padL} y1={padT + H} x2={padL + W} y2={padT + H} stroke="var(--ln)" strokeWidth="1.5" />
        <path d={areaD} fill="var(--ac)" fillOpacity="0.12" />
        <text x={padL - 6} y={padT + 8} textAnchor="end" fontSize="10" fontWeight="600" fill="var(--mu)">
          {f(sweepData.yMax, 1)}
        </text>
        <text x={padL - 6} y={padT + H / 2 + 3} textAnchor="end" fontSize="9.5" fill="var(--mu)">
          {f((sweepData.yMin + sweepData.yMax) / 2, 1)}
        </text>
        <text x={padL - 6} y={padT + H} textAnchor="end" fontSize="10" fontWeight="600" fill="var(--mu)">
          {f(sweepData.yMin, 1)}
        </text>
        <text x={padL} y={padT + H + 15} textAnchor="start" fontSize="10" fill="var(--mu)">
          {sweepData.min}
          {sweepData.unit ? ` ${sweepData.unit}` : ''}
        </text>
        <text x={padL + W / 2} y={padT + H + 15} textAnchor="middle" fontSize="9.5" fill="var(--mu)">
          {f((sweepData.min + sweepData.max) / 2, 1)}
        </text>
        <text x={padL + W} y={padT + H + 15} textAnchor="end" fontSize="10" fill="var(--mu)">
          {sweepData.max}
          {sweepData.unit ? ` ${sweepData.unit}` : ''}
        </text>
        <text x={padL + W / 2} y={padT + H + 28} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--ink)">
          {sweepData.label} →
        </text>
        <path d={pathD} fill="none" stroke="var(--ac)" strokeWidth="2.8" strokeLinecap="round" />
        <line
          x1={cx}
          y1={padT + H}
          x2={cx}
          y2={cy}
          stroke="var(--am)"
          strokeDasharray="3 3"
          strokeWidth="1.5"
        />
        <circle cx={cx} cy={cy} r="5.5" fill="var(--am)" stroke="var(--sf)" strokeWidth="2" />
        <text
          x={Math.min(padL + W - 40, Math.max(padL + 32, cx))}
          y={Math.max(padT + 10, cy - 10)}
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="var(--am)"
        >
          Now: {f(sweepData.curY, 1)}
        </text>
      </svg>
    </figure>
  );
};
