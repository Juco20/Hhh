/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Zap, 
  Workflow, 
  ShieldCheck, 
  Terminal, 
  Play, 
  Settings2, 
  Clock,
  ArrowRight,
  ShieldAlert,
  Server,
  Lock,
  RefreshCw
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { Language, translations } from '../lib/translations';

interface Playbook {
  id: string;
  name: string;
  trigger: string;
  status: 'active' | 'draft' | 'testing';
  steps: {
    icon: any;
    label: string;
    description: string;
  }[];
  lastExecution?: string;
  executionsTotal: number;
}

const PLAYBOOKS: Playbook[] = [
  {
    id: 'pb-01',
    name: "Réponse Incidence Brute Force (SSH)",
    trigger: "Tentatives de connexion échouées > 5/min",
    status: 'active',
    lastExecution: "Il y a 14 min",
    executionsTotal: 1242,
    steps: [
      { icon: ShieldAlert, label: "Détection", description: "Identification du pattern Brute Force" },
      { icon: Lock, label: "Isolation IP", description: "Bannissement temporaire au niveau Firewall" },
      { icon: Zap, label: "JUCO AI", description: "Analyse de la source via Gemini Pro" },
      { icon: ShieldCheck, label: "Nettoyage", description: "Réinitialisation des logs de sécurité" }
    ]
  },
  {
    id: 'pb-02',
    name: "Contrôle Exfiltration de Données",
    trigger: "Trafic sortant inhabituel (> 500MB)",
    status: 'active',
    lastExecution: "Hier, 22:15",
    executionsTotal: 8,
    steps: [
      { icon: Server, label: "Throttle", description: "Limitation de bande passante immédiate" },
      { icon: Terminal, label: "Snapshot", description: "Capture de l'état mémoire du conteneur" },
      { icon: Workflow, label: "Escalade", description: "Alerte prioritaire équipe SOC" }
    ]
  }
];

export const SentinelSOAR: React.FC<{ language: Language; onNotify?: (m: string, t?: any) => void; theme: 'dark' | 'light' }> = ({ language, onNotify, theme }) => {
  const t = translations[language];
  const [activePlaybook, setActivePlaybook] = React.useState<string | null>(null);
  const [execProgress, setExecProgress] = React.useState(0);

  const runPlaybook = (name: string) => {
    if (activePlaybook) return;
    setActivePlaybook(name);
    setExecProgress(0);

    if (onNotify)
      onNotify(`INITIALISATION DU PLAYBOOK : ${name}`, "info");

    const interval = setInterval(() => {
      setExecProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setActivePlaybook(null);
          if (onNotify) onNotify(`PLAYBOOK ${name} EXÉCUTÉ AVEC SUCCÈS`, "success");
          return 100;
        }
        return p + 10;
      });
    }, 300);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className={cn("text-3xl font-black uppercase tracking-tighter italic flex items-center gap-3",
            theme === 'dark' ? "text-white" : "text-slate-900")}>
             <Workflow className="w-8 h-8 text-blue-500" />
             Sentinel SOAR Playbooks
          </h2>
          <p className="text-slate-500 text-xs mt-1 font-mono tracking-wider font-medium">
            ORCHESTRATION AUTOMATISÉE ET RÉPONSE AUX INCIDENTS (PLAYBOOK v2.4)
          </p>
        </div>
        <button className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20 active:scale-95">
          <Settings2 className="w-4 h-4" /> Créer un nouveau flux
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {PLAYBOOKS.map((pb) => (
          <motion.div 
            key={pb.id}
            whileHover={{ y: -4 }}
            className={cn("border rounded-2xl p-8 transition-all group relative overflow-hidden shadow-sm hover:shadow-md",
              theme === 'dark' ? "bg-slate-900 border-white/5 hover:border-blue-500/30" : "bg-white border-slate-200 hover:border-blue-300")}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl -mr-16 -mt-16 group-hover:bg-blue-500/10 transition-colors" />
            
            <div className="flex justify-between items-start mb-8">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <h3 className={cn("text-lg font-bold group-hover:text-blue-500 transition-colors",
                    theme === 'dark' ? "text-white" : "text-slate-900")}>{pb.name}</h3>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 text-[8px] font-black uppercase tracking-widest border border-emerald-500/20">
                    {pb.status}
                  </span>
                </div>
                <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest leading-none">
                  Déclencheur : <span className={theme === 'dark' ? "text-slate-300" : "text-slate-700"}>{pb.trigger}</span>
                </p>
              </div>
              <button
                onClick={() => runPlaybook(pb.name)}
                disabled={activePlaybook !== null}
                className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center transition-all disabled:opacity-50",
                  activePlaybook === pb.name
                    ? "bg-blue-600 text-white animate-pulse"
                    : theme === "dark"
                      ? "bg-white/5 border border-white/10 text-slate-400 hover:bg-blue-600 hover:border-blue-500 hover:text-white"
                      : "bg-slate-50 border border-slate-200 text-slate-600 hover:bg-blue-600 hover:text-white",
                )}
              >
                {activePlaybook === pb.name ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
              </button>
            </div>

            {activePlaybook === pb.name && (
              <div className="mb-6 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${execProgress}%` }}
                  className="h-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                />
              </div>
            )}

            <div className="relative">
              {/* Connector line */}
              <div className={cn("absolute top-1/2 left-0 w-full h-[1px] z-0",
                theme === 'dark' ? "bg-white/5" : "bg-slate-100")} />
              
              <div className="grid grid-cols-4 gap-4 relative z-10">
                {pb.steps.map((step, idx) => (
                  <div key={idx} className="flex flex-col items-center text-center space-y-3">
                    <div className={cn("w-12 h-12 rounded-full border flex items-center justify-center shrink-0 group-hover:border-blue-500/20 group-hover:bg-blue-500/5 transition-all shadow-sm",
                      theme === 'dark' ? "bg-slate-950 border-white/10" : "bg-white border-slate-200")}>
                      <step.icon className={cn("w-5 h-5 transition-colors",
                        theme === 'dark' ? "text-slate-400 group-hover:text-blue-500" : "text-slate-600 group-hover:text-blue-500")} />
                    </div>
                    <div className="space-y-1">
                      <p className={cn("text-[10px] font-black uppercase leading-none",
                        theme === 'dark' ? "text-slate-300" : "text-slate-700")}>{step.label}</p>
                      <p className="text-[8px] text-slate-500 leading-tight hidden md:block font-medium">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className={cn("mt-8 pt-6 border-t flex justify-between items-center text-[10px] uppercase font-bold tracking-tight",
              theme === 'dark' ? "border-white/5" : "border-slate-100")}>
              <div className="flex gap-4">
                <span className="text-slate-500 flex items-center gap-1.5"><Clock className="w-3 h-3" /> Exécuté {pb.lastExecution}</span>
                <span className="text-slate-500 flex items-center gap-1.5"><Zap className="w-3 h-3 text-amber-500" /> {pb.executionsTotal} Actions total</span>
              </div>
              <button className="text-blue-500 hover:text-blue-400 transition-colors flex items-center gap-1 italic">
                Voir logs détaillés <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </motion.div>
        ))}

        <div className={cn("border border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center group transition-all cursor-pointer min-h-[300px]",
          theme === 'dark' ? "bg-slate-900/50 border-white/10 hover:bg-slate-900/80 hover:border-blue-500/30" : "bg-slate-50 border-slate-300 hover:bg-white hover:border-blue-400 hover:shadow-xl")}>
          <div className={cn("w-16 h-16 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform",
            theme === 'dark' ? "bg-white/5" : "bg-white border border-slate-200")}>
            <Workflow className={cn("w-8 h-8 transition-colors", theme === 'dark' ? "text-slate-600 group-hover:text-blue-500" : "text-slate-400 group-hover:text-blue-500")} />
          </div>
          <h4 className={cn("font-bold uppercase tracking-widest text-xs", theme === 'dark' ? "text-slate-400" : "text-slate-600")}>Créer une automatisation intelligente</h4>
          <p className="text-slate-500 text-[10px] max-w-[200px] mt-2 italic font-medium">Glissez des blocs logiques pour définir la réponse JUCO IA.</p>
        </div>
      </div>
    </div>
  );
};
