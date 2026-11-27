import React, { useState } from 'react';
import { 
  ShieldCheck, 
  UserCheck, 
  Smartphone, 
  Laptop, 
  Globe, 
  Lock, 
  Unlock,
  Key,
  Fingerprint,
  Cpu,
  Monitor,
  LayoutGrid,
  Activity,
  AlertCircle
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface AppAccess {
  id: string;
  name: string;
  category: 'Infrastructure' | 'ERP' | 'Communication' | 'DevOps';
  riskLevel: 'Low' | 'Medium' | 'High';
  mfaRequired: boolean;
  status: 'active' | 'blocked' | 'restricted';
}

export const ZeroTrustAccess: React.FC<{
  theme: "dark" | "light";
  onNotify?: (msg: string) => void;
}> = ({ theme, onNotify }) => {
  const [apps] = useState<AppAccess[]>([
    { id: '1', name: 'JUCO Core Cluster', category: 'Infrastructure', riskLevel: 'High', mfaRequired: true, status: 'active' },
    { id: '2', name: 'SAP Finance Gateway', category: 'ERP', riskLevel: 'High', mfaRequired: true, status: 'active' },
    { id: '3', name: 'Internal Slack HQ', category: 'Communication', riskLevel: 'Low', mfaRequired: false, status: 'active' },
    { id: '4', name: 'Kubernetes Control Plane', category: 'DevOps', riskLevel: 'High', mfaRequired: true, status: 'restricted' },
    { id: '5', name: 'Legacy HR Portal', category: 'ERP', riskLevel: 'Medium', mfaRequired: true, status: 'active' },
    { id: '6', name: 'Vault Secrets', category: 'Infrastructure', riskLevel: 'High', mfaRequired: true, status: 'blocked' }
  ]);

  const [selectedApp, setSelectedApp] = useState<AppAccess | null>(null);

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
           <h2 className={cn("text-3xl font-black uppercase tracking-tighter italic flex items-center gap-3",
             theme === 'dark' ? "text-white" : "text-slate-900")}>
             <ShieldCheck className="w-8 h-8 text-blue-500" />
             Zero Trust Access
           </h2>
           <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mt-1">
             Identity-Aware Proxy • Perimeter-less Defense
           </p>
        </div>
        
        <div className="flex gap-4">
           <div className="bg-white/5 border border-white/10 rounded-2xl px-6 py-4 flex items-center gap-4">
              <div className="flex -space-x-3">
                 {[1,2,3,4].map(i => (
                   <div key={i} className="w-8 h-8 rounded-full border-2 border-[#030712] bg-slate-800 flex items-center justify-center">
                      <UserCheck className="w-4 h-4 text-blue-400" />
                   </div>
                 ))}
                 <div className="w-8 h-8 rounded-full border-2 border-[#030712] bg-blue-600 flex items-center justify-center text-[10px] font-black text-white">
                    +42
                 </div>
              </div>
              <div>
                 <p className="text-[10px] font-black text-white uppercase tracking-widest leading-none mb-1">Active Sessions</p>
                 <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Global ZTNA Policy</p>
              </div>
           </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-0">
        <div className="lg:col-span-3 space-y-6 flex flex-col min-h-0">
           <div className={cn(
             "flex-1 rounded-[2.5rem] border overflow-hidden flex flex-col",
             theme === 'dark' ? "bg-slate-950/50 border-white/5" : "bg-white border-slate-200 shadow-2xl"
           )}>
              <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
                 <div className="flex items-center gap-4">
                    <LayoutGrid className="w-5 h-5 text-slate-500" />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Application Catalog</span>
                 </div>
                 <div className="flex gap-4">
                    <span className="text-[9px] font-black text-emerald-500 uppercase flex items-center gap-2">
                       <Activity className="w-3 h-3 animate-pulse" />
                       Sentinel Auth Active
                    </span>
                 </div>
              </div>
              
              <div className="flex-1 p-8 overflow-y-auto custom-scrollbar">
                 <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {apps.map(app => (
                       <motion.div
                         key={app.id}
                         onClick={() => setSelectedApp(app)}
                         whileHover={{ scale: 1.02 }}
                         whileTap={{ scale: 0.98 }}
                         className={cn(
                           "p-6 rounded-3xl border cursor-pointer transition-all relative overflow-hidden group",
                           selectedApp?.id === app.id
                             ? "bg-blue-600 border-blue-500 shadow-xl shadow-blue-600/20"
                             : (theme === 'dark' ? "bg-white/[0.02] border-white/5 hover:border-white/20" : "bg-slate-50 border-slate-100 shadow-sm")
                         )}
                       >
                          <div className="flex justify-between items-start mb-6">
                             <div className={cn(
                               "w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner",
                               selectedApp?.id === app.id ? "bg-white/20" : "bg-slate-900"
                             )}>
                                {app.mfaRequired ? <Smartphone className="w-6 h-6 text-blue-400" /> : <Monitor className="w-6 h-6 text-slate-400" />}
                             </div>
                             <div className={cn(
                               "px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border",
                               app.status === 'active' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                               app.status === 'blocked' ? "bg-red-500/10 text-red-500 border-red-500/20" :
                               "bg-amber-500/10 text-amber-500 border-amber-500/20"
                             )}>
                                {app.status}
                             </div>
                          </div>
                          
                          <div>
                             <h4 className={cn("text-lg font-black italic tracking-tighter mb-1",
                               selectedApp?.id === app.id ? "text-white" : "text-white")}>
                                {app.name}
                             </h4>
                             <p className={cn("text-[9px] font-bold uppercase tracking-[0.2em]",
                               selectedApp?.id === app.id ? "text-blue-100" : "text-slate-500")}>
                                {app.category}
                             </p>
                          </div>

                          <div className="mt-8 flex items-center justify-between">
                             <div className="flex items-center gap-2">
                                <Lock className={cn("w-3 h-3", selectedApp?.id === app.id ? "text-blue-200" : "text-slate-500")} />
                                <span className={cn("text-[9px] font-black uppercase tracking-widest",
                                  selectedApp?.id === app.id ? "text-blue-100" : "text-slate-500")}>
                                   Risk: {app.riskLevel}
                                </span>
                             </div>
                             {selectedApp?.id === app.id && (
                               <motion.div initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
                                  <Activity className="w-4 h-4 text-white animate-pulse" />
                               </motion.div>
                             )}
                          </div>
                       </motion.div>
                    ))}
                 </div>
              </div>
           </div>
        </div>

        <div className="space-y-6">
           <AnimatePresence mode="wait">
              {selectedApp ? (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className={cn("p-8 rounded-[2.5rem] border h-full flex flex-col",
                  theme === 'dark' ? "bg-slate-950/50 border-white/5" : "bg-white border-slate-200 shadow-xl")}
                >
                   <div className="flex items-center justify-between mb-8">
                      <h3 className="text-xl font-black italic tracking-tighter uppercase text-white">Access Policy</h3>
                      <button onClick={() => setSelectedApp(null)} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl">
                         <LayoutGrid className="w-4 h-4 text-slate-500" />
                      </button>
                   </div>

                   <div className="space-y-8 flex-1">
                      <div className="p-6 bg-blue-600/5 border border-blue-500/20 rounded-3xl">
                         <div className="flex items-center gap-4 mb-4">
                            <Fingerprint className="w-8 h-8 text-blue-500" />
                            <div>
                               <p className="text-[10px] font-black text-white uppercase tracking-widest">Multi-Factor Compliance</p>
                               <p className="text-[9px] text-slate-500 font-bold uppercase">FortiToken / Duo Push required</p>
                            </div>
                         </div>
                         <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                            <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} className="h-full bg-blue-500" />
                         </div>
                      </div>

                      <div className="space-y-4">
                         <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Device Posture Context</p>
                         {[
                           { label: 'Disk Encryption', status: true },
                           { label: 'OS Patch Level (94%)', status: true },
                           { label: 'Antivirus Active', status: true },
                           { label: 'Known Location', status: false }
                         ].map((item, i) => (
                           <div key={i} className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-2xl group cursor-help hover:bg-white/5 transition-all">
                              <span className="text-xs font-black text-slate-300 italic">{item.label}</span>
                              {item.status ? <ShieldCheck className="w-4 h-4 text-emerald-500" /> : <AlertCircle className="w-4 h-4 text-amber-500" />}
                           </div>
                         ))}
                      </div>
                   </div>

                   <div className="mt-8 pt-8 border-t border-white/5">
                      <button 
                        onClick={() => {
                          if (onNotify) onNotify(`DEMANDE DE GRACE TEMPORAIRE ENVOYÉE POUR : ${selectedApp.name}`);
                        }}
                        className="w-full py-5 bg-blue-600 text-white rounded-3xl text-xs font-black uppercase tracking-widest hover:bg-blue-500 transition-all shadow-2xl shadow-blue-600/30 flex items-center justify-center gap-3 active:scale-95"
                      >
                         <Key className="w-5 h-5" />
                         Request Temporary Grant
                      </button>
                   </div>
                </motion.div>
              ) : (
                <div className={cn("p-8 rounded-[2.5rem] border h-full flex flex-col items-center justify-center text-center opacity-40",
                  theme === 'dark' ? "bg-slate-950/50 border-white/5" : "bg-white border-slate-200")}>
                   <Lock className="w-20 h-20 text-slate-700 mb-6" />
                   <h4 className="text-sm font-black text-white uppercase italic mb-2">Policy Engine Idle</h4>
                   <p className="text-[10px] font-black uppercase tracking-widest text-slate-600 max-w-[180px]">Select an application to view ZTNA contextual policies</p>
                </div>
              )}
           </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
