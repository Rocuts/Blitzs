"use client";

import { Header } from "@/components/layout";
import { Card, CardHeader, Button, Badge } from "@/components/ui";
import { DataTable, type Column } from "@/components/data-display";
import { currentUser } from "@/data";
import { formatCurrency, formatDate } from "@/lib/utils";

interface ApprovedProposal {
  id: string;
  name: string;
  sector: string;
  amount: number;
  approvedDate: string;
  approvedBy: string;
  aiScore: number;
}

const mockApprovedProposals: ApprovedProposal[] = [
  { id: "1", name: "Green Energy Infrastructure", sector: "Energy", amount: 5000000, approvedDate: "2024-12-20", approvedBy: "Committee", aiScore: 92 },
  { id: "2", name: "Healthcare AI Platform", sector: "Healthcare", amount: 3500000, approvedDate: "2024-12-15", approvedBy: "Committee", aiScore: 88 },
  { id: "3", name: "Smart City Development", sector: "Infrastructure", amount: 8000000, approvedDate: "2024-12-10", approvedBy: "Committee", aiScore: 85 },
  { id: "4", name: "FinTech Solutions", sector: "Technology", amount: 2500000, approvedDate: "2024-12-05", approvedBy: "Committee", aiScore: 90 },
];

export default function CommitteeApprovedPage() {
  const columns: Column<ApprovedProposal>[] = [
    {
      key: "name",
      header: "Proposal Name",
      render: (value) => (
        <span className="font-medium text-foreground">{String(value)}</span>
      ),
    },
    {
      key: "sector",
      header: "Sector",
      render: (value) => (
        <Badge variant="default" size="sm">{String(value)}</Badge>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      render: (value) => formatCurrency(Number(value)),
    },
    {
      key: "approvedDate",
      header: "Approved Date",
      render: (value) => formatDate(String(value)),
    },
    {
      key: "aiScore",
      header: "AI Score",
      render: (value) => (
        <span className="font-bold text-success">{Number(value)}</span>
      ),
    },
  ];

  return (
    <div className="min-h-screen">
      <Header
        title="Approved Proposals"
        subtitle={`${mockApprovedProposals.length} proposals approved`}
        userName={`${currentUser.firstName} ${currentUser.lastName}`}
      />

      <div className="p-6 space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card padding="md">
            <p className="text-sm text-foreground-secondary">Total Approved</p>
            <p className="text-2xl font-bold text-success mt-1">{mockApprovedProposals.length}</p>
          </Card>
          <Card padding="md">
            <p className="text-sm text-foreground-secondary">Total Value</p>
            <p className="text-2xl font-bold text-foreground mt-1">
              {formatCurrency(mockApprovedProposals.reduce((sum, p) => sum + p.amount, 0))}
            </p>
          </Card>
          <Card padding="md">
            <p className="text-sm text-foreground-secondary">Avg AI Score</p>
            <p className="text-2xl font-bold text-accent mt-1">
              {Math.round(mockApprovedProposals.reduce((sum, p) => sum + p.aiScore, 0) / mockApprovedProposals.length)}
            </p>
          </Card>
        </div>

        {/* Table */}
        <Card padding="lg">
          <CardHeader
            title="Approved Proposals"
            action={
              <Button variant="ghost" size="sm" icon="download">
                Export
              </Button>
            }
          />
          <DataTable
            columns={columns}
            data={mockApprovedProposals}
            getRowKey={(row) => row.id}
            ariaLabel="Approved proposals table"
          />
        </Card>
      </div>
    </div>
  );
}