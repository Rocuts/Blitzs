import type { RiskLevel } from "./investment";

export interface AIScore {
  overall: number; // 0-100
  breakdown: AIScoreBreakdown;
  confidence: number; // 0-1
  generatedAt: string;
  model: string;
  benchmarkComparison?: number; // vs benchmark percentage
}

export interface AIScoreBreakdown {
  financialViability: number;
  marketPotential: number;
  riskAssessment: number;
  teamCredibility: number;
  documentQuality: number;
}

export interface AIAnalysis {
  proposalId: string;
  summary: string;
  strengths: string[];
  concerns: string[];
  recommendations: string[];
  similarInvestments: SimilarInvestment[];
  roiProjection: ROIProjection;
  riskFactors: RiskFactor[];
  tokenizationReadiness: TokenizationReadiness;
  projectedCAGR: ProjectedCAGR;
}

export interface SimilarInvestment {
  id: string;
  name: string;
  similarity: number;
  outcome: "successful" | "underperforming" | "failed";
  roi: number;
}

export interface ROIProjection {
  bestCase: number;
  expected: number;
  worstCase: number;
  probability: {
    bestCase: number;
    expected: number;
    worstCase: number;
  };
  timelineYears: number;
  chartData: ROIChartDataPoint[];
}

export interface ROIChartDataPoint {
  year: string;
  traditional: number;
  projected: number;
}

export interface RiskFactor {
  id: string;
  category: string;
  description: string;
  severity: RiskLevel;
  mitigationSuggestion?: string;
}

export interface TokenizationReadiness {
  status: "high" | "medium" | "low";
  compliant: boolean;
  standard: string;
  notes?: string;
}

export interface ProjectedCAGR {
  value: number;
  years: number;
  signal: "strong_buy" | "buy" | "hold" | "sell";
}

export interface AIInsight {
  id: string;
  type: "suggestion" | "warning" | "info" | "success" | "danger";
  field?: string;
  message: string;
  action?: string;
  matchPercentage?: number;
}
