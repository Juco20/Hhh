/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  FileCheck, 
  Shield, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  Lock,
  Globe,
  Clock,
  Download
} from 'lucide-react';
import { cn } from '../lib/utils';
import { translations, Language } from '../lib/translations';

interface AuditComplianceProps {
  language: Language;
  onNotify?: (msg: string, type?: any) => void;
}

export const AuditCompliance: React.FC<AuditComplianceProps> = ({ language, onNotify }) => {
  const t = translations[language];

  const handleExport = async () => {
    if (onNotify) onNotify("COMPILATION DU DOSSIER DE CONFORMITÉ...");
    try {
      const { exportComplianceReport } = await import('../lib/exportUtils');
      const complianceData = [
        { name: 'ISO 27001:2022', status: 'compliant', coverage: '94%', controls: 114 },
        { name: 'GDPR / RGPD', status: 'compliant', coverage: '100%', controls: 99 },
        { name: 'SOC2 Type II', status: 'warning', coverage: '88%', controls: 45 },
        { name: 'PCI-DSS v4.0', status: 'compliant', coverage: '96%', controls: 12 },
      ];
      await exportComplianceReport(complianceData);
      if (onNotify) onNotify("RAPPORT D'AUDIT COMPLET GÉNÉRÉ AVEC SUCCÈS.");
    } catch (err) {
      if (onNotify) onNotify("ERREUR LORS DE LA GÉNÉRATION DU RAPPORT PDF.");
      console.error(err);
    }
  };

  const handleDetails = (name: string) => {
    if (onNotify) onNotify(`INFOS : ${name} - Analyse de conformité 2024. Le score est de ${Math.random() > 0.5 ? '94%' : '100%'} sur ce cluster.`, 'info');
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="bg-slate-900 border border-white/5 p-8 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
           <h2 className="text-3xl font-black text-white uppercase tracking-tight italic flex items-center gap-3">
             <FileCheck className="w-8 h-8 text-emerald-500" />
             Audit & Compliance
           </h2>
           <p className="text-slate-500 text-sm mt-1">Conformité RGPD, ISO 27001 et SOC2 en temps réel.</p>
        </div>
        <div className="flex gap-4">
           <div className="flex flex-col items-center p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
              <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-1">Global Score</span>
              <span className="text-2xl font-black text-white">98%</span>
           </div>
           <button 
             onClick={handleExport}
             className="px-6 h-14 bg-white text-black font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-slate-100 transition-all flex items-center gap-2"
           >
             <Download className="w-4 h-4" /> Export Report
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
           <div className="bg-slate-900 border border-white/5 rounded-3xl p-8">
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6">Contrôles de Conformité</h3>
              <div className="space-y-4">
                 {[
                   { name: 'ISO 27001:2022', status: 'compliant', coverage: '94%', controls: 114 },
                   { name: 'GDPR / RGPD', status: 'compliant', coverage: '100%', controls: 99 },
                   { name: 'SOC2 Type II', status: 'warning', coverage: '88%', controls: 45 },
                   { name: 'PCI-DSS v4.0', status: 'compliant', coverage: '96%', controls: 12 },
                 ].map((c, i) => (
                   <div key={i} className="flex flex-col md:flex-row md:items-center justify-between p-6 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/[0.08] transition-all">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-12 h-12 rounded-xl flex items-center justify-center border",
                          c.status === 'compliant' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : "bg-amber-500/10 border-amber-500/20 text-amber-500"
                        )}>
                          {c.status === 'compliant' ? <CheckCircle2 className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                        </div>
                        <div>
                          <p className="text-lg font-bold text-white">{c.name}</p>
                          <p className="text-[10px] text-slate-500 uppercase tracking-widest">{c.controls} Controls Audited</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-10 mt-6 md:mt-0">
                         <div className="text-right">
                            <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Coverage</p>
                            <p className="text-xl font-black text-white font-mono">{c.coverage}</p>
                         </div>
                         <button 
                            onClick={() => handleDetails(c.name)}
                            className="text-[10px] font-black text-emerald-500 uppercase tracking-widest border-b border-emerald-500/20 hover:border-emerald-500 transition-all"
                         >
                            Détails
                         </button>
                      </div>
                   </div>
                 ))}
              </div>
           </div>
        </div>

        <div className="space-y-6">
           <div className="bg-slate-900 border border-white/5 p-8 rounded-3xl">
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6">Recent Audit Logs</h3>
              <div className="space-y-6">
                 {[
                   { user: 'Admin', action: 'Modified Policy P-09', time: '12m ago' },
                   { user: 'System', action: 'Auto-rotated SSH Keys', time: '1h ago' },
                   { user: 'Auditor_01', action: 'Downloaded SOC2 Report', time: '3h ago' },
                   { user: 'Admin', action: 'Revoked User Access: U-89', time: '5h ago' },
                 ].map((a, i) => (
                   <div key={i} className="flex gap-4">
                     <div className="w-1 bg-white/5 rounded-full" />
                     <div>
                       <p className="text-xs text-white font-bold">{a.action}</p>
                       <p className="text-[10px] text-slate-500 uppercase mt-1">{a.user} • {a.time}</p>
                     </div>
                   </div>
                 ))}
              </div>
           </div>

           <div className="bg-slate-900 border border-white/5 p-8 rounded-3xl">
              <div className="flex items-center gap-3 mb-6">
                 <Shield className="w-5 h-5 text-emerald-500" />
                 <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Data Sovereignty</h4>
              </div>
              <div className="grid grid-cols-2 gap-4">
                 {[
                   { label: 'Europe', status: 'Verified' },
                   { label: 'US West', status: 'Warning' },
                   { label: 'Asia (JP)', status: 'Verified' },
                   { label: 'Latency', status: 'Stable' },
                 ].map((reg, i) => (
                   <div key={i} className="p-3 bg-white/5 rounded-xl border border-white/5">
                      <p className="text-[8px] text-slate-600 font-black uppercase mb-1">{reg.label}</p>
                      <p className={cn("text-[9px] font-bold uppercase", reg.status === 'Verified' ? 'text-emerald-500' : 'text-amber-500')}>{reg.status}</p>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
