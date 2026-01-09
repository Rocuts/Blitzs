import type { User } from "./user";

export type TransactionStatus = "confirmed" | "pending" | "failed";
export type TransactionType = "investment" | "distribution" | "milestone" | "verification" | "audit";
export type MilestoneStatus = "pending" | "in_progress" | "completed" | "delayed";
export type VerificationStatus = "verified" | "pending" | "failed";

export interface BlockchainTransaction {
  id: string;
  hash: string;
  blockNumber: number;
  timestamp: string;
  type: TransactionType;
  status: TransactionStatus;
  from: string;
  to: string;
  amount?: number;
  gasUsed?: number;
  network: string;
}

export interface AuditTrailEntry {
  id: string;
  investmentId: string;
  action: string;
  description: string;
  performedBy?: User;
  performedByName?: string;
  timestamp: string;
  transactionHash?: string;
  verified: boolean;
  status: "VERIFIED" | "LOGGED" | "EXECUTED" | "PENDING";
  metadata?: Record<string, unknown>;
}

export interface Milestone {
  id: string;
  investmentId: string;
  title: string;
  description?: string;
  targetDate?: string;
  completedDate?: string;
  status: MilestoneStatus;
  percentage: number;
  transactionHash?: string;
  phase: string;
}

export interface CapitalUtilization {
  investmentId: string;
  totalCapital: number;
  utilized: number;
  reserved: number;
  available: number;
  utilizationHistory: UtilizationDataPoint[];
}

export interface UtilizationDataPoint {
  date: string;
  quarter: string;
  utilized: number;
  planned: number;
}

export interface InvestmentTraceability {
  investmentId: string;
  investmentName: string;
  contractAddress: string;
  verificationStatus: VerificationStatus;
  lastVerified: string;

  // Key metrics
  totalCapitalDeployed: number;
  targetCapital: number;
  currentValuation: number;
  valuationChange: number;
  lastAuditDate: string;
  auditor: string;

  // Timeline
  auditTrail: AuditTrailEntry[];
  milestones: Milestone[];
  capitalUtilization: CapitalUtilization;
}

export interface BlockchainVerification {
  contractAddress: string;
  network: string;
  explorerUrl: string;
  verified: boolean;
  lastChecked: string;
  tokenStandard?: string;
}

export interface ExportOptions {
  includeFinancialMetrics: boolean;
  includeESGData: boolean;
  includeRawJSON: boolean;
  format: "pdf" | "csv" | "json";
}
