"use client";

import { useState } from "react";
import { Header } from "@/components/layout";
import { Card, CardHeader, Button, Badge, Input, Select } from "@/components/ui";
import { DataTable, type Column } from "@/components/data-display";
import { currentUser } from "@/data";
import { formatCurrency, formatDate } from "@/lib/utils";
import { INVESTMENT_STATUSES } from "@/lib/constants";

interface Investment {
  id: string;
  name: string;
  fund: string;
  amount: number;
  status: string;
  date: string;
  roi: number;
}

const mockInvestments: Investment[] = [
  { id: "1", name: "TechStart Inc", fund: "Growth Fund I", amount: 500000, status: "active", date: "2024-01-15", roi: 24.5 },
  { id: "2", name: "GreenEnergy Co", fund: "Sustainable Energy Fund", amount: 750000, status: "active", date: "2024-02-20", roi: 18.2 },
  { id: "3", name: "HealthTech Labs", fund: "Growth Fund I", amount: 300000, status: "pending", date: "2024-03-10", roi: 0 },
  { id: "4", name: "FinanceAI", fund: "Tech Ventures III", amount: 1200000, status: "active", date: "2023-11-05", roi: 32.1 },
  { id: "5", name: "Solar Dynamics", fund: "Sustainable Energy Fund", amount: 450000, status: "completed", date: "2023-06-22", roi: 15.8 },
];

export default function ManagerInvestmentsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filteredInvestments = mockInvestments.filter((inv) => {
    const matchesSearch = inv.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = !statusFilter || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const columns: Column<Investment>[] = [
    {
      key: "name",
      header: "Investment",
      render: (value) => (
        <span className="font-medium text-foreground">{String(value)}</span>
      ),
    },
    {
      key: "fund",
      header: "Fund",
      render: (value) => (
        <span className="text-foreground-secondary">{String(value)}</span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      render: (value) => formatCurrency(Number(value)),
    },
    {
      key: "date",
      header: "Date",
      render: (value) => formatDate(String(value)),
    },
    {
      key: "roi",
      header: "ROI",
      render: (value) => {
        const roi = Number(value);
        return (
          <span className={roi > 0 ? "text-success" : roi < 0 ? "text-danger" : "text-foreground-muted"}>
            {roi > 0 ? "+" : ""}{roi}%
          </span>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (value) => {
        const status = String(value);
        return (
          <Badge
            variant={status === "active" ? "success" : status === "pending" ? "warning" : "default"}
            size="sm"
          >
            {status}
          </Badge>
        );
      },
    },
  ];

  return (
    <div className="min-h-screen">
      <Header
        title="Investments"
        subtitle="Manage all fund investments"
        userName={`${currentUser.firstName} ${currentUser.lastName}`}
        notificationCount={2}
        actions={
          <Button icon="add">New Investment</Button>
        }
      />

      <div className="p-6 space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card padding="md">
            <p className="text-sm text-foreground-secondary">Total Investments</p>
            <p className="text-2xl font-bold text-foreground mt-1">{mockInvestments.length}</p>
          </Card>
          <Card padding="md">
            <p className="text-sm text-foreground-secondary">Active</p>
            <p className="text-2xl font-bold text-success mt-1">
              {mockInvestments.filter((i) => i.status === "active").length}
            </p>
          </Card>
          <Card padding="md">
            <p className="text-sm text-foreground-secondary">Pending</p>
            <p className="text-2xl font-bold text-warning mt-1">
              {mockInvestments.filter((i) => i.status === "pending").length}
            </p>
          </Card>
          <Card padding="md">
            <p className="text-sm text-foreground-secondary">Total Deployed</p>
            <p className="text-2xl font-bold text-foreground mt-1">
              {formatCurrency(mockInvestments.reduce((sum, i) => sum + i.amount, 0))}
            </p>
          </Card>
        </div>

        {/* Filters */}
        <Card padding="md">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search investments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                icon="search"
              />
            </div>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[{ value: "", label: "All Statuses" }, ...INVESTMENT_STATUSES]}
              className="w-[180px]"
            />
          </div>
        </Card>

        {/* Investments Table */}
        <Card padding="lg">
          <CardHeader
            title="All Investments"
            action={
              <Button variant="ghost" size="sm" icon="download">
                Export
              </Button>
            }
          />
          <DataTable
            columns={columns}
            data={filteredInvestments}
            getRowKey={(row) => row.id}
            ariaLabel="Investments table"
          />
        </Card>
      </div>
    </div>
  );
}