import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { ChannelRevenue } from '../types';

interface RevenueDonutProps {
  channels: ChannelRevenue[];
  onSelectChannel?: (channel: ChannelRevenue['channel']) => void;
}

export const RevenueDonut: React.FC<RevenueDonutProps> = ({ channels, onSelectChannel }) => {
  const [hovered, setHovered] = useState<string | null>(null);
  const total = channels.reduce((s, c) => s + c.amount, 0);

  const size = 190;
  const stroke = 24;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;
  const segments = channels.map((c) => {
    const fraction = total > 0 ? c.amount / total : 0;
    const dash = Math.max(0, fraction * circumference - 4);
    const offset = -cumulative * circumference;
    cumulative += fraction;
    return { ...c, dash, offset, fraction };
  });

  const activeSeg = segments.find((s) => s.channel === hovered);

  return (
    <div className="rounded-2xl bg-[#111C19] border border-[rgba(94,234,212,0.16)] p-5 flex flex-col justify-between shadow-2xl shadow-black/40">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-[#E6F4F1]">Top Revenue Channels</h2>
        <button
          onClick={() => onSelectChannel?.('Direct')}
          className="p-1.5 rounded-lg bg-[#172622] text-[#9BB5AE] hover:text-[#E6F4F1] border border-[rgba(94,234,212,0.14)]"
          title="Filter top channel"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="my-4 flex items-center justify-center relative">
        <svg width={size} height={size} className="-rotate-90">
          {segments.map((seg) => {
            const isHov = hovered === seg.channel;
            return (
              <circle
                key={seg.channel}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={seg.color}
                strokeWidth={isHov ? stroke + 5 : stroke}
                strokeDasharray={`${seg.dash} ${circumference}`}
                strokeDashoffset={seg.offset}
                strokeLinecap="butt"
                className="transition-all duration-200 cursor-pointer"
                onMouseEnter={() => setHovered(seg.channel)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => onSelectChannel?.(seg.channel)}
              />
            );
          })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-lg font-bold text-[#E6F4F1] font-mono">
            $
            {(activeSeg ? activeSeg.amount : total).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </span>
          <span className="text-[11px] text-[#9BB5AE]">
            {activeSeg ? `${activeSeg.channel} (${Math.round(activeSeg.fraction * 100)}%)` : 'All Channels'}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-[#9BB5AE]">
        {channels.map((c) => (
          <button
            key={c.channel}
            onMouseEnter={() => setHovered(c.channel)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onSelectChannel?.(c.channel)}
            className="inline-flex items-center gap-1.5 hover:text-[#E6F4F1] transition-colors"
          >
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.color }} />
            <span>{c.channel}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
