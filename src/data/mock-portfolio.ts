import type { Portfolio, PortfolioMetrics, Allocation, PerformanceDataPoint, PortfolioAsset } from "@/types";

// Generate performance data for the last 12 months
function generatePerformanceData(): PerformanceDataPoint[] {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const baseValue = 1000000;
  let currentValue = baseValue;

  return months.map((month, index) => {
    const growth = 0.02 + Math.random() * 0.03; // 2-5% growth per month
    currentValue = currentValue * (1 + growth);
    const invested = baseValue + index * 20000;
    const returns = currentValue - invested;

    return {
      date: `2024-${String(index + 1).padStart(2, "0")}-01`,
      month,
      portfolioValue: Math.round(currentValue),
      invested: Math.round(invested),
      returns: Math.round(returns),
    };
  });
}

export const mockAllocations: Allocation[] = [
  { assetClass: "renewables", label: "Renewables", percentage: 45, value: 562500, color: "#10b981" },
  { assetClass: "real_estate", label: "Real Estate", percentage: 30, value: 375000, color: "#135bec" },
  { assetClass: "tech", label: "Tech", percentage: 25, value: 312500, color: "#8b5cf6" },
];

export const mockAssets: PortfolioAsset[] = [
  {
    investmentId: "inv_001",
    investment: {
      id: "inv_001",
      name: "Solar Farm Alpha",
      description: "Utility-scale solar installation in Arizona desert",
      assetClass: "renewables",
      sector: "energy",
      region: "north_america",
      investmentType: "equity",
      targetAmount: 15000000,
      currentAmount: 12500000,
      currency: "USD",
      status: "active",
      riskLevel: "low",
      expectedROI: 12.5,
      actualROI: 8.5,
      startDate: "2023-06-01",
      managerId: "usr_003",
      documents: [],
      smartContractEnabled: true,
      blockchainAddress: "0x8f3a...3a21",
      impactMetric: "CO2 Offset",
      impactValue: 210,
    },
    investedAmount: 500000,
    currentValue: 542500,
    returnPercentage: 8.5,
    investedAt: "2023-06-15T10:00:00Z",
    tokenId: "0x8f...3a21",
    impactScore: "A+",
    impactMetric: "210 Tons CO2",
  },
  {
    investmentId: "inv_002",
    investment: {
      id: "inv_002",
      name: "Green Data Center",
      description: "Carbon-neutral data center in Nordic region",
      assetClass: "tech",
      sector: "technology",
      region: "europe",
      investmentType: "equity",
      targetAmount: 25000000,
      currentAmount: 22000000,
      currency: "USD",
      status: "active",
      riskLevel: "moderate",
      expectedROI: 15,
      actualROI: 12.3,
      startDate: "2023-09-01",
      managerId: "usr_003",
      documents: [],
      smartContractEnabled: true,
      blockchainAddress: "0x2b4c...8f12",
    },
    investedAmount: 350000,
    currentValue: 393050,
    returnPercentage: 12.3,
    investedAt: "2023-09-20T14:30:00Z",
    tokenId: "0x2b...8f12",
    impactScore: "A",
    impactMetric: "Carbon Neutral",
  },
  {
    investmentId: "inv_003",
    investment: {
      id: "inv_003",
      name: "Urban Housing Fund",
      description: "Affordable housing development in metropolitan areas",
      assetClass: "real_estate",
      sector: "real_estate",
      region: "north_america",
      investmentType: "debt",
      targetAmount: 50000000,
      currentAmount: 45000000,
      currency: "USD",
      status: "active",
      riskLevel: "low",
      expectedROI: 9,
      actualROI: 7.2,
      startDate: "2023-03-01",
      managerId: "usr_003",
      documents: [],
      smartContractEnabled: true,
      blockchainAddress: "0x9d1e...4c56",
    },
    investedAmount: 400000,
    currentValue: 428800,
    returnPercentage: 7.2,
    investedAt: "2023-03-10T09:00:00Z",
    tokenId: "0x9d...4c56",
    impactScore: "B+",
    impactMetric: "500 Units",
  },
];

export const mockPortfolio: Portfolio = {
  userId: "usr_001",
  totalValue: 1395000,
  totalInvested: 1250000,
  totalReturns: 145000,
  returnPercentage: 11.6,
  currency: "USD",
  allocations: mockAllocations,
  assets: mockAssets,
  performanceHistory: generatePerformanceData(),
  impactGenerated: {
    co2Offset: 450,
    unit: "Tons CO2",
    verified: true,
  },
  reputationScore: {
    level: 5,
    title: "Gold Validator",
    percentile: 10,
    points: 4850,
  },
};

export const mockPortfolioMetrics: PortfolioMetrics = {
  totalCapitalInvested: {
    value: 1250000,
    change: 5,
    period: "last month",
  },
  netProfitability: {
    value: 145000,
    percentage: 12,
    period: "all time",
  },
  impactGenerated: {
    value: 450,
    unit: "Tons CO2",
    verified: true,
  },
  reputationScore: {
    level: 5,
    title: "Gold Validator",
    percentile: 10,
  },
};
