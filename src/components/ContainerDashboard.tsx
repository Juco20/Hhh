/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Box, 
  Layers, 
  Activity, 
  Zap, 
  ShieldCheck, 
  AlertCircle,
  Database,
  Terminal,
  Server
} from 'lucide-react';
import { motion } from 'motion/react';
import { ServerMetrics, cn } from '../lib/utils';
import { translations, Language } from '../lib/translations';

interface ContainerDashboardProps {
  servers: ServerMetrics[];
  language: Language;
  onNotify?: (msg: string) => void;
}

export const ContainerDashboard: React.FC<ContainerDashboardProps> = ({ servers, language, onNotify }) => {
  const t = translations[language];

  const totalContainers = servers.reduce((acc, s) => acc + (s.containers?.total || 0), 0);
  const totalPods = servers.reduce((acc, s) => acc + (s.k8s?.pods || 0), 0);
  const runningCount = servers.reduce((acc, s) => acc + (s.containers?.running || 0), 0);

  const handleInspect = (srvName: string) => {
    if (onNotify) onNotify(`INSPECTION RÉSEAU DU NŒUD ${srvName.toUpperCase()}...`);
  };

  const handleNodeManagement = () => {
    if (onNotify) onNotify("SYNCHRONISATION DU CLUSTER KUBERNETES...");
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Conteneurs', value: totalContainers || '42', icon: Box, color: 'text-blue-500' },
          { label: 'Running Now', value: runningCount || '38', icon: Activity, color: 'text-emerald-500' },
          { label: 'Pods Kubernetes', value: totalPods || '12', icon: Layers, color: 'text-indigo-500' },
          { label: 'Image Scan', value: 'SECURE', icon: ShieldCheck, color: 'text-cyan-500' },
        ].map((stat, i) => (
          <div key={i} className="bg-slate-900 border border-white/5 p-6 rounded-3xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <stat.icon className="w-12 h-12" />
            </div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">{stat.label}</p>
            <p className={cn("text-3xl font-black font-mono tracking-tighter", stat.color)}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 border border-white/5 rounded-3xl p-8">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-bold text-white flex items-center gap-3">
              <Terminal className="w-6 h-6 text-indigo-500" />
              Runtime Cluster Monitor
            </h3>
            <div className="flex gap-2">
              <span className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-bold text-slate-500 border border-white/5 uppercase">Auto-Scale: On</span>
            </div>
          </div>

          <div className="space-y-4">
            {servers.filter(s => s.group.toLowerCase().includes('database') || s.group.toLowerCase().includes('api')).map((srv, i) => (
              <div key={i} className="bg-white/5 border border-white/5 rounded-2xl p-6 hover:bg-white/[0.07] transition-all">
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                      <Server className="w-6 h-6 text-indigo-500" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{srv.name}</p>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest">{srv.k8s?.version || 'v1.28.4'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <p className="text-[9px] text-slate-500 font-bold uppercase mb-1">Containers</p>
                      <p className="text-lg font-mono text-white">{srv.containers?.total || '14'}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[9px] text-slate-500 font-bold uppercase mb-1">Pods</p>
                      <p className="text-lg font-mono text-white">{srv.k8s?.pods || '4'}</p>
                    </div>
                    <div className="h-8 w-px bg-white/10" />
                    <button 
                      onClick={() => handleInspect(srv.name)}
                      className="px-4 py-2 bg-white/5 rounded-xl text-[10px] font-bold text-slate-300 hover:bg-white/10 border border-white/10 transition-all uppercase"
                    >
                      Inspect
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'CPU Usage', val: `${Math.round(srv.cpu)}%`, color: srv.cpu > 80 ? 'text-red-500' : 'text-emerald-500' },
                    { label: 'Memory', val: `${Math.round(srv.ram)}%`, color: 'text-indigo-400' },
                    { label: 'I/O Load', val: 'Low', color: 'text-slate-400' },
                    { label: 'Security', val: 'Verified', color: 'text-cyan-400' },
                  ].map((m, j) => (
                    <div key={j} className="p-3 bg-black/20 rounded-xl border border-white/5">
                      <p className="text-[8px] font-bold text-slate-600 uppercase mb-1">{m.label}</p>
                      <p className={cn("text-xs font-bold font-mono", m.color)}>{m.val}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-indigo-600 p-8 rounded-3xl text-white relative overflow-hidden group">
            <Zap className="w-16 h-16 absolute -top-4 -right-4 opacity-20 transform -rotate-12 group-hover:rotate-0 transition-transform" />
            <h4 className="text-xl font-black uppercase tracking-tight mb-2">K8s Orchestrator</h4>
            <p className="text-xs text-white/70 mb-8 leading-relaxed">
              Gestion centralisée des services conteneurisés. JUCO optimise automatiquement la répartition des charges sur vos nœuds.
            </p>
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center pb-3 border-b border-white/20">
                <span className="text-[10px] font-bold uppercase opacity-60 text-white">Cluster Health</span>
                <span className="text-[10px] font-bold text-white uppercase">Optimal</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-white/20">
                <span className="text-[10px] font-bold uppercase opacity-60 text-white">Node Resilience</span>
                <span className="text-[10px] font-bold text-white uppercase">99.9%</span>
              </div>
            </div>
            <button 
              onClick={handleNodeManagement}
              className="w-full py-4 bg-white text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl"
            >
              Node Management
            </button>
          </div>

          <div className="bg-slate-900 border border-white/5 p-8 rounded-3xl">
             <div className="flex items-center gap-2 mb-6">
               <AlertCircle className="w-4 h-4 text-amber-500" />
               <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Derniers Événements</h4>
             </div>
             <div className="space-y-4">
               {[
                 { event: 'Pod srv-web-01 scaling up', time: '1m ago', type: 'info' },
                 { event: 'Image scan complete', time: '5m ago', type: 'success' },
                 { event: 'Node srv-db-02 pressure high', time: '12m ago', type: 'warn' },
                 { event: 'Docker daemon restarted', time: '42m ago', type: 'info' },
               ].map((log, i) => (
                 <div key={i} className="flex justify-between items-center gap-4">
                   <div className="flex items-center gap-2 overflow-hidden">
                     <div className={cn(
                       "w-1 h-1 rounded-full shrink-0",
                       log.type === 'warn' ? "bg-amber-500" : log.type === 'success' ? "bg-emerald-500" : "bg-blue-500"
                     )} />
                     <p className="text-[10px] text-slate-400 truncate">{log.event}</p>
                   </div>
                   <span className="text-[9px] font-mono text-slate-600 shrink-0">{log.time}</span>
                 </div>
               ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
