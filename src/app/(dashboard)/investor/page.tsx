import { createClient } from "@/lib/supabase/server";
import { portfolioService } from "@/services/portfolio";
import InvestorDashboardClient from "./InvestorDashboardClient";
import type {
  PortfolioMetrics,
  PortfolioAllocation,
  PerformanceDataPoint,
} from "@/services/portfolio";

// Fallback mock data for when database is empty
const mockPerformanceHistory: PerformanceDataPoint[] = [
  { date: "2026-01", month: "Jan", portfolioValue: 1100000, invested: 1050000, returns: 50000 },
  { date: "2026-02", month: "Feb", portfolioValue: 1150000, invested: 1100000, returns: 50000 },
  { date: "2026-03", month: "Mar", portfolioValue: 1200000, invested: 1150000, returns: 50000 },
  { date: "2026-04", month: "Apr", portfolioValue: 1280000, invested: 1200000, returns: 80000 },
  { date: "2026-05", month: "May", portfolioValue: 1350000, invested: 1250000, returns: 100000 },
  { date: "2026-06", month: "Jun", portfolioValue: 1395000, invested: 1250000, returns: 145000 },
];

const mockAllocations: PortfolioAllocation[] = [
  { assetClass: "renewables", label: "Renewables", percentage: 40, value: 558000, color: "#22C55E" },
  { assetClass: "tech", label: "Technology", percentage: 28, value: 390600, color: "#8B5CF6" },
  { assetClass: "real_estate", label: "Real Estate", percentage: 32, value: 446400, color: "#10B981" },
];

export default async function InvestorDashboardPage() {
  const supabase = await createClient();

  // Fetch all portfolio data in parallel via Server Component using Injection
  const [metricsRes, allocationsRes, historyRes, assetsRes, reputationRes] =
    await Promise.all([
      portfolioService.getPortfolioMetrics(supabase),
      portfolioService.getAllocations(supabase),
      portfolioService.getPerformanceHistory(supabase),
      portfolioService.getPortfolioAssets(supabase),
      portfolioService.getReputationScore(supabase),
    ]);

  let usingSampleData = false;
  let metrics: PortfolioMetrics | null = null;
  let allocations: PortfolioAllocation[] = [];
  let performanceHistory: PerformanceDataPoint[] = [];

  // Process Metrics
  if (metricsRes.success && metricsRes.data) {
    metrics = metricsRes.data;
  }

  // Process Allocations
  if (allocationsRes.success && allocationsRes.data) {
    if (allocationsRes.data.length > 0) {
      allocations = allocationsRes.data;
    } else {
      allocations = mockAllocations;
      usingSampleData = true;
    }
  }

  // Process History
  if (historyRes.success && historyRes.data) {
    if (historyRes.data.length > 0) {
      performanceHistory = historyRes.data;
    } else {
      performanceHistory = mockPerformanceHistory;
      usingSampleData = true;
    }
  }

  // Assets and Reputation passed directly (if empty, component handles UI)
  const assets = assetsRes.success && assetsRes.data ? assetsRes.data : [];
  const reputation = reputationRes.success && reputationRes.data ? reputationRes.data : null;

  return (
    <InvestorDashboardClient
      metrics={metrics}
      allocations={allocations}
      performanceHistory={performanceHistory}
      assets={assets}
      reputation={reputation}
      usingSampleData={usingSampleData}
    />
  );
}
