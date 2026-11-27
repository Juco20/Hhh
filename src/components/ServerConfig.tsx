/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Server, 
  Plus, 
  Trash2, 
  Edit2, 
  Save, 
  X, 
  Cpu, 
  Database, 
  ArrowRight,
  Activity,
  Zap,
  Settings,
  Shield,
  ShieldCheck,
  ShieldAlert,
  RotateCw,
  Upload
} from 'lucide-react';
import { ServerMetrics, cn } from '../lib/utils';
import { translations, Language } from '../lib/translations';

interface ServerConfigProps {
  servers: ServerMetrics[];
  onUpdateServers: React.Dispatch<React.SetStateAction<ServerMetrics[]>>;
  language?: Language;
  onNotify?: (msg: string) => void;
}

export const ServerConfig: React.FC<ServerConfigProps> = ({ servers, onUpdateServers, language = 'fr', onNotify }) => {
  const t = translations[language];
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Form State
  const [formName, setFormName] = useState('');
  const [formGroup, setFormGroup] = useState('');
  const [formCpu, setFormCpu] = useState(0);
  const [formRam, setFormRam] = useState(0);
  const [formDisk, setFormDisk] = useState(0);
  const [formLatency, setFormLatency] = useState(0);
  const [formRps, setFormRps] = useState(0);
  const [formSslStatus, setFormSslStatus] = useState<'valid' | 'expired' | 'missing' | 'warning'>('missing');
  const [formSslIssuer, setFormSslIssuer] = useState('');
  const [formSslExpiry, setFormSslExpiry] = useState('');
  const [formSslAutoRenew, setFormSslAutoRenew] = useState(false);

  const startEdit = (srv: ServerMetrics) => {
    setEditingId(srv.id);
    setFormName(srv.name);
    setFormGroup(srv.group || 'General');
    setFormCpu(srv.cpu);
    setFormRam(srv.ram);
    setFormDisk(srv.disk);
    setFormLatency(srv.latency);
    setFormRps(srv.requestsPerSecond);
    setFormSslStatus(srv.ssl?.status || 'missing');
    setFormSslIssuer(srv.ssl?.issuer || '');
    setFormSslExpiry(srv.ssl?.expiryDate || '');
    setFormSslAutoRenew(srv.ssl?.autoRenew || false);
    setIsAdding(false);
  };

  const startAdd = () => {
    setEditingId(null);
    setFormName('');
    setFormGroup('Web Servers');
    setFormCpu(50);
    setFormRam(50);
    setFormDisk(50);
    setFormLatency(20);
    setFormRps(100);
    setFormSslStatus('missing');
    setFormSslIssuer('');
    setFormSslExpiry('');
    setFormSslAutoRenew(false);
    setIsAdding(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormSslStatus('valid');
      setFormSslIssuer(`External: ${file.name}`);
      const date = new Date();
      date.setFullYear(date.getFullYear() + 1);
      setFormSslExpiry(date.toISOString().split('T')[0]);
    }
  };

  const cancel = () => {
    setEditingId(null);
    setIsAdding(false);
  };

  const save = () => {
    if (!formName.trim()) return;

    if (isAdding) {
      const newNode: ServerMetrics = {
        id: `srv-${Math.random().toString(36).substr(2, 5)}`,
        name: formName,
        group: formGroup || 'General',
        cpu: formCpu,
        ram: formRam,
        disk: formDisk,
        latency: formLatency,
        requestsPerSecond: formRps,
        ssl: {
          status: formSslStatus,
          issuer: formSslIssuer,
          expiryDate: formSslExpiry,
          autoRenew: formSslAutoRenew
        }
      };
      onUpdateServers(prev => [...prev, newNode]);
      if (onNotify) onNotify(`Nouveau nœud ${formName} provisionné.`);
    } else if (editingId) {
      onUpdateServers(prev => prev.map(s => s.id === editingId ? {
        ...s,
        name: formName,
        group: formGroup || 'General',
        cpu: formCpu,
        ram: formRam,
        disk: formDisk,
        latency: formLatency,
        requestsPerSecond: formRps,
        ssl: {
          status: formSslStatus,
          issuer: formSslIssuer,
          expiryDate: formSslExpiry,
          autoRenew: formSslAutoRenew
        }
      } : s));
      if (onNotify) onNotify(`Configuration du nœud ${formName} mise à jour.`);
    }
    cancel();
  };

  const remove = (id: string) => {
    onUpdateServers(prev => prev.filter(s => s.id !== id));
    if (onNotify) onNotify(`Nœud infrastructure supprimé du registre.`);
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 font-mono pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold dark:text-white flex items-center gap-3">
            <Server className="w-6 h-6 text-red-500" />
            {t.infraManager}
          </h2>
          <p className="text-xs text-slate-500 uppercase tracking-widest mt-1">{t.managedNodes}</p>
        </div>
        <button 
          onClick={startAdd}
          className="w-full md:w-auto px-8 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-500/20 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          {t.addServer}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* List side */}
        <div className="space-y-4">
          <h3 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-1">Infrastructure Inventory</h3>
          <div className="grid gap-4">
            {servers.map((srv) => (
              <motion.div 
                key={srv.id}
                layoutId={srv.id}
                className={cn(
                  "bg-white dark:bg-[#0d1117] border rounded-2xl p-5 group transition-all shadow-sm",
                  editingId === srv.id 
                    ? "border-red-500/50 bg-red-500/5 ring-4 ring-red-500/10" 
                    : "border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20"
                )}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Server className="w-6 h-6 text-slate-400 dark:text-slate-500 group-hover:text-red-500 transition-colors" />
                    </div>
                    <div>
                      <h4 className="font-bold dark:text-white text-lg tracking-tight">{srv.name}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <p className="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-widest font-mono">{srv.id}</p>
                        <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
                        <span className="text-[8px] text-cyan-600 dark:text-cyan-500 font-bold uppercase tracking-widest">{srv.group}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => startEdit(srv)}
                      className="p-2.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all shadow-sm"
                      title="Edit Configuration"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => remove(srv.id)}
                      className="p-2.5 bg-red-500/10 hover:bg-red-600 text-red-600 hover:text-white rounded-xl transition-all shadow-sm shadow-red-500/5"
                      title="Decommission Server"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 border-t border-slate-100 dark:border-white/5 pt-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1 text-[8px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                      <Cpu className="w-3 h-3" /> {t.cpuLoad}
                    </div>
                    <p className="text-sm font-bold dark:text-white font-mono">{Math.round(srv.cpu)}%</p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1 text-[8px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                      <Zap className="w-3 h-3" /> {t.latency}
                    </div>
                    <p className="text-sm font-bold text-cyan-600 dark:text-cyan-400 font-mono">{Math.round(srv.latency)}ms</p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1 text-[8px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                      <Activity className="w-3 h-3" /> {t.throughput}
                    </div>
                    <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono">{Math.round(srv.requestsPerSecond)} RPS</p>
                  </div>
                </div>

                {/* SSL Status Indicator in List */}
                <div className="mt-4 pt-3 border-t border-slate-50 dark:border-white/5 flex justify-between items-center">
                  <div className="flex items-center gap-1.5">
                    {srv.ssl?.status === 'valid' ? (
                      <ShieldCheck className="w-3 h-3 text-emerald-500" />
                    ) : srv.ssl?.status === 'warning' ? (
                      <ShieldAlert className="w-3 h-3 text-amber-500" />
                    ) : (
                      <Shield className="w-3 h-3 text-slate-400" />
                    )}
                    <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">{t.certificateStatus}</span>
                  </div>
                  <span className={cn(
                    "text-[8px] font-bold px-1.5 py-0.5 rounded",
                    srv.ssl?.status === 'valid' ? "bg-emerald-500/10 text-emerald-600" :
                    srv.ssl?.status === 'expired' ? "bg-red-500/10 text-red-600" :
                    srv.ssl?.status === 'warning' ? "bg-amber-500/10 text-amber-600" :
                    "bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400"
                  )}>
                    {srv.ssl?.status === 'valid' ? t.sslValid : 
                     srv.ssl?.status === 'expired' ? t.sslExpired :
                     srv.ssl?.status === 'warning' ? t.sslWarning : t.sslMissing}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Editor side */}
        <div className="lg:sticky lg:top-24 h-fit">
          <AnimatePresence mode="wait">
            {(isAdding || editingId) ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-[#0d1117] border border-slate-200 dark:border-red-500/20 rounded-3xl p-8 shadow-2xl relative overflow-hidden ring-4 ring-slate-100 dark:ring-red-500/5"
              >
                <div className="absolute top-0 right-0 p-4 opacity-[0.03] dark:opacity-5 pointer-events-none">
                  <Settings className="w-32 h-32 rotate-12" />
                </div>

                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-sm font-bold dark:text-white uppercase tracking-[0.2em]">
                    {isAdding ? 'Provisioning New Instance' : 'Instance Configuration'}
                  </h3>
                  <button onClick={cancel} className="p-2 hover:bg-slate-100 dark:hover:bg-white/10 rounded-full text-slate-400 transition-all">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-8 relative z-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">{t.nodeName}</label>
                      <input 
                        type="text" 
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="e.g. Edge Node - US West"
                        className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3.5 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/30 transition-all placeholder:text-slate-400 shadow-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">{t.functionGroup}</label>
                      <select 
                        value={formGroup}
                        onChange={(e) => setFormGroup(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3.5 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/30 transition-all shadow-sm"
                      >
                        <option value="Web Servers">Web Servers</option>
                        <option value="Database Cluster">Database Cluster</option>
                        <option value="API Gateways">API Gateways</option>
                        <option value="Edge Nodes">Edge Nodes</option>
                        <option value="General">General</option>
                        <option value="Legacy Services">Legacy Services</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Base CPU (%)</label>
                      <input 
                        type="number" 
                        value={formCpu}
                        onChange={(e) => setFormCpu(Number(e.target.value))}
                        className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 dark:text-white focus:ring-2 focus:ring-red-500/30 transition-all shadow-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">RAM Allocation (%)</label>
                      <input 
                        type="number" 
                        value={formRam}
                        onChange={(e) => setFormRam(Number(e.target.value))}
                        className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 dark:text-white focus:ring-2 focus:ring-red-500/30 transition-all shadow-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Disk (%)</label>
                      <input 
                        type="number" 
                        value={formDisk}
                        onChange={(e) => setFormDisk(Number(e.target.value))}
                        className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 dark:text-white focus:ring-2 focus:ring-red-500/30 transition-all shadow-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Latency (ms)</label>
                      <input 
                        type="number" 
                        value={formLatency}
                        onChange={(e) => setFormLatency(Number(e.target.value))}
                        className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 dark:text-white focus:ring-2 focus:ring-red-500/30 transition-all shadow-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Req/s</label>
                      <input 
                        type="number" 
                        value={formRps}
                        onChange={(e) => setFormRps(Number(e.target.value))}
                        className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 dark:text-white focus:ring-2 focus:ring-red-500/30 transition-all shadow-sm"
                      />
                    </div>
                  </div>

                  {/* SSL Management Section in Editor */}
                  <div className="pt-6 border-t border-slate-100 dark:border-white/5 space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="w-4 h-4 text-cyan-500" />
                      <h4 className="text-[10px] font-bold dark:text-white uppercase tracking-widest">{t.sslManagement}</h4>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-1">{t.issuer}</label>
                        <input 
                          type="text" 
                          value={formSslIssuer}
                          onChange={(e) => setFormSslIssuer(e.target.value)}
                          placeholder="Let's Encrypt / DigiCert"
                          className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 text-xs dark:text-white focus:ring-2 focus:ring-cyan-500/30 transition-all shadow-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-1">{t.expiryDate}</label>
                        <input 
                          type="date" 
                          value={formSslExpiry}
                          onChange={(e) => setFormSslExpiry(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 text-xs dark:text-white focus:ring-2 focus:ring-cyan-500/30 transition-all shadow-sm"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/10">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          formSslStatus === 'valid' ? "bg-emerald-500" :
                          formSslStatus === 'expired' ? "bg-red-500" :
                          formSslStatus === 'warning' ? "bg-amber-500" : "bg-slate-400"
                        )} />
                        <span className="text-[10px] font-bold dark:text-white uppercase tracking-widest">{t.certificateStatus}</span>
                      </div>
                      <select 
                        value={formSslStatus}
                        onChange={(e) => setFormSslStatus(e.target.value as any)}
                        className="bg-transparent border-none text-[10px] font-bold text-cyan-600 dark:text-cyan-400 focus:ring-0 cursor-pointer"
                      >
                        <option value="valid">VALID</option>
                        <option value="warning">WARNING</option>
                        <option value="expired">EXPIRED</option>
                        <option value="missing">MISSING</option>
                      </select>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        type="button"
                        onClick={() => {
                          setFormSslStatus('valid');
                          setFormSslIssuer('JUCO Sentinel CA');
                          const date = new Date();
                          date.setFullYear(date.getFullYear() + 1);
                          setFormSslExpiry(date.toISOString().split('T')[0]);
                        }}
                        className="flex-1 flex items-center justify-center gap-2 py-2 bg-cyan-600/10 hover:bg-cyan-600/20 text-cyan-600 dark:text-cyan-400 text-[9px] font-bold uppercase rounded-lg border border-cyan-500/20 transition-all"
                      >
                        <RotateCw className="w-3 h-3" />
                        {t.generateCert}
                      </button>
                      <button 
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex-1 flex items-center justify-center gap-2 py-2 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 text-[9px] font-bold uppercase rounded-lg border border-slate-200 dark:border-white/10 transition-all"
                      >
                        <Upload className="w-3 h-3" />
                        {t.uploadCert}
                      </button>
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        className="hidden" 
                        accept=".crt,.pem,.key"
                        onChange={handleFileUpload}
                      />
                    </div>
                  </div>

                  <div className="pt-6 flex gap-4">
                    <button 
                      onClick={save}
                      className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-xl shadow-red-500/20 active:scale-[0.98]"
                    >
                      <Save className="w-5 h-5" />
                      Commit Changes
                    </button>
                    <button 
                      onClick={cancel}
                      className="px-8 py-4 bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10 rounded-xl text-xs font-bold uppercase tracking-widest border border-slate-200 dark:border-white/10 transition-all"
                    >
                      Abort
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="bg-slate-50 dark:bg-[#0b0c0f] border-2 border-dashed border-slate-200 dark:border-white/5 rounded-3xl p-16 text-center h-full flex flex-col items-center justify-center space-y-6">
                <div className="w-20 h-20 rounded-full bg-white dark:bg-white/2 border border-slate-200 dark:border-white/5 flex items-center justify-center shadow-sm">
                  <ArrowRight className="w-10 h-10 text-slate-300 dark:text-slate-700" />
                </div>
                <div>
                  <h3 className="dark:text-white font-bold uppercase tracking-widest text-sm mb-3">Editor Terminal Inactive</h3>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-[240px] mx-auto">Select an infrastructure node to modify its operational parameters or deploy a new managed asset from the registry.</p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
