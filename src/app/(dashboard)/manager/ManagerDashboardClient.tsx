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

// Map proposal status keys to i18n translation keys
const PROPOSAL_STATUS_KEYS: Record<string, string> = {
  pending_review: "pendingReview",
  under_review: "underReview",
  approved: "approved",
  rejected: "rejected",
  revision_requested: "revisionRequested",
};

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

  // Determine whether a fund ID is a demo placeholder
  const isDemoId = (id: string) => id.startsWith("demo_");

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
            {t("title")}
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

                // Demo IDs don't have real marketplace pages — render as div
                const isDemo = isDemoId(fund.id);

                const cardContent = (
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
                );

                return isDemo ? (
                  <div key={fund.id} className="block">
                    {cardContent}
                  </div>
                ) : (
                  <Link key={fund.id} href={`/marketplace/${fund.id}`} className="block">
                    {cardContent}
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
                    {proposal.ai_score_overall != null && (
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
                      {t(PROPOSAL_STATUS_KEYS[proposal.status] || proposal.status)}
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
