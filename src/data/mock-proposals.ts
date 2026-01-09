import type { Proposal, ProposalQueueItem, AIScore, AIAnalysis, RiskFactor, ROIProjection } from "@/types";
import { mockUsers } from "./mock-users";

export const mockProposalQueue: ProposalQueueItem[] = [
  {
    id: "prop_001",
    name: "Solaris Renewable Grid",
    sector: "Energy",
    stage: "Series B",
    score: 88,
    priority: "high",
    tokenStandard: "ERC-1400",
    requestedAmount: 12500000,
    submittedAt: "2024-10-23T14:30:00Z",
  },
  {
    id: "prop_002",
    name: "NeuroLink Logistics",
    sector: "Supply Chain",
    stage: "Seed",
    score: 74,
    priority: "medium",
    requestedAmount: 3500000,
    submittedAt: "2024-10-22T10:00:00Z",
  },
  {
    id: "prop_003",
    name: "ChainVault Custody",
    sector: "Fintech",
    stage: "Series A",
    score: 92,
    priority: "high",
    tokenStandard: "ERC-1400",
    requestedAmount: 8000000,
    submittedAt: "2024-10-21T16:45:00Z",
  },
  {
    id: "prop_004",
    name: "BioSynthetics Inc.",
    sector: "Biotech",
    stage: "Series C",
    score: 45,
    priority: "low",
    requestedAmount: 25000000,
    submittedAt: "2024-10-20T09:15:00Z",
  },
];

export const mockAIScore: AIScore = {
  overall: 88,
  breakdown: {
    financialViability: 85,
    marketPotential: 90,
    riskAssessment: 82,
    teamCredibility: 92,
    documentQuality: 88,
  },
  confidence: 0.87,
  generatedAt: "2024-10-23T14:35:00Z",
  model: "CapitalInvest-AI-v2",
  benchmarkComparison: 5.2,
};

export const mockRiskFactors: RiskFactor[] = [
  {
    id: "risk_001",
    category: "Market Volatility",
    description: "Exposure to fluctuations in raw material costs for solar panels",
    severity: "moderate",
    mitigationSuggestion: "Consider hedging strategies for key materials",
  },
  {
    id: "risk_002",
    category: "Regulatory Compliance",
    description: "All permits and regulatory requirements are in place",
    severity: "low",
  },
  {
    id: "risk_003",
    category: "Technical Scalability",
    description: "Grid integration requires proprietary hardware not yet mass-tested",
    severity: "high",
    mitigationSuggestion: "Request additional technical validation from independent auditors",
  },
];

export const mockROIProjection: ROIProjection = {
  bestCase: 18.5,
  expected: 12.4,
  worstCase: 4.2,
  probability: {
    bestCase: 0.20,
    expected: 0.65,
    worstCase: 0.15,
  },
  timelineYears: 5,
  chartData: [
    { year: "Y1", traditional: 3.2, projected: 4.5 },
    { year: "Y2", traditional: 4.1, projected: 6.8 },
    { year: "Y3", traditional: 4.8, projected: 9.2 },
    { year: "Y4", traditional: 5.2, projected: 11.5 },
    { year: "Y5", traditional: 5.5, projected: 12.4 },
  ],
};

export const mockAIAnalysis: AIAnalysis = {
  proposalId: "prop_001",
  summary: "Solaris Renewable Grid shows strong potential driven by its proprietary grid-balancing technology and experienced management team. The project addresses critical infrastructure needs in the renewable energy sector with a clear path to profitability within 3 years.",
  strengths: [
    "Proprietary grid-balancing technology with 3 patents pending",
    "Experienced management team with 15+ years in renewable energy",
    "Strong pre-commitment from utility partners (65% capacity)",
    "Favorable regulatory environment with government incentives",
  ],
  concerns: [
    "High initial capital requirements for grid infrastructure",
    "Dependency on specialized hardware suppliers",
    "Competition from established energy companies",
  ],
  recommendations: [
    "Request updated market analysis from Q4 2024",
    "Verify pre-commitment agreements with utility partners",
    "Consider phased capital deployment to reduce risk exposure",
  ],
  similarInvestments: [
    { id: "sim_001", name: "SunGrid Solutions", similarity: 0.87, outcome: "successful", roi: 14.2 },
    { id: "sim_002", name: "Nordic Solar Fund", similarity: 0.78, outcome: "successful", roi: 11.8 },
    { id: "sim_003", name: "Desert Energy Corp", similarity: 0.72, outcome: "underperforming", roi: 5.3 },
  ],
  roiProjection: mockROIProjection,
  riskFactors: mockRiskFactors,
  tokenizationReadiness: {
    status: "high",
    compliant: true,
    standard: "ERC-1400",
    notes: "Fully compliant with security token standards",
  },
  projectedCAGR: {
    value: 12.4,
    years: 5,
    signal: "strong_buy",
  },
};

export const mockProposalDetail: Proposal = {
  id: "prop_001",
  investmentId: "inv_sol_001",
  investment: {
    id: "inv_sol_001",
    name: "Solaris Renewable Grid",
    description: "Next-generation solar grid infrastructure with proprietary energy storage and distribution technology.",
    assetClass: "renewables",
    sector: "Energy",
    region: "north_america",
    investmentType: "equity",
    targetAmount: 12500000,
    currentAmount: 0,
    currency: "USD",
    status: "pending",
    riskLevel: "moderate",
    expectedROI: 12.4,
    startDate: "2024-11-01",
    managerId: "usr_003",
    documents: [
      {
        id: "doc_001",
        name: "Solaris_Investment_Memo.pdf",
        type: "prospectus",
        url: "/documents/solaris-memo.pdf",
        uploadedAt: "2024-10-20T10:00:00Z",
        size: 3450000,
      },
      {
        id: "doc_002",
        name: "Financial_Projections_2024.xlsx",
        type: "financial_report",
        url: "/documents/solaris-financials.xlsx",
        uploadedAt: "2024-10-20T10:05:00Z",
        size: 1250000,
      },
    ],
    smartContractEnabled: true,
    blockchainAddress: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    tokenStandard: "ERC-1400",
  },
  submittedBy: mockUsers[2],
  submittedAt: "2024-10-23T14:30:00Z",
  status: "under_review",
  priority: "high",
  aiScore: mockAIScore,
  aiAnalysis: mockAIAnalysis,
  reviewers: [
    { userId: "usr_002", user: mockUsers[1], assignedAt: "2024-10-23T15:00:00Z", status: "reviewed", reviewedAt: "2024-10-24T09:30:00Z" },
    { userId: "usr_005", user: { ...mockUsers[1], id: "usr_005", firstName: "Michael", lastName: "Roberts" }, assignedAt: "2024-10-23T15:00:00Z", status: "reviewed", reviewedAt: "2024-10-24T11:00:00Z" },
    { userId: "usr_006", user: { ...mockUsers[1], id: "usr_006", firstName: "Lisa", lastName: "Park" }, assignedAt: "2024-10-23T15:00:00Z", status: "pending" },
    { userId: "usr_007", user: { ...mockUsers[1], id: "usr_007", firstName: "David", lastName: "Kim" }, assignedAt: "2024-10-23T15:00:00Z", status: "pending" },
    { userId: "usr_008", user: { ...mockUsers[1], id: "usr_008", firstName: "Rachel", lastName: "Green" }, assignedAt: "2024-10-23T15:00:00Z", status: "pending" },
  ],
  comments: [],
  votes: [],
  deadline: "2024-11-01T23:59:59Z",
  transactionHash: "0x71C7656EC7ab88b098defB751...9A2",
  tokenStandard: "ERC-1400",
};
