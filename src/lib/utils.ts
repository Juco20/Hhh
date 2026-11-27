/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export enum AttackType {
  DDOS = 'DDoS / Flood',
  BRUTE_FORCE = 'Brute Force',
  SQL_INJECTION = 'SQL Injection',
  PORT_SCAN = 'Port Scanning',
  LOGIN_ATTEMPT = 'Unauthorized Login',
  MALWARE = 'Malware Propagation',
  PHISHING = 'Phishing Attempt',
  XSS = 'Cross-Site Scripting',
}

export interface AttackInfo {
  id: string;
  type: AttackType;
  timestamp: number;
  sourceIp: string;
  location: string;
  city?: string;
  country?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  target: string;
  port: number;
  status: 'active' | 'blocked' | 'quarantined' | 'resolved';
  description: string;
}

export interface AttackerRecord {
  ip: string;
  location: string;
  city?: string;
  country?: string;
  totalAttempts: number;
  lastSeen: number;
  riskScore: number;
  lastAttackType: AttackType;
  status: 'clean' | 'flagged' | 'blacklisted' | 'monitored';
  blockingLevel?: 'none' | 'temporary' | 'permanent' | 'strict';
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export interface ServerMetrics {
  id: string;
  name: string;
  group: string;
  cpu: number;
  ram: number;
  disk: number;
  latency: number;
  requestsPerSecond: number;
  ssl?: {
    status: 'valid' | 'expired' | 'missing' | 'warning';
    issuer: string;
    expiryDate: string;
    autoRenew: boolean;
  };
  containers?: {
    total: number;
    running: number;
    stopped: number;
    imagesScan: 'clean' | 'risky';
  };
  k8s?: {
    pods: number;
    nodes: number;
    version: string;
  };
  vulnerabilities?: {
    critical: number;
    high: number;
    medium: number;
    lastScan: string;
  };
}

export interface AuditLog {
  id: string;
  timestamp: number;
  user: string;
  action: string;
  resource: string;
  status: 'success' | 'failure';
  details: string;
  severity: 'info' | 'warning' | 'error';
}

export interface FirewallRule {
  id: string;
  ip: string;
  mask?: string;
  action: 'block' | 'allow' | 'challenge';
  priority: number;
  description: string;
  createdAt: number;
  expiresAt?: number;
}

export interface HoneypotNode {
  id: string;
  name: string;
  location: string;
  targetType: 'database' | 'web' | 'ssh' | 'ftp';
  activeAttacks: number;
  totalCatches: number;
  status: 'active' | 'compromised' | 'offline';
}

export interface Incident {
  id: string;
  title: string;
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignee: string;
  time: string;
  timestamp: number;
}

export interface SystemIntegrityLog {
  id: string;
  action: string;
  timestamp: number;
  node: string;
}
