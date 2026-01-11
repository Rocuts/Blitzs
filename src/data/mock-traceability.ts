import type { InvestmentTraceability, AuditTrailEntry, Milestone, CapitalUtilization } from "@/types";

export const mockAuditTrail: AuditTrailEntry[] = [
  {
    id: "audit_001",
    investmentId: "inv_trace_001",
    action: "Milestone 3 Approved",
    description: "Structural completion verified by site inspector. Phase 3 construction targets met ahead of schedule.",
    performedByName: "Site Inspector - KPMG",
    timestamp: "2025-01-12T09:42:00Z",
    transactionHash: "0x8a2f5c3d1e9b7a6f4c8d2e1a3b5c7d9e1f3a5b7c9d1e3f5a7b9c1d3e5f7a9b3f91",
    verified: true,
    status: "VERIFIED",
  },
  {
    id: "audit_002",
    investmentId: "inv_trace_001",
    action: "Quarterly Audit Logged",
    description: "External audit performed by KPMG. Report hash stored on-chain. All financials verified.",
    performedByName: "KPMG Audit Team",
    timestamp: "2026-12-20T14:15:00Z",
    transactionHash: "0xb4c8d2e1a3b5c7d9e1f3a5b7c9d1e3f5a7b9c1d3e5f7a9b1c3d5e7f9a1b3c59a21",
    verified: true,
    status: "LOGGED",
  },
  {
    id: "audit_003",
    investmentId: "inv_trace_001",
    action: "Capital Call #2 Executed",
    description: "Transfer of $4.2M for Phase 2 initiation. Funds deployed to construction and equipment procurement.",
    performedByName: "Treasury Operations",
    timestamp: "2026-11-01T11:00:00Z",
    transactionHash: "0x1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d288f0",
    verified: true,
    status: "EXECUTED",
  },
  {
    id: "audit_004",
    investmentId: "inv_trace_001",
    action: "Milestone 1 Completion",
    description: "Initial land survey and site preparation finalized. Environmental assessments completed and approved.",
    performedByName: "Project Manager",
    timestamp: "2026-09-15T10:30:00Z",
    transactionHash: "0x9a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b4c1",
    verified: true,
    status: "EXECUTED",
  },
];

export const mockMilestones: Milestone[] = [
  {
    id: "ms_001",
    investmentId: "inv_trace_001",
    title: "Planning",
    description: "Project planning and regulatory approvals",
    status: "completed",
    percentage: 100,
    phase: "Planning",
  },
  {
    id: "ms_002",
    investmentId: "inv_trace_001",
    title: "Construction",
    description: "Infrastructure construction and equipment installation",
    status: "completed",
    percentage: 100,
    phase: "Construction",
  },
  {
    id: "ms_003",
    investmentId: "inv_trace_001",
    title: "Deployment",
    description: "Mining equipment deployment and system integration",
    status: "in_progress",
    percentage: 45,
    phase: "Deployment",
    transactionHash: "0x8a2f5c...3f91",
  },
  {
    id: "ms_004",
    investmentId: "inv_trace_001",
    title: "Operations Launch",
    description: "Full operational launch and production testing",
    status: "pending",
    percentage: 0,
    phase: "Operations Launch",
  },
];

export const mockCapitalUtilization: CapitalUtilization = {
  investmentId: "inv_trace_001",
  totalCapital: 20000000,
  utilized: 15200000,
  reserved: 2800000,
  available: 2000000,
  utilizationHistory: [
    { date: "2025-03-01", quarter: "Q1 2025", utilized: 2500000, planned: 3000000 },
    { date: "2025-06-01", quarter: "Q2 2025", utilized: 5800000, planned: 6000000 },
    { date: "2025-09-01", quarter: "Q3 2025", utilized: 9200000, planned: 9000000 },
    { date: "2025-12-01", quarter: "Q4 2025", utilized: 12800000, planned: 12000000 },
    { date: "2026-03-01", quarter: "Q1 2026", utilized: 15200000, planned: 15000000 },
  ],
};

export const mockInvestmentTraceability: InvestmentTraceability = {
  investmentId: "inv_trace_001",
  investmentName: "MinerX Technologies",
  contractAddress: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
  verificationStatus: "verified",
  lastVerified: "2025-01-12T09:42:00Z",

  totalCapitalDeployed: 15200000,
  targetCapital: 20000000,
  currentValuation: 24500000,
  valuationChange: 5,
  lastAuditDate: "2025-01-12",
  auditor: "KPMG",

  auditTrail: mockAuditTrail,
  milestones: mockMilestones,
  capitalUtilization: mockCapitalUtilization,
};
