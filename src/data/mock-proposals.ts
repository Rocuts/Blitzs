import type { Proposal, ProposalQueueItem, AIScore, AIAnalysis, RiskFactor, ROIProjection } from "@/types";
import { mockUsers } from "./mock-users";

export const mockProposalQueue: ProposalQueueItem[] = [
  {
    id: "mock_1",
    name: "MinerX Technologies",
    sector: "Technology",
    stage: "Equity",
    score: 92,
    priority: "high",
    tokenStandard: "ERC-1400",
    requestedAmount: 8000000,
    submittedAt: "2025-12-20T14:30:00Z",
  },
  {
    id: "mock_2",
    name: "Real Estate con Innovación Modular",
    sector: "Real Estate",
    stage: "Direct",
    score: 94,
    priority: "high",
    tokenStandard: "ERC-1155",
    requestedAmount: 20000000,
    submittedAt: "2025-12-18T10:00:00Z",
  },
  {
    id: "mock_3",
    name: "Startups Innovation Fund",
    sector: "Technology",
    stage: "SAFE",
    score: 92,
    priority: "medium",
    tokenStandard: "ERC-1400",
    requestedAmount: 5000000,
    submittedAt: "2025-12-15T16:45:00Z",
  },
  {
    id: "mock_4",
    name: "Capital Market Fund",
    sector: "Financial Services",
    stage: "Direct",
    score: 88,
    priority: "medium",
    tokenStandard: "ERC-1400",
    requestedAmount: 2000000,
    submittedAt: "2025-12-12T09:15:00Z",
  },
];

export const mockAIScore: AIScore = {
  overall: 92,
  breakdown: {
    financialViability: 90,
    marketPotential: 95,
    riskAssessment: 88,
    teamCredibility: 94,
    documentQuality: 92,
  },
  confidence: 0.91,
  generatedAt: "2025-12-20T14:35:00Z",
  model: "BLITZS-AI-v2",
  benchmarkComparison: 8.5,
};

export const mockRiskFactors: RiskFactor[] = [
  {
    id: "risk_001",
    category: "Market Volatility",
    description: "Exposure to cryptocurrency market fluctuations affecting mining profitability",
    severity: "moderate",
    mitigationSuggestion: "Diversified mining operations across multiple assets",
  },
  {
    id: "risk_002",
    category: "Regulatory Compliance",
    description: "All environmental permits and mining regulations are in compliance",
    severity: "low",
  },
  {
    id: "risk_003",
    category: "Technical Infrastructure",
    description: "Proprietary AI-driven mining optimization technology",
    severity: "low",
    mitigationSuggestion: "Independent technical audit completed Q4 2025",
  },
];

export const mockROIProjection: ROIProjection = {
  bestCase: 65,
  expected: 50,
  worstCase: 28,
  probability: {
    bestCase: 0.25,
    expected: 0.60,
    worstCase: 0.15,
  },
  timelineYears: 5,
  chartData: [
    { year: "Y1", traditional: 5.2, projected: 15 },
    { year: "Y2", traditional: 6.1, projected: 25 },
    { year: "Y3", traditional: 6.8, projected: 35 },
    { year: "Y4", traditional: 7.2, projected: 45 },
    { year: "Y5", traditional: 7.5, projected: 50 },
  ],
};

export const mockAIAnalysis: AIAnalysis = {
  proposalId: "mock_1",
  summary: "MinerX Technologies demonstrates exceptional potential with its AI-powered mining optimization platform. The company combines cutting-edge robotics with sustainable extraction methods, positioning itself as a leader in the evolving mining technology sector with projected 50% returns.",
  strengths: [
    "Proprietary AI-driven mining optimization with proven 40% efficiency gains",
    "Experienced management team with 20+ years in mining and technology",
    "Long-term contracts secured with major industrial partners",
    "Sustainable extraction methods reducing environmental impact by 60%",
  ],
  concerns: [
    "Exposure to cryptocurrency market volatility",
    "High initial capital requirements for infrastructure",
    "Competition from established mining conglomerates",
  ],
  recommendations: [
    "Monitor cryptocurrency market trends quarterly",
    "Verify partnership agreements with industrial clients",
    "Consider ESG certification to enhance market positioning",
  ],
  similarInvestments: [
    { id: "sim_001", name: "TechMine Solutions", similarity: 0.89, outcome: "successful", roi: 42.5 },
    { id: "sim_002", name: "Digital Extraction Fund", similarity: 0.82, outcome: "successful", roi: 38.2 },
    { id: "sim_003", name: "CryptoMine Corp", similarity: 0.75, outcome: "successful", roi: 35.8 },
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
    value: 50,
    years: 5,
    signal: "strong_buy",
  },
};

export const mockProposalDetail: Proposal = {
  id: "mock_1",
  investmentId: "mock_1",
  investment: {
    id: "mock_1",
    name: "MinerX Technologies",
    description: "AI-powered mining optimization platform with sustainable extraction methods and advanced robotics integration.",
    assetClass: "tech",
    sector: "Technology",
    region: "north_america",
    investmentType: "equity",
    targetAmount: 8000000,
    currentAmount: 6500000,
    currency: "USD",
    status: "pending",
    riskLevel: "high",
    expectedROI: 50,
    startDate: "2025-12-01",
    managerId: "usr_003",
    documents: [
      {
        id: "doc_001",
        name: "MinerX_Investment_Memo.pdf",
        type: "prospectus",
        url: "/documents/minerx-memo.pdf",
        uploadedAt: "2025-12-18T10:00:00Z",
        size: 3450000,
      },
      {
        id: "doc_002",
        name: "Financial_Projections_2025.xlsx",
        type: "financial_report",
        url: "/documents/minerx-financials.xlsx",
        uploadedAt: "2025-12-18T10:05:00Z",
        size: 1250000,
      },
    ],
    smartContractEnabled: true,
    blockchainAddress: "0x71C839...4f2D9e",
    tokenStandard: "ERC-1400",
  },
  submittedBy: mockUsers[2],
  submittedAt: "2025-12-20T14:30:00Z",
  status: "under_review",
  priority: "high",
  aiScore: mockAIScore,
  aiAnalysis: mockAIAnalysis,
  reviewers: [
    { userId: "usr_002", user: mockUsers[1], assignedAt: "2025-12-20T15:00:00Z", status: "reviewed", reviewedAt: "2025-12-21T09:30:00Z" },
    { userId: "usr_005", user: { ...mockUsers[1], id: "usr_005", firstName: "Michael", lastName: "Roberts" }, assignedAt: "2025-12-20T15:00:00Z", status: "reviewed", reviewedAt: "2025-12-21T11:00:00Z" },
    { userId: "usr_006", user: { ...mockUsers[1], id: "usr_006", firstName: "Lisa", lastName: "Park" }, assignedAt: "2025-12-20T15:00:00Z", status: "pending" },
    { userId: "usr_007", user: { ...mockUsers[1], id: "usr_007", firstName: "David", lastName: "Kim" }, assignedAt: "2025-12-20T15:00:00Z", status: "pending" },
    { userId: "usr_008", user: { ...mockUsers[1], id: "usr_008", firstName: "Rachel", lastName: "Green" }, assignedAt: "2025-12-20T15:00:00Z", status: "pending" },
  ],
  comments: [],
  votes: [],
  deadline: "2026-01-15T23:59:59Z",
  transactionHash: "0x71C839...4f2D9e",
  tokenStandard: "ERC-1400",
};
