import type { AssetClass, PortfolioAsset } from "./investment";

export interface Portfolio {
  userId: string;
  totalValue: number;
  totalInvested: number;
  totalReturns: number;
  returnPercentage: number;
  currency: string;
  allocations: Allocation[];
  assets: PortfolioAsset[];
  performanceHistory: PerformanceDataPoint[];
  impactGenerated?: ImpactMetrics;
  reputationScore?: ReputationScore;
}

export interface Allocation {
  assetClass: AssetClass | string;
  label: string;
  percentage: number;
  value: number;
  color: string;
}

export interface PerformanceDataPoint {
  date: string;
  month: string;
  portfolioValue: number;
  invested: number;
  returns: number;
}

export interface ImpactMetrics {
  co2Offset: number; // in tons
  unit: string;
  verified: boolean;
}

export interface ReputationScore {
  level: number;
  title: string;
  percentile: number;
  points: number;
}

export interface PortfolioMetrics {
  totalCapitalInvested: {
    value: number;
    change: number;
    period: string;
  };
  netProfitability: {
    value: number;
    percentage: number;
    period: string;
  };
  impactGenerated: {
    value: number;
    unit: string;
    verified: boolean;
  };
  reputationScore: {
    level: number;
    title: string;
    percentile: number;
  };
}
