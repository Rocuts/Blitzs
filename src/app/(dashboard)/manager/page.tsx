"use client";

import { useTranslations } from "next-intl";
import { Header } from "@/components/layout";
import { Card, CardHeader, Button, Badge } from "@/components/ui";
import { MetricCard } from "@/components/data-display";
import { PerformanceChart } from "@/components/charts";
import { useAuth } from "@/components/providers";
import { mockPortfolio } from "@/data";
import { formatCurrency } from "@/lib/utils";

const mockManagedFunds = [
  { id: "1", name: "Growth Fund I", aum: 25000000, investors: 48, performance: 18.5 },
  { id: "2", name: "Sustainable Energy Fund", aum: 15000000, investors: 32, performance: 14.2 },
  { id: "3", name: "Tech Ventures III", aum: 40000000, investors: 65, performance: 22.8 },
];

export default function ManagerDashboard() {
  const { profile } = useAuth();
  const t = useTranslations("manager");
  const tCommon = useTranslations("common");
  const totalAUM = mockManagedFunds.reduce((sum, fund) => sum + fund.aum, 0);
  const totalInvestors = mockManagedFunds.reduce((sum, fund) => sum + fund.investors, 0);

  const userName = profile ? `${profile.first_name || ""} ${profile.last_name || ""}`.trim() : "User";

  return (
    <div className="min-h-screen">
      <Header
        title={t("title")}
        userName={userName}
        notificationCount={5}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" icon="download">
              {t("reports")}
            </Button>
            <Button icon="add">{t("newFund")}</Button>
          </div>
        }
      />

      <div className="p-6 space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title={t("totalAum")}
            value={formatCurrency(totalAUM)}
            change={{ value: 12.5, label: t("vsLastQuarter") }}
            trend="up"
            icon="account_balance"
          />
          <MetricCard
            title={t("activeInvestors")}
            value={totalInvestors.toString()}
            change={{ value: 8, label: t("newThisMonth") }}
            trend="up"
            icon="group"
          />
          <MetricCard
            title={t("managedFunds")}
            value={mockManagedFunds.length.toString()}
            change={{ value: 1, label: t("pendingLaunch") }}
            trend="neutral"
            icon="folder_special"
          />
          <MetricCard
            title={t("avgPerformance")}
            value="18.5%"
            change={{ value: 3.2, label: t("vsBenchmark") }}
            trend="up"
            icon="trending_up"
            variant="success"
          />
        </div>

        {/* Performance Chart */}
        <Card padding="lg">
          <CardHeader
            title={t("portfolioPerformance")}
            action={
              <Button variant="ghost" size="sm" icon="open_in_new">
                {t("fullReport")}
              </Button>
            }
          />
          <PerformanceChart
            data={mockPortfolio.performanceHistory.map((d) => ({
              month: d.month,
              value: d.portfolioValue,
              returns: d.returns,
            }))}
            height={300}
          />
        </Card>

        {/* Managed Funds */}
        <Card padding="lg">
          <CardHeader
            title={t("managedFunds")}
            description={t("fundsOverview")}
            action={
              <Button variant="ghost" size="sm" icon="filter_list">
                {tCommon("filter")}
              </Button>
            }
          />
          <div className="space-y-4 mt-4">
            {mockManagedFunds.map((fund) => (
              <div
                key={fund.id}
                className="flex items-center justify-between p-4 bg-background-tertiary rounded-lg hover:bg-background-tertiary/80 transition-colors"
              >
                <div>
                  <h4 className="font-medium text-foreground">{fund.name}</h4>
                  <p className="text-sm text-foreground-secondary">
                    {fund.investors} {t("investors")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-foreground">{formatCurrency(fund.aum)}</p>
                  <p className="text-sm text-success">+{fund.performance}% {t("ytd")}</p>
                </div>
                <Badge variant="success" size="sm">
                  {t("active")}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}