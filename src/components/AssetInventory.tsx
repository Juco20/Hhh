import React, { useState } from "react";
import {
  Database,
  Server,
  Monitor,
  Search,
  Filter,
  ShieldCheck,
  ShieldAlert,
  Activity,
  ChevronRight,
  HardDrive,
  Cpu,
  Wifi,
} from "lucide-react";
import { ServerMetrics, cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";

interface AssetInventoryProps {
  servers: ServerMetrics[];
  theme: "dark" | "light";
}

export const AssetInventory: React.FC<AssetInventoryProps> = ({
  servers,
  theme,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAsset, setSelectedAsset] = useState<ServerMetrics | null>(
    null,
  );
  const [isPatching, setIsPatching] = useState(false);
  const [patchProgress, setPatchProgress] = useState(0);

  const handlePatch = () => {
    if (isPatching || !selectedAsset) return;
    setIsPatching(true);
    setPatchProgress(0);
    const interval = setInterval(() => {
      setPatchProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsPatching(false);
          return 100;
        }
        return prev + 5;
      });
    }, 150);
  };

  const filteredAssets = servers.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.group.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2
            className={cn(
              "text-3xl font-black uppercase tracking-tighter italic flex items-center gap-3",
              theme === "dark" ? "text-white" : "text-slate-900",
            )}
          >
            <Database className="w-8 h-8 text-blue-500" />
            Asset Inventory
          </h2>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mt-1">
            JUCO Global Infrastructure Core
          </p>
        </div>

        <div className="relative group">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
          <input
            type="text"
            placeholder="Search asset, ID, or cluster..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={cn(
              "pl-10 pr-4 py-2 text-xs rounded-xl border transition-all w-full md:w-64 focus:outline-none focus:ring-2",
              theme === "dark"
                ? "bg-white/5 border-white/5 text-white focus:ring-blue-500/20"
                : "bg-white border-slate-200 text-slate-900 focus:ring-blue-500/10",
            )}
          />
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
        <div
          className={cn(
            "lg:col-span-2 rounded-[2rem] border overflow-hidden flex flex-col",
            theme === "dark"
              ? "bg-slate-950/50 border-white/5"
              : "bg-white border-slate-200 shadow-xl",
          )}
        >
          <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
              Connected Physical & Virtual Nodes
            </span>
            <span className="px-3 py-1 bg-blue-600/10 text-blue-500 text-[10px] font-black rounded-lg">
              {filteredAssets.length} Total
            </span>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredAssets.map((asset) => (
                <motion.div
                  key={asset.id}
                  layoutId={asset.id}
                  onClick={() => setSelectedAsset(asset)}
                  className={cn(
                    "p-5 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] active:scale-95 group relative overflow-hidden",
                    selectedAsset?.id === asset.id
                      ? "bg-blue-600 border-blue-500 shadow-lg shadow-blue-600/20"
                      : theme === "dark"
                        ? "bg-white/5 border-white/5 hover:border-white/10"
                        : "bg-slate-50 border-slate-100 hover:bg-white hover:shadow-lg",
                  )}
                >
                  <div className="flex items-start justify-between relative z-10">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "w-12 h-12 rounded-xl flex items-center justify-center shadow-inner",
                          selectedAsset?.id === asset.id
                            ? "bg-white/20"
                            : "bg-slate-900",
                        )}
                      >
                        {asset.group.includes("Database") ? (
                          <Database className="w-6 h-6 text-blue-400" />
                        ) : (
                          <Server className="w-6 h-6 text-slate-400" />
                        )}
                      </div>
                      <div>
                        <p
                          className={cn(
                            "text-sm font-black italic tracking-tight",
                            selectedAsset?.id === asset.id
                              ? "text-white"
                              : "text-slate-200",
                          )}
                        >
                          {asset.name}
                        </p>
                        <p
                          className={cn(
                            "text-[9px] font-bold uppercase tracking-wider",
                            selectedAsset?.id === asset.id
                              ? "text-blue-100"
                              : "text-slate-500",
                          )}
                        >
                          {asset.id} • {asset.group}
                        </p>
                      </div>
                    </div>
                    <div
                      className={cn(
                        "w-2 h-2 rounded-full animate-pulse",
                        asset.cpu > 80 ? "bg-red-500" : "bg-emerald-500",
                      )}
                    />
                  </div>

                  <div className="mt-6 grid grid-cols-3 gap-2 relative z-10">
                    <div className="flex flex-col gap-1">
                      <span
                        className={cn(
                          "text-[7px] font-black uppercase tracking-widest",
                          selectedAsset?.id === asset.id
                            ? "text-blue-200"
                            : "text-slate-600",
                        )}
                      >
                        Load
                      </span>
                      <span className="text-[10px] font-black font-mono text-white">
                        {Math.round(asset.cpu)}%
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span
                        className={cn(
                          "text-[7px] font-black uppercase tracking-widest",
                          selectedAsset?.id === asset.id
                            ? "text-blue-200"
                            : "text-slate-600",
                        )}
                      >
                        RAM
                      </span>
                      <span className="text-[10px] font-black font-mono text-white">
                        {Math.round(asset.ram)}%
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span
                        className={cn(
                          "text-[7px] font-black uppercase tracking-widest",
                          selectedAsset?.id === asset.id
                            ? "text-blue-200"
                            : "text-slate-600",
                        )}
                      >
                        Latency
                      </span>
                      <span className="text-[10px] font-black font-mono text-white">
                        {Math.round(asset.latency)}ms
                      </span>
                    </div>
                  </div>

                  {/* Abstract Background Design */}
                  <div className="absolute top-0 right-0 p-8 opacity-[0.03] rotate-12 pointer-events-none">
                    <Activity className="w-24 h-24 text-white" />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <AnimatePresence mode="wait">
            {selectedAsset ? (
              <motion.div
                key="selected"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className={cn(
                  "p-8 rounded-[2rem] border h-full",
                  theme === "dark"
                    ? "bg-slate-950/50 border-white/5"
                    : "bg-white border-slate-200 shadow-xl",
                )}
              >
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-lg font-black italic tracking-tighter uppercase text-white">
                    Asset Specs
                  </h3>
                  <button
                    onClick={() => setSelectedAsset(null)}
                    className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-all"
                  >
                    <ShieldAlert className="w-4 h-4 text-slate-500" />
                  </button>
                </div>

                <div className="space-y-8">
                  <div>
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-4">
                      Hardware Utilization
                    </p>
                    <div className="space-y-4">
                      {[
                        {
                          icon: Cpu,
                          label: "CPU Performance",
                          val: selectedAsset.cpu,
                          color: "bg-blue-500",
                        },
                        {
                          icon: Activity,
                          label: "RAM Availability",
                          val: selectedAsset.ram,
                          color: "bg-purple-500",
                        },
                        {
                          icon: HardDrive,
                          label: "Disk Persistence",
                          val: selectedAsset.disk,
                          color: "bg-emerald-500",
                        },
                        {
                          icon: Wifi,
                          label: "I/O Throughput",
                          val: (selectedAsset.requestsPerSecond / 2000) * 100,
                          color: "bg-cyan-500",
                        },
                      ].map((stat) => (
                        <div key={stat.label}>
                          <div className="flex justify-between items-center mb-1.5">
                            <div className="flex items-center gap-2">
                              <stat.icon className="w-3 h-3 text-slate-400" />
                              <span className="text-[9px] font-black text-slate-300 uppercase tracking-tight">
                                {stat.label}
                              </span>
                            </div>
                            <span className="text-[10px] font-black text-white">
                              {Math.round(stat.val)}%
                            </span>
                          </div>
                          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${stat.val}%` }}
                              className={cn("h-full", stat.color)}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-6 bg-white/[0.03] border border-white/5 rounded-2xl">
                    <h4 className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <ShieldCheck className="w-3 h-3 text-emerald-500" />
                      Vulnerability Scan
                    </h4>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-center">
                        <p className="text-xl font-black text-red-500">
                          {selectedAsset.vulnerabilities?.critical || 0}
                        </p>
                        <p className="text-[7px] font-black text-slate-600 uppercase">
                          Critical
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xl font-black text-amber-500">
                          {selectedAsset.vulnerabilities?.high || 2}
                        </p>
                        <p className="text-[7px] font-black text-slate-600 uppercase">
                          High
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xl font-black text-blue-500">
                          {selectedAsset.vulnerabilities?.medium || 5}
                        </p>
                        <p className="text-[7px] font-black text-slate-600 uppercase">
                          Medium
                        </p>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handlePatch}
                    disabled={isPatching}
                    className={cn(
                      "w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl shadow-blue-600/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed",
                      isPatching
                        ? "bg-slate-800 text-blue-400"
                        : "bg-blue-600 text-white hover:bg-blue-500",
                    )}
                  >
                    {isPatching
                      ? `Syncing Snapshots... ${patchProgress}%`
                      : "Deploy Patch Snapshot"}
                  </button>
                  {isPatching && (
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden mt-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${patchProgress}%` }}
                        className="h-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                      />
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <div
                className={cn(
                  "p-8 rounded-[2rem] border h-full flex flex-col items-center justify-center text-center opacity-40",
                  theme === "dark"
                    ? "bg-slate-950/50 border-white/5"
                    : "bg-white border-slate-200",
                )}
              >
                <Database className="w-16 h-16 text-slate-700 mb-4" />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                  Select an asset to drill down into technical telemetry
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
