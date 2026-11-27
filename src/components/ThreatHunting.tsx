/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Brain, Search, Send, ShieldAlert, Zap, AlertCircle, Loader2, Target, History } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { translations, Language } from '../lib/translations';
import { AttackInfo, ServerMetrics, cn } from '../lib/utils';
import Markdown from 'react-markdown';

interface ThreatHuntingProps {
  language: Language;
  attacks: AttackInfo[];
  servers: ServerMetrics[];
}

export const ThreatHunting: React.FC<ThreatHuntingProps> = ({ language, attacks, servers }) => {
  const t = translations[language];
  const [query, setQuery] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<{
    analysis: string;
    confidence: number;
    recommendations: string[];
    timestamp: number;
  } | null>(null);

  const handleHunt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/gemini/threat-hunt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          systemState: {
            activeAttacks: attacks.slice(0, 10).map(a => ({ type: a.type, source: a.sourceIp, severity: a.severity })),
            infrastructure: servers.map(s => ({ name: s.name, load: s.cpu, status: s.cpu > 80 ? 'STRESSED' : 'HEALTHY' }))
          }
        })
      });

      if (!response.ok) throw new Error('Query failed');
      const data = await response.json();
      setResults({ ...data, timestamp: Date.now() });
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-3">
            <Brain className="w-6 h-6 text-fuchsia-500" />
            {t.threatHunting}
          </h2>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
            {t.aiConsultant}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Main Input Area */}
          <div className="bg-slate-900 border border-white/5 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <Search className="w-32 h-32 text-fuchsia-500" />
            </div>
            
            <form onSubmit={handleHunt} className="relative z-10">
              <p className="text-[10px] font-black text-fuchsia-500 uppercase tracking-widest mb-4 italic">
                JUCO AI Query Interface
              </p>
              <h3 className="text-xl font-bold text-white mb-6">Quel aspect de la sécurité réseau souhaitez-vous examiner ?</h3>
              
              <div className="relative">
                <textarea 
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ex: Analysez les corrélations entre les pics de charge CPU et les tentatives de brute-force SSH..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 text-sm text-white placeholder:text-slate-600 focus:border-fuchsia-500 transition-all outline-none min-h-[120px] resize-none"
                />
                <button 
                  disabled={isAnalyzing || !query.trim()}
                  className="absolute bottom-4 right-4 h-10 px-6 bg-fuchsia-600 hover:bg-fuchsia-500 disabled:opacity-50 disabled:hover:bg-fuchsia-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 shadow-lg shadow-fuchsia-600/20"
                >
                  {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {isAnalyzing ? "Analyse en cours..." : "Lancer la chasse"}
                </button>
              </div>
            </form>
          </div>

          {/* Results Area */}
          <AnimatePresence mode="wait">
            {results && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900 border border-white/5 rounded-3xl p-8"
              >
                <div className="flex justify-between items-start mb-8">
                  <div>
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] block mb-1">Rapport d'Intelligence</span>
                    <h4 className="text-lg font-bold text-white">Analyse de Menace Sophistiquée</h4>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1">Confidence Score</span>
                    <span className="text-2xl font-black text-fuchsia-500 font-mono italic">{results.confidence}%</span>
                  </div>
                </div>

                <div className="prose prose-invert max-w-none mb-10 overflow-hidden">
                  <div className="text-sm text-slate-300 leading-relaxed space-y-4 markdown-body">
                    <Markdown>{results.analysis}</Markdown>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {results.recommendations.map((rec, i) => (
                    <div key={i} className="flex gap-4 p-4 bg-white/5 rounded-2xl border border-white/5 group hover:border-fuchsia-500/30 transition-colors">
                      <div className="w-8 h-8 rounded-lg bg-fuchsia-600/10 flex items-center justify-center shrink-0 border border-fuchsia-500/20 group-hover:bg-fuchsia-600 group-hover:text-white transition-all">
                        <Zap className="w-4 h-4 text-fuchsia-500 group-hover:text-white" />
                      </div>
                      <p className="text-[11px] font-medium text-slate-300 leading-snug">{rec}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 border border-white/5 p-6 rounded-3xl">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 flex items-center gap-2">
              <History className="w-4 h-4" />
              Historique de Chasse
            </h3>
            <div className="space-y-4 opacity-50">
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <p className="text-[10px] font-bold text-white">Shadow Pattern Analysis</p>
                <p className="text-[9px] text-slate-500 mt-1 italic">Simulation d'analyse réussie (98%)</p>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <p className="text-[10px] font-bold text-white">Ghost Node Discovery</p>
                <p className="text-[9px] text-slate-500 mt-1 italic">Aucune anomalie DNS détectée</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-fuchsia-600 to-indigo-600 p-8 rounded-3xl text-white relative overflow-hidden group">
            <Brain className="w-24 h-24 absolute -bottom-4 -right-4 opacity-10 transform -rotate-12 group-hover:scale-110 transition-transform" />
            <h4 className="text-xl font-black uppercase tracking-tight mb-2">IA JUCO Pro</h4>
            <p className="text-xs text-white/70 leading-relaxed mb-6">
              Connecté à Gemini 3.5. Capable d'analyser les logs système en temps réel pour déceler des signaux faibles de compromission.
            </p>
            <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest">
              <div className="w-2 h-2 rounded-full bg-white animate-ping" />
              Cognition Active
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
