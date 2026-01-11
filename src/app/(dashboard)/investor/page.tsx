"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Header } from "@/components/layout";
import { Card, CardHeader, Button, Badge } from "@/components/ui";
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
  { date: "2026-01", month: "Jan", portfolioValue: 1100000, invested: 1050000, returns: 50000 },
  { date: "2026-02", month: "Feb", portfolioValue: 1150000, invested: 1100000, returns: 50000 },
  { date: "2026-03", month: "Mar", portfolioValue: 1200000, invested: 1150000, returns: 50000 },
  { date: "2026-04", month: "Apr", portfolioValue: 1280000, invested: 1200000, returns: 80000 },
  { date: "2026-05", month: "May", portfolioValue: 1350000, invested: 1250000, returns: 100000 },
  { date: "2026-06", month: "Jun", portfolioValue: 1395000, invested: 1250000, returns: 145000 },
];

const mockAllocations = [
  { assetClass: "renewables", label: "Renewables", percentage: 40, value: 558000, color: "#22C55E" },
  { assetClass: "tech", label: "Technology", percentage: 28, value: 390600, color: "#8B5CF6" },
  { assetClass: "real_estate", label: "Real Estate", percentage: 32, value: 446400, color: "#10B981" },
];

// Mock demo assets for when database is empty
interface DemoAsset {
  id: string;
  name: string;
  capital: number;
  modality: string;
  profitability: number;
  impact: number;
  score: number;
  sector: string;
}

const mockDemoAssets: DemoAsset[] = [
  {
    id: "mock_1",
    name: "MinerX Technologies",
    capital: 8000000,
    modality: "Equity",
    profitability: 50,
    impact: 95,
    score: 92,
    sector: "Technology",
  },
  {
    id: "mock_2",
    name: "Real Estate con Innovación Modular",
    capital: 20000000,
    modality: "Direct",
    profitability: 40,
    impact: 90,
    score: 94,
    sector: "Real Estate",
  },
  {
    id: "mock_3",
    name: "Startups Innovation Fund",
    capital: 5000000,
    modality: "SAFE",
    profitability: 45,
    impact: 85,
    score: 92,
    sector: "Technology",
  },
  {
    id: "mock_4",
    name: "Capital Market Fund",
    capital: 2000000,
    modality: "Direct",
    profitability: 48,
    impact: 78,
    score: 88,
    sector: "Financial Services",
  },
];

export default function InvestorDashboard() {
  const { profile } = useAuth();
  const t = useTranslations("dashboard");
  const tCommon = useTranslations("common");
  const tNav = useTranslations("nav");
  const tInvestor = useTranslations("investor");
  const tTimeRange = useTranslations("timeRange");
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
      header: tInvestor("assetName"),
      render: (value, row) => (
        <span className="font-medium text-foreground">
          {row.investment?.name || "-"}
        </span>
      ),
    },
    {
      key: "token_id",
      header: tInvestor("tokenId"),
      render: (value) => (
        <code className="text-xs text-foreground-muted font-mono bg-background-tertiary px-2 py-1 rounded">
          {typeof value === "string" ? value : "N/A"}
        </code>
      ),
    },
    {
      key: "invested_amount",
      header: tInvestor("capitalInvested"),
      render: (value) => formatCurrency(typeof value === "number" ? value : 0),
    },
    {
      key: "return_percentage",
      header: tInvestor("currentRoi"),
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
      header: tInvestor("impactMetric"),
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
        <Header title={tNav("dashboard")} userName={userName} notificationCount={0} />
        <div className="p-6 flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-accent"></div>
            <p className="text-foreground-secondary">{tCommon("loading")}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header
        title={tNav("dashboard")}
        userName={userName}
        notificationCount={3}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" icon="download">
              {tCommon("export")}
            </Button>
            <Button icon="add">{tCommon("add")}</Button>
          </div>
        }
      />

      <div className="p-6 space-y-6">
        {/* Welcome Section */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">
              {t("welcomeBack")}, {firstName}
            </h1>
            <p className="text-foreground-secondary mt-1">
              {t("overview")}
            </p>
          </div>
          <Badge variant="info" icon="verified">
            {profile?.verified ? tInvestor("verifiedInvestor") : tInvestor("premiumInvestor")}
          </Badge>
        </div>

        {/* Sample data warning */}
        {usingSampleData && (
          <div className="rounded-lg border border-accent/20 bg-accent/5 p-4">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-accent text-[20px] mt-0.5">
                auto_awesome
              </span>
              <div className="flex-1">
                <p className="text-sm font-medium text-accent">{tInvestor("demoMode")}</p>
                <p className="text-xs text-foreground-secondary mt-1">
                  {tInvestor("demoModeDesc")}
                </p>
              </div>
              <Link href="/marketplace">
                <Button size="sm" variant="secondary">
                  {tInvestor("browseOpportunities")}
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title={t("totalCapital")}
            value={formatCurrency(totalInvested)}
            change={{
              value: returnPercentage,
              label: tCommon("vsLastMonth"),
            }}
            trend={totalReturns >= 0 ? "up" : "down"}
            icon="account_balance_wallet"
          />
          <MetricCard
            title={t("netProfitability")}
            value={`${totalReturns >= 0 ? "+" : ""}${formatCurrency(totalReturns)}`}
            change={{
              value: returnPercentage,
              label: t("roi"),
            }}
            trend={totalReturns >= 0 ? "up" : "down"}
            icon="trending_up"
            variant={totalReturns >= 0 ? "success" : "warning"}
          />
          <ImpactCard
            value={Math.floor(totalInvested / 10000)} // Simulated CO2 offset
            unit={tInvestor("tonsCO2Offset")}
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
              title={t("performance")}
              action={
                <div className="flex items-center gap-1 bg-background-tertiary rounded-lg p-1">
                  {(["1m", "3m", "6m", "1y", "all"] as const).map((range) => (
                    <button
                      key={range}
                      onClick={() => setTimeRange(range.toUpperCase())}
                      className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                        timeRange === range.toUpperCase()
                          ? "bg-accent text-white"
                          : "text-foreground-secondary hover:text-foreground"
                      }`}
                    >
                      {tTimeRange(range)}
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
            <CardHeader title={t("allocation")} />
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
            title={t("activeAssets")}
            description={
              assets.length > 0
                ? `${assets.length} investments in your portfolio`
                : `${mockDemoAssets.length} demo investments`
            }
            action={
              <Button variant="ghost" size="sm" icon="filter_list">
                {tCommon("filter")}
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
            <div className="space-y-3">
              {mockDemoAssets.map((asset) => (
                <Link
                  key={asset.id}
                  href={`/marketplace/${asset.id}`}
                  className="block"
                >
                  <div className="flex items-center justify-between p-4 rounded-lg border border-border-light hover:border-accent/50 hover:bg-background-tertiary/50 transition-all cursor-pointer">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center">
                        <span className="material-symbols-outlined text-accent">
                          {asset.sector === "Technology" ? "memory" :
                           asset.sector === "Real Estate" ? "apartment" :
                           asset.sector === "Financial Services" ? "account_balance" : "trending_up"}
                        </span>
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">{asset.name}</h4>
                        <p className="text-sm text-foreground-secondary">
                          {asset.sector} • {asset.modality}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-8">
                      <div className="text-right">
                        <p className="text-sm text-foreground-secondary">Capital</p>
                        <p className="font-semibold text-foreground">{formatCurrency(asset.capital)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-foreground-secondary">Profitability</p>
                        <p className="font-semibold text-success">{asset.profitability}%</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-foreground-secondary">Impact</p>
                        <p className="font-semibold text-accent">{asset.impact}/100</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-foreground-secondary">Score</p>
                        <div className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-warning text-[16px]">star</span>
                          <Badge variant="success" size="sm">{asset.score}</Badge>
                        </div>
                      </div>
                      <span className="material-symbols-outlined text-foreground-muted">
                        chevron_right
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
