"use client";

import { useState } from "react";
import { Header, PageHeader } from "@/components/layout";
import { Card, CardHeader, Button, Badge, Tabs, TabsList, TabsTrigger } from "@/components/ui";
import { MetricCard, ReputationCard, ImpactCard, DataTable } from "@/components/data-display";
import { PerformanceChart, AllocationChart } from "@/components/charts";
import { currentUser, mockPortfolio, mockPortfolioMetrics, mockAssets } from "@/data";
import { formatCurrency, formatPercentage, truncateAddress } from "@/lib/utils";

export default function InvestorDashboard() {
  const [timeRange, setTimeRange] = useState("1Y");

  const assetColumns = [
    {
      key: "investment.name",
      header: "Asset Name",
      render: (value: unknown) => (
        <span className="font-medium text-foreground">{value as string}</span>
      ),
    },
    {
      key: "tokenId",
      header: "Token ID",
      render: (value: unknown) => (
        <code className="text-xs text-foreground-muted font-mono bg-background-tertiary px-2 py-1 rounded">
          {value as string}
        </code>
      ),
    },
    {
      key: "investedAmount",
      header: "Capital Invested",
      render: (value: unknown) => formatCurrency(value as number),
    },
    {
      key: "returnPercentage",
      header: "Current ROI",
      render: (value: unknown) => (
        <span className={(value as number) >= 0 ? "text-success" : "text-danger"}>
          {formatPercentage(value as number)}
        </span>
      ),
    },
    {
      key: "impactMetric",
      header: "Impact Metric",
      render: (value: unknown, row: { impactScore?: string }) => (
        <div className="flex items-center gap-2">
          <Badge variant="success" size="sm">
            {row.impactScore || "N/A"}
          </Badge>
          <span className="text-sm text-foreground-secondary">{value as string}</span>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen">
      <Header
        title="Dashboard"
        userName={`${currentUser.firstName} ${currentUser.lastName}`}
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
              Welcome back, {currentUser.firstName}
            </h1>
            <p className="text-foreground-secondary mt-1">
              Here&apos;s an overview of your investment portfolio
            </p>
          </div>
          <Badge variant="info" icon="verified">
            Premium Investor
          </Badge>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Total Capital Invested"
            value={formatCurrency(mockPortfolioMetrics.totalCapitalInvested.value)}
            change={{
              value: mockPortfolioMetrics.totalCapitalInvested.change,
              label: mockPortfolioMetrics.totalCapitalInvested.period,
            }}
            trend="up"
            icon="account_balance_wallet"
          />
          <MetricCard
            title="Net Profitability"
            value={`+${formatCurrency(mockPortfolioMetrics.netProfitability.value)}`}
            change={{
              value: mockPortfolioMetrics.netProfitability.percentage,
              label: mockPortfolioMetrics.netProfitability.period,
            }}
            trend="up"
            icon="trending_up"
            variant="success"
          />
          <ImpactCard
            value={mockPortfolioMetrics.impactGenerated.value}
            unit={mockPortfolioMetrics.impactGenerated.unit}
            verified={mockPortfolioMetrics.impactGenerated.verified}
          />
          <ReputationCard
            level={mockPortfolioMetrics.reputationScore.level}
            title={mockPortfolioMetrics.reputationScore.title}
            percentile={mockPortfolioMetrics.reputationScore.percentile}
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
              data={mockPortfolio.performanceHistory.map((d) => ({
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
              data={mockPortfolio.allocations.map((a) => ({
                name: a.label,
                value: a.value,
                percentage: a.percentage,
                color: a.color,
              }))}
              totalValue={mockPortfolio.totalInvested}
              height={200}
            />
          </Card>
        </div>

        {/* Active Assets Table */}
        <Card padding="lg">
          <CardHeader
            title="Active Assets"
            description={`${mockAssets.length} investments in your portfolio`}
            action={
              <Button variant="ghost" size="sm" icon="filter_list">
                Filter
              </Button>
            }
          />
          <DataTable
            columns={assetColumns}
            data={mockAssets.map((asset) => ({
              id: asset.investmentId,
              ...asset,
            }))}
          />
        </Card>
      </div>
    </div>
  );
}
