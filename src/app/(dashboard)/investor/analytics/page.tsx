"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Header } from "@/components/layout";
import { Card, CardHeader, Button } from "@/components/ui";
import { MetricCard } from "@/components/data-display";
import { PerformanceChart, AllocationChart } from "@/components/charts";
import { useAuth } from "@/components/providers";
import { mockPortfolio, mockPortfolioMetrics } from "@/data";
import { formatCurrency, formatPercentage } from "@/lib/utils";

export default function InvestorAnalyticsPage() {
  const { profile } = useAuth();
  const t = useTranslations("investorAnalytics");
  const tCommon = useTranslations("common");
  const tTimeRange = useTranslations("timeRange");
  const [timeRange, setTimeRange] = useState("1Y");

  const userName = profile ? `${profile.first_name || ""} ${profile.last_name || ""}`.trim() : "User";

  return (
    <div className="min-h-screen">
      <Header
        title={t("title")}
        userName={userName}
        notificationCount={3}
        actions={
          <Button variant="secondary" icon="download">
            {t("exportReport")}
          </Button>
        }
      />

      <div className="p-6 space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title={t("portfolioValue")}
            value={formatCurrency(mockPortfolio.totalValue)}
            change={{
              value: mockPortfolioMetrics.totalCapitalInvested.change,
              label: tCommon("vsLastMonth"),
            }}
            trend="up"
            icon="account_balance_wallet"
          />
          <MetricCard
            title={t("totalReturns")}
            value={formatPercentage(mockPortfolio.returnPercentage)}
            change={{
              value: mockPortfolioMetrics.netProfitability.percentage,
              label: t("ytd"),
            }}
            trend="up"
            icon="trending_up"
            variant="success"
          />
          <MetricCard
            title={t("activeInvestments")}
            value="12"
            change={{ value: 2, label: t("newThisMonth") }}
            trend="up"
            icon="pie_chart"
          />
          <MetricCard
            title={t("averageRoi")}
            value="18.4%"
            change={{ value: 3.2, label: t("vsBenchmark") }}
            trend="up"
            icon="analytics"
            variant="success"
          />
        </div>

        {/* Performance Chart */}
        <Card padding="lg">
          <CardHeader
            title={t("performanceOverTime")}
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
            <CardHeader title={t("assetAllocation")} />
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
            <CardHeader title={t("performanceBySector")} />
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