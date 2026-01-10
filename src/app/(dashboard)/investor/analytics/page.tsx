"use client";

import { useState } from "react";
import { Header } from "@/components/layout";
import { Card, CardHeader, Button } from "@/components/ui";
import { MetricCard } from "@/components/data-display";
import { PerformanceChart, AllocationChart } from "@/components/charts";
import { currentUser, mockPortfolio, mockPortfolioMetrics } from "@/data";
import { formatCurrency, formatPercentage } from "@/lib/utils";

export default function InvestorAnalyticsPage() {
  const [timeRange, setTimeRange] = useState("1Y");

  return (
    <div className="min-h-screen">
      <Header
        title="Analytics"
        userName={`${currentUser.firstName} ${currentUser.lastName}`}
        notificationCount={3}
        actions={
          <Button variant="secondary" icon="download">
            Export Report
          </Button>
        }
      />

      <div className="p-6 space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Portfolio Value"
            value={formatCurrency(mockPortfolio.totalValue)}
            change={{
              value: mockPortfolioMetrics.totalCapitalInvested.change,
              label: "vs last month",
            }}
            trend="up"
            icon="account_balance_wallet"
          />
          <MetricCard
            title="Total Returns"
            value={formatPercentage(mockPortfolio.returnPercentage)}
            change={{
              value: mockPortfolioMetrics.netProfitability.percentage,
              label: "YTD",
            }}
            trend="up"
            icon="trending_up"
            variant="success"
          />
          <MetricCard
            title="Active Investments"
            value="12"
            change={{ value: 2, label: "new this month" }}
            trend="up"
            icon="pie_chart"
          />
          <MetricCard
            title="Average ROI"
            value="18.4%"
            change={{ value: 3.2, label: "vs benchmark" }}
            trend="up"
            icon="analytics"
            variant="success"
          />
        </div>

        {/* Performance Chart */}
        <Card padding="lg">
          <CardHeader
            title="Performance Over Time"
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
            height={350}
          />
        </Card>

        {/* Allocation & Sector Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card padding="lg">
            <CardHeader title="Asset Allocation" />
            <AllocationChart
              data={mockPortfolio.allocations.map((a) => ({
                name: a.label,
                value: a.value,
                percentage: a.percentage,
                color: a.color,
              }))}
              totalValue={mockPortfolio.totalInvested}
              height={250}
            />
          </Card>

          <Card padding="lg">
            <CardHeader title="Performance by Sector" />
            <div className="space-y-4 mt-4">
              {[
                { sector: "Technology", return: 24.5, allocation: 35 },
                { sector: "Real Estate", return: 12.8, allocation: 25 },
                { sector: "Healthcare", return: 18.2, allocation: 20 },
                { sector: "Energy", return: 8.5, allocation: 15 },
                { sector: "Finance", return: 15.3, allocation: 5 },
              ].map((item) => (
                <div key={item.sector} className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-foreground">{item.sector}</span>
                      <span className="text-sm text-success">+{item.return}%</span>
                    </div>
                    <div className="h-2 bg-background-tertiary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-accent rounded-full"
                        style={{ width: `${item.allocation}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}