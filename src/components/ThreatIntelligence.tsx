import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  ShieldAlert, 
  Zap, 
  Target, 
  Activity, 
  ArrowUpRight,
  Filter,
  RefreshCw,
  Cpu,
  Lock,
  Network
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface Threat {
  id: string;
  source: string;
  type: 'Malware' | 'Phishing' | 'Exploit' | 'C2';
  severity: 'Critical' | 'High' | 'Medium';
  location: string;
  timestamp: string;
  ioc: string;
}

export const ThreatIntelligence: React.FC<{
  theme: "dark" | "light";
  onNotify?: (msg: string) => void;
}> = ({ theme, onNotify }) => {
  const [threats, setThreats] = useState<Threat[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleBlockIOC = (ioc: string) => {
    if (onNotify) onNotify(`IOC BLOQUÉ : ${ioc} - Propagation Cisco/Fortinet ACL...`);
    setThreats(prev => prev.filter(t => t.ioc !== ioc));
  };

  const generateThreat = (): Threat => ({
    id: Math.random().toString(36).substring(7),
    source: ['Talos Feed', 'FortiGuard', 'CrowdStrike', 'OpenCTI'][Math.floor(Math.random() * 4)],
    type: ['Malware', 'Phishing', 'Exploit', 'C2'][Math.floor(Math.random() * 4)] as any,
    severity: ['Critical', 'High', 'Medium'][Math.floor(Math.random() * 3)] as any,
    location: ['Russia', 'China', 'USA', 'North Korea', 'Netherlands'][Math.floor(Math.random() * 5)],
    timestamp: new Date().toLocaleTimeString(),
    ioc: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`
  });

  useEffect(() => {
    const initial = Array.from({ length: 6 }, generateThreat);
    setThreats(initial);

    const interval = setInterval(() => {
      setThreats(prev => [generateThreat(), ...prev.slice(0, 7)]);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 2000);
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
           <h2 className={cn("text-3xl font-black uppercase tracking-tighter italic flex items-center gap-3",
             theme === 'dark' ? "text-white" : "text-slate-900")}>
             <Globe className="w-8 h-8 text-indigo-500 animate-[spin_10s_linear_infinite]" />
             Threat Intelligence 
           </h2>
           <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mt-1">
             Global IOC Aggregator • JUCO Sentinel Force
           </p>
        </div>
        
        <div className="flex gap-4">
           <button 
             onClick={handleSync}
             className={cn(
               "px-6 h-14 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-3 shadow-xl active:scale-95",
               theme === 'dark' ? "bg-white/5 text-white border border-white/10 hover:bg-white/10" : "bg-white text-slate-900 border border-slate-200"
             )}
           >
             <RefreshCw className={cn("w-5 h-5", isSyncing && "animate-spin text-indigo-500")} />
             {isSyncing ? "Syncing Global Feeds..." : "Sync Threat Intelligence"}
           </button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
        <div className={cn(
          "lg:col-span-2 rounded-[2.5rem] border overflow-hidden flex flex-col relative",
          theme === 'dark' ? "bg-slate-950/50 border-white/5" : "bg-white border-slate-200 shadow-2xl"
        )}>
          {/* Abstract Cyber Map */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
             <Network className="w-full h-full p-24" />
          </div>

          <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.01] relative z-10">
             <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Target className="w-4 h-4 text-red-500" />
                Live Global Threat Surface
             </span>
             <div className="flex gap-2">
                {['TCP', 'UDP', 'ICMP', 'DNS'].map(p => (
                  <span key={p} className="px-2 py-0.5 bg-white/5 rounded text-[8px] font-black text-slate-400">{p}</span>
                ))}
             </div>
          </div>
          
          <div className="flex-1 p-8 overflow-y-auto custom-scrollbar relative z-10">
             <div className="space-y-4">
               <AnimatePresence initial={false}>
                 {threats.map((threat) => (
                   <motion.div
                     key={threat.id}
                     initial={{ opacity: 0, x: -20 }}
                     animate={{ opacity: 1, x: 0 }}
                     exit={{ opacity: 0, scale: 0.95 }}
                     className={cn(
                       "p-5 rounded-2xl border flex items-center justify-between group hover:border-indigo-500/50 transition-all",
                       theme === 'dark' ? "bg-white/[0.02] border-white/5" : "bg-slate-50 border-slate-100 shadow-sm"
                     )}
                   >
                     <div className="flex items-center gap-5">
                        <div className={cn(
                          "w-12 h-12 rounded-xl flex items-center justify-center shadow-inner relative",
                          threat.severity === 'Critical' ? "bg-red-500/10 text-red-500" : "bg-indigo-500/10 text-indigo-500"
                        )}>
                           <ShieldAlert className={cn("w-6 h-6", threat.severity === 'Critical' && "animate-pulse")} />
                           {threat.severity === 'Critical' && (
                             <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-600 rounded-full border-2 border-[#030712] animate-ping" />
                           )}
                        </div>
                        <div>
                           <div className="flex items-center gap-3">
                              <p className="text-sm font-black text-white italic tracking-tight">{threat.type} Attack</p>
                              <span className={cn(
                                "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest",
                                threat.severity === 'Critical' ? "bg-red-600 text-white" : "bg-indigo-600 text-white"
                              )}>
                                {threat.severity}
                              </span>
                           </div>
                           <p className="text-[10px] font-mono text-slate-500 mt-1">
                             <span className="text-indigo-400">{threat.source}</span> • IOC: {threat.ioc}
                           </p>
                        </div>
                     </div>

                     <div className="text-right flex flex-col items-end gap-2">
                        <p className="text-[10px] font-black text-white uppercase tracking-tighter flex items-center justify-end gap-1">
                           <Globe className="w-3 h-3 text-slate-500" />
                           {threat.location}
                        </p>
                        <button 
                           onClick={() => handleBlockIOC(threat.ioc)}
                           className="px-3 py-1 bg-red-600/10 text-red-500 rounded-lg text-[8px] font-black uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all border border-red-500/20 shadow-lg shadow-red-600/5 group-hover:scale-105"
                        >
                           Block IOC
                        </button>
                        <p className="text-[9px] text-slate-600 font-bold uppercase mt-1">{threat.timestamp}</p>
                     </div>
                   </motion.div>
                 ))}
               </AnimatePresence>
             </div>
          </div>
        </div>

        <div className="space-y-6">
           <div className={cn("p-8 rounded-[2.5rem] border",
             theme === 'dark' ? "bg-slate-950/50 border-white/5" : "bg-white border-slate-200 shadow-xl")}>
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Threat Actor Profile</h3>
              <div className="space-y-6">
                 <div className="p-6 bg-red-600/5 border border-red-500/20 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-[0.05] group-hover:rotate-12 transition-transform">
                       <Zap className="w-12 h-12 text-white" />
                    </div>
                    <p className="text-[9px] font-black text-red-500 uppercase tracking-widest mb-2">Campaign Alpha</p>
                    <h4 className="text-lg font-black italic text-white mb-2">Lazarus-X Phoenix</h4>
                    <p className="text-xs text-slate-400 font-medium leading-relaxed">Advanced Persistent Threat targeting financial clusters across the EMEA region.</p>
                    <div className="mt-4 flex gap-4">
                       <div>
                          <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Risk Level</p>
                          <p className="text-sm font-black text-red-500">EXCEPTIONAL</p>
                       </div>
                       <div>
                          <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Confidence</p>
                          <p className="text-sm font-black text-emerald-500">98%</p>
                       </div>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Top Vectors (Last 24h)</p>
                    {[
                      { l: 'CVE-2024-21887', v: 88, c: 'bg-red-500' },
                      { l: 'Log4j Variants', v: 64, c: 'bg-indigo-500' },
                      { l: 'Spear Phishing', v: 45, c: 'bg-amber-500' },
                    ].map(v => (
                       <div key={v.l}>
                          <div className="flex justify-between items-center mb-1.5">
                             <span className="text-[10px] font-black text-white">{v.l}</span>
                             <span className="text-[9px] font-mono text-slate-500">{v.v}%</span>
                          </div>
                          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                             <motion.div initial={{ width: 0 }} animate={{ width: `${v.v}%` }} className={cn("h-full", v.c)} />
                          </div>
                       </div>
                    ))}
                 </div>
              </div>
           </div>

           <div className={cn("p-8 rounded-[2.5rem] border",
             theme === 'dark' ? "bg-slate-950/50 border-white/5" : "bg-white border-slate-200 shadow-xl")}>
              <div className="flex items-center gap-4 mb-6">
                 <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20">
                    <Lock className="w-6 h-6 text-white" />
                 </div>
                 <div>
                    <h4 className="text-xs font-black text-white uppercase italic">Auto-Blocking</h4>
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">FortiGate/Cisco Sync Active</p>
                 </div>
              </div>
              <p className="text-xs text-slate-400 font-medium mb-6">Sentinel automatically synchronizes identified IOCs with perimeter firewalls.</p>
              <button className="w-full py-4 bg-white text-slate-950 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-500 hover:text-white transition-all shadow-xl active:scale-95">
                 Configure ACL Push
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};
