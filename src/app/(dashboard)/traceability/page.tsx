"use client";

import { useState } from "react";
import { Header } from "@/components/layout";
import { Card, CardHeader, Button, Badge, ProgressBar } from "@/components/ui";
import { Timeline } from "@/components/data-display";
import { CapitalUtilizationChart } from "@/components/charts";
import { mockInvestmentTraceability, currentUser } from "@/data";
import { formatCurrency, formatDate, truncateAddress } from "@/lib/utils";

export default function TraceabilityPage() {
  const trace = mockInvestmentTraceability;
  const [exportOptions, setExportOptions] = useState({
    includeFinancial: true,
    includeESG: true,
    includeRaw: false,
  });

  const deploymentPercentage = (trace.totalCapitalDeployed / trace.targetCapital) * 100;

  return (
    <div className="min-h-screen">
      <Header
        title={`Investment Traceability: ${trace.investmentName}`}
        userName={`${currentUser.firstName} ${currentUser.lastName}`}
        breadcrumbs={[
          { label: "Traceability", href: "/traceability" },
          { label: trace.investmentName },
        ]}
      />

      <div className="p-6 space-y-6">
        {/* Header Section */}
        <Card padding="lg">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <Badge variant="success" icon="verified" size="lg">
                Verified Active
              </Badge>
              <span className="text-sm text-foreground-muted">
                ID: #INV-4829
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right mr-4">
                <p className="text-sm text-foreground-muted">Contract</p>
                <code className="text-sm font-mono text-foreground">
                  {truncateAddress(trace.contractAddress, 8)}
                </code>
              </div>
              <Button variant="secondary" size="sm" icon="open_in_new">
                View on Etherscan
              </Button>
              <Button variant="secondary" size="sm" icon="description">
                Generate Audit Report
              </Button>
            </div>
          </div>
        </Card>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card padding="md">
            <p className="text-sm text-foreground-secondary mb-1">Total Capital Deployed</p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-display font-bold text-foreground">
                {formatCurrency(trace.totalCapitalDeployed)}
              </span>
              <span className="text-sm text-foreground-muted">
                / {formatCurrency(trace.targetCapital)}
              </span>
            </div>
            <ProgressBar
              value={deploymentPercentage}
              variant="gradient"
              size="sm"
              className="mt-3"
            />
            <p className="text-xs text-success mt-2">+12% vs last Q</p>
          </Card>

          <Card padding="md">
            <p className="text-sm text-foreground-secondary mb-1">Current Valuation</p>
            <p className="text-2xl font-display font-bold text-foreground">
              {formatCurrency(trace.currentValuation)}
            </p>
            <p className="text-sm text-success mt-2">
              +{trace.valuationChange}% Growth
            </p>
          </Card>

          <Card padding="md">
            <p className="text-sm text-foreground-secondary mb-1">Verification Status</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <span className="text-lg font-semibold text-foreground capitalize">
                {trace.verificationStatus}
              </span>
            </div>
            <p className="text-xs text-foreground-muted mt-2">
              Last check: 2 mins ago
            </p>
          </Card>

          <Card padding="md">
            <p className="text-sm text-foreground-secondary mb-1">Last Audit Date</p>
            <p className="text-2xl font-display font-bold text-foreground">
              {formatDate(trace.lastAuditDate, "short")}
            </p>
            <p className="text-sm text-foreground-muted mt-2">
              Auditor: {trace.auditor}
            </p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Capital Utilization Chart */}
          <Card padding="lg" className="lg:col-span-2">
            <CardHeader
              title="Capital Utilization Over Time"
              description={`${formatCurrency(trace.totalCapitalDeployed)} deployed (+${formatCurrency(2400000)} Last 12 Months)`}
            />
            <CapitalUtilizationChart
              data={trace.capitalUtilization.utilizationHistory}
              height={280}
            />
          </Card>

          {/* Milestone Completion */}
          <Card padding="lg">
            <CardHeader title="Milestone Completion" />
            <div className="space-y-4 mt-4">
              {trace.milestones.map((milestone) => (
                <div key={milestone.id}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-foreground">
                      {milestone.phase}
                    </span>
                    <span className="text-sm text-foreground-muted">
                      {milestone.percentage}%
                    </span>
                  </div>
                  <ProgressBar
                    value={milestone.percentage}
                    size="md"
                    variant={
                      milestone.status === "completed"
                        ? "success"
                        : milestone.status === "in_progress"
                        ? "default"
                        : "default"
                    }
                  />
                </div>
              ))}
            </div>
            <Badge variant="info" className="mt-4">
              Phase 3 In-Progress
            </Badge>
          </Card>
        </div>

        {/* Audit Trail */}
        <Card padding="lg">
          <CardHeader
            title="Audit Trail & Traceability"
            action={
              <Button variant="ghost" size="sm" icon="filter_list">
                Filter
              </Button>
            }
          />
          <div className="mt-4">
            <Timeline
              entries={trace.auditTrail.map((entry) => ({
                id: entry.id,
                date: entry.timestamp,
                title: entry.action,
                description: entry.description,
                status: entry.status,
                hash: entry.transactionHash,
              }))}
            />
          </div>
        </Card>

        {/* Export Section */}
        <Card padding="lg">
          <CardHeader title="Export Verified Data" />
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={exportOptions.includeFinancial}
                  onChange={(e) =>
                    setExportOptions((prev) => ({
                      ...prev,
                      includeFinancial: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 rounded border-border bg-background-tertiary checked:bg-accent"
                />
                <span className="text-sm text-foreground">Include Financial Metrics</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={exportOptions.includeESG}
                  onChange={(e) =>
                    setExportOptions((prev) => ({
                      ...prev,
                      includeESG: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 rounded border-border bg-background-tertiary checked:bg-accent"
                />
                <span className="text-sm text-foreground">Include ESG Impact Data</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={exportOptions.includeRaw}
                  onChange={(e) =>
                    setExportOptions((prev) => ({
                      ...prev,
                      includeRaw: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 rounded border-border bg-background-tertiary checked:bg-accent"
                />
                <span className="text-sm text-foreground">Raw JSON Dump</span>
              </label>
            </div>
            <Button icon="download">Download PDF Report</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
