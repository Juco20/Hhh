/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Ghost, MapPin, AlertTriangle, ShieldX, Fingerprint, Search, Globe, X, Activity, Info, Clock, Terminal } from 'lucide-react';
import { AttackerRecord, AttackInfo, cn } from '../lib/utils';

// Approximate coordinates for the visualization
const COORDINATES: Record<string, { x: number, y: number }> = {
  'Moscow, RU': { x: 60, y: 30 },
  'Beijing, CN': { x: 80, y: 45 },
  'Chicago, US': { x: 25, y: 40 },
  'Mountain View, US': { x: 15, y: 45 },
  'Berlin, DE': { x: 50, y: 35 },
  'Paris, FR': { x: 48, y: 40 },
  'London, UK': { x: 46, y: 35 },
  'Tokyo, JP': { x: 85, y: 45 },
  'Washington, US': { x: 20, y: 38 },
  'Lyon, FR': { x: 49, y: 42 },
  'Bordeaux, FR': { x: 47, y: 43 },
  'San Francisco, US': { x: 10, y: 44 },
  'Sydney, AU': { x: 85, y: 75 },
  'Sao Paulo, BR': { x: 30, y: 70 },
  'Marseille, FR': { x: 50, y: 44 },
  'Rome, IT': { x: 52, y: 42 },
  'Madrid, ES': { x: 45, y: 45 },
};

const WorldMap: React.FC<{ attackers: AttackerRecord[] }> = ({ attackers }) => {
  return (
    <div className="relative w-full aspect-[2/1] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden group shadow-sm">
      <div className="absolute inset-0 opacity-[0.03] dark:opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
      
      {/* Grid Lines */}
      <div className="absolute inset-0 grid grid-cols-12 grid-rows-6 pointer-events-none opacity-10 dark:opacity-20">
        {Array.from({ length: 72 }).map((_, i) => (
          <div key={i} className="border-[0.5px] border-slate-200 dark:border-white/20" />
        ))}
      </div>

      <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
        <Globe className="w-3 h-3 text-cyan-600 dark:text-cyan-500 animate-spin-slow" />
        <span className="text-[10px] font-bold text-slate-700 dark:text-white uppercase tracking-widest bg-white/80 dark:bg-black/40 backdrop-blur-sm px-2 py-1 rounded border border-slate-200 dark:border-white/10">Visualisation Géographique</span>
      </div>

      {/* Connection Pulse */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-1/2 h-1/2 bg-red-500/5 blur-3xl animate-pulse rounded-full" />
      </div>

      <svg viewBox="0 0 100 50" className="w-full h-full relative z-10 transition-colors">
        {/* Simplified Map Dots (Stylized) */}
        <path 
          d="M20,10 Q25,12 30,15 T40,10 M10,20 L15,25 L10,30 M80,10 Q85,15 90,20 M70,30 Q75,35 80,40" 
          stroke="currentColor" 
          strokeWidth="0.1" 
          fill="none" 
          className="text-slate-300 dark:text-slate-700" 
        />
        
        {/* Attacker Dots */}
        {attackers.map((attacker) => {
          const coord = COORDINATES[attacker.location] || { x: 50, y: 25 };
          return (
            <g key={attacker.ip} className="cursor-pointer group/dot">
              <motion.circle
                initial={{ r: 0 }}
                animate={{ r: attacker.riskScore > 80 ? 0.8 : 0.4 }}
                cx={coord.x}
                cy={coord.y}
                fill={attacker.status === 'blacklisted' ? '#ef4444' : '#f59e0b'}
                className="opacity-80"
              />
              <motion.circle
                initial={{ r: 0 }}
                animate={{ r: attacker.riskScore > 80 ? 2 : 1 }}
                cx={coord.x}
                cy={coord.y}
                fill={attacker.status === 'blacklisted' ? '#ef4444' : '#f59e0b'}
                className="opacity-20 pointer-events-none"
                transition={{ repeat: Infinity, duration: 2 }}
              />
              {/* Tooltip on move */}
              <title>{attacker.ip} ({attacker.location})</title>
            </g>
          );
        })}
      </svg>
      
      <div className="absolute bottom-4 right-4 flex gap-4 text-[8px] font-bold uppercase text-slate-400 dark:text-slate-500">
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
          <span>Haut Risque</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          <span>Signalé</span>
        </div>
      </div>
    </div>
  );
};

interface AttackerDatabaseProps {
  attackers: AttackerRecord[];
  attacks: AttackInfo[];
  onSetBlockingLevel: (ip: string, level: 'none' | 'temporary' | 'permanent' | 'strict') => void;
  onNotify?: (msg: string) => void;
  theme: 'dark' | 'light';
}

export const AttackerDatabase: React.FC<AttackerDatabaseProps> = ({ attackers, attacks, onSetBlockingLevel, onNotify, theme }) => {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedIp, setSelectedIp] = React.useState<string | null>(null);

  const filteredAttackers = React.useMemo(() => {
    if (!searchQuery) return attackers;
    const query = searchQuery.toLowerCase();
    return attackers.filter(a => 
      a.ip.toLowerCase().includes(query) || 
      a.location.toLowerCase().includes(query) ||
      (a.city?.toLowerCase().includes(query)) ||
      (a.country?.toLowerCase().includes(query))
    );
  }, [attackers, searchQuery]);

  const selectedAttacker = React.useMemo(() => 
    attackers.find(a => a.ip === selectedIp),
    [attackers, selectedIp]
  );

  const attackerHistory = React.useMemo(() => 
    attacks.filter(a => a.sourceIp === selectedIp).slice(0, 10),
    [attacks, selectedIp]
  );

  const downloadCSV = () => {
    if (attackers.length === 0) return;
    
    const headers = ['IP', 'Location', 'Total Attempts', 'Last Attack Type', 'Risk Score', 'Status', 'Blocking Level'];
    const rows = attackers.map(a => [
      a.ip,
      `"${a.location}"`, 
      a.totalAttempts,
      a.lastAttackType,
      `${a.riskScore}%`,
      a.status,
      a.blockingLevel || 'none'
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `cyber_attacker_report_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
    URL.revokeObjectURL(url);
    if (onNotify) onNotify("RÉPERTOIRE D'INTEL EXPORTÉ AU FORMAT CSV.");
  };

  return (
    <div className="space-y-8 font-mono pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold dark:text-white flex items-center gap-2">
            <Fingerprint className="w-6 h-6 text-red-500" />
            RÉPERTOIRE DES CYBER-AGGRESSEURS
          </h2>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Base de données des entités malveillantes identifiées</p>
        </div>
        
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Filtrer par IP ou lieu..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs focus:ring-2 focus:ring-red-500/50 outline-none transition-all placeholder:text-slate-400 shadow-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
        <div className="xl:col-span-2">
          <div className="bg-white dark:bg-[#0d1117] border border-slate-200 dark:border-white/10 rounded-3xl overflow-hidden shadow-xl transition-colors">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className={cn("text-[9px] uppercase tracking-[0.2em] font-bold border-b",
                    theme === 'dark' ? "bg-white/5 text-slate-500 border-white/5" : "bg-slate-50 text-slate-600 border-slate-200")}>
                    <th className="px-6 py-4">Identification IP</th>
                    <th className="px-6 py-4">Localisation Originelle</th>
                    <th className="px-6 py-4">Dernier Vecteur</th>
                    <th className="px-6 py-4 text-center">Score / Intensité</th>
                    <th className="px-6 py-4">Niveau de Blocage</th>
                    <th className="px-6 py-4 text-right">Statut Firewall</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  <AnimatePresence initial={false}>
                    {filteredAttackers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-20 text-center opacity-20">
                          <div className="flex flex-col items-center gap-4">
                            <Ghost className="w-12 h-12" />
                            <p className="text-[10px] uppercase tracking-[0.3em] font-bold">AUCUN PROFIL CORRESPONDANT</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredAttackers.map((attacker) => (
                        <motion.tr 
                          key={attacker.ip}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          onClick={() => setSelectedIp(attacker.ip)}
                          className={cn(
                            "group hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors cursor-pointer relative",
                            selectedIp === attacker.ip ? "bg-slate-100 dark:bg-white/[0.06]" : ""
                          )}
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className={cn(
                                "w-2 h-2 rounded-full",
                                attacker.riskScore > 80 ? "bg-red-500" : "bg-amber-500"
                              )} />
                              <span className="text-xs font-bold dark:text-slate-200">{attacker.ip}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col gap-0.5">
                              <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-500">
                                <MapPin className="w-3 h-3 text-slate-400" />
                                <span className="text-[11px] font-bold text-slate-900 dark:text-slate-200">
                                  {attacker.city ? `${attacker.city}, ${attacker.country}` : attacker.location}
                                </span>
                              </div>
                              <span className="text-[9px] text-slate-400 dark:text-slate-600 pl-4.5 uppercase">{attacker.location}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="px-2 py-0.5 bg-red-500/10 border border-red-500/20 rounded inline-block">
                              <span className="text-[10px] text-red-500 dark:text-red-400 font-bold uppercase">{attacker.lastAttackType}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col items-center gap-1.5">
                              <div className="w-full h-1 max-w-[80px] bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                                <motion.div 
                                  className={cn(
                                    "h-full",
                                    attacker.riskScore > 80 ? "bg-red-500" : "bg-amber-500"
                                  )}
                                  animate={{ width: `${attacker.riskScore}%` }}
                                />
                              </div>
                              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-600">{attacker.totalAttempts} REQ</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col gap-1.5">
                              <div className="flex items-center gap-1">
                                {(['none', 'temporary', 'permanent', 'strict'] as const).map((level) => (
                                  <button
                                    key={level}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onSetBlockingLevel(attacker.ip, level);
                                    }}
                                    className={cn(
                                      "px-2 py-1 rounded text-[7px] font-bold uppercase transition-all border shrink-0",
                                      (attacker.blockingLevel || 'none') === level
                                        ? "bg-red-500/20 border-red-500/40 text-red-600 dark:text-red-400"
                                        : "bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-400 hover:border-slate-300 dark:hover:border-white/10"
                                    )}
                                  >
                                    {level === 'none' ? 'OFF' : 
                                     level === 'temporary' ? 'TEMP' :
                                     level === 'permanent' ? 'PERM' : 'STRIC'}
                                  </button>
                                ))}
                              </div>
                              <span className="text-[7px] text-slate-400 dark:text-slate-700 uppercase font-bold px-1">
                                Politique: {attacker.blockingLevel || 'aucune'}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className={cn(
                              "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border",
                              attacker.status === 'blacklisted' 
                                ? "bg-red-500/10 text-red-600 border-red-500/20 dark:bg-red-500/20 dark:text-red-500 dark:border-red-500/30" 
                                : "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:bg-amber-500/20 dark:text-amber-500 dark:border-amber-500/30"
                            )}>
                              {attacker.status === 'blacklisted' && <ShieldX className="w-3 h-3" />}
                              {attacker.status}
                            </div>
                          </td>
                        </motion.tr>
                      ))
                    )}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="xl:col-span-1 space-y-6">
          <WorldMap attackers={attackers} />
          
          <div className="bg-slate-100 dark:bg-[#1a1a1c] border border-slate-200 dark:border-white/5 p-6 rounded-2xl space-y-4 shadow-sm">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] dark:text-white">Analyse de Menace</h3>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed italic">
              "Le répertoriage systématique des IPs permet de mettre en place des listes noires globales (RBL) qui bloquent les menaces avant même qu'elles n'atteignent le périmètre du réseau."
            </p>
          </div>
            
          <div className="bg-gradient-to-r from-red-600/5 to-transparent border border-red-500/10 p-6 rounded-2xl flex flex-col gap-4 shadow-sm">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-widest dark:text-white">Partage d'Intelligence Communaire</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Exportez cette base de données au format CSV pour analyse externe ou archivage de sécurité.</p>
            </div>
            <button 
              onClick={downloadCSV}
              className="w-full px-6 py-3 bg-red-600 hover:bg-red-700 text-white border border-red-500/50 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all shrink-0 shadow-lg shadow-red-500/20"
            >
              Exporter CSV
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selectedAttacker && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedIp(null)}
              className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm z-[100]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-lg bg-white dark:bg-[#0d1117] border-l border-slate-200 dark:border-white/10 z-[101] shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 dark:border-white/10 flex items-center justify-between bg-white/10 dark:bg-white/2 sticky top-0 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                    <Fingerprint className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold dark:text-white tracking-tight">{selectedAttacker.ip}</h3>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest">
                      {selectedAttacker.city && selectedAttacker.country 
                        ? `${selectedAttacker.city}, ${selectedAttacker.country}` 
                        : selectedAttacker.location}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedIp(null)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-white/10 rounded-full transition-colors group"
                >
                  <X className="w-5 h-5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-white" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 scrollbar-hide space-y-8">
                {/* Score Summary */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 dark:bg-white/5 p-4 rounded-2xl border border-slate-100 dark:border-white/5 shadow-sm">
                    <p className="text-[9px] font-bold text-slate-500 uppercase mb-1 tracking-widest">Score de Risque</p>
                    <div className="flex items-end justify-between">
                      <span className={cn(
                        "text-3xl font-bold font-mono tracking-tighter",
                        selectedAttacker.riskScore > 80 ? "text-red-500" : "text-amber-500"
                      )}>{selectedAttacker.riskScore}%</span>
                      <Activity className={cn(
                        "w-5 h-5 mb-1",
                        selectedAttacker.riskScore > 80 ? "text-red-500" : "text-amber-500"
                      )} />
                    </div>
                  </div>
                  <div className="bg-slate-50 dark:bg-white/5 p-4 rounded-2xl border border-slate-100 dark:border-white/5 shadow-sm">
                    <p className="text-[9px] font-bold text-slate-500 uppercase mb-1 tracking-widest">Total Tentatives</p>
                    <div className="flex items-end justify-between">
                      <span className="text-3xl font-bold font-mono tracking-tighter dark:text-white">{selectedAttacker.totalAttempts}</span>
                      <Terminal className="w-5 h-5 mb-1 text-cyan-500" />
                    </div>
                  </div>
                </div>

                {/* Status and Blocking */}
                <div className="space-y-4">
                   <div className="flex items-center gap-2">
                    <Info className="w-4 h-4 text-slate-400" />
                    <h4 className="text-[10px] font-bold dark:text-white uppercase tracking-widest">Informations Réseau & Blocage</h4>
                  </div>
                  <div className="bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/5 p-4 space-y-4 shadow-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">Statut Firewall Actuel</span>
                      <div className={cn(
                        "px-3 py-1 rounded-full text-[9px] font-bold uppercase",
                        selectedAttacker.status === 'blacklisted' ? "bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-red-500" : "bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-500"
                      )}>
                        {selectedAttacker.status}
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">Niveau de Restriction</span>
                      <span className="text-[11px] font-bold dark:text-white uppercase">{selectedAttacker.blockingLevel || 'Aucun'}</span>
                    </div>
                    <div className="pt-2 border-t border-slate-200 dark:border-white/5">
                      <p className="text-[9px] text-slate-500 uppercase font-bold mb-3 tracking-widest">Modifier le niveau de blocage</p>
                      <div className="grid grid-cols-4 gap-2">
                        {(['none', 'temporary', 'permanent', 'strict'] as const).map((level) => (
                          <button
                            key={level}
                            onClick={() => onSetBlockingLevel(selectedAttacker.ip, level)}
                            className={cn(
                              "py-2 rounded text-[8px] font-bold uppercase transition-all border shadow-sm",
                              (selectedAttacker.blockingLevel || 'none') === level
                                ? "bg-red-500/10 dark:bg-red-500/30 border-red-500/30 dark:border-red-500/50 text-red-600 dark:text-red-400"
                                : "bg-white dark:bg-white/5 border-slate-200 dark:border-white/5 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/10"
                            )}
                          >
                            {level}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Attack History Log */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <h4 className="text-[10px] font-bold dark:text-white uppercase tracking-widest">Journal des Dernières Attaques</h4>
                  </div>
                  <div className="space-y-2">
                    {attackerHistory.length === 0 ? (
                      <div className="bg-slate-50 dark:bg-white/2 border border-dashed border-slate-200 dark:border-white/5 rounded-xl p-8 text-center">
                        <p className="text-[10px] text-slate-400 dark:text-slate-600 uppercase tracking-widest font-bold font-mono">Aucun historique récent disponible</p>
                      </div>
                    ) : (
                      attackerHistory.map((hit) => (
                        <div key={hit.id} className="bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 p-3 rounded-xl flex items-center justify-between group hover:border-slate-300 dark:hover:border-white/10 transition-colors shadow-sm">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className={cn(
                                "text-[10px] font-bold uppercase",
                                hit.severity === 'critical' ? "text-red-600 dark:text-red-500" : "text-amber-600 dark:text-amber-500"
                              )}>
                                {hit.type}
                              </span>
                              <span className="text-[8px] text-slate-400 dark:text-slate-600 font-mono">Port {hit.port}</span>
                            </div>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">{hit.description}</p>
                          </div>
                          <div className="text-right">
                             <p className="text-[9px] text-slate-400 dark:text-slate-500 font-mono">{new Date(hit.timestamp).toLocaleTimeString()}</p>
                             <div className="flex items-center gap-1.5 justify-end mt-1">
                                <span className="text-[8px] text-cyan-600 dark:text-cyan-500/60 uppercase font-mono">{hit.target}</span>
                             </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 dark:border-white/10 bg-slate-50 dark:bg-white/2 space-y-3">
                 <button 
                  onClick={() => {
                    const traceMsg = `DÉBUT TRACEBACK FORENSIQUE POUR ${selectedAttacker.ip}... SOURCE: ${selectedAttacker.location}. INFRASTRUCTURE DÉTECTÉE: ASN-${Math.floor(Math.random()*100000)}.`;
                    if (onNotify) onNotify(traceMsg);
                  }}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold uppercase tracking-[0.2em] rounded-xl transition-all shadow-xl shadow-blue-500/20 flex items-center justify-center gap-2"
                 >
                   <Terminal className="w-4 h-4" />
                   Traceback & Recon Intelligence
                 </button>
                 <button 
                  onClick={() => {
                    onSetBlockingLevel(selectedAttacker.ip, 'strict');
                    setSelectedIp(null);
                  }}
                  className="w-full py-3 bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold uppercase tracking-[0.2em] rounded-xl transition-all shadow-xl shadow-red-500/20 flex items-center justify-center gap-2"
                 >
                   <ShieldX className="w-4 h-4" />
                   Réponse d'urgence (Strict)
                 </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
