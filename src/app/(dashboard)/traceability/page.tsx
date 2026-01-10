"use client";

import { useState, useEffect, useCallback } from "react";
import { Header } from "@/components/layout";
import { Card, CardHeader, Button, Badge, ProgressBar, DemoBanner } from "@/components/ui";
import { Timeline } from "@/components/data-display";
import { CapitalUtilizationChart } from "@/components/charts";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui";
import { auditApi, portfolioApi } from "@/services";
import { mockInvestmentTraceability } from "@/data";
import { formatCurrency, formatDate, truncateAddress } from "@/lib/utils";
import type { InvestmentTraceability } from "@/services/audit";

export default function TraceabilityPage() {
  const { profile } = useAuth();
  const { error: showError } = useToast();

  const [loading, setLoading] = useState(true);
  const [traceability, setTraceability] = useState<InvestmentTraceability | null>(null);
  const [usingSampleData, setUsingSampleData] = useState(false);
  const [selectedInvestmentId, setSelectedInvestmentId] = useState<string | null>(null);
  const [investments, setInvestments] = useState<{ id: string; name: string }[]>([]);
  const [exportOptions, setExportOptions] = useState({
    includeFinancial: true,
    includeESG: true,
    includeRaw: false,
  });

  // Fetch user's portfolio investments to select from
  const fetchInvestments = useCallback(async () => {
    try {
      const result = await portfolioApi.getPortfolioAssets();
      if (result.success && result.data && result.data.length > 0) {
        const invList = result.data
          .filter(a => a.investment)
          .map(a => ({
            id: a.investment_id,
            name: a.investment?.name || "Unknown",
          }));

        if (invList.length > 0) {
          setInvestments(invList);
          setSelectedInvestmentId(invList[0].id);
          return invList[0].id;
        }
      }
      return null;
    } catch (err) {
      console.error("Failed to fetch investments:", err);
      return null;
    }
  }, []);

  // Fetch traceability data for selected investment
  const fetchTraceability = useCallback(async (investmentId: string) => {
    setLoading(true);
    try {
      const result = await auditApi.getInvestmentTraceability(investmentId);

      if (result.success && result.data) {
        setTraceability(result.data);
        setUsingSampleData(false);
      } else {
        setUsingSampleData(true);
        setTraceability(null);
      }
    } catch (err) {
      console.error("Failed to fetch traceability:", err);
      setUsingSampleData(true);
      setTraceability(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Verify hash chain integrity
  const handleVerifyChain = async () => {
    if (!selectedInvestmentId || usingSampleData) {
      showError("Demo Mode", "Hash verification disabled in demo mode");
      return;
    }

    try {
      const result = await auditApi.verifyHashChain(selectedInvestmentId);
      if (result.success && result.data) {
        if (result.data.valid) {
          // Show success
          alert(`Hash Chain Verified: ${result.data.details}`);
        } else {
          alert(`Hash Chain Invalid: ${result.data.details}`);
        }
      }
    } catch (err) {
      showError("Error", "Failed to verify hash chain");
    }
  };

  useEffect(() => {
    const init = async () => {
      const firstInvestmentId = await fetchInvestments();
      if (firstInvestmentId) {
        await fetchTraceability(firstInvestmentId);
      } else {
        setUsingSampleData(true);
        setLoading(false);
      }
    };
    init();
  }, [fetchInvestments, fetchTraceability]);

  useEffect(() => {
    if (selectedInvestmentId && !usingSampleData) {
      fetchTraceability(selectedInvestmentId);
    }
  }, [selectedInvestmentId, usingSampleData, fetchTraceability]);

  const userName = profile ? `${profile.first_name} ${profile.last_name}` : "User";

  // Use real data or fall back to mock
  const trace = usingSampleData ? mockInvestmentTraceability : traceability;

  if (!trace) {
    return (
      <div className="min-h-screen">
        <Header title="Investment Traceability" userName={userName} />
        <div className="p-6 flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4">
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-accent"></div>
                <p className="text-foreground-secondary">Loading traceability data...</p>
              </>
            ) : (
              <p className="text-foreground-secondary">No traceability data available</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const deploymentPercentage = (trace.totalCapitalDeployed / trace.targetCapital) * 100;

  return (
    <div className="min-h-screen">
      <Header
        title={`Investment Traceability: ${trace.investmentName}`}
        userName={userName}
        breadcrumbs={[
          { label: "Traceability", href: "/traceability" },
          { label: trace.investmentName },
        ]}
      />

      <div className="p-6 space-y-6">
        {/* Demo Mode Notice */}
        {usingSampleData && (
          <div>
            <DemoBanner />
            <p className="text-sm text-foreground-secondary mt-2">
              No portfolio investments found. Showing sample traceability data.
            </p>
          </div>
        )}

        {/* Investment Selector (when using real data) */}
        {!usingSampleData && investments.length > 1 && (
          <Card padding="md">
            <div className="flex items-center gap-4">
              <label className="text-sm text-foreground-secondary">Select Investment:</label>
              <select
                value={selectedInvestmentId || ""}
                onChange={(e) => setSelectedInvestmentId(e.target.value)}
                className="bg-background-secondary border border-border rounded-lg px-3 py-2 text-foreground"
              >
                {investments.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.name}
                  </option>
                ))}
              </select>
            </div>
          </Card>
        )}

        {/* Header Section */}
        <Card padding="lg">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <Badge
                variant={trace.verificationStatus === "verified" ? "success" : "warning"}
                icon={trace.verificationStatus === "verified" ? "verified" : "pending"}
                size="lg"
              >
                {trace.verificationStatus === "verified" ? "Verified Active" : "Pending Verification"}
              </Badge>
              <span className="text-sm text-foreground-muted">
                ID: #{trace.investmentId?.substring(0, 8) || "INV-0000"}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right mr-4">
                <p className="text-sm text-foreground-muted">Contract</p>
                <code className="text-sm font-mono text-foreground">
                  {truncateAddress(trace.contractAddress, 8)}
                </code>
              </div>
              <Button
                variant="secondary"
                size="sm"
                icon="verified"
                onClick={handleVerifyChain}
              >
                Verify Hash Chain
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
            <p className="text-xs text-success mt-2">
              {deploymentPercentage.toFixed(1)}% deployed
            </p>
          </Card>

          <Card padding="md">
            <p className="text-sm text-foreground-secondary mb-1">Current Valuation</p>
            <p className="text-2xl font-display font-bold text-foreground">
              {formatCurrency(trace.currentValuation)}
            </p>
            <p className={`text-sm mt-2 ${trace.valuationChange >= 0 ? "text-success" : "text-danger"}`}>
              {trace.valuationChange >= 0 ? "+" : ""}{(trace.valuationChange * 100).toFixed(1)}% Growth
            </p>
          </Card>

          <Card padding="md">
            <p className="text-sm text-foreground-secondary mb-1">Verification Status</p>
            <div className="flex items-center gap-2 mt-1">
              <span className={`w-2 h-2 rounded-full ${trace.verificationStatus === "verified" ? "bg-success animate-pulse" : "bg-warning"}`} />
              <span className="text-lg font-semibold text-foreground capitalize">
                {trace.verificationStatus}
              </span>
            </div>
            <p className="text-xs text-foreground-muted mt-2">
              Last verified: {formatDate(trace.lastVerified, "short")}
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
              description={`${formatCurrency(trace.totalCapitalDeployed)} deployed`}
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
              {trace.milestones.length > 0 ? (
                trace.milestones.map((milestone) => (
                  <div key={milestone.id}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground">
                        {milestone.title}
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
                ))
              ) : (
                <p className="text-sm text-foreground-muted">No milestones defined</p>
              )}
            </div>
            {trace.milestones.some(m => m.status === "in_progress") && (
              <Badge variant="info" className="mt-4">
                {trace.milestones.find(m => m.status === "in_progress")?.title} In-Progress
              </Badge>
            )}
          </Card>
        </div>

        {/* Audit Trail */}
        <Card padding="lg">
          <CardHeader
            title="Audit Trail & Traceability"
            description={`${trace.auditTrail.length} entries recorded`}
            action={
              <Button variant="ghost" size="sm" icon="filter_list">
                Filter
              </Button>
            }
          />
          <div className="mt-4">
            {trace.auditTrail.length > 0 ? (
              <Timeline
                entries={trace.auditTrail.map((entry) => ({
                  id: entry.id,
                  date: entry.timestamp,
                  title: entry.action,
                  description: entry.description,
                  status: entry.status,
                  hash: ("transaction_hash" in entry ? entry.transaction_hash : (entry as { transactionHash?: string }).transactionHash) || undefined,
                }))}
              />
            ) : (
              <p className="text-foreground-muted">No audit trail entries yet</p>
            )}
          </div>
        </Card>

        {/* Export Section */}
        <Card padding="lg">
          <CardHeader title="Export Verified Data" />
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <input
                  id="export-financial"
                  type="checkbox"
                  checked={exportOptions.includeFinancial}
                  onChange={(e) =>
                    setExportOptions((prev) => ({
                      ...prev,
                      includeFinancial: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 rounded border-border bg-background-tertiary checked:bg-accent cursor-pointer"
                />
                <label htmlFor="export-financial" className="text-sm text-foreground cursor-pointer">
                  Include Financial Metrics
                </label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="export-esg"
                  type="checkbox"
                  checked={exportOptions.includeESG}
                  onChange={(e) =>
                    setExportOptions((prev) => ({
                      ...prev,
                      includeESG: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 rounded border-border bg-background-tertiary checked:bg-accent cursor-pointer"
                />
                <label htmlFor="export-esg" className="text-sm text-foreground cursor-pointer">
                  Include ESG Impact Data
                </label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="export-raw"
                  type="checkbox"
                  checked={exportOptions.includeRaw}
                  onChange={(e) =>
                    setExportOptions((prev) => ({
                      ...prev,
                      includeRaw: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 rounded border-border bg-background-tertiary checked:bg-accent cursor-pointer"
                />
                <label htmlFor="export-raw" className="text-sm text-foreground cursor-pointer">
                  Raw JSON Dump
                </label>
              </div>
            </div>
            <Button icon="download">Download PDF Report</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
