/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { FileCheck, ShieldCheck, Zap, Activity, Clock, Server, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { translations, Language } from '../lib/translations';
import { cn } from '../lib/utils';

interface SystemIntegrityProps {
  language: Language;
  logs: { id: string; action: string; timestamp: number; node: string }[];
}

export const SystemIntegrity: React.FC<SystemIntegrityProps> = ({ language, logs }) => {
  const t = translations[language];

  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-3">
            <FileCheck className="w-6 h-6 text-emerald-500" />
            {t.systemIntegrity}
          </h2>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
            {t.integrityRegistry} • Immutable Self-Healing Ledger
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-[#0d1117] border border-white/10 rounded-3xl overflow-hidden">
            <div className="p-6 border-b border-white/5 bg-white/5 flex items-center justify-between">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Registre de Réparations Automatisées</h3>
              <span className="text-[10px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">Real-time History</span>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-white/[0.02] border-b border-white/5">
                    <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Time</th>
                    <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Node</th>
                    <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Healed Event</th>
                    <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <AnimatePresence initial={false}>
                    {logs.map((log) => (
                      <motion.tr 
                        key={log.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="hover:bg-white/[0.02] transition-all group"
                      >
                        <td className="px-6 py-4">
                          <span className="text-[10px] font-mono text-slate-500">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Server className="w-3 h-3 text-slate-600" />
                            <span className="text-[11px] font-bold text-white uppercase tracking-tight">{log.node}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Zap className="w-3 h-3 text-emerald-500" />
                            <span className="text-[10px] font-medium text-slate-300 italic">"{log.action}"</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                            <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">REPAIRED</span>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                  {logs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-20 text-center opacity-30">
                         <div className="flex flex-col items-center gap-4">
                            <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                               Aucune réparation nécessaire. Le système est parfaitement intègre.
                            </p>
                         </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-6">
           <div className="bg-slate-900 border border-white/5 p-8 rounded-3xl relative overflow-hidden group">
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-500/10 blur-[80px] rounded-full group-hover:bg-emerald-500/20 transition-all" />
              
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Indice d'Intégrité Global</h3>
              <div className="flex items-end gap-2 mb-4">
                <span className="text-5xl font-black text-white italic tracking-tighter">100%</span>
                <span className="text-[10px] font-bold text-emerald-500 pb-2 mb-1">STABLE</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tous les services critiques sont validés par signature cryptographique. Aucune modification non autorisée détectée.
              </p>
           </div>

           <div className="bg-slate-900 border border-white/5 p-8 rounded-3xl">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Paramètres d'Auto-Guérison</h3>
              <div className="space-y-6">
                 {[
                   { label: "Check File Integrity", freq: "Every 5s", status: "Active" },
                   { label: "SSL Validation Scan", freq: "Every 1h", status: "Active" },
                   { label: "RPS Threshold Fix", freq: "Real-time", status: "Active" },
                   { label: "Docker Image Audit", freq: "On Pull", status: "Active" }
                 ].map((s, i) => (
                   <div key={i} className="flex justify-between items-center bg-white/5 p-3 rounded-2xl border border-white/5">
                      <div>
                        <p className="text-[10px] font-bold text-white">{s.label}</p>
                        <p className="text-[9px] text-slate-500 font-mono italic">{s.freq}</p>
                      </div>
                      <div className="w-8 h-4 bg-emerald-500/20 rounded-full flex items-center justify-end p-0.5 border border-emerald-500/30">
                        <div className="w-3 h-3 bg-emerald-500 rounded-full" />
                      </div>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
