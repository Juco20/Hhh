/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { 
  BarChart3, 
  Download, 
  FileJson, 
  Database, 
  ShieldCheck, 
  AlertTriangle,
  Microscope,
  FileSpreadsheet,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line
} from 'recharts';
import { motion } from 'motion/react';
import { cn, AttackInfo } from '../lib/utils';
import { Language, translations } from '../lib/translations';

interface ForensicsPortalProps {
  language: Language;
  attacks: AttackInfo[];
  onNotify?: (m: string, t?: any) => void;
  theme: 'dark' | 'light';
}

export const ForensicsPortal: React.FC<ForensicsPortalProps> = ({ language, attacks, onNotify, theme }) => {
  const t = translations[language];

  const typeData = useMemo(() => {
    const counts: Record<string, number> = {};
    attacks.forEach(a => {
      counts[a.type] = (counts[a.type] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [attacks]);

  const severityData = useMemo(() => {
    const counts: Record<string, number> = { critical: 0, high: 0, medium: 0, low: 0 };
    attacks.forEach(a => {
      counts[a.severity]++;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [attacks]);

  const COLORS = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981', '#8b5cf6'];

  const [isCapturing, setIsCapturing] = React.useState(false);

  const handleCapture = (type: "PCAP" | "SYSLOG") => {
    setIsCapturing(true);
    if (onNotify) onNotify(`INITIALISATION DE LA CAPTURE ${type}...`);

    setTimeout(() => {
      setIsCapturing(false);
      const content = `JUCO SENTINEL ${type} DUMP\nTimestamp: ${new Date().toISOString()}\nNodes: ${attacks.length}\nHash: ${Math.random().toString(36).substring(7)}`;
      const blob = new Blob([content], { type: "text/plain" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `JUCO_${type}_${Date.now()}.txt`;
      a.click();
      if (onNotify) onNotify(`${type} généré et archivé.`);
    }, 1500);
  };

  const exportCSV = () => {
    const headers = ["ID", "Timestamp", "Type", "Severity", "Source IP", "Target"];
    const rows = attacks.map(a => [
      a.id, 
      new Date(a.timestamp).toISOString(), 
      a.type, 
      a.severity, 
      a.sourceIp, 
      a.target
    ]);
    const content = [headers, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([content], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `JUCO_Sentinel_Forensics_${Date.now()}.csv`;
    a.click();
    if (onNotify) onNotify("Rapport CSV généré et téléchargé.", "success");
  };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(attacks, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `JUCO_Sentinel_Forensics_${Date.now()}.json`;
    a.click();
    if (onNotify) onNotify("Extraction JSON terminée.", "success");
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h2 className={cn("text-3xl font-black uppercase tracking-tighter italic flex items-center gap-3",
            theme === 'dark' ? "text-white" : "text-slate-900")}>
             <BarChart className="w-8 h-8 text-amber-500" />
             Forensics & Data Analysis
          </h2>
          <p className="text-slate-500 text-xs mt-1 font-mono font-bold">
            EXTRACTION DE DONNÉES PROFONDE ET VISUALISATION DES MENACES
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={exportCSV}
            className={cn("px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 border",
              theme === 'dark' ? "bg-white/5 border-white/10 text-white hover:bg-white/10" : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50")}
          >
            <FileSpreadsheet className="w-4 h-4" /> Export CSV
          </button>
          <button 
            onClick={exportJSON}
            className="px-6 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95"
          >
            <Download className="w-4 h-4" /> Download Full Intelligence
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={cn("border rounded-3xl p-8 col-span-2 shadow-sm transition-all duration-500",
          theme === 'dark' ? "bg-slate-900/50 border-white/5" : "bg-white border-slate-100")}>
          <div className="flex justify-between mb-6">
             <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500">Distribution des Types d'Attaques</h3>
             <Microscope className="w-5 h-5 text-slate-400" />
          </div>
          <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={typeData}>
                 <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? "#ffffff05" : "#00000005"} vertical={false} />
                 <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                 <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                 <Tooltip 
                   contentStyle={{ 
                    backgroundColor: theme === 'dark' ? '#0f172a' : '#fff', 
                    border: '1px solid rgba(255,255,255,0.1)', 
                    borderRadius: '12px',
                    color: theme === 'dark' ? '#fff' : '#000'
                   }}
                   itemStyle={{ color: theme === 'dark' ? '#f8fafc' : '#334155' }}
                 />
                 <Bar dataKey="value" fill="#f59e0b" radius={[4, 4, 0, 0]} />
               </BarChart>
             </ResponsiveContainer>
          </div>
        </div>

        <div className={cn("border rounded-3xl p-8 shadow-sm transition-all duration-500",
          theme === 'dark' ? "bg-slate-900/50 border-white/5" : "bg-white border-slate-100")}>
          <div className="flex justify-between mb-6">
             <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500">Niveau de Sévérité</h3>
             <ShieldCheck className="w-5 h-5 text-slate-400" />
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ 
                    backgroundColor: theme === 'dark' ? '#0f172a' : '#fff', 
                    border: '1px solid rgba(255,255,255,0.1)', 
                    borderRadius: '12px',
                    color: theme === 'dark' ? '#fff' : '#000'
                   }}
                   itemStyle={{ color: theme === 'dark' ? '#f8fafc' : '#334155' }}
                 />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={cn("border rounded-3xl p-8 shadow-sm transition-all duration-500",
          theme === 'dark' ? "bg-slate-900/80 border-white/5" : "bg-white border-slate-100")}>
          <div className="flex items-center gap-4 mb-6">
            <Layers className="w-6 h-6 text-blue-500" />
            <div>
               <h4 className={cn("font-bold text-lg leading-none", 
                 theme === 'dark' ? "text-white" : "text-slate-900")}>Intelligence OSINT</h4>
               <p className="text-slate-500 text-xs mt-1 font-medium">Correlation des vecteurs de menaces connus.</p>
            </div>
          </div>
          <div className="space-y-4">
             {[
               { ip: "91.12.45.16", score: 88, risk: "High", labels: ["Tor Exit", "BruteForce"] },
               { ip: "45.76.12.98", score: 94, risk: "Critical", labels: ["Botnet", "C2 Infrastructure"] },
               { ip: "185.92.1.20", score: 45, risk: "Medium", labels: ["Scanner"] }
             ].map((node, i) => (
               <div key={i} className={cn("rounded-2xl p-4 border flex justify-between items-center group hover:border-blue-500/30 transition-all",
                 theme === 'dark' ? "bg-white/5 border-white/5" : "bg-slate-50 border-slate-200")}>
                 <div className="flex items-center gap-4">
                   <div className={cn("w-10 h-10 rounded-full border flex items-center justify-center font-bold text-xs group-hover:text-blue-500 transition-colors",
                     theme === 'dark' ? "bg-slate-950 border-transparent text-slate-400" : "bg-white border-slate-200 text-slate-600")}>
                     {node.ip.split('.')[0]}
                   </div>
                   <div>
                     <p className={cn("text-sm font-bold", theme === 'dark' ? "text-white" : "text-slate-900")}>{node.ip}</p>
                     <div className="flex gap-1 mt-1">
                       {node.labels.map(l => (
                         <span key={l} className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-500 text-[8px] font-black uppercase">{l}</span>
                       ))}
                     </div>
                   </div>
                 </div>
                 <div className="text-right">
                   <p className={cn("text-xs font-black uppercase", node.risk === 'Critical' ? 'text-red-500' : node.risk === 'High' ? 'text-amber-500' : 'text-blue-500')}>{node.risk}</p>
                   <p className="text-[10px] text-slate-500 font-mono font-bold">Score: {node.score}/100</p>
                 </div>
               </div>
             ))}
          </div>
        </div>

        <div className={cn("border rounded-3xl p-8 flex flex-col justify-center items-center text-center transition-all duration-500",
          theme === 'dark' ? "bg-amber-600/5 border-amber-500/10" : "bg-amber-50 border-amber-200 shadow-sm")}>
          <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center mb-6">
            <AlertTriangle className="w-8 h-8 text-amber-500" />
          </div>
          <h4 className={cn("text-xl font-bold mb-2", theme === 'dark' ? "text-white" : "text-slate-900")}>Analyse Forensique Raw-Data</h4>
          <p className="text-slate-500 text-sm max-w-xs mb-6 font-medium">Téléchargez les logs binaires et les captures PCAP pour une analyse externe via Wireshark ou Splunk.</p>
          <div className="flex gap-4">
            <button
              onClick={() => handleCapture("PCAP")}
              disabled={isCapturing}
              className="px-6 py-2.5 bg-amber-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20 active:scale-95 disabled:opacity-50"
            >
              {isCapturing ? "Capturing..." : "Capture PCAP (Snapshot)"}
            </button>
            <button
              onClick={() => handleCapture("SYSLOG")}
              disabled={isCapturing}
              className={cn(
                "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all border disabled:opacity-50",
                theme === "dark"
                  ? "bg-white/5 text-white border-white/10 hover:bg-white/10"
                  : "bg-white text-slate-700 border-slate-200",
              )}
            >
              Full Syslog Dump
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
