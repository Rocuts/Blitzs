"use client";

import { useState } from "react";
import { Header } from "@/components/layout";
import { Card, CardHeader, Button, Badge, Select } from "@/components/ui";
import { DataTable, type Column } from "@/components/data-display";
import { currentUser } from "@/data";
import { formatDate } from "@/lib/utils";

interface AuditReport {
  id: string;
  name: string;
  type: string;
  generatedDate: string;
  status: string;
  findings: number;
}

const mockReports: AuditReport[] = [
  { id: "1", name: "Q4 2026 Compliance Report", type: "Quarterly", generatedDate: "2026-12-31", status: "completed", findings: 3 },
  { id: "2", name: "Investment Fund Audit", type: "Fund Audit", generatedDate: "2026-12-20", status: "completed", findings: 1 },
  { id: "3", name: "Blockchain Integrity Check", type: "Technical", generatedDate: "2026-12-15", status: "completed", findings: 0 },
  { id: "4", name: "Regulatory Compliance Review", type: "Regulatory", generatedDate: "2026-12-10", status: "in_progress", findings: 5 },
  { id: "5", name: "Annual Security Assessment", type: "Security", generatedDate: "2026-12-01", status: "completed", findings: 2 },
];

export default function AuditorReportsPage() {
  const [typeFilter, setTypeFilter] = useState("");

  const filteredReports = mockReports.filter(
    (report) => !typeFilter || report.type.toLowerCase().includes(typeFilter.toLowerCase())
  );

  const columns: Column<AuditReport>[] = [
    {
      key: "name",
      header: "Report Name",
      render: (value) => (
        <span className="font-medium text-foreground">{String(value)}</span>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (value) => (
        <Badge variant="info" size="sm">{String(value)}</Badge>
      ),
    },
    {
      key: "generatedDate",
      header: "Generated",
      render: (value) => formatDate(String(value)),
    },
    {
      key: "findings",
      header: "Findings",
      render: (value) => {
        const count = Number(value);
        return (
          <span className={count > 0 ? "text-warning font-medium" : "text-success"}>
            {count} {count === 1 ? "issue" : "issues"}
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
            variant={status === "completed" ? "success" : "warning"}
            size="sm"
          >
            {status === "completed" ? "Completed" : "In Progress"}
          </Badge>
        );
      },
    },
  ];

  const reportTypes = [
    { value: "", label: "All Types" },
    { value: "quarterly", label: "Quarterly" },
    { value: "fund", label: "Fund Audit" },
    { value: "technical", label: "Technical" },
    { value: "regulatory", label: "Regulatory" },
    { value: "security", label: "Security" },
  ];

  return (
    <div className="min-h-screen">
      <Header
        title="Audit Reports"
        subtitle="View and generate audit reports"
        userName={`${currentUser.firstName} ${currentUser.lastName}`}
        actions={
          <Button icon="add">Generate Report</Button>
        }
      />

      <div className="p-6 space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card padding="md">
            <p className="text-sm text-foreground-secondary">Total Reports</p>
            <p className="text-2xl font-bold text-foreground mt-1">{mockReports.length}</p>
          </Card>
          <Card padding="md">
            <p className="text-sm text-foreground-secondary">Completed</p>
            <p className="text-2xl font-bold text-success mt-1">
              {mockReports.filter((r) => r.status === "completed").length}
            </p>
          </Card>
          <Card padding="md">
            <p className="text-sm text-foreground-secondary">In Progress</p>
            <p className="text-2xl font-bold text-warning mt-1">
              {mockReports.filter((r) => r.status === "in_progress").length}
            </p>
          </Card>
          <Card padding="md">
            <p className="text-sm text-foreground-secondary">Total Findings</p>
            <p className="text-2xl font-bold text-foreground mt-1">
              {mockReports.reduce((sum, r) => sum + r.findings, 0)}
            </p>
          </Card>
        </div>

        {/* Filters */}
        <Card padding="md">
          <div className="flex items-center gap-4">
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              options={reportTypes}
              className="w-[200px]"
            />
            <Button variant="secondary" icon="calendar_today">
              Date Range
            </Button>
          </div>
        </Card>

        {/* Reports Table */}
        <Card padding="lg">
          <CardHeader
            title="All Reports"
            action={
              <Button variant="ghost" size="sm" icon="download">
                Export All
              </Button>
            }
          />
          <DataTable
            columns={columns}
            data={filteredReports}
            getRowKey={(row) => row.id}
            ariaLabel="Audit reports table"
          />
        </Card>
      </div>
    </div>
  );
}
