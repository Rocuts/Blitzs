"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Header } from "@/components/layout";
import { Card, CardHeader, Button, Badge } from "@/components/ui";
import { DataTable, type Column } from "@/components/data-display";
import { AllocationChart } from "@/components/charts";
import { useAuth } from "@/components/providers/AuthProvider";
import { portfolioApi } from "@/services";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import type { PortfolioAssetWithInvestment } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import type { PortfolioMetrics, PortfolioAllocation } from "@/services/portfolio";

export default function PortfolioPage() {
  const { profile } = useAuth();
  const t = useTranslations("portfolio");
  const tCommon = useTranslations("common");
  const tStatus = useTranslations("status");
  const tAssetClasses = useTranslations("assetClasses");

  // Fallback mock data for empty portfolios (inside component for translation access)
  const mockAllocations: PortfolioAllocation[] = [
    { assetClass: "renewables", label: tAssetClasses("renewables"), percentage: 40, value: 558000, color: "#22C55E" },
    { assetClass: "tech", label: tAssetClasses("tech"), percentage: 28, value: 390600, color: "#8B5CF6" },
    { assetClass: "real_estate", label: tAssetClasses("realEstate"), percentage: 32, value: 446400, color: "#10B981" },
  ];
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<PortfolioMetrics | null>(null);
  const [allocations, setAllocations] = useState<PortfolioAllocation[]>([]);
  const [assets, setAssets] = useState<PortfolioAssetWithInvestment[]>([]);
  const [usingSampleData, setUsingSampleData] = useState(false);

  useEffect(() => {
    async function fetchPortfolioData() {
      setLoading(true);
      const supabase = createClient();
      try {
        const [metricsRes, allocationsRes, assetsRes] = await Promise.all([
          portfolioApi.getPortfolioMetrics(supabase),
          portfolioApi.getAllocations(supabase),
          portfolioApi.getPortfolioAssets(supabase),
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
        if (assetsRes.success && assetsRes.data) {
          setAssets(assetsRes.data);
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

  const assetColumns: Column<PortfolioAssetWithInvestment>[] = [
    {
      key: "investment.name",
      header: t("assetName"),
      render: (_value, row) => (
        <span className="font-medium text-foreground">
          {row.investment?.name || "-"}
        </span>
      ),
    },
    {
      key: "token_id",
      header: t("tokenId"),
      render: (value) => (
        <code className="text-xs text-foreground-muted font-mono bg-background-tertiary px-2 py-1 rounded">
          {typeof value === "string" ? value : "N/A"}
        </code>
      ),
    },
    {
      key: "invested_amount",
      header: t("capitalInvested"),
      render: (value) => formatCurrency(typeof value === "number" ? value : 0),
    },
    {
      key: "current_value",
      header: t("currentValue"),
      render: (value) => (
        <span className="font-medium">
          {formatCurrency(typeof value === "number" ? value : 0)}
        </span>
      ),
    },
    {
      key: "return_percentage",
      header: t("roi"),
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
      key: "status",
      header: t("status"),
      render: (value) => (
        <Badge variant={value === "active" ? "success" : "default"} size="sm">
          {value === "active" ? tStatus("active") : (typeof value === "string" ? value : tStatus("active"))}
        </Badge>
      ),
    },
  ];

  const userName = profile ? `${profile.first_name} ${profile.last_name}` : "User";
  const totalInvested = metrics?.totalInvested || 0;
  const totalValue = metrics?.totalValue || 0;
  const returnPercentage = metrics?.returnPercentage || 0;

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header title={t("title")} userName={userName} notificationCount={0} />
        <div className="p-6 flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-accent"></div>
            <p className="text-foreground-secondary">{t("loading")}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header
        title={t("title")}
        userName={userName}
        notificationCount={3}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" icon="download">
              {t("export")}
            </Button>
            <Link href="/marketplace">
              <Button icon="add">{t("addInvestment")}</Button>
            </Link>
          </div>
        }
      />

      <div className="p-6 space-y-6">
        {/* Demo Mode Banner */}
        {usingSampleData && (
          <div className="rounded-lg border border-accent/20 bg-accent/5 p-4">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-accent text-[20px] mt-0.5">
                auto_awesome
              </span>
              <div className="flex-1">
                <p className="text-sm font-medium text-accent">{t("demoMode")}</p>
                <p className="text-xs text-foreground-secondary mt-1">
                  {t("demoModeDesc")}
                </p>
              </div>
              <Link href="/marketplace">
                <Button size="sm" variant="secondary">
                  {t("browseOpportunities")}
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* Portfolio Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card padding="lg">
            <p className="text-sm text-foreground-secondary">{t("totalInvested")}</p>
            <p className="text-2xl font-bold text-foreground mt-1">
              {formatCurrency(totalInvested)}
            </p>
          </Card>
          <Card padding="lg">
            <p className="text-sm text-foreground-secondary">{t("currentValue")}</p>
            <p className={`text-2xl font-bold mt-1 ${totalValue >= totalInvested ? "text-success" : "text-danger"}`}>
              {formatCurrency(totalValue)}
            </p>
          </Card>
          <Card padding="lg">
            <p className="text-sm text-foreground-secondary">{t("totalReturn")}</p>
            <p className={`text-2xl font-bold mt-1 ${returnPercentage >= 0 ? "text-success" : "text-danger"}`}>
              {returnPercentage >= 0 ? "+" : ""}{formatPercentage(returnPercentage)}
            </p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Allocation Chart */}
          <Card padding="lg">
            <CardHeader title={t("portfolioAllocation")} />
            <AllocationChart
              data={allocations.map((a) => ({
                name: a.label,
                value: a.value,
                percentage: a.percentage,
                color: a.color,
              }))}
              totalValue={totalInvested || 1395000}
              height={250}
            />
          </Card>

          {/* Holdings Table */}
          <Card padding="lg" className="lg:col-span-2">
            <CardHeader
              title={t("holdings")}
              description={
                assets.length > 0
                  ? t("activeInvestments", { count: assets.length })
                  : t("noHoldingsYet")
              }
              action={
                assets.length > 0 ? (
                  <Button variant="ghost" size="sm" icon="filter_list">
                    {tCommon("filter")}
                  </Button>
                ) : undefined
              }
            />
            {assets.length > 0 ? (
              <DataTable
                columns={assetColumns}
                data={assets}
                getRowKey={(row) => row.investment_id}
                ariaLabel="Portfolio holdings table"
              />
            ) : (
              <div className="py-12 text-center">
                <span className="material-symbols-outlined text-[48px] text-foreground-muted mb-4">
                  account_balance_wallet
                </span>
                <p className="text-foreground-secondary mb-4">
                  {t("noHoldingsMessage")}
                </p>
                <Link href="/marketplace">
                  <Button icon="search">
                    {t("browseOpportunities")}
                  </Button>
                </Link>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
