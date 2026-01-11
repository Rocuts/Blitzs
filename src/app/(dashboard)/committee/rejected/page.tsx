"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/layout";
import { Card, CardHeader, Button, Badge, DemoBanner } from "@/components/ui";
import { DataTable, type Column } from "@/components/data-display";
import { useAuth } from "@/components/providers/AuthProvider";
import { proposalApi } from "@/services";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { ProposalWithDetails } from "@/types/database";

interface RejectedProposal {
  id: string;
  name: string;
  sector: string;
  amount: number;
  rejectedDate: string;
  reason: string;
  aiScore: number;
}

const mockRejectedProposals: RejectedProposal[] = [
  { id: "1", name: "Crypto Mining Facility", sector: "Technology", amount: 10000000, rejectedDate: "2026-12-18", reason: "High risk profile", aiScore: 42 },
  { id: "2", name: "Speculative Real Estate", sector: "Real Estate", amount: 4500000, rejectedDate: "2026-12-12", reason: "Insufficient documentation", aiScore: 55 },
  { id: "3", name: "Unregulated Finance", sector: "Finance", amount: 6000000, rejectedDate: "2026-12-08", reason: "Compliance concerns", aiScore: 38 },
];

export default function CommitteeRejectedPage() {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [rejectedProposals, setRejectedProposals] = useState<RejectedProposal[]>([]);
  const [usingSampleData, setUsingSampleData] = useState(false);

  // Transform database proposal to rejected proposal format
  const toRejectedProposal = (p: ProposalWithDetails): RejectedProposal => {
    // Get rejection reason from comments or votes
    const rejectVote = p.votes?.find(v => v.vote === "reject");
    const reason = rejectVote?.comment || "Committee decision";

    return {
      id: p.id,
      name: p.investment?.name || "Unknown",
      sector: p.investment?.sector || "Unknown",
      amount: p.investment?.target_amount || 0,
      rejectedDate: p.updated_at,
      reason,
      aiScore: p.ai_score_overall || 0,
    };
  };

  useEffect(() => {
    async function fetchRejectedProposals() {
      setLoading(true);
      try {
        const result = await proposalApi.getProposals({ status: "rejected" });

        if (result.success && result.data && result.data.length > 0) {
          setRejectedProposals(result.data.map(toRejectedProposal));
          setUsingSampleData(false);
        } else {
          // No rejected proposals in database, use sample data
          setRejectedProposals(mockRejectedProposals);
          setUsingSampleData(true);
        }
      } catch (err) {
        console.error("Failed to fetch rejected proposals:", err);
        setRejectedProposals(mockRejectedProposals);
        setUsingSampleData(true);
      } finally {
        setLoading(false);
      }
    }

    fetchRejectedProposals();
  }, []);

  const columns: Column<RejectedProposal>[] = [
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
      key: "rejectedDate",
      header: "Rejected Date",
      render: (value) => formatDate(String(value)),
    },
    {
      key: "reason",
      header: "Reason",
      render: (value) => (
        <span className="text-danger">{String(value)}</span>
      ),
    },
    {
      key: "aiScore",
      header: "AI Score",
      render: (value) => (
        <span className="font-bold text-danger">{Number(value)}</span>
      ),
    },
  ];

  const userName = profile ? `${profile.first_name} ${profile.last_name}` : "Committee Member";

  // Calculate totals
  const totalRejected = rejectedProposals.length;
  const totalValue = rejectedProposals.reduce((sum, p) => sum + p.amount, 0);
  const avgScore = totalRejected > 0
    ? Math.round(rejectedProposals.reduce((sum, p) => sum + p.aiScore, 0) / totalRejected)
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header title="Rejected Proposals" userName={userName} />
        <div className="p-6 flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-accent"></div>
            <p className="text-foreground-secondary">Loading rejected proposals...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header
        title="Rejected Proposals"
        subtitle={`${totalRejected} proposals rejected`}
        userName={userName}
      />

      <div className="p-6 space-y-6">
        {/* Sample data warning */}
        {usingSampleData && (
          <div className="mb-2">
            <DemoBanner variant="banner" />
            <p className="text-sm text-foreground-secondary mt-2">
              No rejected proposals found. Showing sample data for demonstration.
            </p>
          </div>
        )}

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card padding="md">
            <p className="text-sm text-foreground-secondary">Total Rejected</p>
            <p className="text-2xl font-bold text-danger mt-1">{totalRejected}</p>
          </Card>
          <Card padding="md">
            <p className="text-sm text-foreground-secondary">Total Value Declined</p>
            <p className="text-2xl font-bold text-foreground mt-1">
              {formatCurrency(totalValue)}
            </p>
          </Card>
          <Card padding="md">
            <p className="text-sm text-foreground-secondary">Avg AI Score</p>
            <p className="text-2xl font-bold text-danger mt-1">
              {avgScore || "N/A"}
            </p>
          </Card>
        </div>

        {/* Table */}
        <Card padding="lg">
          <CardHeader
            title="Rejected Proposals"
            action={
              <Button variant="ghost" size="sm" icon="download">
                Export
              </Button>
            }
          />
          {rejectedProposals.length > 0 ? (
            <DataTable
              columns={columns}
              data={rejectedProposals}
              getRowKey={(row) => row.id}
              ariaLabel="Rejected proposals table"
            />
          ) : (
            <div className="py-12 text-center">
              <span className="material-symbols-outlined text-[48px] text-foreground-muted mb-4">
                check_circle
              </span>
              <p className="text-foreground-secondary">
                No proposals have been rejected yet.
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
