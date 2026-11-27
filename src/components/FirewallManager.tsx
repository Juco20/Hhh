/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Shield,
  ShieldOff,
  Plus,
  Trash2,
  Clock,
  Globe,
  Fingerprint,
  Lock,
  ShieldAlert,
  BarChart3,
  Activity,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { FirewallRule, cn } from "../lib/utils";
import { translations, Language } from "../lib/translations";

interface FirewallManagerProps {
  language: Language;
  rules: FirewallRule[];
  onAddRule: (rule: Omit<FirewallRule, "id" | "createdAt">) => void;
  onRemoveRule: (id: string) => void;
}

export const FirewallManager: React.FC<FirewallManagerProps> = ({
  language,
  rules,
  onAddRule,
  onRemoveRule,
}) => {
  const t = translations[language];
  const [showAddForm, setShowAddForm] = useState(false);
  const [hitCounts, setHitCounts] = useState<Record<string, number>>({});
  const [newRule, setNewRule] = useState<Partial<FirewallRule>>({
    ip: "",
    action: "block",
    description: "",
    priority: 100,
  });

  // Simulate rule hits
  useEffect(() => {
    const interval = setInterval(() => {
      setHitCounts((prev) => {
        const next = { ...prev };
        rules.forEach((rule) => {
          if (rule.action === "block" && Math.random() > 0.7) {
            next[rule.id] =
              (next[rule.id] || 0) + Math.floor(Math.random() * 5);
          }
        });
        return next;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [rules]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newRule.ip && newRule.action && newRule.description) {
      onAddRule(newRule as Omit<FirewallRule, "id" | "createdAt">);
      setNewRule({ ip: "", action: "block", description: "", priority: 100 });
      setShowAddForm(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-white uppercase tracking-tighter italic flex items-center gap-3">
            <Lock className="w-8 h-8 text-red-500" />
            Layer-7 Nexus Wall
          </h2>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mt-1">
            Contrôle d'accès adaptatif & Filtrage de paquets IA
          </p>
        </div>

        <div className="flex gap-4">
          <div className="bg-white/5 border border-white/5 rounded-2xl px-6 py-3 flex flex-col items-center">
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">
              Dropped Packets
            </span>
            <span className="text-xl font-black text-red-500">
              {Object.values(hitCounts)
                .reduce((a, b) => a + b, 0)
                .toLocaleString()}
            </span>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-6 h-14 bg-red-600 hover:bg-red-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3 shadow-lg shadow-red-600/20 active:scale-95"
          >
            <Plus className="w-5 h-5" />
            Ajouter une règle
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-slate-900 border border-white/10 rounded-[2rem] p-8 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-12 opacity-[0.02] -rotate-12">
              <ShieldAlert className="w-32 h-32 text-white" />
            </div>

            <form
              onSubmit={handleSubmit}
              className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-6"
            >
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Adresse IP / CIDR
                </label>
                <input
                  type="text"
                  placeholder="e.g. 192.168.1.1"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all"
                  value={newRule.ip}
                  onChange={(e) =>
                    setNewRule({ ...newRule, ip: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Politique
                </label>
                <select
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all appearance-none"
                  value={newRule.action}
                  onChange={(e) =>
                    setNewRule({ ...newRule, action: e.target.value as any })
                  }
                >
                  <option value="block">BLOCK PREVENTIVE</option>
                  <option value="allow">ALLOW TRUSTED</option>
                  <option value="challenge">JS CHALLENGE</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Description Intel
                </label>
                <input
                  type="text"
                  placeholder="Classification de la menace"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all"
                  value={newRule.description}
                  onChange={(e) =>
                    setNewRule({ ...newRule, description: e.target.value })
                  }
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full h-12 bg-white text-slate-950 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all shadow-xl active:scale-95"
                >
                  Déployer la Règle
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-[#080a0f] border border-white/5 rounded-[2.5rem] overflow-hidden ring-1 ring-white/5">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/5">
                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                  Entité Cible
                </th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                  Politique Active
                </th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                  Analytique Hits
                </th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                  Dernière Capture
                </th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <AnimatePresence mode="popLayout">
                {rules.map((rule) => (
                  <motion.tr
                    key={rule.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="hover:bg-white/[0.02] transition-colors group"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-900 border border-white/5 flex items-center justify-center">
                          <Globe className="w-4 h-4 text-slate-500" />
                        </div>
                        <div>
                          <span className="text-xs font-mono text-white font-bold block">
                            {rule.ip}
                          </span>
                          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">
                            "{rule.description}"
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div
                        className={cn(
                          "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border",
                          rule.action === "block"
                            ? "bg-red-500/10 text-red-500 border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.1)]"
                            : rule.action === "allow"
                              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                              : "bg-amber-500/10 text-amber-500 border-amber-500/20",
                        )}
                      >
                        <div
                          className={cn(
                            "w-1.5 h-1.5 rounded-full",
                            rule.action === "block"
                              ? "bg-red-500 animate-pulse"
                              : "bg-emerald-500",
                          )}
                        />
                        {rule.action}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <BarChart3 className="w-4 h-4 text-slate-600" />
                        <span className="text-sm font-black text-white font-mono">
                          {(hitCounts[rule.id] || 0).toLocaleString()}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2 text-slate-500">
                        <Clock className="w-4 h-4" />
                        <span className="text-[10px] font-mono">
                          {new Date(rule.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <button
                        onClick={() => onRemoveRule(rule.id)}
                        className="p-3 hover:bg-red-500/10 text-slate-600 hover:text-red-500 rounded-xl transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          {rules.length === 0 && (
            <div className="p-24 text-center">
              <div className="w-20 h-20 bg-slate-900 border border-white/5 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-inner">
                <ShieldOff className="w-8 h-8 text-slate-700" />
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">
                Aucune règle configurée sur le cluster actuel
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Analytics Footer */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            label: "Security Posture",
            val: "HARDENED",
            icon: Shield,
            color: "text-blue-500",
          },
          {
            label: "Ingress filtering",
            val: "100% active",
            icon: Activity,
            color: "text-emerald-500",
          },
          {
            label: "Threat Intelligence",
            val: "Synced",
            icon: ShieldAlert,
            color: "text-red-500",
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="bg-slate-900 border border-white/5 p-6 rounded-3xl flex items-center gap-4"
          >
            <stat.icon className={cn("w-6 h-6", stat.color)} />
            <div>
              <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">
                {stat.label}
              </p>
              <p className="text-sm font-black text-white">{stat.val}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
