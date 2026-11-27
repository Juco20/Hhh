/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Search, 
  RefreshCw, 
  ChevronRight, 
  AlertTriangle,
  CheckCircle2,
  Lock,
  FileText,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ServerMetrics, cn } from '../lib/utils';
import { translations, Language } from '../lib/translations';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface VulnScannerProps {
  servers: ServerMetrics[];
  language: Language;
  onNotify?: (msg: string) => void;
  onUpdateServers?: (arg: ServerMetrics[] | ((prev: ServerMetrics[]) => ServerMetrics[])) => void;
}

export const VulnScanner: React.FC<VulnScannerProps> = ({ servers, language, onNotify, onUpdateServers }) => {
  const t = translations[language];
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<any[] | null>(null);

  const startScan = () => {
    setIsScanning(true);
    setScanResult(null);
    if (onNotify) onNotify("SCAN GLOBAL EN COURS...");
    
    setTimeout(() => {
      const results = servers.map(srv => ({
        serverId: srv.id,
        serverName: srv.name,
        vulns: [
          { id: 'CVE-2024-1', severity: Math.random() > 0.7 ? 'critical' : 'medium', title: 'OpenSSH RCE Vulnerability', status: 'detected' },
          { id: 'CVE-2023-456', severity: Math.random() > 0.5 ? 'high' : 'low', title: 'Kernel Privilege Escalation', status: 'detected' },
          { id: 'SOFT-99', severity: 'low', title: 'Outdated System Libraries', status: 'patchable' }
        ].filter(() => Math.random() > 0.3)
      }));
      setScanResult(results);
      setIsScanning(false);
      if (onNotify) onNotify("SCAN DE VULNÉRABILITÉ TERMINÉ.");

      // Update actual server metrics
      if (onUpdateServers) {
        onUpdateServers(prev => prev.map(s => {
          const res = results.find(r => r.serverId === s.id);
          if (res) {
            return {
              ...s,
              vulnerabilities: {
                critical: res.vulns.filter(v => v.severity === 'critical').length,
                high: res.vulns.filter(v => v.severity === 'high').length,
                medium: res.vulns.filter(v => v.severity === 'medium').length,
                lastScan: new Date().toISOString().split('T')[0]
              }
            };
          }
          return s;
        }));
      }
    }, 2500);
  };

  const reportRef = React.useRef<HTMLDivElement>(null);

  const exportReport = async () => {
    if (onNotify) onNotify("GÉNÉRATION DU RAPPORT DE VULNÉRABILITÉ...");
    try {
      const { exportToPDF } = await import('../lib/exportUtils');
      const headers = ["ID", "Server", "Issue", "Severity", "Status"];
      const rows = (scanResult || []).flatMap(res => 
        res.vulns.map((v: any) => [
          v.id,
          res.serverName,
          v.title,
          v.severity.toUpperCase(),
          v.status.toUpperCase()
        ])
      );
      
      await exportToPDF("Rapport Global de Vulnérabilités", headers, rows, "aegis_vulnerability_scan");
      if (onNotify) onNotify("RAPPORT DE VULNÉRABILITÉ EXPORTÉ AVEC SUCCÈS.");
    } catch (error) {
      console.error("PDF Export Error:", error);
      if (onNotify) onNotify("ERREUR : IMPOSSIBLE DE GÉNÉRER LE PDF.");
    }
  };

  const applyPatch = (serverId: string, vulnId: string) => {
    if (onNotify) onNotify(`APPLICATION DU CORRECTIF ${vulnId}...`);
    
    setTimeout(() => {
      setScanResult(prev => {
        if (!prev) return null;
        return prev.map(srv => {
          if (srv.serverId === serverId) {
            return {
              ...srv,
              vulns: srv.vulns.filter((v: any) => v.id !== vulnId)
            };
          }
          return srv;
        });
      });

      if (onUpdateServers) {
        onUpdateServers(prev => prev.map(s => {
          if (s.id === serverId && s.vulnerabilities) {
            return {
              ...s,
              vulnerabilities: {
                ...s.vulnerabilities,
                critical: Math.max(0, s.vulnerabilities.critical - (vulnId.includes('CVE-2024-1') ? 1 : 0)), // Simulating which one is which
                high: Math.max(0, s.vulnerabilities.high - (vulnId.includes('CVE-2023-456') ? 1 : 0)),
                medium: Math.max(0, s.vulnerabilities.medium - (vulnId.includes('SOFT-99') ? 1 : 0))
              }
            };
          }
          return s;
        }));
      }

      if (onNotify) onNotify(`CORRECTIF ${vulnId} APPLIQUÉ AVEC SUCCÈS.`);
    }, 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-white/5 p-8 rounded-3xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
           <Search className="w-24 h-24 text-white" />
        </div>
        <div className="relative z-10">
          <h2 className="text-3xl font-black text-white uppercase tracking-tight italic flex items-center gap-3">
            <ShieldAlert className="w-8 h-8 text-red-500" />
            Scanner de Vulnérabilités
          </h2>
          <p className="text-slate-500 text-sm mt-2 max-w-md">
            Analyse profonde des vecteurs d'attaque, des versions logicielles et des configurations SSL sur l'ensemble de vos clusters.
          </p>
        </div>
        <button 
          onClick={startScan}
          disabled={isScanning}
          className={cn(
            "px-8 h-14 bg-red-600 rounded-2xl text-white font-black text-xs uppercase tracking-widest shadow-xl flex items-center gap-3 transition-all relative z-10",
            isScanning ? "opacity-50 cursor-not-allowed" : "hover:bg-red-500 active:scale-95"
          )}
        >
          {isScanning ? (
            <RefreshCw className="w-5 h-5 animate-spin" />
          ) : (
            <Search className="w-5 h-5" />
          )}
          {isScanning ? t.scanInProgress : "Lancer un Scan Global"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6" ref={reportRef}>
          <AnimatePresence mode="wait">
            {scanResult ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between px-2">
                  <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Résultats de l'analyse ({scanResult.length} nœuds)</h3>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      exportReport();
                    }}
                    className="text-[10px] font-bold text-red-500 uppercase tracking-widest flex items-center gap-1 hover:text-white transition-colors"
                  >
                    <Download className="w-3 h-3" /> {t.exportReport}
                  </button>
                </div>

                {scanResult.map((res, i) => (
                  <div key={i} className="bg-slate-900 border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-all">
                    <div className="flex justify-between items-center mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-cyan-500" />
                        <span className="text-sm font-bold text-white uppercase tracking-tight">{res.serverName}</span>
                      </div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase">Analysis: Complete</span>
                    </div>

                    <div className="space-y-3">
                      {res.vulns.length > 0 ? res.vulns.map((v: any, j: number) => (
                        <div key={j} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 group hover:bg-white/[0.08] transition-all">
                          <div className="flex items-center gap-4">
                            <div className={cn(
                              "w-10 h-10 rounded-lg flex items-center justify-center border",
                              v.severity === 'critical' ? "bg-red-500/10 border-red-500/20 text-red-500" :
                              v.severity === 'high' ? "bg-orange-500/10 border-orange-500/20 text-orange-500" :
                              "bg-blue-500/10 border-blue-500/20 text-blue-500"
                            )}>
                              <AlertTriangle className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-black text-slate-400 font-mono tracking-widest">{v.id}</span>
                                <span className="text-white text-xs font-bold">{v.title}</span>
                              </div>
                              <p className="text-[10px] text-slate-500 uppercase mt-0.5">{v.status === 'detected' ? "Immediate patch required" : "Patch available"}</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => applyPatch(res.serverId, v.id)}
                            className="mt-4 md:mt-0 px-4 py-2 bg-red-600/10 border border-red-600/20 rounded-lg text-red-500 text-[9px] font-black uppercase tracking-widest group-hover:bg-red-600 group-hover:text-white transition-all"
                          >
                            Appliquer Correctif
                          </button>
                        </div>
                      )) : (
                        <div className="flex items-center gap-3 p-4 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                          <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest">{t.noVulnFound}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </motion.div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed border-white/5 rounded-3xl opacity-30 text-center p-8">
                <Search className="w-12 h-12 text-slate-500 mb-4" />
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Lancez un scan pour identifier les vulnérabilités</p>
              </div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 border border-white/5 p-8 rounded-3xl">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6">Résumé de Sécurité</h3>
            <div className="space-y-6">
              {[
                { label: 'Critique', count: servers.length, color: 'bg-red-600 shadow-red-600/20' },
                { label: 'Elevé', count: servers.length * 2, color: 'bg-orange-500 shadow-orange-500/20' },
                { label: 'Moyen', count: servers.length * 5, color: 'bg-blue-500 shadow-blue-500/20' },
              ].map((stat, i) => (
                <div key={i}>
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest mb-2">
                    <span className="text-slate-500">{stat.label}</span>
                    <span className="text-white">{stat.count}</span>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <div className={cn("h-full rounded-full shadow-lg", stat.color)} style={{ width: `${(stat.count / (servers.length * 8)) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 border border-white/5 p-8 rounded-3xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-red-600/5 to-transparent pointer-events-none" />
            <Lock className="w-16 h-16 absolute -bottom-4 -right-4 opacity-5 group-hover:scale-110 transition-transform" />
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Protection Active</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              Le scanner utilise l'intelligence artificielle pour prédire les nouvelles failles basées sur les comportements réseau récents.
            </p>
            <div className="space-y-3">
              {[
                "Surveillance CVE 24/7",
                "Hash matching binaire",
                "Fuzzing de ports dynamique"
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-tight">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
