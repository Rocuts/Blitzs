"use client";

import { Header } from "@/components/layout";
import { Card, CardHeader, Button, Badge } from "@/components/ui";
import { DataTable, type Column } from "@/components/data-display";
import { AllocationChart } from "@/components/charts";
import { currentUser, mockPortfolio, mockAssets } from "@/data";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import type { PortfolioAsset } from "@/types";

export default function PortfolioPage() {
  const assetColumns: Column<PortfolioAsset>[] = [
    {
      key: "investment.name",
      header: "Asset Name",
      render: (value) => (
        <span className="font-medium text-foreground">
          {typeof value === "string" ? value : "-"}
        </span>
      ),
    },
    {
      key: "tokenId",
      header: "Token ID",
      render: (value) => (
        <code className="text-xs text-foreground-muted font-mono bg-background-tertiary px-2 py-1 rounded">
          {typeof value === "string" ? value : "N/A"}
        </code>
      ),
    },
    {
      key: "investedAmount",
      header: "Capital Invested",
      render: (value) => formatCurrency(typeof value === "number" ? value : 0),
    },
    {
      key: "currentValue",
      header: "Current Value",
      render: (value) => (
        <span className="font-medium">
          {formatCurrency(typeof value === "number" ? value : 0)}
        </span>
      ),
    },
    {
      key: "returnPercentage",
      header: "ROI",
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
      header: "Status",
      render: (value) => (
        <Badge variant={value === "active" ? "success" : "default"} size="sm">
          {typeof value === "string" ? value : "-"}
        </Badge>
      ),
    },
  ];

  return (
    <div className="min-h-screen">
      <Header
        title="My Portfolio"
        userName={`${currentUser.firstName} ${currentUser.lastName}`}
        notificationCount={3}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" icon="download">
              Export
            </Button>
            <Button icon="add">Add Investment</Button>
          </div>
        }
      />

      <div className="p-6 space-y-6">
        {/* Portfolio Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card padding="lg">
            <p className="text-sm text-foreground-secondary">Total Invested</p>
            <p className="text-2xl font-bold text-foreground mt-1">
              {formatCurrency(mockPortfolio.totalInvested)}
            </p>
          </Card>
          <Card padding="lg">
            <p className="text-sm text-foreground-secondary">Current Value</p>
            <p className="text-2xl font-bold text-success mt-1">
              {formatCurrency(mockPortfolio.totalValue)}
            </p>
          </Card>
          <Card padding="lg">
            <p className="text-sm text-foreground-secondary">Total Return</p>
            <p className="text-2xl font-bold text-success mt-1">
              {formatPercentage(mockPortfolio.returnPercentage)}
            </p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Allocation Chart */}
          <Card padding="lg">
            <CardHeader title="Portfolio Allocation" />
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

          {/* Holdings Table */}
          <Card padding="lg" className="lg:col-span-2">
            <CardHeader
              title="Holdings"
              description={`${mockAssets.length} active investments`}
              action={
                <Button variant="ghost" size="sm" icon="filter_list">
                  Filter
                </Button>
              }
            />
            <DataTable
              columns={assetColumns}
              data={mockAssets}
              getRowKey={(row) => row.investmentId}
              ariaLabel="Portfolio holdings table"
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
