import React, { useState } from 'react';
import { MonthlyPoint } from '../types';

interface DealsRevenueChartProps {
  data: MonthlyPoint[];
}

export const DealsRevenueChart: React.FC<DealsRevenueChartProps> = ({ data }) => {
  const [hoverIdx, setHoverIdx] = useState<number>(3); // Default highlight August ($560)

  const width = 560;
  const height = 210;
  const padL = 34;
  const padR = 46;
  const padT = 22;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const revMin = 200;
  const revMax = 1000;
  const dealsMin = 2;
  const dealsMax = 8;

  const getX = (idx: number) =>
    padL + (data.length <= 1 ? plotW / 2 : (idx / (data.length - 1)) * plotW);

  const getRevY = (rev: number) =>
    padT + plotH - ((rev - revMin) / (revMax - revMin)) * plotH;

  const getDealsY = (deals: number) =>
    padT + plotH - ((deals - dealsMin) / (dealsMax - dealsMin)) * plotH;

  const buildSmoothPath = (pts: { x: number; y: number }[]) => {
    if (pts.length === 0) return '';
    return pts.reduce((acc, pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = pts[i - 1];
      const cx = (prev.x + pt.x) / 2;
      return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    }, '');
  };

  const revPts = data.map((d, i) => ({ x: getX(i), y: getRevY(d.revenue) }));
  const dealsPts = data.map((d, i) => ({ x: getX(i), y: getDealsY(d.deals) }));

  const revPath = buildSmoothPath(revPts);
  const dealsPath = buildSmoothPath(dealsPts);
  const revArea = `${revPath} L ${revPts[revPts.length - 1].x} ${padT + plotH} L ${revPts[0].x} ${padT + plotH} Z`;

  const activePoint = data[hoverIdx] || data[0];
  const activeX = getX(hoverIdx);
  const activeRevY = getRevY(activePoint.revenue);

  return (
    <div className="rounded-2xl bg-[#0F1815] border border-[rgba(94,234,212,0.12)] p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-[15px] font-semibold text-[#E6F4F1]">Deals & Revenue</h2>
        <div className="flex items-center gap-4 text-xs text-[#9BB5AE]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#22D3EE]" />
            Deals
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#6EE7B7]" />
            Revenue
          </span>
        </div>
      </div>

      <div className="relative w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-52 overflow-visible">
          <defs>
            <linearGradient id="revAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34D399" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#34D399" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="pillarGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines & Axis Labels */}
          {[
            { deal: '8', rev: '$1,000', y: padT },
            { deal: '6', rev: '$800', y: padT + plotH * 0.33 },
            { deal: '4', rev: '$400', y: padT + plotH * 0.66 },
            { deal: '2', rev: '$200', y: padT + plotH },
          ].map((g) => (
            <g key={g.deal}>
              <line
                x1={padL}
                y1={g.y}
                x2={width - padR}
                y2={g.y}
                stroke="rgba(155, 181, 174, 0.12)"
                strokeDasharray="3 4"
              />
              <text x={8} y={g.y + 4} fill="#6E8A82" fontSize="10" fontFamily="JetBrains Mono">
                {g.deal}
              </text>
              <text
                x={width - padR + 8}
                y={g.y + 4}
                fill="#6E8A82"
                fontSize="10"
                fontFamily="JetBrains Mono"
              >
                {g.rev}
              </text>
            </g>
          ))}

          {/* Active Highlight Pillar */}
          <rect
            x={activeX - 11}
            y={activeRevY}
            width={22}
            height={padT + plotH - activeRevY}
            rx={6}
            fill="url(#pillarGlow)"
          />

          {/* Area & Lines */}
          <path d={revArea} fill="url(#revAreaGrad)" />
          <path d={dealsPath} fill="none" stroke="#22D3EE" strokeWidth="2" strokeOpacity="0.85" />
          <path d={revPath} fill="none" stroke="#6EE7B7" strokeWidth="2.4" />

          {/* Active Tooltip Pill */}
          <g transform={`translate(${activeX}, ${Math.max(18, activeRevY - 22)})`}>
            <rect
              x={-26}
              y={-12}
              width={52}
              height={22}
              rx={11}
              fill="#22D3EE"
            />
            <text
              x={0}
              y={3}
              textAnchor="middle"
              fill="#05211B"
              fontSize="11"
              fontWeight="700"
              fontFamily="JetBrains Mono"
            >
              ${activePoint.revenue}
            </text>
          </g>

          {/* Active Dot */}
          <circle
            cx={activeX}
            cy={activeRevY}
            r={5}
            fill="#E6F4F1"
            stroke="#22D3EE"
            strokeWidth={2.5}
          />

          {/* Month Labels + Hover Targets */}
          {data.map((d, i) => {
            const x = getX(i);
            return (
              <g key={d.month}>
                <text
                  x={x}
                  y={height - 6}
                  textAnchor="middle"
                  fill={i === hoverIdx ? '#E6F4F1' : '#6E8A82'}
                  fontSize="11"
                  fontWeight={i === hoverIdx ? '600' : '400'}
                >
                  {d.month}
                </text>
                <rect
                  x={x - 32}
                  y={padT}
                  width={64}
                  height={plotH + 20}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoverIdx(i)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
