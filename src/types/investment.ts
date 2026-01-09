import type { User } from "./user";

export type InvestmentStatus = "active" | "pending" | "completed" | "cancelled";
export type AssetClass =
  | "real_estate"
  | "private_equity"
  | "infrastructure"
  | "venture_capital"
  | "debt"
  | "renewables"
  | "tech";
export type RiskLevel = "low" | "moderate" | "high";
export type InvestmentType = "equity" | "debt" | "token_warrant" | "convertible" | "safe";

export interface Investment {
  id: string;
  name: string;
  description: string;
  assetClass: AssetClass;
  sector: string;
  region: string;
  investmentType: InvestmentType;
  targetAmount: number;
  currentAmount: number;
  currency: string;
  status: InvestmentStatus;
  riskLevel: RiskLevel;
  expectedROI: number;
  actualROI?: number;
  startDate: string;
  endDate?: string;
  managerId: string;
  manager?: User;
  documents: Document[];
  smartContractEnabled: boolean;
  blockchainAddress?: string;
  tokenStandard?: string;
  impactMetric?: string;
  impactValue?: number;
}

export interface Document {
  id: string;
  name: string;
  type: "prospectus" | "financial_report" | "legal" | "pitch_deck" | "audit" | "other";
  url: string;
  uploadedAt: string;
  size: number;
  hash?: string;
}

export interface InvestmentOpportunityForm {
  // Core Details
  name: string;
  description: string;
  assetClass: AssetClass;
  sector: string;
  region: string;
  investmentType: InvestmentType;

  // Financials
  targetAmount: number;
  minimumInvestment: number;
  valuationCap?: number;
  currentRevenue?: number;
  monthlyBurnRate?: number;
  currency: string;
  expectedROI: number;
  investmentPeriod: number; // months
  distributionFrequency: "monthly" | "quarterly" | "annually" | "at_exit";

  // Risk & Terms
  riskLevel: RiskLevel;
  exitStrategy?: string;

  // Documentation
  documents: File[];

  // Smart Contract
  smartContractEnabled: boolean;
  tokenStandard?: string;
}

export interface PortfolioAsset {
  investmentId: string;
  investment: Investment;
  investedAmount: number;
  currentValue: number;
  returnPercentage: number;
  investedAt: string;
  tokenId?: string;
  impactScore?: string;
  impactMetric?: string;
}
