/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Target, Zap, Activity, Info, AlertTriangle, ShieldAlert, Globe } from 'lucide-react';
import { motion } from 'motion/react';
import { HoneypotNode, cn } from '../lib/utils';
import { translations, Language } from '../lib/translations';

interface HoneypotManagerProps {
  language: Language;
  honeypots: HoneypotNode[];
  onDeploy: (type: HoneypotNode['targetType']) => void;
}

export const HoneypotManager: React.FC<HoneypotManagerProps> = ({ 
  language, 
  honeypots, 
  onDeploy 
}) => {
  const t = translations[language];

  const types: { type: HoneypotNode['targetType'], label: string, desc: string, icon: any }[] = [
    { type: 'database', label: 'DB Decoy', desc: 'Simulated PostgreSQL 15 Instance', icon: Activity },
    { type: 'ssh', label: 'SSH Trap', desc: 'Vulnerable Alpine SSH Interface', icon: Zap },
    { type: 'web', label: 'Web Lure', desc: 'Mock Nginx admin portal', icon: Globe },
    { type: 'ftp', label: 'FTP Bait', desc: 'Anonymous FTP with fake docs', icon: Info },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
            <Target className="w-5 h-5 text-amber-500" />
            {t.honeypots}
          </h2>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
            Active Threat Detection via Deception
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {types.map((item) => (
          <button 
            key={item.type}
            onClick={() => onDeploy(item.type)}
            className="group relative bg-[#0d1117] border border-white/10 rounded-2xl p-6 text-left hover:border-amber-500/50 transition-all overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
               <item.icon className="w-16 h-16 text-amber-500" />
            </div>
            <h3 className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-1">{item.label}</h3>
            <p className="text-xs text-slate-400 font-medium mb-4">{item.desc}</p>
            <div className="flex items-center gap-2 text-[9px] font-black text-white uppercase tracking-tighter bg-white/5 px-2 py-1.5 rounded-lg w-fit group-hover:bg-amber-500 group-hover:text-amber-950 transition-colors">
              <Zap className="w-3 h-3" />
              {t.honeypotDeploy}
            </div>
          </button>
        ))}
      </div>

      <div className="bg-[#0d1117] border border-white/10 rounded-3xl p-8">
        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 border-b border-white/5 pb-4">Actifs Threat Catchers</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {honeypots.map((pot) => (
            <motion.div 
              key={pot.id}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white/5 border border-white/5 rounded-2xl p-5 hover:border-amber-500/30 transition-all relative group"
            >
              {pot.status === 'compromised' && (
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-red-600 rounded-full flex items-center justify-center shadow-lg shadow-red-600/20 z-10">
                   <AlertTriangle className="w-4 h-4 text-white animate-pulse" />
                </div>
              )}
              
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h4 className="text-[11px] font-black text-white uppercase tracking-[0.15em]">{pot.name}</h4>
                  <p className="text-[9px] text-slate-500 font-mono mt-0.5">{pot.location}</p>
                </div>
                <span className={cn(
                  "text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest",
                  pot.status === 'active' ? "bg-emerald-500/10 text-emerald-500" :
                  pot.status === 'compromised' ? "bg-red-500/10 text-red-500" :
                  "bg-slate-500/10 text-slate-500"
                )}>
                  {pot.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-black/20 rounded-xl">
                   <span className="text-[8px] text-slate-500 font-bold uppercase block mb-1">Attacks Lured</span>
                   <div className="flex items-center gap-2">
                     <ShieldAlert className={cn("w-3 h-3", pot.activeAttacks > 0 ? "text-amber-500 animate-pulse" : "text-slate-600")} />
                     <span className="text-sm font-black text-white font-mono">{pot.activeAttacks}</span>
                   </div>
                </div>
                <div className="p-3 bg-black/20 rounded-xl">
                   <span className="text-[8px] text-slate-500 font-bold uppercase block mb-1">Total Catches</span>
                   <div className="flex items-center gap-2 text-emerald-500">
                     <Target className="w-3 h-3" />
                     <span className="text-sm font-black text-white font-mono">{pot.totalCatches}</span>
                   </div>
                </div>
              </div>

              {pot.status === 'compromised' && (
                <div className="mt-4 p-2 bg-red-600/10 border border-red-500/20 rounded text-[9px] font-bold text-red-500 text-center animate-pulse">
                   BREACH SIMULATED - ANALYZING ATTACKER TOOLS
                </div>
              )}
            </motion.div>
          ))}
          
          {honeypots.length === 0 && (
            <div className="col-span-full py-12 text-center border-2 border-dashed border-white/5 rounded-3xl opacity-20">
               <Target className="w-8 h-8 mx-auto mb-2 text-slate-600" />
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Aucun neurone miroir déployé</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
