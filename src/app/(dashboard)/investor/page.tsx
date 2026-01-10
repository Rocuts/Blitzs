"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/layout";
import { Card, CardHeader, Button, Badge, DemoBanner } from "@/components/ui";
import {
  MetricCard,
  ReputationCard,
  ImpactCard,
  DataTable,
  type Column,
} from "@/components/data-display";
import { PerformanceChart, AllocationChart } from "@/components/charts";
import { useAuth } from "@/components/providers/AuthProvider";
import { portfolioApi } from "@/services";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import type {
  PortfolioAssetWithInvestment,
} from "@/types/database";
import type {
  PortfolioMetrics,
  PortfolioAllocation,
  PerformanceDataPoint,
} from "@/services/portfolio";

// Fallback mock data for when database is empty
const mockPerformanceHistory = [
  { date: "2024-01", month: "Jan", portfolioValue: 1100000, invested: 1050000, returns: 50000 },
  { date: "2024-02", month: "Feb", portfolioValue: 1150000, invested: 1100000, returns: 50000 },
  { date: "2024-03", month: "Mar", portfolioValue: 1200000, invested: 1150000, returns: 50000 },
  { date: "2024-04", month: "Apr", portfolioValue: 1280000, invested: 1200000, returns: 80000 },
  { date: "2024-05", month: "May", portfolioValue: 1350000, invested: 1250000, returns: 100000 },
  { date: "2024-06", month: "Jun", portfolioValue: 1395000, invested: 1250000, returns: 145000 },
];

const mockAllocations = [
  { assetClass: "renewables", label: "Renewables", percentage: 40, value: 558000, color: "#22C55E" },
  { assetClass: "tech", label: "Technology", percentage: 28, value: 390600, color: "#8B5CF6" },
  { assetClass: "real_estate", label: "Real Estate", percentage: 32, value: 446400, color: "#10B981" },
];

export default function InvestorDashboard() {
  const { profile } = useAuth();
  const [timeRange, setTimeRange] = useState("1Y");
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<PortfolioMetrics | null>(null);
  const [allocations, setAllocations] = useState<PortfolioAllocation[]>([]);
  const [performanceHistory, setPerformanceHistory] = useState<PerformanceDataPoint[]>([]);
  const [assets, setAssets] = useState<PortfolioAssetWithInvestment[]>([]);
  const [reputation, setReputation] = useState<{
    level: number;
    title: string;
    percentile: number;
    points: number;
  } | null>(null);
  const [usingSampleData, setUsingSampleData] = useState(false);

  useEffect(() => {
    async function fetchPortfolioData() {
      setLoading(true);
      try {
        // Fetch all portfolio data in parallel
        const [metricsRes, allocationsRes, historyRes, assetsRes, reputationRes] =
          await Promise.all([
            portfolioApi.getPortfolioMetrics(),
            portfolioApi.getAllocations(),
            portfolioApi.getPerformanceHistory(),
            portfolioApi.getPortfolioAssets(),
            portfolioApi.getReputationScore(),
          ]);

        let usingMockData = false;

        if (metricsRes.success && metricsRes.data) {
          setMetrics(metricsRes.data);
        }
        if (allocationsRes.success && allocationsRes.data) {
          if (allocationsRes.data.length > 0) {
            setAllocations(allocationsRes.data);
          } else {
            setAllocations(mockAllocations);
            usingMockData = true;
          }
        }
        if (historyRes.success && historyRes.data) {
          if (historyRes.data.length > 0) {
            setPerformanceHistory(historyRes.data);
          } else {
            setPerformanceHistory(mockPerformanceHistory);
            usingMockData = true;
          }
        }
        if (assetsRes.success && assetsRes.data) {
          setAssets(assetsRes.data);
        }
        if (reputationRes.success && reputationRes.data) {
          setReputation(reputationRes.data);
        }

        setUsingSampleData(usingMockData);
      } catch (error) {
        console.error("Failed to fetch portfolio data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchPortfolioData();
  }, []);

  // Type-safe column definitions for PortfolioAsset
  const assetColumns: Column<PortfolioAssetWithInvestment>[] = [
    {
      key: "investment.name",
      header: "Asset Name",
      render: (value, row) => (
        <span className="font-medium text-foreground">
          {row.investment?.name || "-"}
        </span>
      ),
    },
    {
      key: "token_id",
      header: "Token ID",
      render: (value) => (
        <code className="text-xs text-foreground-muted font-mono bg-background-tertiary px-2 py-1 rounded">
          {typeof value === "string" ? value : "N/A"}
        </code>
      ),
    },
    {
      key: "invested_amount",
      header: "Capital Invested",
      render: (value) => formatCurrency(typeof value === "number" ? value : 0),
    },
    {
      key: "return_percentage",
      header: "Current ROI",
      render: (value) => {
        const numValue = typeof value === "number" ? value : 0;
        return (
          <span className={numValue >= 0 ? "text-success" : "text-danger"}>
            {formatPercentage(numValue)}
          </span>
        );
      },
    },
    {
      key: "impact_metric",
      header: "Impact Metric",
      render: (value, row) => (
        <div className="flex items-center gap-2">
          <Badge variant="success" size="sm">
            {row.impact_score || "N/A"}
          </Badge>
          <span className="text-sm text-foreground-secondary">
            {typeof value === "string" ? value : "-"}
          </span>
        </div>
      ),
    },
  ];

  const userName = profile ? `${profile.first_name} ${profile.last_name}` : "User";
  const firstName = profile?.first_name || "User";

  // Default values for metrics
  const totalInvested = metrics?.totalInvested || 0;
  const totalReturns = metrics?.totalReturns || 0;
  const returnPercentage = metrics?.returnPercentage || 0;

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header title="Dashboard" userName={userName} notificationCount={0} />
        <div className="p-6 flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-accent"></div>
            <p className="text-foreground-secondary">Loading portfolio...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header
        title="Dashboard"
        userName={userName}
        notificationCount={3}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" icon="download">
              Export Report
            </Button>
            <Button icon="add">New Investment</Button>
          </div>
        }
      />

      <div className="p-6 space-y-6">
        {/* Welcome Section */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">
              Welcome back, {firstName}
            </h1>
            <p className="text-foreground-secondary mt-1">
              Here&apos;s an overview of your investment portfolio
            </p>
          </div>
          <Badge variant="info" icon="verified">
            {profile?.verified ? "Verified Investor" : "Premium Investor"}
          </Badge>
        </div>

        {/* Sample data warning */}
        {usingSampleData && (
          <div className="rounded-lg border border-warning/20 bg-warning/5 p-4">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-warning text-[20px] mt-0.5">
                info
              </span>
              <div>
                <p className="text-sm font-medium text-warning">Sample Data</p>
                <p className="text-xs text-foreground-secondary mt-1">
                  Your portfolio is empty. Showing sample data for demonstration. Make your first investment to see real portfolio metrics.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Total Capital Invested"
            value={formatCurrency(totalInvested)}
            change={{
              value: returnPercentage,
              label: "vs last month",
            }}
            trend={totalReturns >= 0 ? "up" : "down"}
            icon="account_balance_wallet"
          />
          <MetricCard
            title="Net Profitability"
            value={`${totalReturns >= 0 ? "+" : ""}${formatCurrency(totalReturns)}`}
            change={{
              value: returnPercentage,
              label: "ROI",
            }}
            trend={totalReturns >= 0 ? "up" : "down"}
            icon="trending_up"
            variant={totalReturns >= 0 ? "success" : "warning"}
          />
          <ImpactCard
            value={Math.floor(totalInvested / 10000)} // Simulated CO2 offset
            unit="tons CO₂ offset"
            verified={profile?.verified || false}
          />
          <ReputationCard
            level={reputation?.level || 1}
            title={reputation?.title || "Bronze"}
            percentile={reputation?.percentile || 50}
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Performance Chart */}
          <Card className="lg:col-span-2" padding="lg">
            <CardHeader
              title="Portfolio Performance"
              action={
                <div className="flex items-center gap-1 bg-background-tertiary rounded-lg p-1">
                  {["1M", "3M", "6M", "1Y", "ALL"].map((range) => (
                    <button
                      key={range}
                      onClick={() => setTimeRange(range)}
                      className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                        timeRange === range
                          ? "bg-accent text-white"
                          : "text-foreground-secondary hover:text-foreground"
                      }`}
                    >
                      {range}
                    </button>
                  ))}
                </div>
              }
            />
            <PerformanceChart
              data={performanceHistory.map((d) => ({
                month: d.month,
                value: d.portfolioValue,
                returns: d.returns,
              }))}
              height={280}
            />
          </Card>

          {/* Allocation Chart */}
          <Card padding="lg">
            <CardHeader title="Allocation Breakdown" />
            <AllocationChart
              data={allocations.map((a) => ({
                name: a.label,
                value: a.value,
                percentage: a.percentage,
                color: a.color,
              }))}
              totalValue={totalInvested}
              height={200}
            />
          </Card>
        </div>

        {/* Active Assets Table */}
        <Card padding="lg">
          <CardHeader
            title="Active Assets"
            description={
              assets.length > 0
                ? `${assets.length} investments in your portfolio`
                : "No investments yet. Start investing to see your portfolio."
            }
            action={
              <Button variant="ghost" size="sm" icon="filter_list">
                Filter
              </Button>
            }
          />
          {assets.length > 0 ? (
            <DataTable
              columns={assetColumns}
              data={assets}
              getRowKey={(row) => row.investment_id}
              ariaLabel="Portfolio assets table"
            />
          ) : (
            <div className="py-12 text-center">
              <span className="material-symbols-outlined text-[48px] text-foreground-muted mb-4">
                account_balance_wallet
              </span>
              <p className="text-foreground-secondary">
                Your portfolio is empty. Browse opportunities to make your first investment.
              </p>
              <Button className="mt-4" icon="search">
                Browse Opportunities
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
