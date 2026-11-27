/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';

interface MetricsChartProps {
  data: any[];
  dataKey: string;
  color: string;
  title: string;
  unit?: string;
  variant?: 'area' | 'line';
}

export const MetricsChart: React.FC<MetricsChartProps> = ({
  data,
  dataKey,
  color,
  title,
  unit = '%',
  variant = 'area',
}) => {
  return (
    <div className="h-48 w-full bg-white dark:bg-[#0d1117]/50 border border-slate-200 dark:border-white/5 rounded-xl p-4 flex flex-col font-mono group hover:border-slate-300 dark:hover:border-white/10 transition-colors shadow-sm">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-[9px] uppercase tracking-[0.2em] text-slate-500 font-bold">
          {title}
        </h3>
        <span className="text-[8px] text-slate-400 dark:text-slate-600 font-bold tabular-nums">DATA_PKT_STREAM</span>
      </div>
      <div className="flex-1 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {variant === 'area' ? (
            <AreaChart data={data}>
              <defs>
                <linearGradient id={`gradient-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.1} vertical={false} />
              <XAxis hide dataKey="time" />
              <YAxis hide domain={[0, 'auto']} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(15, 23, 42, 0.9)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  fontSize: '10px',
                  fontFamily: 'monospace',
                  color: '#fff',
                  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                  backdropFilter: 'blur(4px)'
                }}
                itemStyle={{ color }}
              />
              <Area
                type="monotone"
                dataKey={dataKey}
                stroke={color}
                fillOpacity={1}
                fill={`url(#gradient-${dataKey})`}
                isAnimationActive={false}
                strokeWidth={2}
              />
            </AreaChart>
          ) : (
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.1} vertical={false} />
              <XAxis hide dataKey="time" />
              <YAxis hide domain={[0, 'auto']} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(15, 23, 42, 0.9)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  fontSize: '10px',
                  fontFamily: 'monospace',
                  color: '#fff',
                  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                  backdropFilter: 'blur(4px)'
                }}
                itemStyle={{ color }}
              />
              <Line
                type="monotone"
                dataKey={dataKey}
                stroke={color}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};
