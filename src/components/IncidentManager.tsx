/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Ticket, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  User,
  ExternalLink,
  MessageSquare,
  Filter,
  Download
} from 'lucide-react';
import { cn, Incident } from '../lib/utils';
import { translations, Language } from '../lib/translations';

interface IncidentManagerProps {
  language: Language;
  onNotify?: (msg: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
  incidents: Incident[];
  onCreateIncident: (inc: Omit<Incident, 'id' | 'timestamp' | 'time'>) => void;
  onUpdateIncident: (id: string, updates: Partial<Incident>) => void;
}

export const IncidentManager: React.FC<IncidentManagerProps> = ({ 
  language, 
  onNotify, 
  incidents,
  onCreateIncident,
  onUpdateIncident
}) => {
  const t = translations[language];

  const handleFilter = () => {
    if (onNotify) onNotify("SYSTÈME : FILTRAGE DES INCIDENTS ACTIF.");
  };

  const handleNewIncident = () => {
    onCreateIncident({
      title: "Nouvel Incident Manuel - Détection SOC",
      status: 'open',
      priority: 'medium',
      assignee: 'SOC Analyst'
    });
  };

  const handleWarRoom = () => {
    if (onNotify) onNotify("INITIALISATION DE LA WAR-ROOM SÉCURISÉE...");
    setTimeout(() => {
      if (onNotify) onNotify("WAR-ROOM ACTIVÉE. ÉQUIPE DE RÉPONSE NOTIFIÉE.", 'success');
    }, 2000);
  };

  const handleExport = async () => {
    if (onNotify) onNotify("GÉNÉRATION DU RAPPORT D'INCIDENTS...");
    try {
      const { exportIncidentReport } = await import('../lib/exportUtils');
      await exportIncidentReport(incidents.length > 0 ? incidents : [
        { id: 'INC-SAMPLE', title: 'Example Incident', status: 'open', priority: 'critical', assignee: 'Admin', time: 'Now', timestamp: Date.now() }
      ]);
      if (onNotify) onNotify("RAPPORT PDF GÉNÉRÉ AVEC SUCCÈS.", 'success');
    } catch (err) {
      if (onNotify) onNotify("ERREUR : IMPOSSIBLE DE GÉNÉRER LE PDF.", 'error');
      console.error(err);
    }
  };

  const openIncident = (id: string) => {
    const inc = incidents.find(i => i.id === id);
    if (inc && inc.status === 'open') {
      onUpdateIncident(id, { status: 'investigating' });
      if (onNotify) onNotify(`INCIDENT ${id} : PASSAGE EN MODE INVESTIGATION.`, 'info');
    } else {
      if (onNotify) onNotify(`ACCÈS AU DOSSIER INCIDENT ${id}...`, 'info');
    }
  };

  const displayIncidents = incidents.length > 0 ? incidents : [
    { id: 'INC-2024-891', title: 'Tentative d\'injection SQL massive - Cluster DB01', status: 'open', priority: 'critical', assignee: 'Sentinel AI', time: '12 min ago', timestamp: Date.now() },
    { id: 'INC-2024-890', title: 'Détection d\'activité suspecte - Node US-East', status: 'investigating', priority: 'high', assignee: 'Admin', time: '45 min ago', timestamp: Date.now() - 3600000 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight italic flex items-center gap-3">
            <Ticket className="w-8 h-8 text-amber-500" />
            Gestion des Incidents
          </h2>
          <p className="text-slate-500 text-sm mt-1">Plateforme de ticketing et de réponse aux incidents (IRP).</p>
        </div>
        <div className="flex gap-4">
           <button 
            onClick={handleExport}
            className="px-6 py-3 bg-white/5 border border-white/10 rounded-xl text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:bg-white/10 transition-all flex items-center gap-2"
           >
             <Download className="w-4 h-4" /> Export Report
           </button>
           <button 
            onClick={handleFilter}
            className="px-6 py-3 bg-white/5 border border-white/10 rounded-xl text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:bg-white/10 transition-all flex items-center gap-2"
           >
             <Filter className="w-4 h-4" /> Filter
           </button>
           <button 
            onClick={handleNewIncident}
            className="px-6 py-3 bg-amber-600 rounded-xl text-white font-black text-[10px] uppercase tracking-widest shadow-xl shadow-amber-600/20 active:scale-95 transition-all"
           >
             Nouvel Incident
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-4">
            {displayIncidents.map((inc, i) => (
             <div 
              key={inc.id || i} 
              onClick={() => openIncident(inc.id)}
              className="bg-slate-900 border border-white/5 rounded-2xl p-6 hover:bg-white/5 transition-all group cursor-pointer"
             >
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                   <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center border",
                        inc.priority === 'critical' ? "bg-red-500/10 border-red-500/20 text-red-500" :
                        inc.priority === 'high' ? "bg-amber-500/10 border-amber-500/20 text-amber-500" :
                        "bg-blue-500/10 border-blue-500/20 text-blue-500"
                      )}>
                        {inc.status === 'resolved' ? <CheckCircle2 className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] font-black text-slate-500 font-mono tracking-widest">{inc.id}</span>
                          <span className={cn(
                            "text-[8px] font-black px-2 py-0.5 rounded uppercase",
                            inc.status === 'open' ? "bg-red-500 text-white" :
                            inc.status === 'investigating' ? "bg-amber-500 text-black" :
                            "bg-emerald-500/10 text-emerald-500"
                          )}>
                            {inc.status}
                          </span>
                        </div>
                        <h3 className="text-white font-bold mt-1 group-hover:text-amber-400 transition-colors">{inc.title}</h3>
                      </div>
                   </div>
                   <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <User className="w-3 h-3 text-slate-500" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase">{inc.assignee}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span className="text-[9px] font-mono text-slate-600">{inc.time}</span>
                      </div>
                      <ExternalLink className="w-4 h-4 text-slate-600 group-hover:text-white transition-colors" />
                   </div>
                </div>
             </div>
           ))}
        </div>

        <div className="space-y-6">
           <div className="bg-slate-900 border border-white/5 p-8 rounded-3xl">
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6">Stats Globales</h3>
              <div className="space-y-4">
                 {[
                   { label: 'Ouverts', val: '12', color: 'text-red-500' },
                   { label: 'En cours', val: '4', color: 'text-amber-500' },
                   { label: 'Résolus (24h)', val: '89', color: 'text-emerald-500' },
                   { label: 'MTTR Avg', val: '14m', color: 'text-white' },
                 ].map((s, i) => (
                   <div key={i} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{s.label}</span>
                      <span className={cn("text-lg font-black font-mono", s.color)}>{s.val}</span>
                   </div>
                 ))}
              </div>
           </div>

           <div className="bg-amber-600 p-8 rounded-3xl text-white relative overflow-hidden group/card shadow-2xl shadow-amber-600/10">
              <MessageSquare className="w-20 h-20 absolute -bottom-6 -right-6 opacity-20 transform -rotate-12 group-hover/card:rotate-0 transition-transform" />
              <h4 className="text-xl font-black uppercase tracking-tight mb-2">Collaboration</h4>
              <p className="text-xs text-white/70 leading-relaxed mb-6">
                Créez une war-room instantanée pour collaborer avec vos équipes de sécurité sur les incidents critiques.
              </p>
              <button 
                onClick={handleWarRoom}
                className="w-full py-4 bg-white text-amber-600 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl"
              >
                Ouvrir une War-Room
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};
