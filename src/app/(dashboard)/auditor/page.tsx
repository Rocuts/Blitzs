"use client";

import { Header } from "@/components/layout";
import { Card, CardHeader, Button, Badge } from "@/components/ui";
import { MetricCard, Timeline, type TimelineEntry } from "@/components/data-display";
import { currentUser, mockAuditTrail } from "@/data";
import { formatDate } from "@/lib/utils";

export default function AuditorDashboard() {
  const timelineEntries: TimelineEntry[] = mockAuditTrail.slice(0, 5).map((item) => ({
    id: item.id,
    title: item.action,
    description: item.description,
    date: item.timestamp,
    status: item.status,
    hash: item.transactionHash,
  }));

  return (
    <div className="min-h-screen">
      <Header
        title="Audit Dashboard"
        subtitle="Blockchain verification and compliance monitoring"
        userName={`${currentUser.firstName} ${currentUser.lastName}`}
        notificationCount={2}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" icon="download">
              Export Audit Log
            </Button>
            <Button icon="add">New Audit</Button>
          </div>
        }
      />

      <div className="p-6 space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Total Transactions"
            value="1,247"
            change={{ value: 156, label: "this month" }}
            trend="up"
            icon="receipt_long"
          />
          <MetricCard
            title="Verified Records"
            value="98.5%"
            change={{ value: 0.3, label: "improvement" }}
            trend="up"
            icon="verified"
            variant="success"
          />
          <MetricCard
            title="Pending Audits"
            value="8"
            change={{ value: -2, label: "from yesterday" }}
            trend="up"
            icon="pending_actions"
          />
          <MetricCard
            title="Compliance Score"
            value="96"
            change={{ value: 2, label: "points gained" }}
            trend="up"
            icon="security"
            variant="success"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activity */}
          <Card padding="lg">
            <CardHeader
              title="Recent Audit Activity"
              action={
                <Button variant="ghost" size="sm" icon="arrow_forward">
                  View All
                </Button>
              }
            />
            <Timeline entries={timelineEntries} />
          </Card>

          {/* Quick Actions */}
          <Card padding="lg">
            <CardHeader title="Quick Actions" />
            <div className="grid grid-cols-2 gap-4 mt-4">
              {[
                { icon: "fact_check", label: "Run Audit", description: "Start new audit process" },
                { icon: "verified_user", label: "Verify Records", description: "Check blockchain integrity" },
                { icon: "summarize", label: "Generate Report", description: "Create compliance report" },
                { icon: "history", label: "View History", description: "Browse audit trail" },
              ].map((action) => (
                <button
                  key={action.label}
                  className="p-4 bg-background-tertiary rounded-lg hover:bg-accent/10 transition-colors text-left"
                >
                  <span className="material-symbols-outlined text-accent text-2xl mb-2">
                    {action.icon}
                  </span>
                  <h4 className="font-medium text-foreground">{action.label}</h4>
                  <p className="text-sm text-foreground-secondary">{action.description}</p>
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Recent Verifications */}
        <Card padding="lg">
          <CardHeader
            title="Recent Verifications"
            action={
              <Button variant="ghost" size="sm" icon="filter_list">
                Filter
              </Button>
            }
          />
          <div className="space-y-3 mt-4">
            {mockAuditTrail.slice(0, 5).map((record) => (
              <div
                key={record.id}
                className="flex items-center justify-between p-4 bg-background-tertiary rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    record.verified ? "bg-success/20 text-success" : "bg-warning/20 text-warning"
                  }`}>
                    <span className="material-symbols-outlined text-xl">
                      {record.verified ? "verified" : "pending"}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{record.action}</p>
                    <p className="text-sm text-foreground-secondary">{record.description}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-foreground-secondary">{formatDate(record.timestamp)}</p>
                  <Badge variant={record.verified ? "success" : "warning"} size="sm">
                    {record.verified ? "Verified" : "Pending"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
