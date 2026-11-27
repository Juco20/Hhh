/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { History, Search, Filter, Download, User, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { AuditLog, cn } from '../lib/utils';
import { translations, Language } from '../lib/translations';

interface AuditLogViewerProps {
  language: Language;
  logs: AuditLog[];
}

export const AuditLogViewer: React.FC<AuditLogViewerProps> = ({ language, logs }) => {
  const t = translations[language];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
            <History className="w-5 h-5 text-cyan-500" />
            {t.auditLogs}
          </h2>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
            Immutable Chain of System Governance
          </p>
        </div>
        <div className="flex gap-2">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500 group-focus-within:text-cyan-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Filter actions..." 
              className="bg-white/5 border border-white/5 rounded-xl pl-9 pr-4 py-2 text-[10px] text-white focus:border-cyan-500/50 focus:bg-white/10 transition-all outline-none md:w-64"
            />
          </div>
          <button className="p-2 bg-white/5 border border-white/5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all">
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-[#0d1117] border border-white/10 rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/5 border-b border-white/5">
                <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Time</th>
                <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">User</th>
                <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Action</th>
                <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Resource</th>
                <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-mono text-slate-500 font-bold">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
                        <User className="w-3 h-3 text-cyan-500" />
                      </div>
                      <span className="text-[11px] font-bold text-white tracking-tight">{log.user}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-black text-white uppercase tracking-tighter bg-white/5 px-2 py-0.5 rounded border border-white/5">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] text-slate-400 font-mono">/{log.resource}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest",
                      log.status === 'success' ? "text-emerald-500 bg-emerald-500/10" : "text-red-500 bg-red-500/10"
                    )}>
                      {log.status === 'success' ? <ShieldCheck className="w-2.5 h-2.5 inline mr-1" /> : <AlertCircle className="w-2.5 h-2.5 inline mr-1" />}
                      {log.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 max-w-xs">
                      <ArrowRight className="w-3 h-3 text-slate-600 shrink-0" />
                      <span className="text-[10px] text-slate-500 truncate italic">
                        {log.details}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
