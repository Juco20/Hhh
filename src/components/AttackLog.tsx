/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { ShieldAlert, MapPin, Terminal, TrendingUp, Activity } from 'lucide-react';
import { translations, Language } from '../lib/translations';
import { AttackInfo, cn } from '../lib/utils';

interface AttackLogProps {
  attacks: AttackInfo[];
  onBlock: (id: string) => void;
  language?: Language;
}

export const AttackLog: React.FC<AttackLogProps> = ({ attacks, onBlock, language = 'fr' }) => {
  const t = translations[language];
  // Aggregate attacks over the last 10 minutes (buckets of 1 minute)
  const chartData = React.useMemo(() => {
    const now = Date.now();
    const buckets = Array.from({ length: 12 }, (_, i) => {
      const time = now - (11 - i) * 60000;
      return {
        timeLabel: new Date(time).toLocaleTimeString([], { minute: '2-digit', second: '2-digit' }),
        count: attacks.filter(a => {
          const diff = Math.abs(a.timestamp - time);
          return diff < 30000; // within 30 seconds of bucket center
        }).length,
        timestamp: time
      };
    });
    return buckets;
  }, [attacks]);

  return (
    <div className="bg-white dark:bg-[#0d1117] flex flex-col h-full font-mono overflow-hidden transition-colors">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          <span className="text-[10px] font-bold uppercase tracking-widest dark:text-white">{t.attackLog}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 bg-red-500/10 dark:bg-red-500/20 text-red-600 dark:text-red-400 text-[9px] rounded border border-red-500/30 font-bold">
            {attacks.filter(a => a.status === 'active').length} ACTIVE
          </span>
        </div>
      </div>

      {/* Attack Trend Chart Area */}
      <div className="p-4 border-b border-slate-100 dark:border-white/5 bg-gradient-to-b from-slate-50 to-transparent dark:from-white/[0.02] dark:to-transparent">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-3 h-3 text-red-500" />
            <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Intrusion Velocity (Last 10m)</span>
          </div>
          <div className="flex items-center gap-4 text-[8px] font-mono">
            <span className="flex items-center gap-1 text-slate-400 dark:text-slate-500">
              <Activity className="w-2 h-2" /> Peak: {Math.max(...chartData.map(d => d.count))} ops
            </span>
          </div>
        </div>
        
        <div className="h-24 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="attackGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="timeLabel" 
                hide 
              />
              <YAxis hide domain={[0, 'dataMax + 2']} />
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white dark:bg-[#0b0c0f] border border-slate-200 dark:border-white/10 p-2 rounded shadow-xl">
                        <p className="text-[8px] text-slate-400 mb-1 font-mono">{payload[0].payload.timeLabel}</p>
                        <p className="text-[10px] font-bold text-red-600 dark:text-red-500 font-mono italic">
                          {payload[0].value} INCIDENTS
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area 
                type="monotone" 
                dataKey="count" 
                stroke="#ef4444" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#attackGradient)" 
                animationDuration={1500}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide text-[11px]">
        <AnimatePresence initial={false}>
          {attacks.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full opacity-30 text-slate-400 dark:text-slate-500">
              <ShieldAlert className="w-8 h-8 mb-2" />
              <p className="text-[9px] uppercase tracking-widest font-bold">No threats detected</p>
            </div>
          ) : (
            attacks.map((attack) => (
              <motion.div
                key={attack.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={cn(
                  "opacity-90 transition-all border-l-2 p-3 bg-slate-50 dark:bg-white/5 rounded-r shadow-sm",
                  attack.severity === 'critical' ? 'border-red-500' : 'border-amber-500'
                )}
              >
                <div className="flex justify-between items-center text-[9px] text-slate-400 dark:text-slate-600 mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">[{new Date(attack.timestamp).toLocaleTimeString()}]</span>
                    <span className={cn(
                      "font-bold uppercase",
                      attack.severity === 'critical' ? 'text-red-600 dark:text-red-500' : 'text-amber-600 dark:text-amber-500'
                    )}>
                      {attack.severity}
                    </span>
                  </div>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-2 h-2" />
                    {attack.city && attack.country ? `${attack.city}, ${attack.country}` : attack.location}
                  </span>
                </div>
                
                <div className="leading-tight mb-2 text-slate-700 dark:text-slate-200">
                  <span className="text-slate-900 dark:text-white font-bold">[{attack.type}]</span> Detected on <span className="text-cyan-600 dark:text-cyan-400 font-bold">Port {attack.port}</span>. Origin: <span className="text-slate-800 dark:text-slate-300 font-mono underline underline-offset-2">{attack.sourceIp}</span>.
                </div>

                <div className="flex items-center justify-between">
                   <div className={cn(
                    "text-[9px] font-bold uppercase py-0.5 px-2 rounded",
                    attack.status === 'active' ? 'bg-red-500/10 text-red-600 animate-pulse' : 'bg-emerald-500/10 text-emerald-600'
                  )}>
                    {attack.status}
                  </div>
                  
                  {attack.status === 'active' && (
                    <button 
                      onClick={() => onBlock(attack.id)}
                      className="text-[9px] bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg font-bold uppercase transition-all active:scale-95 shadow-lg shadow-red-500/10 pointer-events-auto"
                    >
                      Firewall Block
                    </button>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
