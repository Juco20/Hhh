import React from "react";
import {
  ShieldCheck,
  Globe,
  Lock,
  FileText,
  CheckCircle2,
  AlertTriangle,
  History,
  Download,
  Activity,
} from "lucide-react";
import { cn } from "../lib/utils";
import { motion } from "motion/react";

interface ComplianceMonitorProps {
  theme: "dark" | "light";
  onNotify?: (msg: string) => void;
}

const STANDARDS = [
  {
    id: "iso",
    name: "ISO/IEC 27001:2022",
    progress: 94,
    status: "compliant",
    color: "text-emerald-500",
  },
  {
    id: "soc2",
    name: "SOC 2 Type II",
    progress: 88,
    status: "warning",
    color: "text-amber-500",
  },
  {
    id: "gdpr",
    name: "GDPR / RGPD Compliance",
    progress: 100,
    status: "compliant",
    color: "text-blue-500",
  },
  {
    id: "pci",
    name: "PCI-DSS v4.0",
    progress: 100,
    status: "compliant",
    color: "text-emerald-500",
  },
  {
    id: "hipaa",
    name: "HIPAA Security Rule",
    progress: 72,
    status: "critical",
    color: "text-red-500",
  },
];

export const ComplianceMonitor: React.FC<ComplianceMonitorProps> = ({
  theme,
  onNotify,
}) => {
  const [isDownloading, setIsDownloading] = React.useState(false);

  const handleDownload = () => {
    setIsDownloading(true);
    setTimeout(() => {
      setIsDownloading(false);
      // Create a dummy blob to simulate download
      const content = `JUCO SECURITY AUDIT REPORT\nGenerated: ${new Date().toLocaleString()}\nCompliance Score: 92%\nAll systems GO.`;
      const blob = new Blob([content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `JUCO_Audit_Report_${new Date().getTime()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    }, 2000);
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2
            className={cn(
              "text-3xl font-black uppercase tracking-tighter italic flex items-center gap-3",
              theme === "dark" ? "text-white" : "text-slate-900",
            )}
          >
            <ShieldCheck className="w-8 h-8 text-emerald-500" />
            Compliance Engine
          </h2>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mt-1">
            Gouvernance, Risque et Conformité (GRC) en continu
          </p>
        </div>

        <div className="flex gap-4">
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className={cn(
              "px-6 h-14 font-black text-[10px] uppercase tracking-widest rounded-2xl transition-all flex items-center gap-3 shadow-xl active:scale-95 disabled:opacity-50",
              isDownloading
                ? "bg-emerald-600 text-white animate-pulse"
                : "bg-white text-black hover:bg-slate-100",
            )}
          >
            {isDownloading ? (
              <>
                <Activity className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                Download Audit Pack
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div
            className={cn(
              "p-8 rounded-[2.5rem] border",
              theme === "dark"
                ? "bg-slate-950/50 border-white/5"
                : "bg-white border-slate-200 shadow-xl",
            )}
          >
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-8 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-500" />
              Maturité de la Posture de Sécurité
            </h3>
            <div className="space-y-8">
              {STANDARDS.map((std) => (
                <div key={std.id} className="group cursor-pointer">
                  <div className="flex justify-between items-end mb-3">
                    <div>
                      <p className="text-sm font-black text-white italic group-hover:text-emerald-400 transition-colors">
                        {std.name}
                      </p>
                      <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">
                        Vérification continue par Sentinel
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={cn(
                          "text-[10px] font-black font-mono",
                          std.color,
                        )}
                      >
                        {std.progress}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${std.progress}%` }}
                      className={cn(
                        "h-full",
                        std.status === "compliant"
                          ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]"
                          : std.status === "warning"
                            ? "bg-amber-500"
                            : "bg-red-500",
                      )}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                title: "Chiffrement At-Rest",
                val: "Vérifié",
                status: "ok",
                icon: Lock,
              },
              {
                title: "Accès MFA Global",
                val: "98.5%",
                status: "ok",
                icon: CheckCircle2,
              },
              {
                title: "Data Sovereignty",
                val: "Europe",
                status: "ok",
                icon: Globe,
              },
              {
                title: "Key Rotation",
                val: "Retard de 2j",
                status: "warn",
                icon: AlertTriangle,
              },
            ].map((item, i) => (
              <div
                key={i}
                className={cn(
                  "p-6 rounded-3xl border flex items-center gap-4 hover:border-emerald-500/30 transition-all",
                  theme === "dark"
                    ? "bg-slate-950/50 border-white/5"
                    : "bg-white border-slate-100 shadow-xl",
                )}
              >
                <div
                  className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center border shadow-inner",
                    item.status === "ok"
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                      : "bg-amber-500/10 border-amber-500/20 text-amber-500",
                  )}
                >
                  <item.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">
                    {item.title}
                  </p>
                  <p
                    className={cn(
                      "text-lg font-black italic tracking-tighter",
                      item.status === "ok" ? "text-white" : "text-amber-500",
                    )}
                  >
                    {item.val}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div
            className={cn(
              "p-8 rounded-[2.5rem] border",
              theme === "dark"
                ? "bg-slate-950/50 border-white/5"
                : "bg-white border-slate-200 shadow-xl",
            )}
          >
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">
              Dernières Preuves
            </h3>
            <div className="space-y-6">
              {[
                { name: "Audit Log Export", date: "2h ago", size: "1.2MB" },
                { name: "Policy Update P-09", date: "5h ago", size: "45KB" },
                { name: "Firewall Hit Map", date: "12h ago", size: "4.8MB" },
                { name: "Scanner Report", date: "1d ago", size: "2.1MB" },
              ].map((doc, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between group cursor-pointer p-3 hover:bg-white/5 rounded-xl transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center border border-white/5">
                      <FileText className="w-4 h-4 text-slate-500 group-hover:text-emerald-500 transition-colors" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white tracking-tight">
                        {doc.name}
                      </p>
                      <p className="text-[9px] text-slate-500 uppercase tracking-widest">
                        {doc.date}
                      </p>
                    </div>
                  </div>
                  <span className="text-[9px] font-mono text-slate-600 font-bold">
                    {doc.size}
                  </span>
                </div>
              ))}
            </div>
            <button
              onClick={() => {
                if (onNotify) onNotify("ACCÈS AU HUB D'ARCHIVAGE...");
                handleDownload();
              }}
              className="w-full mt-8 py-4 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-500 border border-emerald-500/20 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all"
            >
              Archive Records Hub
            </button>
          </div>

          <div
            className={cn(
              "p-8 rounded-[2.5rem] border overflow-hidden relative",
              theme === "dark"
                ? "bg-slate-950/50 border-white/5"
                : "bg-white border-slate-200 shadow-xl",
            )}
          >
            <div className="absolute top-0 right-0 p-8 opacity-[0.05] -rotate-12">
              <History className="w-32 h-32 text-white" />
            </div>
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">
              Historical Score
            </h3>
            <div className="h-24 flex items-end gap-1 px-2">
              {[40, 55, 45, 60, 75, 70, 85, 90, 88, 94, 98].map((h, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${h}%` }}
                  className="flex-1 bg-emerald-500/40 hover:bg-emerald-500 rounded-t-sm transition-all"
                />
              ))}
            </div>
            <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest text-center mt-4">
              Security Trend (Last 12 Months)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
