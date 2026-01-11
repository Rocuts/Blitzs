"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Header } from "@/components/layout";
import { Card, CardHeader, Button } from "@/components/ui";
import { MetricCard } from "@/components/data-display";
import { PerformanceChart } from "@/components/charts";
import { useAuth } from "@/components/providers";
import { mockPortfolio } from "@/data";

export default function CommitteeAnalyticsPage() {
  const { profile } = useAuth();
  const t = useTranslations("committee");
  const tCommon = useTranslations("common");
  const tTimeRange = useTranslations("timeRange");
  const [timeRange, setTimeRange] = useState("1Y");

  const userName = profile ? `${profile.first_name || ""} ${profile.last_name || ""}`.trim() : t("committeeMember");

  return (
    <div className="min-h-screen">
      <Header
        title={t("analyticsTitle")}
        subtitle={t("analyticsSubtitle")}
        userName={userName}
        actions={
          <Button variant="secondary" icon="download">
            {tCommon("export")}
          </Button>
        }
      />

      <div className="p-6 space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title={t("totalReviewed")}
            value="156"
            change={{ value: 23, label: t("thisMonth") }}
            trend="up"
            icon="fact_check"
          />
          <MetricCard
            title={t("approvalRate")}
            value="72%"
            change={{ value: 5, label: tCommon("vsLastMonth") }}
            trend="up"
            icon="check_circle"
            variant="success"
          />
          <MetricCard
            title={t("avgReviewTime")}
            value="3.2 days"
            change={{ value: -0.5, label: t("daysImproved") }}
            trend="up"
            icon="schedule"
          />
          <MetricCard
            title={t("pendingReviews")}
            value="12"
            change={{ value: -3, label: t("fromYesterday") }}
            trend="up"
            icon="pending_actions"
            variant="warning"
          />
        </div>

        {/* Review Trends */}
        <Card padding="lg">
          <CardHeader
            title={t("reviewTrends")}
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
            data={mockPortfolio.performanceHistory.map((d, i) => ({
              month: d.month,
              value: 10 + i * 3 + Math.floor(Math.random() * 5),
              returns: 65 + Math.floor(Math.random() * 15),
            }))}
            height={300}
          />
        </Card>

        {/* Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card padding="lg">
            <CardHeader title={t("decisionsBySector")} />
            <div className="space-y-4 mt-4">
              {[
                { sector: "Technology", approved: 28, rejected: 8 },
                { sector: "Healthcare", approved: 22, rejected: 5 },
                { sector: "Energy", approved: 18, rejected: 12 },
                { sector: "Real Estate", approved: 15, rejected: 6 },
                { sector: "Finance", approved: 12, rejected: 10 },
              ].map((item) => (
                <div key={item.sector}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-foreground">{item.sector}</span>
                    <span className="text-xs text-foreground-secondary">
                      {item.approved} {t("approved")} / {item.rejected} {t("rejected")}
                    </span>
                  </div>
                  <div className="h-2 bg-background-tertiary rounded-full overflow-hidden flex">
                    <div
                      className="h-full bg-success"
                      style={{ width: `${(item.approved / (item.approved + item.rejected)) * 100}%` }}
                    />
                    <div
                      className="h-full bg-danger"
                      style={{ width: `${(item.rejected / (item.approved + item.rejected)) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card padding="lg">
            <CardHeader title={t("committeeMemberActivity")} />
            <div className="space-y-4 mt-4">
              {[
                { name: "John Smith", reviews: 45, avgTime: "2.1 days" },
                { name: "Sarah Johnson", reviews: 38, avgTime: "2.8 days" },
                { name: "Michael Chen", reviews: 32, avgTime: "3.2 days" },
                { name: "Emily Davis", reviews: 28, avgTime: "2.5 days" },
                { name: "Robert Wilson", reviews: 25, avgTime: "3.8 days" },
              ].map((member) => (
                <div key={member.name} className="flex items-center justify-between p-3 bg-background-tertiary rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent text-sm font-medium">
                      {member.name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <span className="font-medium text-foreground">{member.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-foreground">{member.reviews} reviews</p>
                    <p className="text-xs text-foreground-secondary">{t("avg")} {member.avgTime}</p>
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
