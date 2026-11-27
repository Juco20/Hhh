/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import {
  Shield,
  Activity,
  Zap,
  Database,
  Server,
  Search,
  Bell,
  Settings,
  Cpu,
  Globe,
  AlertCircle,
  CheckCircle2,
  Lock,
  ChevronRight,
  ChevronDown,
  HelpCircle,
  ShieldAlert,
  Target,
  X,
  Languages,
  Sun,
  Moon,
  LogOut,
  LogIn,
  Brain,
  History,
  HardDrive,
  Users,
  UserCheck,
  Box,
  Binary,
  Cloud,
  FileCheck,
  Ticket,
  Mail,
  Network,
  Layout,
  FileText,
  ShieldCheck,
  Workflow,
  BarChart,
  Info,
  Settings as SettingsIcon,
  BrainCircuit,
  Volume2,
  VolumeX,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  onSnapshot,
  collection,
  query,
  where,
  doc,
  setDoc,
  deleteDoc,
  updateDoc,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth, db, signIn, logout } from "./lib/firebase";
import { MetricsChart } from "./components/MetricsChart";
import { AttackLibrary } from "./components/AttackLibrary";
import { AttackLog } from "./components/AttackLog";
import { AttackerDatabase } from "./components/AttackerDatabase";
import { ServerConfig } from "./components/ServerConfig";
import { VulnScanner } from "./components/VulnScanner";
import { ContainerDashboard } from "./components/ContainerDashboard";
import { BackupManager } from "./components/BackupManager";
import { NetworkViz } from "./components/NetworkViz";
import { SentinelSOAR } from "./components/SentinelSOAR";
import { AttackMap } from "./components/AttackMap";
import { AuditCompliance } from "./components/AuditCompliance";
import { IncidentManager } from "./components/IncidentManager";
import { ForensicsPortal } from "./components/ForensicsPortal";
import { FirewallManager } from "./components/FirewallManager";
import { HoneypotManager } from "./components/HoneypotManager";
import { AuditLogViewer } from "./components/AuditLogViewer";
import { ThreatHunting } from "./components/ThreatHunting";
import { SystemIntegrity } from "./components/SystemIntegrity";
import { AISecurityAdvisor } from "./components/AISecurityAdvisor";
import { AssetInventory } from "./components/AssetInventory";
import { ComplianceMonitor } from "./components/ComplianceMonitor";
import { ThreatIntelligence } from "./components/ThreatIntelligence";
import { ZeroTrustAccess } from "./components/ZeroTrustAccess";
import { translations, Language } from "./lib/translations";
import {
  analyzeTrafficBehavior,
  predictTrafficAnomalies,
} from "./services/geminiService";
import {
  AttackInfo,
  AttackType,
  ServerMetrics,
  AttackerRecord,
  FirewallRule,
  HoneypotNode,
  AuditLog,
  Incident,
  SystemIntegrityLog,
  cn,
  OperationType,
} from "./lib/utils";

const INITIAL_SERVERS: ServerMetrics[] = [
  {
    id: "srv-01",
    name: "Main DB - Europe",
    group: "Database Cluster",
    cpu: 45,
    ram: 60,
    disk: 30,
    latency: 45,
    requestsPerSecond: 1200,
    ssl: {
      status: "valid",
      issuer: "DigiCert Global CA",
      expiryDate: "2027-05-16",
      autoRenew: true,
    },
    containers: { total: 24, running: 22, stopped: 2, imagesScan: "clean" },
    k8s: { pods: 12, nodes: 3, version: "v1.28.4" },
    vulnerabilities: {
      critical: 0,
      high: 2,
      medium: 5,
      lastScan: "2026-05-15",
    },
  },
  {
    id: "srv-02",
    name: "Web API - US East",
    group: "API Gateways",
    cpu: 30,
    ram: 40,
    disk: 25,
    latency: 120,
    requestsPerSecond: 850,
    ssl: {
      status: "warning",
      issuer: "Let's Encrypt",
      expiryDate: "2026-05-20",
      autoRenew: true,
    },
    containers: { total: 18, running: 18, stopped: 0, imagesScan: "clean" },
    k8s: { pods: 8, nodes: 2, version: "v1.28.4" },
    vulnerabilities: {
      critical: 1,
      high: 4,
      medium: 12,
      lastScan: "2026-05-14",
    },
  },
  {
    id: "srv-03",
    name: "Auth Node - Global",
    group: "Web Servers",
    cpu: 12,
    ram: 25,
    disk: 10,
    latency: 15,
    requestsPerSecond: 200,
    ssl: {
      status: "valid",
      issuer: "JUCO Sentinel CA",
      expiryDate: "2028-01-01",
      autoRenew: true,
    },
    containers: { total: 4, running: 4, stopped: 0, imagesScan: "clean" },
    k8s: { pods: 2, nodes: 1, version: "v1.28.4" },
    vulnerabilities: {
      critical: 0,
      high: 0,
      medium: 2,
      lastScan: "2026-05-16",
    },
  },
];

const SOURCE_IPS = [
  { ip: "192.168.1.45", loc: "Moscow, RU", city: "Moscow", country: "Russia" },
  { ip: "45.76.12.98", loc: "Beijing, CN", city: "Beijing", country: "China" },
  {
    ip: "104.28.4.1",
    loc: "Chicago, US",
    city: "Chicago",
    country: "United States",
  },
  {
    ip: "8.8.8.8",
    loc: "Mountain View, US",
    city: "Mountain View",
    country: "United States",
  },
  { ip: "172.16.89.2", loc: "Berlin, DE", city: "Berlin", country: "Germany" },
  { ip: "91.12.45.16", loc: "Paris, FR", city: "Paris", country: "France" },
  {
    ip: "185.92.1.20",
    loc: "London, UK",
    city: "London",
    country: "United Kingdom",
  },
  { ip: "5.2.33.1", loc: "Tokyo, JP", city: "Tokyo", country: "Japan" },
  {
    ip: "1.1.1.1",
    loc: "Washington, US",
    city: "Washington",
    country: "United States",
  },
  { ip: "2.2.2.2", loc: "Lyon, FR", city: "Lyon", country: "France" },
  { ip: "3.3.3.3", loc: "Bordeaux, FR", city: "Bordeaux", country: "France" },
  {
    ip: "4.4.4.4",
    loc: "San Francisco, US",
    city: "San Francisco",
    country: "United States",
  },
  { ip: "6.6.6.6", loc: "Sydney, AU", city: "Sydney", country: "Australia" },
  { ip: "7.7.7.7", loc: "Sao Paulo, BR", city: "Sao Paulo", country: "Brazil" },
];

const COMMON_PORTS = [80, 443, 22, 3306, 5432, 8080, 21];

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<string>("dashboard");
  const [integrityLogs, setIntegrityLogs] = useState<SystemIntegrityLog[]>([]);
  const [authReady, setAuthReady] = useState(false);
  const [servers, setServers] = useState<ServerMetrics[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [attacks, setAttacks] = useState<AttackInfo[]>([]);
  const [attackerRecords, setAttackerRecords] = useState<AttackerRecord[]>([]);
  const [firewallRules, setFirewallRules] = useState<FirewallRule[]>([]);
  const [honeypots, setHoneypots] = useState<HoneypotNode[]>([
    {
      id: "hp-1",
      name: "DB-DECOY-01",
      location: "Tokyo, JP",
      targetType: "database",
      activeAttacks: 2,
      totalCatches: 45,
      status: "active",
    },
    {
      id: "hp-2",
      name: "WEB-GHOST-02",
      location: "Paris, FR",
      targetType: "web",
      activeAttacks: 0,
      totalCatches: 12,
      status: "active",
    },
  ]);

  // Quota conservation refs: throttle automated calls to roughly once per few hours
  const lastForecastingRef = useRef<number>(0);
  const lastBehaviorAnalysisRef = useRef<number>(0);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([
    {
      id: "INC-2026-A1",
      title: "Suspicious Lateral Movement on Node 04",
      status: "investigating",
      priority: "high",
      assignee: "SOC Analyst",
      time: "10:45 AM",
      timestamp: Date.now() - 3600000,
    },
    {
      id: "INC-2026-B2",
      title: "SQL Injection attempt blocked on Gateway",
      status: "resolved",
      priority: "medium",
      assignee: "System Bot",
      time: "09:12 AM",
      timestamp: Date.now() - 8400000,
    },
  ]);
  const [activeTab, setActiveTab] = useState<
    "monitor" | "library" | "database" | "config"
  >("monitor");
  const [language, setLanguage] = useState<Language>("fr");
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    return (
      (localStorage.getItem("vanguard_theme") as "dark" | "light") || "dark"
    );
  });
  const [autoResponseEnabled, setAutoResponseEnabled] = useState(true);
  const [mlEngineEnabled, setMlEngineEnabled] = useState(true);
  const [divineModeEnabled, setDivineModeEnabled] = useState(true);
  const [audibleAlertEnabled, setAudibleAlertEnabled] = useState(true);
  const [forecast, setForecast] = useState<{
    forecast: string;
    action: string;
    risk: number;
  } | null>(null);

  // Play customized, high-tech critical alarm via Web Audio API at component-level
  const playAlarmSound = (force: boolean = false) => {
    if (!force && !audibleAlertEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const fmGain = ctx.createGain();
      const mainGain = ctx.createGain();
      
      osc1.type = "sawtooth";
      osc1.frequency.setValueAtTime(650, ctx.currentTime);
      
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(4, ctx.currentTime); // 4Hz wavering
      
      fmGain.gain.setValueAtTime(150, ctx.currentTime); // depth of modulation (+/- 150Hz)
      
      osc2.connect(fmGain);
      fmGain.connect(osc1.frequency);
      
      mainGain.gain.setValueAtTime(0.01, ctx.currentTime);
      mainGain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.15); // fade in
      mainGain.gain.setValueAtTime(0.25, ctx.currentTime + 1.2);
      mainGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.8); // fade out
      
      osc1.connect(mainGain);
      mainGain.connect(ctx.destination);
      
      osc1.start();
      osc2.start();
      
      osc1.stop(ctx.currentTime + 1.8);
      osc2.stop(ctx.currentTime + 1.8);
    } catch (e) {
      console.warn("Web Audio API warning: context could not be play yet.", e);
    }
  };
  const [notifications, setNotifications] = useState<
    { id: string; message: string; timestamp: number }[]
  >([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [globalRiskScore, setGlobalRiskScore] = useState(0.04);

  const t = translations[language];

  // Divine Algorithm Core: Self-Healing & Auto-Scaling
  useEffect(() => {
    if (!divineModeEnabled) return;

    const divineInterval = setInterval(async () => {
      // 1. Self-Healing: Reset nodes with critical load or strange behavior
      setServers((current) => {
        let healed = false;
        const next = current.map((s) => {
          // Hardware/Network Healing
          if (s.cpu > 95 || s.latency > 1000) {
            healed = true;
            addNotification(
              `${t.divineMode}: [Self-Healing] Réinitialisation du nœud ${s.id}`,
              "success",
            );
            handleAddIntegrityLog({
              action: "Node Reset / Critical Load",
              node: s.name,
            });
            return { ...s, cpu: 10, ram: 20, latency: 5 };
          }

          // SSL Divine Auto-Renewal
          if (s.ssl?.status === "expired" || s.ssl?.status === "warning") {
            healed = true;
            addNotification(
              `${t.divineMode}: [Auto-Renew] Certificat SSL mis à jour pour ${s.name}`,
              "success",
            );
            handleAddIntegrityLog({
              action: "SSL Auto-Renewal",
              node: s.name,
            });
            const newExpiry = new Date();
            newExpiry.setFullYear(newExpiry.getFullYear() + 1);
            return {
              ...s,
              ssl: {
                ...s.ssl,
                status: "valid" as const,
                issuer: "JUCO Divine CA",
                expiryDate: newExpiry.toISOString().split("T")[0],
              },
            };
          }
          return s;
        });
        return healed ? next : current;
      });

      // 2. Auto-Scaling: Add server if global RPS is too high
      const totalRps = servers.reduce((sum, s) => sum + s.requestsPerSecond, 0);
      if (totalRps > servers.length * 1500 && servers.length < 10) {
        const newSrv: ServerMetrics = {
          id: `srv-auto-${Math.random().toString(36).substr(2, 5)}`,
          name: `Auto-Scaled Node ${servers.length + 1}`,
          group: "Scaling Cluster",
          cpu: 10,
          ram: 15,
          disk: 5,
          latency: 10,
          requestsPerSecond: 0,
        };
        handleUpdateServers((prev) => [...prev, newSrv]);
        addNotification(
          `${t.divineMode}: [Auto-Scaling] Déploiement d'un nouveau nœud stratégique.`,
          "info",
        );
      }

      // 3. Anomaly Forecasting using Gemini - Highly reduced frequency to preserve quota (Once every 4 hours)
      const fourHours = 4 * 60 * 60 * 1000;
      if (history.length > 10 && Date.now() - lastForecastingRef.current > fourHours) {
        try {
          lastForecastingRef.current = Date.now();
          const prediction = await predictTrafficAnomalies(history);
          setForecast({
            forecast: prediction.forecast,
            action: prediction.recommendedAction,
            risk: prediction.riskProbability,
          });
        } catch (err) {
          console.warn("Forecast suppressed due to quota or network.");
        }
      }
    }, 60000); // 60s interval for divine checks (was 20s)

    return () => clearInterval(divineInterval);
  }, [divineModeEnabled, servers, history, t]);

  // Auth Listener
  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
  }, []);

  // Theme Application
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("vanguard_theme", theme);
  }, [theme]);

  // Calculate Global Risk Score (0-10)
  useEffect(() => {
    const activeAttacksCount = attacks.filter(
      (a) => a.status === "active",
    ).length;
    const avgAttackerRisk =
      attackerRecords.length > 0
        ? attackerRecords.reduce((sum, r) => sum + r.riskScore, 0) /
          attackerRecords.length
        : 0;

    const newScore = Math.min(
      10,
      activeAttacksCount * 0.8 + avgAttackerRisk / 20,
    ).toFixed(2);
    setGlobalRiskScore(parseFloat(newScore));
  }, [attacks, attackerRecords]);

  // Firestore Data Sync
  useEffect(() => {
    if (!user) {
      setServers(INITIAL_SERVERS);
      setAttackerRecords([]);
      return;
    }

    // Sync Servers
    const qServers = query(
      collection(db, "servers"),
      where("ownerId", "==", user.uid),
    );
    const unsubServers = onSnapshot(qServers, (snap) => {
      const data = snap.docs.map(
        (doc) => ({ ...doc.data(), id: doc.id }) as ServerMetrics,
      );
      setServers(
        data.length > 0
          ? data
          : INITIAL_SERVERS.map((s) => ({ ...s, ownerId: user.uid })),
      );
    });

    // Sync Attackers
    const qAttackers = query(
      collection(db, "attackers"),
      where("ownerId", "==", user.uid),
    );
    const unsubAttackers = onSnapshot(qAttackers, (snap) => {
      const data = snap.docs.map((doc) => doc.data() as AttackerRecord);
      setAttackerRecords(data);
    });

    // Sync Firewall Rules
    const qFirewall = query(
      collection(db, "firewall"),
      where("ownerId", "==", user.uid),
    );
    const unsubFirewall = onSnapshot(qFirewall, (snap) => {
      const data = snap.docs.map(
        (doc) => ({ ...doc.data(), id: doc.id }) as FirewallRule,
      );
      setFirewallRules(data.sort((a, b) => b.createdAt - a.createdAt));
    });

    // Sync Honeypots
    const qHoneypots = query(
      collection(db, "honeypots"),
      where("ownerId", "==", user.uid),
    );
    const unsubHoneypots = onSnapshot(qHoneypots, (snap) => {
      const data = snap.docs.map(
        (doc) => ({ ...doc.data(), id: doc.id }) as HoneypotNode,
      );
      setHoneypots(data);
    });

    // Sync Audit Logs
    const qAudit = query(
      collection(db, "audit"),
      where("ownerId", "==", user.uid),
    );
    const unsubAudit = onSnapshot(qAudit, (snap) => {
      const data = snap.docs.map(
        (doc) => ({ ...doc.data(), id: doc.id }) as AuditLog,
      );
      setAuditLogs(data.sort((a, b) => b.timestamp - a.timestamp));
    });

    // Sync Incidents
    const qIncidents = query(
      collection(db, "incidents"),
      where("ownerId", "==", user.uid),
    );
    const unsubIncidents = onSnapshot(qIncidents, (snap) => {
      const data = snap.docs.map(
        (doc) => ({ ...doc.data(), id: doc.id }) as Incident,
      );
      setIncidents(data.sort((a, b) => b.timestamp - a.timestamp));
    });

    // Sync Integrity Logs
    const qIntegrity = query(
      collection(db, "integrity_logs"),
      where("ownerId", "==", user.uid),
    );
    const unsubIntegrity = onSnapshot(qIntegrity, (snap) => {
      const data = snap.docs.map(
        (doc) => ({ ...doc.data(), id: doc.id }) as SystemIntegrityLog,
      );
      setIntegrityLogs(data.sort((a, b) => b.timestamp - a.timestamp));
    });

    // Sync Settings
    const unsubSettings = onSnapshot(doc(db, "settings", user.uid), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data.language) setLanguage(data.language);
        if (data.theme) setTheme(data.theme);
        if (data.autoResponseEnabled !== undefined)
          setAutoResponseEnabled(data.autoResponseEnabled);
        if (data.mlEngineEnabled !== undefined)
          setMlEngineEnabled(data.mlEngineEnabled);
        if (data.divineModeEnabled !== undefined)
          setDivineModeEnabled(data.divineModeEnabled);
        if (data.audibleAlertEnabled !== undefined)
          setAudibleAlertEnabled(data.audibleAlertEnabled);
      }
    });

    return () => {
      unsubServers();
      unsubAttackers();
      unsubFirewall();
      unsubHoneypots();
      unsubAudit();
      unsubIncidents();
      unsubIntegrity();
      unsubSettings();
    };
  }, [user]);

  const updateSettings = async (updates: any) => {
    if (!user) return;
    try {
      await setDoc(
        doc(db, "settings", user.uid),
        {
          userId: user.uid,
          ...updates,
        },
        { merge: true },
      );
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteAllData = async () => {
    if (!user) return;
    if (
      !confirm(
        "ATTENTION : Cette action est irréversible. Supprimer TOUTES les données système ?",
      )
    )
      return;

    try {
      // Delete servers
      const qServers = query(
        collection(db, "servers"),
        where("ownerId", "==", user.uid),
      );
      const snapServers = await getDocs(qServers);
      const serverPromises = snapServers.docs.map((d) =>
        deleteDoc(doc(db, "servers", d.id)),
      );

      // Delete attackers
      const qAttackers = query(
        collection(db, "attackers"),
        where("ownerId", "==", user.uid),
      );
      const snapAttackers = await getDocs(qAttackers);
      const attackerPromises = snapAttackers.docs.map((d) =>
        deleteDoc(doc(db, "attackers", d.id)),
      );

      // Delete firewall rules
      const qFirewall = query(
        collection(db, "firewall"),
        where("ownerId", "==", user.uid),
      );
      const snapFirewall = await getDocs(qFirewall);
      const firewallPromises = snapFirewall.docs.map((d) =>
        deleteDoc(doc(db, "firewall", d.id)),
      );

      // Delete honeypots
      const qHoneypots = query(
        collection(db, "honeypots"),
        where("ownerId", "==", user.uid),
      );
      const snapHoneypots = await getDocs(qHoneypots);
      const honeypotPromises = snapHoneypots.docs.map((d) =>
        deleteDoc(doc(db, "honeypots", d.id)),
      );

      // Delete audit logs
      const qAudit = query(
        collection(db, "audit"),
        where("ownerId", "==", user.uid),
      );
      const snapAudit = await getDocs(qAudit);
      const auditPromises = snapAudit.docs.map((d) =>
        deleteDoc(doc(db, "audit", d.id)),
      );

      // Delete incidents
      const qIncidents = query(
        collection(db, "incidents"),
        where("ownerId", "==", user.uid),
      );
      const snapIncidents = await getDocs(qIncidents);
      const incidentPromises = snapIncidents.docs.map((d) =>
        deleteDoc(doc(db, "incidents", d.id)),
      );

      // Delete integrity logs
      const qIntegrity = query(
        collection(db, "integrity_logs"),
        where("ownerId", "==", user.uid),
      );
      const snapIntegrity = await getDocs(qIntegrity);
      const integrityPromises = snapIntegrity.docs.map((d) =>
        deleteDoc(doc(db, "integrity_logs", d.id)),
      );

      await Promise.all([
        ...serverPromises,
        ...attackerPromises,
        ...firewallPromises,
        ...honeypotPromises,
        ...auditPromises,
        ...incidentPromises,
        ...integrityPromises,
      ]);

      addNotification("RÉINITIALISATION TOTALE DU SYSTÈME RÉUSSIE.");
      window.location.reload();
    } catch (e) {
      console.error(e);
      addNotification("ERREUR LORS DE LA RÉINITIALISATION.");
    }
  };

  const handleUpdateServers = async (
    arg: ServerMetrics[] | ((prev: ServerMetrics[]) => ServerMetrics[]),
  ) => {
    if (!user) return;
    const nextServers = typeof arg === "function" ? arg(servers) : arg;

    // For a real app, we'd batch update. Here we'll just handle the diff.
    const promises = nextServers.map((s) => {
      const { id, ...data } = s;
      return setDoc(
        doc(db, "servers", id),
        { ...data, ownerId: user.uid },
        { merge: true },
      );
    });

    // Handle deletions (naive approach for demo)
    const existingIds = servers.map((s) => s.id);
    const nextIds = nextServers.map((s) => s.id);
    const deletedIds = existingIds.filter((id) => !nextIds.includes(id));
    deletedIds.forEach((id) => deleteDoc(doc(db, "servers", id)));

    await Promise.all(promises);
  };

  const addNotification = (
    message: string,
    type: "info" | "success" | "warning" | "error" = "info",
  ) => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications((prev) => [
      { id, message, timestamp: Date.now(), type },
      ...prev.slice(0, 19), // Keep last 20
    ]);
  };

  const logAudit = async (
    action: string,
    resource: string,
    status: "success" | "failure",
    details: string,
    severity: "info" | "warning" | "error" = "info",
  ) => {
    if (!user) return;
    try {
      const auditDoc = doc(collection(db, "audit"));
      await setDoc(auditDoc, {
        id: auditDoc.id,
        timestamp: Date.now(),
        user: user.email || "Anonymous",
        action,
        resource,
        status,
        details,
        severity,
        ownerId: user.uid,
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddFirewallRule = async (
    rule: Omit<FirewallRule, "id" | "createdAt">,
  ) => {
    if (!user) return;
    try {
      const ruleDoc = doc(collection(db, "firewall"));
      await setDoc(ruleDoc, {
        ...rule,
        id: ruleDoc.id,
        createdAt: Date.now(),
        ownerId: user.uid,
      });
      addNotification(`Règle Pare-feu ajoutée : ${rule.ip}`);
      logAudit(
        "CREATE_FIREWALL_RULE",
        `firewall/${rule.ip}`,
        "success",
        `Action: ${rule.action}`,
      );
    } catch (e) {
      console.error(e);
      logAudit(
        "CREATE_FIREWALL_RULE",
        `firewall/${rule.ip}`,
        "failure",
        "Permission or Network error",
      );
    }
  };

  const handleRemoveFirewallRule = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, "firewall", id));
      addNotification("Règle Pare-feu supprimée.");
      logAudit(
        "DELETE_FIREWALL_RULE",
        `firewall/${id}`,
        "success",
        "Rule deleted by admin",
      );
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeployHoneypot = async (type: HoneypotNode["targetType"]) => {
    if (!user) return;
    try {
      const potDoc = doc(collection(db, "honeypots"));
      const pot: HoneypotNode = {
        id: potDoc.id,
        name: `HP-${type.toUpperCase()}-${Math.floor(Math.random() * 1000)}`,
        location: SOURCE_IPS[Math.floor(Math.random() * SOURCE_IPS.length)].loc,
        targetType: type,
        activeAttacks: 0,
        totalCatches: 0,
        status: "active",
      };
      await setDoc(potDoc, { ...pot, ownerId: user.uid });
      addNotification(`Honeypot ${type.toUpperCase()} déployé avec succès.`);
      logAudit(
        "DEPLOY_HONEYPOT",
        `honeypots/${pot.name}`,
        "success",
        `Type: ${type}`,
      );
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateIncident = async (
    incident: Omit<Incident, "id" | "timestamp" | "time">,
  ) => {
    if (!user) return;
    try {
      const incDoc = doc(collection(db, "incidents"));
      await setDoc(incDoc, {
        ...incident,
        id: `INC-2024-${Math.floor(Math.random() * 1000)}`,
        timestamp: Date.now(),
        time: "Just now",
        ownerId: user.uid,
      });
      addNotification(`Incident créé : ${incident.title}`, "success");
      logAudit(
        "CREATE_INCIDENT",
        `incidents/${incident.title}`,
        "success",
        `Priority: ${incident.priority}`,
      );
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateIncident = async (
    id: string,
    updates: Partial<Incident>,
  ) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, "incidents", id), updates);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddIntegrityLog = async (
    log: Omit<SystemIntegrityLog, "id" | "timestamp">,
  ) => {
    if (!user) return;
    try {
      const logDoc = doc(collection(db, "integrity_logs"));
      await setDoc(logDoc, {
        ...log,
        id: logDoc.id,
        timestamp: Date.now(),
        ownerId: user.uid,
      });
    } catch (e) {
      console.error(e);
    }
  };

  const Sidebar = () => {
    const menuItems = [
      { id: "dashboard", icon: Layout, label: t.monitor },
      { id: "identity", icon: Users, label: t.identityManagement },
      { id: "infra", icon: Server, label: t.managedNodes },
      { id: "threats", icon: Shield, label: t.database },
      { id: "firewall", icon: ShieldAlert, label: t.firewall },
      { id: "honeypots", icon: Target, label: t.honeypots },
      { id: "siem", icon: History, label: t.siemLogs },
      { id: "vuln", icon: Search, label: t.vulnScanner },
      { id: "backup", icon: HardDrive, label: t.backupRecovery },
      { id: "containers", icon: Box, label: t.dockerK8s },
      { id: "network", icon: Network, label: t.networkTopology },
      { id: "threat_hunting", icon: Brain, label: t.threatHunting },
      { id: "system_integrity", icon: FileCheck, label: t.systemIntegrity },
      { id: "audit_compliance", icon: ShieldCheck, label: t.auditCompliance },
      { id: "audit_logs", icon: History, label: t.auditLogs },
      { id: "forensics", icon: BarChart, label: t.forensics },
      { id: "soar", icon: Workflow, label: t.soar },
      { id: "incidents", icon: Ticket, label: t.incidents },
      { id: "settings", icon: SettingsIcon, label: t.settings },
      { id: "app_info", icon: Info, label: t.info },
    ];

    return (
      <div
        className={cn(
          "w-64 border-r flex flex-col h-full overflow-hidden shrink-0 transition-all duration-500",
          theme === "dark"
            ? "bg-slate-950 border-white/5"
            : "bg-white border-slate-200 shadow-xl",
        )}
      >
        <div
          className={cn(
            "p-6 border-b transition-colors",
            theme === "dark" ? "border-white/5" : "border-slate-100",
          )}
        >
          <div className="flex items-center gap-4 mb-2">
            <div className="relative group">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20 transform -rotate-3 group-hover:rotate-0 transition-all duration-500">
                <Shield className="w-6 h-6 text-white" />
              </div>
            </div>
            <div>
              <h1
                className={cn(
                  "text-lg font-black tracking-tighter italic leading-none",
                  theme === "dark" ? "text-white" : "text-slate-900",
                )}
              >
                JUCO OS
              </h1>
              <p className="text-[8px] text-blue-500 font-black uppercase tracking-[0.2em] mt-1">
                Sentinel Core
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6 custom-scrollbar pb-10">
          {/* Section: Monitor */}
          <div>
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] px-3 mb-2">
              Core Hub
            </p>
            <div className="space-y-1">
              {[
                { id: "dashboard", icon: Layout, label: t.monitor },
                { id: "identity", icon: Users, label: t.identityManagement },
                { id: "assets", icon: Database, label: t.assetInventory },
                { id: "zero_trust", icon: UserCheck, label: t.zeroTrust },
                { id: "infra", icon: Server, label: t.config },
                { id: "network", icon: Network, label: t.networkTopology },
                {
                  id: "compliance",
                  icon: ShieldCheck,
                  label: t.complianceMonitor,
                },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all group",
                    activeView === item.id
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/10"
                      : theme === "dark"
                        ? "text-slate-500 hover:bg-white/5 hover:text-white"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                  )}
                >
                  <item.icon
                    className={cn(
                      "w-4 h-4",
                      activeView === item.id
                        ? "text-white"
                        : "text-slate-500 group-hover:text-blue-500",
                    )}
                  />
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section: Defense */}
          <div>
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] px-3 mb-2">
              Defensive Ops
            </p>
            <div className="space-y-1">
              {[
                { id: "threats", icon: Shield, label: t.library },
                { id: "firewall", icon: ShieldAlert, label: t.firewall },
                { id: "honeypots", icon: Target, label: t.honeypots },
                { id: "soar", icon: Workflow, label: t.soar },
                { id: "incidents", icon: Ticket, label: t.incidents },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all group",
                    activeView === item.id
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/10"
                      : theme === "dark"
                        ? "text-slate-500 hover:bg-white/5 hover:text-white"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                  )}
                >
                  <item.icon
                    className={cn(
                      "w-4 h-4",
                      activeView === item.id
                        ? "text-white"
                        : "text-slate-500 group-hover:text-blue-500",
                    )}
                  />
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section: Intelligence */}
          <div>
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] px-3 mb-2">
              Advanced Intel
            </p>
            <div className="space-y-1">
              {[
                { id: "forensics", icon: BarChart, label: t.forensics },
                { id: "threat_intel", icon: Globe, label: t.threatIntel },
                { id: "ai_advisor", icon: BrainCircuit, label: t.aiAdvisor },
                { id: "threat_hunting", icon: Brain, label: t.threatHunting },
                { id: "audit_logs", icon: History, label: t.auditLogs },
                { id: "vuln", icon: Search, label: t.vulnScanner },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all group",
                    activeView === item.id
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/10"
                      : theme === "dark"
                        ? "text-slate-500 hover:bg-white/5 hover:text-white"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                  )}
                >
                  <item.icon
                    className={cn(
                      "w-4 h-4",
                      activeView === item.id
                        ? "text-white"
                        : "text-slate-500 group-hover:text-blue-500",
                    )}
                  />
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section: System */}
          <div>
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] px-3 mb-2">
              System & Support
            </p>
            <div className="space-y-1">
              {[
                { id: "settings", icon: SettingsIcon, label: t.settings },
                { id: "app_info", icon: Info, label: t.info },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all group",
                    activeView === item.id
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/10"
                      : theme === "dark"
                        ? "text-slate-500 hover:bg-white/5 hover:text-white"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                  )}
                >
                  <item.icon
                    className={cn(
                      "w-4 h-4",
                      activeView === item.id
                        ? "text-white"
                        : "text-slate-500 group-hover:text-blue-500",
                    )}
                  />
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-white/5 space-y-4">
          <div className="bg-white/5 rounded-xl p-3 border border-white/5">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                {t.divineMode} ACTIVE
              </span>
            </div>
            <div className="h-1 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 w-3/4 animate-pulse shadow-[0_0_10px_rgba(37,99,235,0.5)]" />
            </div>
          </div>

          <div className="px-2">
            <p className="text-[7px] font-black text-slate-600 uppercase tracking-widest text-center">
              Développé avec passion par
            </p>
            <p className="text-[9px] font-black text-white uppercase tracking-tighter text-center mt-0.5">
              Justin Judicaël Yehouessi
            </p>
          </div>
        </div>
      </div>
    );
  };

  const handleBlockAttack = async (id: string) => {
    const attack = attacks.find((a) => a.id === id);
    if (attack && user) {
      try {
        const attackerDoc = doc(
          db,
          "attackers",
          attack.sourceIp.replace(/\./g, "_"),
        );
        await setDoc(
          attackerDoc,
          {
            ip: attack.sourceIp,
            location: attack.location,
            riskScore: 100,
            blockingLevel: "permanent",
            status: "blacklisted",
            ownerId: user.uid,
            lastSeen: Date.now(),
            lastAttackType: attack.type,
            totalAttempts: 1,
          },
          { merge: true },
        );

        // Also add an actual Firewall rule
        handleAddFirewallRule({
          ip: attack.sourceIp,
          action: "block",
          description: `Auto-block from attack: ${attack.type}`,
          priority: 1,
        });

        logAudit(
          "BLOCK_ATTACK",
          `attacks/${attack.id}`,
          "success",
          `Blocked IP: ${attack.sourceIp}`,
        );
      } catch (e) {
        console.error(e);
      }
    }
    setAttacks((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: "quarantined" as const } : a,
      ),
    );
    addNotification(t.quarantineNotice);
  };

  const handleSetBlockingLevel = async (
    ip: string,
    level: "none" | "temporary" | "permanent" | "strict",
  ) => {
    if (!user) return;
    try {
      const attackerDoc = doc(db, "attackers", ip.replace(/\./g, "_"));
      await updateDoc(attackerDoc, {
        blockingLevel: level,
        status: level === "none" ? "flagged" : "blacklisted",
      });
    } catch (e) {
      console.error(e);
    }

    if (level !== "none") {
      addNotification(`${t.firewallUpdate}: ${level.toUpperCase()} pour ${ip}`);
    }
  };

  // Simulation logic
  useEffect(() => {
    const interval = setInterval(() => {
      // Update Metrics with system correlation (RPS affects CPU/RAM)
      setServers((prev) => {
        const nextServers = prev.map((s) => {
          // Calculate realistic load based on throughput
          const targetRps = Math.max(
            100,
            s.requestsPerSecond + (Math.random() * 500 - 250),
          );
          const loadFactor = targetRps / 2000;
          const targetCpu = Math.min(
            100,
            Math.max(5, loadFactor * 80 + (Math.random() * 10 - 5)),
          );
          const targetRam = Math.min(
            100,
            Math.max(10, loadFactor * 60 + (Math.random() * 5 - 2)),
          );

          return {
            ...s,
            cpu: s.cpu + (targetCpu - s.cpu) * 0.15, // Smooth interpolation
            ram: s.ram + (targetRam - s.ram) * 0.08,
            latency: Math.max(
              5,
              s.latency + (Math.random() * 30 - 15) + loadFactor * 10,
            ),
            requestsPerSecond: targetRps,
          };
        });

        const primaryServer =
          nextServers.length > 0 ? nextServers[0] : INITIAL_SERVERS[0];
        const newData = {
          time: new Date().toLocaleTimeString(),
          cpu: Math.round(primaryServer.cpu),
          requests: Math.round(primaryServer.requestsPerSecond / 20),
          rps: Math.round(primaryServer.requestsPerSecond),
        };
        setHistory((prevHistory) => [...prevHistory, newData].slice(-20));

        return nextServers;
      });

      // Randomized intelligence-based attacks
      const runDetection = async () => {
        if (Math.random() > 0.9) {
          // Reduced attack frequency
          const types = Object.values(AttackType);
          const randomType = types[Math.floor(Math.random() * types.length)];
          const source =
            SOURCE_IPS[Math.floor(Math.random() * SOURCE_IPS.length)];

          let severity: "high" | "critical" =
            Math.random() > 0.8 ? "critical" : "high";
          let description = `JUCO Engine: Detected ${randomType.toUpperCase()} signature targeting node.`;
          let type = randomType;

          // ML Behavioral Analysis for Zero-Day Detection
          const twoHours = 2 * 60 * 60 * 1000;
          if (mlEngineEnabled && Date.now() - lastBehaviorAnalysisRef.current > twoHours && Math.random() > 0.7) {
            // Reduced AI analysis frequency
            try {
              lastBehaviorAnalysisRef.current = Date.now();
              const analysis = await analyzeTrafficBehavior({
                sourceIp: source.ip,
                port: COMMON_PORTS[
                  Math.floor(Math.random() * COMMON_PORTS.length)
                ],
                payloadSize: Math.floor(Math.random() * 5000),
                requestRate: Math.floor(Math.random() * 200),
                unusualPattern:
                  "Non-standard protocol headers with encrypted sub-payloads.",
              });

              if (analysis.isAttack) {
                type = (analysis.attackType ||
                  "Zero-Day Behavioral Anomaly") as AttackType;
                severity =
                  analysis.severity === "critical" ? "critical" : "high";
                description = `AI/ML Sentinel: [Zero-Day Detected] ${analysis.reasoning}`;
              }
            } catch (err) {
              console.warn("AI Behavioral analysis skipped due to load.");
            }
          }

          setServers((currentServers) => {
            const targetPool =
              currentServers.length > 0 ? currentServers : INITIAL_SERVERS;
            const target =
              targetPool[Math.floor(Math.random() * targetPool.length)];

            const newAttack: AttackInfo = {
              id: Math.random().toString(36).substr(2, 9),
              type: type as AttackType,
              timestamp: Date.now(),
              sourceIp: source.ip,
              location: source.loc,
              city: source.city,
              country: source.country,
              severity: severity,
              target: target.name,
              port: COMMON_PORTS[
                Math.floor(Math.random() * COMMON_PORTS.length)
              ],
              status: "active",
              description:
                description ||
                `JUCO Engine: Detected ${randomType.toUpperCase()} signature targeting node ${target.id}.`,
            };

            setAttacks((prev) => [newAttack, ...prev].slice(0, 15));

            if (newAttack.severity === "critical") {
              addNotification(t.threatDetected, "error");
              playAlarmSound();
            }

            if (
              autoResponseEnabled &&
              (newAttack.severity === "critical" || Math.random() > 0.95)
            ) {
              setTimeout(() => {
                handleBlockAttack(newAttack.id);
                handleSetBlockingLevel(newAttack.sourceIp, "strict");
                addNotification(
                  `${t.autoResponse}: Playbook [Réponse Brute Force] exécuté pour ${newAttack.sourceIp}.`,
                  "success",
                );
              }, 800);
            }

            return currentServers;
          });

          setAttackerRecords((prev) => {
            const existingIdx = prev.findIndex((r) => r.ip === source.ip);
            if (existingIdx !== -1) {
              const updated = [...prev];
              const current = updated[existingIdx];

              // Intelligence: Multi-vector attacks are more dangerous
              const dangerFactor = current.lastAttackType !== type ? 2.5 : 1.2;
              const nextScore = Math.min(
                100,
                current.riskScore + 20 * dangerFactor,
              );
              // Automatic blocking at 50 as requested by the user
              const shouldAutoBlock =
                nextScore >= 50 && current.blockingLevel !== "permanent";

              if (shouldAutoBlock) {
                addNotification(
                  `${t.protectionAuto}: Blocage PERMANENT pour ${source.ip} (Risk Score: ${Math.round(nextScore)})`,
                  "warning",
                );
              }

              updated[existingIdx] = {
                ...current,
                totalAttempts: current.totalAttempts + 1,
                lastSeen: Date.now(),
                lastAttackType: type as AttackType,
                riskScore: nextScore,
                status: (nextScore >= 50
                  ? "blacklisted"
                  : nextScore > 30
                    ? "flagged"
                    : "monitored") as any,
                blockingLevel: (shouldAutoBlock
                  ? "permanent"
                  : nextScore > 40
                    ? "strict"
                    : current.blockingLevel) as any,
              };
              return updated.sort((a, b) => b.riskScore - a.riskScore);
            } else {
              const baseScore = type.includes("Zero-Day") ? 45 : 30;
              return [
                {
                  ip: source.ip,
                  location: source.loc,
                  city: source.city,
                  country: source.country,
                  totalAttempts: 1,
                  lastSeen: Date.now(),
                  riskScore: baseScore,
                  lastAttackType: type as AttackType,
                  status: "flagged" as any,
                  blockingLevel: "none" as any,
                },
                ...prev,
              ].sort((a, b) => b.riskScore - a.riskScore);
            }
          });
        }
      };

      runDetection();
    }, 2000);

    return () => clearInterval(interval);
  }, [autoResponseEnabled, mlEngineEnabled, t, user]);

  if (!authReady) {
    return (
      <div className="h-screen w-screen bg-slate-950 flex flex-col items-center justify-center font-mono">
        <Activity className="w-12 h-12 text-blue-600 animate-pulse mb-6" />
        <p className="text-slate-500 text-xs tracking-widest uppercase animate-bounce">
          JUCO Sentinel Booting...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen w-screen bg-[#080a0f] flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 blur-[120px] rounded-full animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600/10 blur-[120px] rounded-full animate-pulse delay-1000" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm bg-slate-900/40 border border-white/5 p-8 rounded-3xl backdrop-blur-xl relative z-10 text-center"
        >
          <div className="relative group mb-12">
            <div className="w-24 h-24 bg-blue-600 rounded-[2.5rem] mx-auto flex items-center justify-center shadow-[0_0_50px_rgba(37,99,235,0.5)] transform -rotate-6 group-hover:rotate-0 transition-all duration-700 cursor-pointer border-4 border-white/10">
              <Shield className="w-12 h-12 text-white" />
              <div className="absolute inset-0 rounded-[2.5rem] border border-white/20 animate-ping opacity-20" />
            </div>
          </div>
          <h1 className="text-4xl font-black tracking-tighter mb-2 italic">
            JUCO OS
          </h1>
          <p className="text-blue-500 text-[10px] font-mono uppercase tracking-[0.5em] mb-12 font-bold">
            L'Excellence en Cybersécurité
          </p>

          <button
            onClick={() => signIn()}
            className="w-full h-14 bg-white text-black font-black text-sm uppercase tracking-widest rounded-2xl hover:bg-slate-100 transition-all shadow-xl flex items-center justify-center gap-3 active:scale-95"
          >
            <LogIn className="w-5 h-5" />
            Establish Secure Connection
          </button>

          <p className="mt-8 text-[9px] uppercase tracking-widest text-slate-600 font-bold">
            Access strictly restricted to authorized personnel.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "h-screen w-screen flex overflow-hidden font-sans transition-all duration-700",
        theme === "dark"
          ? "dark bg-slate-950 text-slate-100"
          : "bg-slate-50 text-slate-950",
      )}
    >
      <Sidebar />

      <div
        className={cn(
          "flex-1 flex flex-col relative overflow-hidden transition-all duration-500",
          theme === "dark" ? "bg-[#080a0f]" : "bg-white shadow-inner",
        )}
      >
        {/* Global Toolbar */}
        <header
          className={cn(
            "h-16 flex items-center justify-between px-8 border-b backdrop-blur-md z-30 transition-colors duration-500",
            theme === "dark"
              ? "bg-white/5 border-white/5"
              : "bg-slate-50/80 border-slate-200",
          )}
        >
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                System Active
              </span>
            </div>
            <div className="h-4 w-px bg-white/10" />
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Network Health
              </span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className={cn(
                      "w-3 h-1 rounded-full",
                      i <= 4 ? "bg-emerald-500" : "bg-white/10",
                    )}
                  />
                ))}
              </div>
            </div>

            <div className="h-4 w-px bg-white/10 hidden xl:block" />

            <div
              className={cn(
                "items-center gap-3 px-4 py-1.5 rounded-xl border hidden xl:flex transition-all",
                globalRiskScore > 7
                  ? "bg-red-500/10 border-red-500/30 text-red-500"
                  : globalRiskScore > 4
                    ? "bg-amber-500/10 border-amber-500/30 text-amber-500"
                    : "bg-emerald-500/10 border-emerald-500/30 text-emerald-500",
              )}
            >
              <Globe
                className={cn(
                  "w-4 h-4",
                  globalRiskScore > 5 && "animate-spin-slow",
                )}
              />
              <div className="flex flex-col">
                <span className="text-[8px] font-black opacity-60 uppercase leading-none">
                  Threat Level
                </span>
                <span className="text-[10px] font-black uppercase tracking-widest leading-tight">
                  {globalRiskScore > 7
                    ? "CRITICAL / HIGH"
                    : globalRiskScore > 4
                      ? "WARNING / ELEVATED"
                      : "OPTIMAL / STABLE"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative group">
              <button
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all",
                  theme === "dark"
                    ? "bg-white/5 border-white/5 hover:bg-white/10 text-slate-300"
                    : "bg-white border-slate-200 hover:bg-slate-50 text-slate-600 shadow-sm",
                )}
              >
                <Languages className="w-4 h-4 text-blue-500" />
                <span>{language}</span>
                <ChevronDown className="w-3 h-3 opacity-50" />
              </button>

              <div
                className={cn(
                  "absolute right-0 mt-2 w-48 rounded-2xl border p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 shadow-2xl scale-95 group-hover:scale-100",
                  theme === "dark"
                    ? "bg-slate-900 border-white/10"
                    : "bg-white border-slate-100",
                )}
              >
                <div className="grid grid-cols-1 gap-1">
                  {[
                    { code: "fr", label: "Français" },
                    { code: "en", label: "English" },
                    { code: "zh", label: "中文 (Mandarin)" },
                    { code: "ja", label: "日本語" },
                    { code: "ko", label: "한국어" },
                    { code: "ar", label: "العربية" },
                    { code: "ru", label: "Русский" },
                    { code: "de", label: "Deutsch" },
                    { code: "es", label: "Español" },
                    { code: "hi", label: "हिन्दी" },
                  ].map((ln) => (
                    <button
                      key={ln.code}
                      onClick={() => {
                        const next = ln.code as Language;
                        setLanguage(next);
                        localStorage.setItem("vanguard_lang", next);
                      }}
                      className={cn(
                        "flex items-center justify-between px-3 py-2 rounded-xl text-[10px] font-bold uppercase transition-all",
                        language === ln.code
                          ? theme === "dark"
                            ? "bg-blue-600 text-white"
                            : "bg-blue-600 text-white"
                          : theme === "dark"
                            ? "text-slate-400 hover:bg-white/5 hover:text-white"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                      )}
                    >
                      <span className="truncate">{ln.label}</span>
                      <span className="opacity-40 text-[8px]">{ln.code}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={cn(
                  "w-10 h-10 rounded-2xl flex items-center justify-center border transition-all relative group",
                  showNotifications
                    ? "bg-red-600 border-red-500 text-white shadow-lg shadow-red-600/20"
                    : "bg-white/5 border-white/5 text-slate-400 hover:text-white hover:bg-white/10",
                )}
              >
                <Bell
                  className={cn(
                    "w-4 h-4",
                    notifications.length > 0 &&
                      !showNotifications &&
                      "animate-pulse",
                  )}
                />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 text-white text-[8px] font-black rounded-full flex items-center justify-center border-2 border-slate-950 ring-2 ring-red-600/20">
                    {notifications.length}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowNotifications(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 5, scale: 0.95 }}
                      className="absolute top-full right-0 mt-3 w-80 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden"
                    >
                      <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/5">
                        <span className="text-[10px] font-black uppercase tracking-widest">
                          JUCO Intelligence Center
                        </span>
                        <button
                          onClick={() => setNotifications([])}
                          className="text-[9px] font-bold text-slate-500 hover:text-red-500 uppercase tracking-tighter transition-colors"
                        >
                          Effacer Tout
                        </button>
                      </div>
                      <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                        {notifications.length === 0 ? (
                          <div className="p-8 text-center opacity-30">
                            <ShieldCheck className="w-8 h-8 mx-auto mb-2 text-slate-500" />
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                              Aucune Alerte
                            </p>
                          </div>
                        ) : (
                          <div className="divide-y divide-white/5">
                            {notifications.map((n: any) => (
                              <div
                                key={n.id}
                                className="p-4 hover:bg-white/5 transition-colors group relative"
                              >
                                <div className="flex gap-3">
                                  <div
                                    className={cn(
                                      "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border",
                                      n.type === "error"
                                        ? "bg-red-600/10 border-red-500/20 text-red-500"
                                        : n.type === "success"
                                          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                                          : n.type === "warning"
                                            ? "bg-amber-500/10 border-amber-500/20 text-amber-500"
                                            : "bg-blue-600/10 border-blue-500/20 text-blue-500",
                                    )}
                                  >
                                    {n.type === "error" ? (
                                      <ShieldAlert className="w-4 h-4" />
                                    ) : n.type === "success" ? (
                                      <CheckCircle2 className="w-4 h-4" />
                                    ) : n.type === "warning" ? (
                                      <AlertCircle className="w-4 h-4" />
                                    ) : (
                                      <Zap className="w-4 h-4" />
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-[11px] font-bold text-slate-200 uppercase leading-tight group-hover:text-white transition-colors">
                                      {n.message}
                                    </p>
                                    <p className="text-[9px] text-slate-600 font-mono mt-1">
                                      {new Date(
                                        n.timestamp,
                                      ).toLocaleTimeString()}
                                    </p>
                                  </div>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setNotifications((prev) =>
                                        prev.filter((note) => note.id !== n.id),
                                      );
                                    }}
                                    className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-all"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="w-10 h-10 bg-white/5 rounded-2xl flex items-center justify-center border border-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              onClick={logout}
              className="px-4 h-10 bg-red-600/10 hover:bg-red-600/20 text-red-500 rounded-2xl flex items-center gap-2 border border-red-500/20 transition-all text-[10px] font-bold uppercase tracking-widest"
            >
              <LogOut className="w-4 h-4" />
              {t.logout}
            </button>
          </div>
        </header>

        {/* Content Area Overflow Scroll */}
        <main className="flex-1 overflow-y-auto custom-scrollbar p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="min-h-full"
            >
              {activeView === "dashboard" && (
                <div className="space-y-8">
                  {/* Dashboard Header Stats */}
                  <div className="flex justify-between items-end mb-6">
                    <div>
                      <h2
                        className={cn(
                          "text-3xl font-black uppercase tracking-tight italic",
                          theme === "dark" ? "text-white" : "text-slate-900",
                        )}
                      >
                        {t.monitor}
                      </h2>
                      <p className="text-slate-500 text-xs mt-1 font-medium">
                        Supervision globale des actifs et analyse de menace en
                        temps réel.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        // Simulate critical load on a random server to trigger self-healing
                        setServers((prev) => {
                          const idx = Math.floor(Math.random() * prev.length);
                          const next = [...prev];
                          next[idx] = { ...next[idx], cpu: 99, latency: 1200 };
                          return next;
                        });
                        addNotification(
                          "CHAOS SIMULATION ACTIVÉ : SURCHARGE NOEUD DÉTECTÉE.",
                          "warning",
                        );
                      }}
                      className={cn(
                        "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl active:scale-95 border",
                        theme === "dark"
                          ? "bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white border-red-500/20"
                          : "bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border-red-200",
                      )}
                    >
                      Simulation Chaos / Attaque
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                      {
                        label: t.systemStatus,
                        value: "SECURE",
                        icon: Shield,
                        color: "text-emerald-500",
                      },
                      {
                        label: t.activeHander,
                        value: "1,248",
                        icon: Activity,
                        color: "text-blue-500",
                      },
                      {
                        label: t.encryptedStreams,
                        value: "98.2%",
                        icon: Lock,
                        color: "text-indigo-500",
                      },
                      {
                        label: t.riskScore,
                        value: globalRiskScore.toString(),
                        icon: AlertCircle,
                        color:
                          globalRiskScore > 7
                            ? "text-red-500"
                            : globalRiskScore > 4
                              ? "text-amber-500"
                              : "text-emerald-500",
                      },
                    ].map((item, i) => (
                      <div
                        key={i}
                        className={cn(
                          "border p-6 rounded-3xl relative overflow-hidden group transition-all duration-500",
                          theme === "dark"
                            ? "bg-slate-900 border-white/5"
                            : "bg-white border-slate-100 shadow-sm",
                        )}
                      >
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                          <item.icon className="w-16 h-16" />
                        </div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                          {item.label}
                        </p>
                        <p
                          className={cn(
                            "text-3xl font-black font-mono tracking-tighter",
                            item.color,
                          )}
                        >
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Main Grid: Forecast & Network */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Forecast Module */}
                    <div
                      className={cn(
                        "border rounded-3xl p-6 flex flex-col relative overflow-hidden group transition-all duration-500",
                        theme === "dark"
                          ? "bg-slate-900 border-white/5"
                          : "bg-white border-slate-100 shadow-sm",
                      )}
                    >
                      <div className="flex items-center gap-2 mb-6">
                        <div className="w-2 h-2 rounded-full bg-fuchsia-500 animate-pulse" />
                        <h3
                          className={cn(
                            "text-[10px] font-bold uppercase tracking-widest",
                            theme === "dark" ? "text-white" : "text-slate-900",
                          )}
                        >
                          {t.anomalyForecast}
                        </h3>
                      </div>
                      {forecast ? (
                        <div className="space-y-6">
                          <p
                            className={cn(
                              "text-xl font-bold leading-tight",
                              theme === "dark"
                                ? "text-white"
                                : "text-slate-900",
                            )}
                          >
                            {forecast.forecast}
                          </p>
                          <div
                            className={cn(
                              "p-4 rounded-2xl border transition-colors",
                              theme === "dark"
                                ? "bg-white/5 border-white/5"
                                : "bg-slate-50 border-slate-100",
                            )}
                          >
                            <p className="text-[9px] text-slate-500 uppercase mb-2 font-bold tracking-widest">
                              Recommendation
                            </p>
                            <p className="text-xs text-fuchsia-400 italic font-medium">
                              {forecast.action}
                            </p>
                          </div>
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                                Risk Level
                              </span>
                              <span className="text-xs font-mono text-fuchsia-400 font-bold">
                                {Math.round(forecast.risk * 100)}%
                              </span>
                            </div>
                            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                              <motion.div
                                className="h-full bg-fuchsia-500 shadow-[0_0_10px_rgba(217,70,239,0.5)]"
                                animate={{ width: `${forecast.risk * 100}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col items-center justify-center gap-4 opacity-40">
                          <Activity className="w-12 h-12 text-fuchsia-500 animate-pulse" />
                          <p className="text-[10px] font-bold text-fuchsia-500 uppercase tracking-widest">
                            Analyzing Patterns...
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Network Attack Location Map */}
                    <div className="lg:col-span-2">
                      <AttackMap attacks={attacks} language={language} />
                    </div>
                  </div>

                  {/* Real-time Nodes Summary */}
                  <div
                    className={cn(
                      "border rounded-3xl p-6 transition-colors duration-500",
                      theme === "dark"
                        ? "bg-slate-900/40 border-white/5"
                        : "bg-white border-slate-100 shadow-sm",
                    )}
                  >
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        Critical Nodes Priority
                      </h3>
                      <button
                        onClick={() => setActiveView("infra")}
                        className="text-[10px] font-bold text-blue-600 hover:text-blue-500 uppercase tracking-widest transition-colors"
                      >
                        View All Infrastructure
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {servers.slice(0, 3).map((srv) => (
                        <div
                          key={srv.id}
                          className={cn(
                            "border rounded-2xl p-5 hover:border-blue-500/30 transition-all group",
                            theme === "dark"
                              ? "bg-slate-900 border-white/5"
                              : "bg-slate-50 border-slate-100",
                          )}
                        >
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <p
                                className={cn(
                                  "text-[11px] font-bold uppercase tracking-wider",
                                  theme === "dark"
                                    ? "text-white"
                                    : "text-slate-900",
                                )}
                              >
                                {srv.name}
                              </p>
                              <p className="text-[9px] text-slate-500 uppercase tracking-widest font-medium">
                                {srv.group}
                              </p>
                            </div>
                            <Activity
                              className={cn(
                                "w-4 h-4",
                                srv.cpu > 80
                                  ? "text-red-500 animate-pulse"
                                  : "text-emerald-500",
                              )}
                            />
                          </div>
                          <div className="space-y-4">
                            <div>
                              <div className="flex justify-between text-[9px] font-bold uppercase text-slate-500 mb-1">
                                <span>CPU Load</span>
                                <span>{Math.round(srv.cpu)}%</span>
                              </div>
                              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                <div
                                  className={cn(
                                    "h-full transition-all",
                                    srv.cpu > 80
                                      ? "bg-red-500"
                                      : "bg-emerald-500",
                                  )}
                                  style={{ width: `${srv.cpu}%` }}
                                />
                              </div>
                            </div>
                            <div className="flex justify-between items-center py-2 border-t border-white/5">
                              <span
                                className={cn(
                                  "text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-tighter",
                                  srv.cpu > 80
                                    ? "bg-red-500/10 text-red-500"
                                    : "bg-emerald-500/10 text-emerald-500",
                                )}
                              >
                                {srv.cpu > 80 ? "STRESSED" : "HEALTHY"}
                              </span>
                              <span className="text-[9px] font-mono text-slate-500">
                                {Math.round(srv.requestsPerSecond)} RPS
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeView === "infra" && (
                <ServerConfig
                  servers={servers}
                  onUpdateServers={setServers}
                  language={language}
                  onNotify={addNotification}
                />
              )}

              {activeView === "threats" && (
                <div className="space-y-8">
                  <div className="flex justify-between items-center">
                    <div>
                      <h2 className="text-3xl font-black text-white uppercase tracking-tight">
                        {t.library}
                      </h2>
                      <p className="text-slate-500 text-xs mt-1">
                        Intelligent Attack Signature Registry & Mitigation
                      </p>
                    </div>
                  </div>
                  <AttackLibrary onNotify={addNotification} />
                </div>
              )}

              {activeView === "database" && (
                <AttackerDatabase
                  attackers={attackerRecords}
                  attacks={attacks}
                  onSetBlockingLevel={handleSetBlockingLevel}
                  onNotify={addNotification}
                  theme={theme}
                />
              )}

              {activeView === "identity" && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-slate-900 border border-white/5 p-8 rounded-3xl col-span-2">
                      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                        <Users className="w-6 h-6 text-red-500" />
                        {t.identityManagement}
                      </h3>
                      <div className="space-y-6">
                        {[
                          {
                            label: "Admin Cluster",
                            role: "Superuser",
                            last: "2 min ago",
                            mfa: true,
                          },
                          {
                            label: "Security Analyst",
                            role: "Read-Only",
                            last: "5 min ago",
                            mfa: true,
                          },
                          {
                            label: "DevOps Deployer",
                            role: "Write Access",
                            last: "Active Now",
                            mfa: false,
                          },
                        ].map((u, i) => (
                          <div
                            key={i}
                            className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/5"
                          >
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-red-600/20 flex items-center justify-center border border-red-500/30">
                                <Shield className="w-5 h-5 text-red-500" />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-white">
                                  {u.label}
                                </p>
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest">
                                  {u.role}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <div
                                className={cn(
                                  "text-[9px] font-bold px-2 py-0.5 rounded uppercase mb-1",
                                  u.mfa
                                    ? "bg-emerald-500/10 text-emerald-500"
                                    : "bg-red-500/10 text-red-500",
                                )}
                              >
                                {u.mfa ? "MFA ENABLED" : "MFA MISSING"}
                              </div>
                              <p className="text-[9px] text-slate-600 font-mono tracking-tighter">
                                {u.last}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="bg-red-600 p-8 rounded-3xl text-white relative overflow-hidden group">
                        <ShieldCheck className="w-16 h-16 absolute -top-4 -right-4 opacity-20 transform rotate-12 group-hover:scale-110 transition-transform" />
                        <h4 className="text-xl font-black uppercase tracking-tight mb-2">
                          Global Protection
                        </h4>
                        <p className="text-xs text-white/70 mb-8 leading-relaxed">
                          MFA and Session Locking are strictly enforced for all
                          administrative accounts.
                        </p>
                        <button
                          onClick={() =>
                            addNotification("Audit des permissions en cours...")
                          }
                          className="w-full py-4 bg-white text-red-600 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl"
                        >
                          Audit Permissions
                        </button>
                      </div>

                      <div className="bg-slate-900 border border-white/5 p-8 rounded-3xl">
                        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">
                          Security Policy
                        </h4>
                        <div className="space-y-4">
                          {[
                            "Auto-lock idle sessions (15m)",
                            "Require 2FA for all API calls",
                            "Geofence admin access to RU/FR",
                            "Encrypt data at rest (AES-256)",
                          ].map((p, i) => (
                            <div key={i} className="flex items-center gap-3">
                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                              <span className="text-xs text-slate-400">
                                {p}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeView === "siem" && (
                <div className="space-y-8">
                  <div className="bg-slate-900 border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
                    <AttackLog
                      attacks={attacks}
                      onBlock={handleBlockAttack}
                      language={language}
                    />
                  </div>
                </div>
              )}

              {activeView === "vuln" && (
                <VulnScanner
                  servers={servers}
                  language={language}
                  onNotify={addNotification}
                  onUpdateServers={handleUpdateServers}
                />
              )}

              {activeView === "containers" && (
                <ContainerDashboard
                  servers={servers}
                  language={language}
                  onNotify={addNotification}
                />
              )}

              {activeView === "backup" && (
                <BackupManager
                  servers={servers}
                  language={language}
                  onNotify={addNotification}
                />
              )}

              {activeView === "network" && (
                <NetworkViz servers={servers} language={language} />
              )}

              {activeView === "threat_hunting" && (
                <ThreatHunting
                  language={language}
                  attacks={attacks}
                  servers={servers}
                />
              )}

              {activeView === "system_integrity" && (
                <SystemIntegrity language={language} logs={integrityLogs} />
              )}

              {activeView === "firewall" && (
                <FirewallManager
                  language={language}
                  rules={firewallRules}
                  onAddRule={handleAddFirewallRule}
                  onRemoveRule={handleRemoveFirewallRule}
                />
              )}

              {activeView === "honeypots" && (
                <HoneypotManager
                  language={language}
                  honeypots={honeypots}
                  onDeploy={handleDeployHoneypot}
                />
              )}

              {activeView === "audit_logs" && (
                <AuditLogViewer language={language} logs={auditLogs} />
              )}

              {activeView === "audit_compliance" && (
                <AuditCompliance language={language} onNotify={addNotification} />
              )}

              {activeView === "compliance" && (
                <ComplianceMonitor theme={theme} onNotify={addNotification} />
              )}

              {activeView === "threat_intel" && (
                <ThreatIntelligence theme={theme} onNotify={addNotification} />
              )}

              {activeView === "zero_trust" && (
                <ZeroTrustAccess theme={theme} onNotify={addNotification} />
              )}

              {activeView === "assets" && (
                <AssetInventory servers={servers} theme={theme} />
              )}

              {activeView === "incidents" && (
                <IncidentManager
                  language={language}
                  onNotify={addNotification}
                  incidents={incidents}
                  onCreateIncident={handleCreateIncident}
                  onUpdateIncident={handleUpdateIncident}
                />
              )}

              {activeView === "soar" && (
                <SentinelSOAR
                  language={language}
                  onNotify={addNotification}
                  theme={theme}
                />
              )}

              {activeView === "forensics" && (
                <ForensicsPortal
                  language={language}
                  onNotify={addNotification}
                  attacks={attacks}
                  theme={theme}
                />
              )}

              {activeView === "ai_advisor" && (
                <AISecurityAdvisor
                  language={language}
                  theme={theme}
                  onNotify={addNotification}
                />
              )}

              {activeView === "app_info" && (
                <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
                  <div className="text-center mb-12">
                    <div className="relative inline-block group">
                      <div className="w-32 h-32 bg-blue-600 rounded-[3rem] mx-auto flex items-center justify-center shadow-[0_0_60px_rgba(37,99,235,0.3)] mb-8 transform -rotate-12 group-hover:rotate-0 transition-all duration-700 border-4 border-white/10">
                        <Shield className="w-16 h-16 text-white" />
                        <div className="absolute -top-2 -right-2 p-3 bg-amber-500 rounded-2xl shadow-xl shadow-amber-500/20 group-hover:scale-110 transition-transform">
                          <Zap className="w-6 h-6 text-white" />
                        </div>
                      </div>
                    </div>
                    <h2
                      className={cn(
                        "text-5xl font-black uppercase tracking-tighter italic",
                        theme === "dark" ? "text-white" : "text-slate-900",
                      )}
                    >
                      JUCO OS
                    </h2>
                    <p className="text-blue-500 text-sm font-mono font-bold uppercase tracking-[0.5em] mt-4">
                      Conçu par{" "}
                      <span className="text-white bg-blue-600 px-3 py-1 rounded-lg ml-2 shadow-lg">
                        Justin Judicaël Yehouessi
                      </span>
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div
                      className={cn(
                        "border rounded-3xl p-8 space-y-6 transition-all duration-500",
                        theme === "dark"
                          ? "bg-slate-900 border-white/5"
                          : "bg-white border-slate-100 shadow-sm",
                      )}
                    >
                      <h3
                        className={cn(
                          "text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2",
                        )}
                      >
                        <Activity className="w-4 h-4 text-blue-500" />
                        {t.systemHealth}
                      </h3>
                      <div className="space-y-4">
                        {[
                          {
                            label: "Core Kernel",
                            status: "Active / Stable",
                            version: "v2.0.4-stable",
                          },
                          {
                            label: "ML Engine",
                            status: "Neural Sync Active",
                            version: "Gemini-Pro-C",
                          },
                          {
                            label: "Infrastructure",
                            status: "Global Load Balancing",
                            val: "100.0%",
                          },
                        ].map((item, i) => (
                          <div
                            key={i}
                            className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/5"
                          >
                            <div>
                              <p
                                className={cn(
                                  "text-sm font-bold",
                                  theme === "dark"
                                    ? "text-white"
                                    : "text-slate-900",
                                )}
                              >
                                {item.label}
                              </p>
                              <p className="text-[10px] text-slate-500 font-mono italic">
                                {item.status}
                              </p>
                            </div>
                            <span className="text-[10px] font-black text-blue-500 font-mono">
                              {item.version || item.val}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div
                      className={cn(
                        "border rounded-3xl p-8 space-y-6 transition-all duration-500",
                        theme === "dark"
                          ? "bg-slate-900 border-white/5"
                          : "bg-white border-slate-100 shadow-sm",
                      )}
                    >
                      <h3
                        className={cn(
                          "text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2",
                        )}
                      >
                        <Cpu className="w-4 h-4 text-emerald-500" />
                        Détails du Build
                      </h3>
                      <div className="grid grid-cols-1 gap-4">
                        {[
                          { label: t.version, value: "2.0.12-SENTINEL" },
                          { label: t.buildDate, value: "May 17, 2026" },
                          { label: t.license, value: "Apache-2.0 Enterprise" },
                          {
                            label: t.developer,
                            value: "Justin Judicaël Yehouessi",
                          },
                        ].map((item, i) => (
                          <div
                            key={i}
                            className="flex justify-between items-center py-3 border-b border-white/5 last:border-0"
                          >
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                              {item.label}
                            </span>
                            <span
                              className={cn(
                                "text-xs font-bold",
                                theme === "dark"
                                  ? "text-slate-200"
                                  : "text-slate-700",
                              )}
                            >
                              {item.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div
                    className={cn(
                      "border rounded-3xl p-8 transition-all duration-500",
                      theme === "dark"
                        ? "bg-blue-600/5 border-blue-500/10"
                        : "bg-blue-50 border-blue-100",
                    )}
                  >
                    <p className="text-xs text-slate-500 leading-relaxed text-center italic">
                      "JUCO OS est conçu par Justin Judicaël Yehouessi pour
                      offrir une visibilité totale et une défense proactive
                      contre les menaces persistantes avancées (APT). En
                      intégrant les capacités multi-modales des modèles IA
                      Gemini, JUCO devient un système d'exploitation de sécurité
                      auto-apprenant unique."
                    </p>
                  </div>
                </div>
              )}

              {activeView === "settings" && (
                <div className="max-w-2xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
                  <div className="text-center">
                    <h2
                      className={cn(
                        "text-3xl font-black uppercase tracking-tight italic",
                        theme === "dark" ? "text-white" : "text-slate-900",
                      )}
                    >
                      {t.settings}
                    </h2>
                    <p className="text-slate-500 text-sm mt-2 font-medium">
                      Personnalisez votre interface et configurez les paramètres
                      système JUCO.
                    </p>
                  </div>

                  <div className="space-y-6">
                    <div
                      className={cn(
                        "border rounded-3xl p-8 space-y-8 transition-colors duration-500",
                        theme === "dark"
                          ? "bg-slate-900 border-white/5"
                          : "bg-white border-slate-100 shadow-sm",
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p
                            className={cn(
                              "text-sm font-bold",
                              theme === "dark"
                                ? "text-white"
                                : "text-slate-900",
                            )}
                          >
                            Langue de l'Interface
                          </p>
                          <p className="text-xs text-slate-500 font-medium">
                            Sélectionnez votre langue préférée pour le tableau
                            de bord.
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                        {[
                          { code: "fr", label: "Français" },
                          { code: "en", label: "English" },
                          { code: "ru", label: "Русский" },
                          { code: "es", label: "Español" },
                          { code: "de", label: "Deutsch" },
                          { code: "zh", label: "中文" },
                          { code: "hi", label: "हिन्दी" },
                          { code: "ko", label: "한국어" },
                          { code: "ja", label: "日本語" },
                          { code: "ar", label: "العربية" },
                        ].map((ln) => (
                          <button
                            key={ln.code}
                            onClick={() => {
                              const next = ln.code as Language;
                              setLanguage(next);
                              localStorage.setItem("vanguard_lang", next);
                              updateSettings({ language: next });
                            }}
                            className={cn(
                              "px-4 py-3 rounded-2xl text-[10px] font-bold uppercase transition-all border flex flex-col items-center justify-center gap-1",
                              language === ln.code
                                ? theme === "dark"
                                  ? "bg-white text-black border-white shadow-lg"
                                  : "bg-blue-600 text-white border-blue-600 shadow-lg"
                                : theme === "dark"
                                  ? "bg-white/5 text-slate-400 border-white/5 hover:bg-white/10 hover:text-white"
                                  : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100 hover:text-slate-900",
                            )}
                          >
                            <span className="text-[12px] opacity-60">
                              {ln.code}
                            </span>
                            <span className="truncate w-full text-center">
                              {ln.label}
                            </span>
                          </button>
                        ))}
                      </div>

                      <div
                        className={cn(
                          "h-px",
                          theme === "dark" ? "bg-white/5" : "bg-slate-100",
                        )}
                      />

                      <div className="space-y-6">
                        <h3
                          className={cn(
                            "text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2",
                          )}
                        >
                          <SettingsIcon className="w-4 h-4" />
                          {t.advancedSettings}
                        </h3>

                        <div className="space-y-4">
                          {[
                            {
                              label: t.logsRetention,
                              desc: "Durée de conservation des journaux d'audit et SIEM.",
                              val: "90 Jours",
                            },
                            {
                              label: t.apiKeys,
                              desc: "Gérer les jetons d'accès pour les intégrations de services tiers.",
                              val: "3 Actives",
                            },
                            {
                              label: "Notification Level",
                              desc: "Seuil de criticité pour les alertes push système.",
                              val: "High+",
                            },
                          ].map((item, i) => (
                            <div
                              key={i}
                              className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/5 group hover:border-blue-500/20 transition-all cursor-pointer"
                            >
                              <div>
                                <p
                                  className={cn(
                                    "text-sm font-bold",
                                    theme === "dark"
                                      ? "text-white"
                                      : "text-slate-900",
                                  )}
                                >
                                  {item.label}
                                </p>
                                <p className="text-[10px] text-slate-500 font-medium">
                                  {item.desc}
                                </p>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="text-[10px] font-mono font-bold text-blue-500">
                                  {item.val}
                                </span>
                                <ChevronRight className="w-4 h-4 text-slate-700 group-hover:text-blue-500 transition-colors" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div
                        className={cn(
                          "h-px",
                          theme === "dark" ? "bg-white/5" : "bg-slate-100",
                        )}
                      />

                      <div className="flex items-center justify-between">
                        <div>
                          <p
                            className={cn(
                              "text-sm font-bold",
                              theme === "dark"
                                ? "text-white"
                                : "text-slate-900",
                            )}
                          >
                            Thème d'Affichage
                          </p>
                          <p className="text-xs text-slate-500 font-medium">
                            Basculez entre le mode sombre technique et le mode
                            clair.
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            const next = theme === "dark" ? "light" : "dark";
                            setTheme(next);
                            localStorage.setItem("vanguard_theme", next);
                            updateSettings({ theme: next });
                          }}
                          className={cn(
                            "flex items-center gap-3 px-6 py-3 rounded-xl border text-xs font-bold uppercase transition-all",
                            theme === "dark"
                              ? "bg-white/5 border-white/5 text-white hover:bg-white/10"
                              : "bg-slate-50 border-slate-200 text-slate-900 hover:bg-slate-100",
                          )}
                        >
                          {theme === "dark" ? (
                            <Sun className="w-4 h-4" />
                          ) : (
                            <Moon className="w-4 h-4" />
                          )}
                          {theme === "dark" ? "Mode Clair" : "Mode Sombre"}
                        </button>
                      </div>

                      <div
                        className={cn(
                          "h-px",
                          theme === "dark" ? "bg-white/5" : "bg-slate-100",
                        )}
                      />

                      <div className="space-y-4">
                        <h3
                          className={cn(
                            "text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2",
                          )}
                        >
                          <Users className="w-4 h-4 text-blue-500" />
                          Compte Utilisateur
                        </h3>
                        <div
                          className={cn(
                            "flex items-center gap-4 p-5 rounded-2xl border transition-all",
                            theme === "dark"
                              ? "bg-white/5 border-white/5"
                              : "bg-slate-50 border-slate-100 shadow-inner",
                          )}
                        >
                          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-xl shadow-lg">
                            {user?.email?.[0].toUpperCase() || "V"}
                          </div>
                          <div className="flex-1 min-w-0 text-left">
                            <p
                              className={cn(
                                "text-sm font-bold truncate",
                                theme === "dark"
                                  ? "text-white"
                                  : "text-slate-900",
                              )}
                            >
                              {user?.email}
                            </p>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                              Administrateur Système
                            </p>
                          </div>
                          <button
                            onClick={logout}
                            className="px-4 py-2 bg-red-600/10 text-red-500 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all border border-red-500/20"
                          >
                            {t.logout}
                          </button>
                        </div>
                      </div>

                      <div
                        className={cn(
                          "h-px",
                          theme === "dark" ? "bg-white/5" : "bg-slate-100",
                        )}
                      />

                      <div className="flex items-center justify-between">
                        <div>
                          <p
                            className={cn(
                              "text-sm font-bold italic",
                              theme === "dark"
                                ? "text-white"
                                : "text-slate-900",
                            )}
                          >
                            Système d'Alerte Sonore
                          </p>
                          <p className="text-xs text-slate-500 font-medium">
                            Déclencher un signal de sirène synthétique lors d'une cyber-attaque détectée de niveau 'critical'.
                          </p>
                          <button
                            onClick={() => playAlarmSound(true)}
                            className="mt-2.5 px-4 h-9 bg-blue-600/10 hover:bg-blue-600 hover:text-white text-blue-400 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border border-blue-500/20 flex items-center gap-2 active:scale-95"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            Tester l'Alarme (Audio API)
                          </button>
                        </div>
                        <button
                          onClick={() => {
                            const next = !audibleAlertEnabled;
                            setAudibleAlertEnabled(next);
                            updateSettings({ audibleAlertEnabled: next });
                            addNotification(
                              `ALERTES SONORES ${next ? "ACTIVÉES" : "DÉSACTIVÉES"}.`,
                            );
                          }}
                          className={cn(
                            "relative w-14 h-8 rounded-full transition-all duration-300 shrink-0",
                            audibleAlertEnabled ? "bg-blue-600" : "bg-slate-800",
                          )}
                        >
                          <div
                            className={cn(
                              "absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-all duration-300 flex items-center justify-center",
                              audibleAlertEnabled
                                ? "translate-x-6 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                                : "",
                            )}
                          >
                            {audibleAlertEnabled ? (
                              <Volume2 className="w-3.5 h-3.5 text-blue-600" />
                            ) : (
                              <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                            )}
                          </div>
                        </button>
                      </div>

                      <div
                        className={cn(
                          "h-px",
                          theme === "dark" ? "bg-white/5" : "bg-slate-100",
                        )}
                      />

                      <div className="flex items-center justify-between">
                        <div>
                          <p
                            className={cn(
                              "text-sm font-bold italic",
                              theme === "dark"
                                ? "text-white"
                                : "text-slate-900",
                            )}
                          >
                            Divine Protocol (Auto-Fix)
                          </p>
                          <p className="text-xs text-slate-500 font-medium">
                            Autoriser l'IA à appliquer des correctifs de
                            sécurité critiques automatiquement.
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            const next = !divineModeEnabled;
                            setDivineModeEnabled(next);
                            updateSettings({ divineModeEnabled: next });
                            addNotification(
                              `PROTOCOL DIVINE ${next ? "ACTIVÉ" : "DÉSACTIVÉ"}.`,
                            );
                          }}
                          className={cn(
                            "relative w-14 h-8 rounded-full transition-all duration-300",
                            divineModeEnabled ? "bg-red-600" : "bg-slate-800",
                          )}
                        >
                          <div
                            className={cn(
                              "absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-all duration-300",
                              divineModeEnabled
                                ? "translate-x-6 shadow-[0_0_10px_white]"
                                : "",
                            )}
                          />
                        </button>
                      </div>
                    </div>

                    <div className="bg-red-600/5 border border-red-600/20 p-8 rounded-3xl space-y-4">
                      <h3 className="text-xs font-bold text-red-500 uppercase tracking-widest">
                        Zone de Danger
                      </h3>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Actions irréversibles. La suppression des données videra
                        tous vos clusters Firestore et réinitialisera
                        l'application à son état d'origine.
                      </p>
                      <button
                        onClick={handleDeleteAllData}
                        className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-xl"
                      >
                        Effacer toutes les données système
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeView === "incidents" && (
                <IncidentManager
                  language={language}
                  onNotify={addNotification}
                  incidents={incidents}
                  onCreateIncident={handleCreateIncident}
                  onUpdateIncident={handleUpdateIncident}
                />
              )}

              {activeView === "soar" && (
                <SentinelSOAR
                  language={language}
                  onNotify={addNotification}
                  theme={theme}
                />
              )}

              {activeView === "forensics" && (
                <ForensicsPortal
                  language={language}
                  attacks={attacks}
                  onNotify={addNotification}
                  theme={theme}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="h-10 bg-slate-950 border-t border-white/5 flex items-center justify-between px-8 text-[10px] text-slate-500 font-mono tracking-tighter">
          <div className="flex gap-8">
            <span>ENCRYPTION: AES-256-GCM (RSA-4096)</span>
            <span className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              CLOUD_SYNC: STABLE
            </span>
          </div>
          <div>AI STUDIO • SENTINEL_V7_CORE • {new Date().getFullYear()}</div>
        </footer>
      </div>

      {/* Footer Content */}
    </div>
  );
}
