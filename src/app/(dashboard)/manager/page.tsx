import { createClient } from "@/lib/supabase/server";
import { managerService } from "@/services/manager";
import ManagerDashboardClient from "./ManagerDashboardClient";
import type {
  ManagedFund,
  ManagerMetrics,
  ManagerPerformancePoint,
} from "@/services/manager";
import type { Proposal } from "@/types/database";

// Fallback mock data for when database is empty
const mockManagedFunds: ManagedFund[] = [
  {
    id: "demo_growth_fund",
    name: "Growth Fund I",
    description: "Diversified growth fund targeting high-potential startups",
    assetClass: "venture_capital",
    sector: "Technology",
    region: "North America",
    investmentType: "equity",
    targetAmount: 25000000,
    currentAmount: 18500000,
    expectedROI: 18.5,
    actualROI: null,
    riskLevel: "moderate",
    status: "active",
    investorCount: 48,
    createdAt: "2025-06-15T00:00:00Z",
  },
  {
    id: "demo_energy_fund",
    name: "Sustainable Energy Fund",
    description: "Renewable energy infrastructure investments",
    assetClass: "renewables",
    sector: "Energy",
    region: "Europe",
    investmentType: "equity",
    targetAmount: 15000000,
    currentAmount: 12000000,
    expectedROI: 14.2,
    actualROI: null,
    riskLevel: "low",
    status: "active",
    investorCount: 32,
    createdAt: "2025-09-01T00:00:00Z",
  },
  {
    id: "demo_tech_ventures",
    name: "Tech Ventures III",
    description: "Late-stage technology venture fund",
    assetClass: "tech",
    sector: "Technology",
    region: "Global",
    investmentType: "equity",
    targetAmount: 40000000,
    currentAmount: 35000000,
    expectedROI: 22.8,
    actualROI: null,
    riskLevel: "high",
    status: "active",
    investorCount: 65,
    createdAt: "2025-03-10T00:00:00Z",
  },
];

const mockPerformanceHistory: ManagerPerformancePoint[] = [
  { date: "2025-10-01", month: "Oct", portfolioValue: 65000000, returns: 3250000 },
  { date: "2025-11-01", month: "Nov", portfolioValue: 68000000, returns: 3400000 },
  { date: "2025-12-01", month: "Dec", portfolioValue: 70000000, returns: 3500000 },
  { date: "2026-01-01", month: "Jan", portfolioValue: 73000000, returns: 3650000 },
  { date: "2026-02-01", month: "Feb", portfolioValue: 76000000, returns: 3800000 },
  { date: "2026-03-01", month: "Mar", portfolioValue: 80000000, returns: 4000000 },
];

const mockMetrics: ManagerMetrics = {
  totalAUM: 80000000,
  activeInvestors: 145,
  managedFundsCount: 3,
  avgPerformance: 18.5,
  pendingSubmissions: 1,
  approvedCount: 2,
  rejectedCount: 0,
};

export default async function ManagerDashboardPage() {
  const supabase = await createClient();

  // Resolve authenticated user once (avoids 4 redundant auth calls)
  const userId = await managerService.getUserId(supabase);

  // If not authenticated, show demo data
  if (!userId) {
    return (
      <ManagerDashboardClient
        metrics={mockMetrics}
        funds={mockManagedFunds}
        performanceHistory={mockPerformanceHistory}
        proposals={[]}
        usingSampleData={true}
      />
    );
  }

  // Fetch all manager data in parallel, passing userId to each method
  const [fundsRes, metricsRes, historyRes, proposalsRes] = await Promise.all([
    managerService.getManagedFunds(supabase, userId),
    managerService.getManagerMetrics(supabase, userId),
    managerService.getPerformanceHistory(supabase, userId),
    managerService.getRecentProposals(supabase, userId),
  ]);

  let usingSampleData = false;
  let funds: ManagedFund[] = [];
  let metrics: ManagerMetrics | null = null;
  let performanceHistory: ManagerPerformancePoint[] = [];
  let proposals: (Proposal & { investment_name: string })[] = [];

  // Process Funds
  if (fundsRes.success && fundsRes.data && fundsRes.data.length > 0) {
    funds = fundsRes.data;
  } else {
    funds = mockManagedFunds;
    usingSampleData = true;
  }

  // Process Metrics
  if (metricsRes.success && metricsRes.data && metricsRes.data.managedFundsCount > 0) {
    metrics = metricsRes.data;
  } else {
    metrics = mockMetrics;
  }

  // Process Performance History
  if (historyRes.success && historyRes.data && historyRes.data.length > 0) {
    performanceHistory = historyRes.data;
  } else {
    performanceHistory = mockPerformanceHistory;
    usingSampleData = true;
  }

  // Process Proposals
  if (proposalsRes.success && proposalsRes.data) {
    proposals = proposalsRes.data;
  }

  return (
    <ManagerDashboardClient
      metrics={metrics}
      funds={funds}
      performanceHistory={performanceHistory}
      proposals={proposals}
      usingSampleData={usingSampleData}
    />
  );
}
