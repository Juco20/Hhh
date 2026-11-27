/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldAlert, ShieldCheck, ShieldClose, AlertTriangle, Info } from 'lucide-react';
import { AttackType } from '../lib/utils';

export const ATTACK_TYPES_INFO = [
  {
    type: AttackType.DDOS,
    description: "Saturer les ressources réseau par un volume massif de paquets. Module: Traffic-Volume Analyzer.",
    dangerLevel: "Critique",
    prevention: "Stratégie: Activation du filtrage Anycast & limitation du débit (Rate Limiting) au niveau du routeur.",
  },
  {
    type: AttackType.PORT_SCAN,
    description: "Recherche de ports ouverts pour identifier les services vulnérables. Module: Port-Attempt Tracker.",
    dangerLevel: "Moyen",
    prevention: "Stratégie: Blocage automatique temporaire de l'IP après 5 tentatives sur des ports fermés.",
  },
  {
    type: AttackType.LOGIN_ATTEMPT,
    description: "Essais répétés d'accès aux services SSH/FTP/Web. Module: Auth-Sentry (Brute-Force Detection).",
    dangerLevel: "Élevé",
    prevention: "Stratégie: Activation immédiate de Fail2Ban et isolement du compte cible si les essais persistent.",
  },
  {
    type: AttackType.SQL_INJECTION,
    description: "Injection de code via des formulaires non sécurisés. Module: WAF (Web Application Firewall).",
    dangerLevel: "Critique",
    prevention: "Stratégie: Inspection des payloads HTTP et sanitisation forcée des entrées en temps réel.",
  },
  {
    type: AttackType.MALWARE,
    description: "Téléchargement ou exécution de fichiers suspects. Module: Integrity-Scanner (File Watcher).",
    dangerLevel: "Critique",
    prevention: "Stratégie: Mise en quarantaine instantanée du fichier et arrêt des processus liés.",
  },
  {
    type: AttackType.XSS,
    description: "Exécution de scripts malveillants dans le navigateur client. Module: Content-Security Filter.",
    dangerLevel: "Moyen",
    prevention: "Stratégie: Application stricte des headers CSP (Content Security Policy).",
  }
];

export const AttackLibrary: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  return (
    <div className="space-y-6 font-sans">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ATTACK_TYPES_INFO.map((item, idx) => (
          <div 
            key={item.type} 
            onClick={() => onNotify && onNotify(`ANALYSE DU VECTEUR ${item.type} ACTIVÉE.`)}
            className="group bg-white/5 border border-white/5 p-4 rounded-xl hover:border-cyan-500/30 transition-all duration-300 flex flex-col justify-between cursor-pointer active:scale-95"
          >
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-bold text-cyan-400 font-mono tracking-tighter">0{idx + 1}.</span>
                <h3 className="text-xs font-bold text-white uppercase tracking-widest">{item.type}</h3>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed mb-4">
                {item.description}
              </p>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[9px] uppercase tracking-widest text-slate-500 font-bold border-t border-white/5 pt-3">
                <span>Danger Level</span>
                <span className={item.dangerLevel === 'Critique' ? 'text-red-500' : 'text-amber-500'}>
                  {item.dangerLevel}
                </span>
              </div>
              <div className="text-[10px] text-emerald-400/80 bg-emerald-500/5 p-2 rounded border border-emerald-500/10 italic">
                {item.prevention}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
