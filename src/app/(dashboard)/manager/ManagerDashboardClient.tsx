"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Header } from "@/components/layout";
import { Card, CardHeader, Button, Badge } from "@/components/ui";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { MetricCard } from "@/components/data-display";
import { PerformanceChart } from "@/components/charts";
import { useAuth } from "@/components/providers";
import { formatCurrency } from "@/lib/utils";
import type {
  ManagedFund,
  ManagerMetrics,
  ManagerPerformancePoint,
} from "@/services/manager";
import type { Proposal } from "@/types/database";

// Mock data for demo mode
const mockManagedFunds: ManagedFund[] = [
  {
    id: "mock_1",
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
    id: "mock_2",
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
    id: "mock_3",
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

function getStatusBadgeVariant(status: string): "success" | "warning" | "danger" | "info" | "default" {
  switch (status) {
    case "active":
      return "success";
    case "pending":
      return "warning";
    case "completed":
      return "info";
    case "cancelled":
      return "danger";
    default:
      return "default";
  }
}

function getProposalStatusVariant(status: string): "success" | "warning" | "danger" | "info" | "default" {
  switch (status) {
    case "approved":
      return "success";
    case "pending_review":
    case "under_review":
      return "warning";
    case "rejected":
      return "danger";
    case "revision_requested":
      return "info";
    default:
      return "default";
  }
}

function getProposalStatusLabel(status: string): string {
  switch (status) {
    case "pending_review":
      return "Pending Review";
    case "under_review":
      return "Under Review";
    case "approved":
      return "Approved";
    case "rejected":
      return "Rejected";
    case "revision_requested":
      return "Revision Requested";
    default:
      return status;
  }
}

function getRiskIcon(risk: string | null): string {
  switch (risk) {
    case "low":
      return "shield";
    case "moderate":
      return "warning";
    case "high":
      return "error";
    default:
      return "help";
  }
}

function getAssetClassIcon(assetClass: string): string {
  switch (assetClass) {
    case "real_estate":
      return "apartment";
    case "venture_capital":
      return "rocket_launch";
    case "tech":
      return "memory";
    case "renewables":
      return "energy_savings_leaf";
    case "infrastructure":
      return "factory";
    case "private_equity":
      return "account_balance";
    case "debt":
      return "receipt_long";
    default:
      return "trending_up";
  }
}

interface ManagerDashboardClientProps {
  metrics: ManagerMetrics | null;
  funds: ManagedFund[];
  performanceHistory: ManagerPerformancePoint[];
  proposals: (Proposal & { investment_name: string })[];
  usingSampleData: boolean;
}

export default function ManagerDashboardClient({
  metrics,
  funds,
  performanceHistory,
  proposals,
  usingSampleData,
}: ManagerDashboardClientProps) {
  const { profile } = useAuth();
  const t = useTranslations("manager");
  const tCommon = useTranslations("common");

  const userName = profile
    ? `${profile.first_name || ""} ${profile.last_name || ""}`.trim()
    : "User";
  const firstName = profile?.first_name || "User";

  const totalAUM = metrics?.totalAUM || 0;
  const activeInvestors = metrics?.activeInvestors || 0;
  const managedFundsCount = metrics?.managedFundsCount || 0;
  const avgPerformance = metrics?.avgPerformance || 0;
  const pendingSubmissions = metrics?.pendingSubmissions || 0;

  return (
    <div className="min-h-screen">
      <Header
        title={t("title")}
        userName={userName}
        notificationCount={pendingSubmissions}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" icon="download">
              {t("reports")}
            </Button>
            <Link href="/opportunities/new">
              <Button icon="add">{t("newOpportunity")}</Button>
            </Link>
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
            <p className="text-foreground-secondary mt-1">{t("overview")}</p>
          </div>
          <Badge variant="info" icon="verified">
            Asset Manager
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
                <p className="text-sm font-medium text-accent">
                  {t("demoMode")}
                </p>
                <p className="text-xs text-foreground-secondary mt-1">
                  {t("demoModeDesc")}
                </p>
              </div>
              <Link href="/opportunities/new">
                <Button size="sm" variant="secondary">
                  {t("newOpportunity")}
                </Button>
              </Link>
            </div>
          </div>
        )}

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
            value={activeInvestors.toString()}
            change={{ value: 8, label: t("newThisMonth") }}
            trend="up"
            icon="group"
          />
          <MetricCard
            title={t("managedFunds")}
            value={managedFundsCount.toString()}
            change={{
              value: pendingSubmissions,
              label: t("pendingReviewDesc"),
            }}
            trend="neutral"
            icon="folder_special"
          />
          <MetricCard
            title={t("avgPerformance")}
            value={`${avgPerformance.toFixed(1)}%`}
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
            data={performanceHistory.map((d) => ({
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
              <Link href="/opportunities/new">
                <Button variant="ghost" size="sm" icon="add">
                  {t("newOpportunity")}
                </Button>
              </Link>
            }
          />
          {funds.length > 0 ? (
            <div className="space-y-4 mt-4">
              {funds.map((fund) => {
                const fundingPercent =
                  fund.targetAmount > 0
                    ? Math.min(
                        100,
                        (fund.currentAmount / fund.targetAmount) * 100
                      )
                    : 0;

                return (
                  <Link
                    key={fund.id}
                    href={`/marketplace/${fund.id}`}
                    className="block"
                  >
                    <div className="p-4 bg-background-tertiary rounded-lg hover:bg-background-tertiary/80 transition-colors cursor-pointer border border-transparent hover:border-accent/20">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center">
                            <span className="material-symbols-outlined text-accent text-[20px]">
                              {getAssetClassIcon(fund.assetClass)}
                            </span>
                          </div>
                          <div>
                            <h4 className="font-medium text-foreground">
                              {fund.name}
                            </h4>
                            <p className="text-sm text-foreground-secondary">
                              {fund.sector} &bull; {fund.region}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={getStatusBadgeVariant(fund.status)}
                            size="sm"
                          >
                            {t(fund.status as "active" | "pending" | "completed" | "cancelled")}
                          </Badge>
                          {fund.riskLevel && (
                            <Badge
                              variant={
                                fund.riskLevel === "low"
                                  ? "success"
                                  : fund.riskLevel === "moderate"
                                    ? "warning"
                                    : "danger"
                              }
                              size="sm"
                              icon={getRiskIcon(fund.riskLevel)}
                            >
                              {fund.riskLevel}
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                        <div>
                          <p className="text-xs text-foreground-muted">
                            {t("targetAmount")}
                          </p>
                          <p className="text-sm font-semibold text-foreground">
                            {formatCurrency(fund.targetAmount)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-foreground-muted">
                            {t("currentAmount")}
                          </p>
                          <p className="text-sm font-semibold text-foreground">
                            {formatCurrency(fund.currentAmount)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-foreground-muted">
                            {t("expectedROI")}
                          </p>
                          <p className="text-sm font-semibold text-success">
                            {fund.expectedROI
                              ? `${fund.expectedROI.toFixed(1)}%`
                              : "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-foreground-muted">
                            {t("activeInvestors")}
                          </p>
                          <p className="text-sm font-semibold text-foreground">
                            {fund.investorCount} {t("investors")}
                          </p>
                        </div>
                      </div>

                      {/* Funding Progress Bar */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-xs text-foreground-muted">
                            {t("fundingProgress")}
                          </p>
                          <p className="text-xs text-foreground-secondary">
                            {fundingPercent.toFixed(0)}%
                          </p>
                        </div>
                        <ProgressBar
                          value={fundingPercent}
                          max={100}
                          size="sm"
                          variant={
                            fundingPercent >= 80
                              ? "success"
                              : fundingPercent >= 50
                                ? "default"
                                : "warning"
                          }
                        />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <span className="material-symbols-outlined text-foreground-muted text-[48px] mb-4">
                folder_open
              </span>
              <h4 className="font-medium text-foreground mb-1">
                {t("noFunds")}
              </h4>
              <p className="text-sm text-foreground-secondary mb-4">
                {t("noFundsDesc")}
              </p>
              <Link href="/opportunities/new">
                <Button icon="add">{t("newOpportunity")}</Button>
              </Link>
            </div>
          )}
        </Card>

        {/* Recent Submissions / Proposals */}
        <Card padding="lg">
          <CardHeader
            title={t("recentSubmissions")}
            description={t("submissionsOverview")}
          />
          {proposals.length > 0 ? (
            <div className="space-y-3 mt-4">
              {proposals.map((proposal) => (
                <div
                  key={proposal.id}
                  className="flex items-center justify-between p-4 bg-background-tertiary rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                      <span className="material-symbols-outlined text-accent text-[16px]">
                        description
                      </span>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-foreground">
                        {proposal.investment_name}
                      </h4>
                      <p className="text-xs text-foreground-secondary">
                        {t("submittedAt")}:{" "}
                        {new Date(proposal.submitted_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {proposal.ai_score_overall && (
                      <div className="text-right">
                        <p className="text-xs text-foreground-muted">
                          {t("aiScore")}
                        </p>
                        <Badge
                          variant={
                            proposal.ai_score_overall >= 80
                              ? "success"
                              : proposal.ai_score_overall >= 60
                                ? "warning"
                                : "danger"
                          }
                          size="sm"
                        >
                          {proposal.ai_score_overall}/100
                        </Badge>
                      </div>
                    )}
                    <Badge
                      variant={getProposalStatusVariant(proposal.status)}
                      size="sm"
                    >
                      {getProposalStatusLabel(proposal.status)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <span className="material-symbols-outlined text-foreground-muted text-[36px] mb-3">
                pending_actions
              </span>
              <h4 className="text-sm font-medium text-foreground mb-1">
                {t("noSubmissions")}
              </h4>
              <p className="text-xs text-foreground-secondary">
                {t("noSubmissionsDesc")}
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
