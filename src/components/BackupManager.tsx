/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  HardDrive, 
  RotateCcw, 
  History, 
  Database, 
  ShieldCheck,
  Download,
  UploadCloud,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { ServerMetrics, cn } from '../lib/utils';
import { translations, Language } from '../lib/translations';

interface BackupManagerProps {
  servers: ServerMetrics[];
  language: Language;
  onNotify?: (msg: string) => void;
}

export const BackupManager: React.FC<BackupManagerProps> = ({ servers, language, onNotify }) => {
  const t = translations[language];
  const [isBackingUp, setIsBackingUp] = useState(false);

  const triggerBackup = () => {
    setIsBackingUp(true);
    if (onNotify) onNotify("SYSTÈME : DÉMARRAGE DU SNAPSHOT GLOBAL...");
    setTimeout(() => {
      setIsBackingUp(false);
      if (onNotify) onNotify("SUCCÈS : SNAPSHOT DU CLUSTER RÉUSSI.");
    }, 3000);
  };

  const downloadBackup = (id: string) => {
    if (onNotify) onNotify(`PRÉPARATION DU TÉLÉCHARGEMENT (${id})...`);
    setTimeout(() => {
      if (onNotify) onNotify(`ARCHIVE ${id} PRÊTE POUR LE TÉLÉCHARGEMENT.`);
    }, 1500);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center bg-slate-900 border border-white/5 p-8 rounded-3xl">
        <div>
          <h2 className="text-3xl font-black text-white uppercase tracking-tight italic flex items-center gap-3">
            <HardDrive className="w-8 h-8 text-blue-500" />
            Backup & Recovery
          </h2>
          <p className="text-slate-500 text-sm mt-1">Stratégie de sauvegarde 3-2-1 avec immuabilité des snapshots.</p>
        </div>
        <button 
          onClick={triggerBackup}
          disabled={isBackingUp}
          className={cn(
            "px-6 py-3 bg-blue-600 rounded-xl text-white font-black text-[10px] uppercase tracking-widest shadow-xl flex items-center gap-2 transition-all",
            isBackingUp ? "opacity-50" : "hover:bg-blue-500 active:scale-95"
          )}
        >
          {isBackingUp ? <RotateCcw className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
          {isBackingUp ? "Backup in Progress" : "Snapshot Global Maintenant"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-white/5 rounded-3xl p-8">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-8">Points de Restauration Recents</h3>
            <div className="space-y-4">
              {[
                { date: '2026-05-16 04:00', type: 'Daily Full', size: '4.2 TB', status: 'Verified', id: 'sn-8921' },
                { date: '2026-05-15 04:00', type: 'Daily Full', size: '4.1 TB', status: 'Verified', id: 'sn-8920' },
                { date: '2026-05-14 12:00', type: 'Manual', size: '120 GB', status: 'Verified', id: 'sn-8919' },
                { date: '2026-05-14 04:00', type: 'Daily Full', size: '4.1 TB', status: 'Verified', id: 'sn-8918' },
              ].map((b, i) => (
                <div key={i} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/[0.08] transition-all group">
                   <div className="flex items-center gap-4">
                     <div className="w-10 h-10 rounded-xl bg-blue-600/10 flex items-center justify-center border border-blue-500/20">
                       <Clock className="w-5 h-5 text-blue-500" />
                     </div>
                     <div>
                       <p className="text-sm font-bold text-white">{b.type} Backup</p>
                       <p className="text-[10px] text-slate-500 font-mono">{b.date} • {b.id}</p>
                     </div>
                   </div>
                   <div className="flex items-center gap-6 mt-4 md:mt-0">
                     <div className="text-right">
                       <p className="text-[10px] font-bold text-slate-500 uppercase">{b.size}</p>
                       <div className="flex items-center gap-1">
                         <div className="w-2 h-2 rounded-full bg-emerald-500" />
                         <span className="text-[9px] text-emerald-500 font-bold uppercase">{b.status}</span>
                       </div>
                     </div>
                     <button 
                       onClick={() => downloadBackup(b.id)}
                       className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                     >
                       <Download className="w-4 h-4" />
                     </button>
                   </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
           <div className="bg-slate-900 border border-white/5 p-8 rounded-3xl">
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6">État des Destinataires</h3>
              <div className="space-y-6">
                 {[
                   { name: 'Amazon S3 (Glacier)', location: 'us-east-1', status: 'Connected', load: 12 },
                   { name: 'On-premise SAN', location: 'datacenter-01', status: 'Active', load: 85 },
                   { name: 'Azure Blob Storage', location: 'w-europe', status: 'Connected', load: 4 },
                 ].map((dest, i) => (
                   <div key={i}>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-bold text-white">{dest.name}</span>
                        <span className="text-[9px] text-emerald-500 font-black uppercase">{dest.status}</span>
                      </div>
                      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${dest.load}%` }} />
                      </div>
                   </div>
                 ))}
              </div>
           </div>

           <div className="bg-emerald-600 p-8 rounded-3xl text-white relative overflow-hidden">
              <ShieldCheck className="w-16 h-16 absolute -bottom-4 -right-4 opacity-20 transform -rotate-12" />
              <h4 className="text-lg font-black uppercase tracking-tight mb-2">Immutable Backups</h4>
              <p className="text-xs text-white/70 leading-relaxed mb-6">
                Tous les snapshots sont verrouillés par WORM (Write Once Read Many). Protection garantie contre les ransomwares.
              </p>
              <div className="space-y-3">
                {[
                  "Air-Gapped Offsite",
                  "AES-256 Encryption",
                  "Auto-Integrity Check"
                ].map((f, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase tracking-tight">{f}</span>
                  </div>
                ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
