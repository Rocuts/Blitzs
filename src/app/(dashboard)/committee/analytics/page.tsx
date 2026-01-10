"use client";

import { useState } from "react";
import { Header } from "@/components/layout";
import { Card, CardHeader, Button } from "@/components/ui";
import { MetricCard } from "@/components/data-display";
import { PerformanceChart } from "@/components/charts";
import { currentUser, mockPortfolio } from "@/data";

export default function CommitteeAnalyticsPage() {
  const [timeRange, setTimeRange] = useState("1Y");

  return (
    <div className="min-h-screen">
      <Header
        title="Committee Analytics"
        subtitle="Review performance metrics and trends"
        userName={`${currentUser.firstName} ${currentUser.lastName}`}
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
            title="Total Reviewed"
            value="156"
            change={{ value: 23, label: "this month" }}
            trend="up"
            icon="fact_check"
          />
          <MetricCard
            title="Approval Rate"
            value="72%"
            change={{ value: 5, label: "vs last month" }}
            trend="up"
            icon="check_circle"
            variant="success"
          />
          <MetricCard
            title="Avg Review Time"
            value="3.2 days"
            change={{ value: -0.5, label: "days improved" }}
            trend="up"
            icon="schedule"
          />
          <MetricCard
            title="Pending Reviews"
            value="12"
            change={{ value: -3, label: "from yesterday" }}
            trend="up"
            icon="pending_actions"
            variant="warning"
          />
        </div>

        {/* Review Trends */}
        <Card padding="lg">
          <CardHeader
            title="Review Trends"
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
            <CardHeader title="Decisions by Sector" />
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
                      {item.approved} approved / {item.rejected} rejected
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
            <CardHeader title="Committee Member Activity" />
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
                    <p className="text-xs text-foreground-secondary">Avg: {member.avgTime}</p>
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
