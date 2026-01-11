"use client";

import { useState, useEffect, useCallback } from "react";
import { Header } from "@/components/layout";
import { Card, CardHeader, Button, Badge, DemoBanner, ConfirmDialog } from "@/components/ui";
import { RiskSummary } from "@/components/data-display";
import { AIScoreBadge, TokenizationReadinessCard, ProjectedCAGRCard } from "@/components/ai";
import { ROIProjectionChart } from "@/components/charts";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui";
import { proposalApi } from "@/services";
import { mockProposalQueue, mockProposalDetail, mockAIAnalysis, mockRiskFactors } from "@/data";
import { formatCurrency, formatDate, truncateAddress, cn } from "@/lib/utils";
import type { ProposalWithDetails, ProposalPriority } from "@/types/database";

interface ProposalQueueItem {
  id: string;
  name: string;
  sector: string;
  stage: string;
  score: number;
  priority: ProposalPriority;
  tokenStandard?: string;
  requestedAmount: number;
  submittedAt: string;
}

export default function CommitteeReviewPage() {
  const { profile } = useAuth();
  const { success, error: showError } = useToast();

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [proposals, setProposals] = useState<ProposalWithDetails[]>([]);
  const [selectedProposalId, setSelectedProposalId] = useState<string | null>(null);
  const [selectedProposal, setSelectedProposal] = useState<ProposalWithDetails | null>(null);
  const [usingSampleData, setUsingSampleData] = useState(false);

  // Confirmation dialog state
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    type: "approve" | "reject" | null;
  }>({ open: false, type: null });

  // Transform database proposal to queue item format
  const toQueueItem = (p: ProposalWithDetails): ProposalQueueItem => ({
    id: p.id,
    name: p.investment?.name || "Unknown",
    sector: p.investment?.sector || "Unknown",
    stage: p.investment?.investment_type || "equity",
    score: p.ai_score_overall || 0,
    priority: p.priority,
    tokenStandard: p.investment?.token_standard || undefined,
    requestedAmount: p.investment?.target_amount || 0,
    submittedAt: p.submitted_at,
  });

  // Fetch proposals from database
  const fetchProposals = useCallback(async () => {
    setLoading(true);
    try {
      const result = await proposalApi.getProposals();

      if (result.success && result.data && result.data.length > 0) {
        // Filter to show pending_review and under_review
        const reviewableProposals = result.data.filter(
          p => p.status === "pending_review" || p.status === "under_review"
        );

        if (reviewableProposals.length > 0) {
          setProposals(reviewableProposals);
          setUsingSampleData(false);
          setSelectedProposalId(reviewableProposals[0].id);
          setSelectedProposal(reviewableProposals[0]);
        } else {
          // No reviewable proposals, use sample data
          setUsingSampleData(true);
          setProposals([]);
        }
      } else {
        // No data from database, use sample data
        setUsingSampleData(true);
        setProposals([]);
      }
    } catch (err) {
      console.error("Failed to fetch proposals:", err);
      setUsingSampleData(true);
      setProposals([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch full proposal details when selected
  const fetchProposalDetail = useCallback(async (proposalId: string) => {
    if (usingSampleData) return;

    const result = await proposalApi.getProposalById(proposalId);
    if (result.success && result.data) {
      setSelectedProposal(result.data);
    }
  }, [usingSampleData]);

  useEffect(() => {
    fetchProposals();
  }, [fetchProposals]);

  useEffect(() => {
    if (selectedProposalId && !usingSampleData) {
      fetchProposalDetail(selectedProposalId);
    }
  }, [selectedProposalId, usingSampleData, fetchProposalDetail]);

  // Open confirmation dialog for approve/reject
  const openConfirmDialog = (type: "approve" | "reject") => {
    if (usingSampleData || !selectedProposalId) {
      showError("Demo Mode", "Actions are disabled in demo mode");
      return;
    }
    setConfirmDialog({ open: true, type });
  };

  // Handle confirmed action
  const handleConfirmedAction = async () => {
    if (!confirmDialog.type || !selectedProposalId) return;

    const actionType = confirmDialog.type;
    setActionLoading(actionType);
    setConfirmDialog({ open: false, type: null });

    try {
      const result = await proposalApi.vote(selectedProposalId, actionType);
      if (result.success) {
        success(
          "Vote Recorded",
          actionType === "approve"
            ? "Your approval vote has been recorded"
            : "Your rejection vote has been recorded"
        );
        await fetchProposals();
      } else {
        showError("Vote Failed", result.error?.message || "Failed to record vote");
      }
    } catch {
      showError("Error", "An unexpected error occurred");
    } finally {
      setActionLoading(null);
    }
  };

  // Legacy handlers that now use confirmation dialog
  const handleApprove = () => openConfirmDialog("approve");
  const handleReject = () => openConfirmDialog("reject");

  // Handle request info action
  const handleRequestInfo = async () => {
    if (usingSampleData || !selectedProposalId) {
      showError("Demo Mode", "Actions are disabled in demo mode");
      return;
    }

    setActionLoading("info");
    try {
      const result = await proposalApi.updateStatus(selectedProposalId, "revision_requested");
      if (result.success) {
        success("Info Requested", "Additional information has been requested from the submitter");
        await fetchProposals();
      } else {
        showError("Request Failed", result.error?.message || "Failed to request information");
      }
    } catch (err) {
      showError("Error", "An unexpected error occurred");
    } finally {
      setActionLoading(null);
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
      case "urgent":
        return <Badge variant="danger" size="sm">High Priority</Badge>;
      case "medium":
        return <Badge variant="warning" size="sm">Medium</Badge>;
      case "low":
        return <Badge variant="default" size="sm">Low</Badge>;
      default:
        return null;
    }
  };

  const userName = profile ? `${profile.first_name} ${profile.last_name}` : "Committee Member";

  // Get queue items (either from real data or mock)
  const queueItems: ProposalQueueItem[] = usingSampleData
    ? mockProposalQueue
    : proposals.map(toQueueItem);

  // Get current selected queue item for highlighting
  const selectedQueueItemId = usingSampleData ? mockProposalQueue[0].id : selectedProposalId;

  // Build analysis-like object from real data
  const realAnalysis = !usingSampleData && selectedProposal ? {
    summary: `Investment opportunity "${selectedProposal.investment?.name}" is under committee review. AI score: ${selectedProposal.ai_score_overall || "N/A"}.`,
    strengths: [
      `Target amount: ${formatCurrency(selectedProposal.investment?.target_amount || 0)}`,
      `Expected ROI: ${selectedProposal.investment?.expected_roi || "N/A"}%`,
      selectedProposal.investment?.smart_contract_enabled ? "Smart contract enabled" : "Traditional investment structure",
    ],
    concerns: [
      `Risk level: ${selectedProposal.investment?.risk_level || "Not assessed"}`,
    ],
    tokenizationReadiness: {
      status: selectedProposal.investment?.smart_contract_enabled ? "high" : "low",
      standard: selectedProposal.investment?.token_standard || "N/A",
    },
    projectedCAGR: {
      value: selectedProposal.investment?.expected_roi || 0,
      years: 5,
      signal: (selectedProposal.ai_score_overall || 0) >= 80 ? "strong_buy" :
              (selectedProposal.ai_score_overall || 0) >= 60 ? "buy" : "hold",
    },
    roiProjection: {
      chartData: [
        { year: "Y1", traditional: 3.2, projected: (selectedProposal.investment?.expected_roi || 8) * 0.4 },
        { year: "Y2", traditional: 4.1, projected: (selectedProposal.investment?.expected_roi || 8) * 0.6 },
        { year: "Y3", traditional: 4.8, projected: (selectedProposal.investment?.expected_roi || 8) * 0.8 },
        { year: "Y4", traditional: 5.2, projected: (selectedProposal.investment?.expected_roi || 8) * 0.95 },
        { year: "Y5", traditional: 5.5, projected: selectedProposal.investment?.expected_roi || 8 },
      ],
    },
  } : null;

  const displayAnalysis = usingSampleData ? mockAIAnalysis : realAnalysis;
  const riskFactors = usingSampleData ? mockRiskFactors : [];

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen">
        <Header title="Investment Committee" userName={userName} />
        <div className="p-6 flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-accent"></div>
            <p className="text-foreground-secondary">Loading proposals...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header
        title="Investment Committee"
        subtitle={`${formatDate(new Date().toISOString(), "long")} • ${queueItems.length} Pending Decisions`}
        userName={userName}
      />

      <div className="p-6">
        {/* Sample data warning */}
        {usingSampleData && (
          <div className="mb-6">
            <DemoBanner variant="banner" />
            <p className="text-sm text-foreground-secondary mt-2">
              No proposals pending review. Showing sample data for demonstration.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Proposal Queue */}
          <div className="space-y-4">
            <Card padding="sm">
              <CardHeader
                title="Review Queue"
                action={
                  <Button variant="ghost" size="sm" icon="sort">
                    Sort
                  </Button>
                }
              />
              <div className="space-y-2 mt-2" role="listbox" aria-label="Proposal queue">
                {queueItems.map((item) => (
                  <div
                    key={item.id}
                    role="option"
                    aria-selected={selectedQueueItemId === item.id}
                    tabIndex={0}
                    onClick={() => {
                      if (!usingSampleData) {
                        setSelectedProposalId(item.id);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        if (!usingSampleData) {
                          setSelectedProposalId(item.id);
                        }
                      }
                    }}
                    className={cn(
                      "p-4 rounded-lg cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-accent focus:ring-inset",
                      selectedQueueItemId === item.id
                        ? "bg-accent/10 border border-accent/30"
                        : "bg-background-tertiary hover:bg-background-tertiary/80"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-foreground truncate">
                            {item.name}
                          </h4>
                          {item.tokenStandard && (
                            <Badge variant="info" size="sm">
                              {item.tokenStandard}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-foreground-secondary">
                          {item.sector} • {item.stage}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <div className={cn(
                          "text-lg font-bold",
                          item.score >= 80 ? "text-success" :
                          item.score >= 60 ? "text-accent" :
                          item.score >= 40 ? "text-warning" : "text-danger"
                        )}>
                          {item.score}
                        </div>
                        {getPriorityBadge(item.priority)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Right Column - Proposal Detail */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <Card padding="lg">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-xl font-display font-bold text-foreground">
                      {usingSampleData
                        ? mockProposalDetail.investment.name
                        : selectedProposal?.investment?.name || "Select a proposal"}
                    </h2>
                    {(usingSampleData ? mockProposalDetail.tokenStandard : selectedProposal?.investment?.token_standard) && (
                      <Badge variant="info">
                        {usingSampleData ? mockProposalDetail.tokenStandard : selectedProposal?.investment?.token_standard}
                      </Badge>
                    )}
                    <Badge variant="warning" dot>Under Review</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-foreground-secondary">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px]">tag</span>
                      {truncateAddress(
                        usingSampleData
                          ? (mockProposalDetail.transactionHash || "")
                          : (selectedProposal?.transaction_hash || ""),
                        6
                      )}
                      <DemoBanner variant="inline" className="ml-1" />
                    </span>
                    <span>•</span>
                    <span>Immutable Record</span>
                    <span>•</span>
                    <span>Timestamped {formatDate(
                      usingSampleData
                        ? mockProposalDetail.submittedAt
                        : selectedProposal?.submitted_at || new Date().toISOString()
                    )}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-foreground-secondary">Requested</p>
                  <p className="text-xl font-bold text-foreground">
                    {formatCurrency(
                      usingSampleData
                        ? mockProposalDetail.investment.targetAmount
                        : selectedProposal?.investment?.target_amount || 0
                    )}
                  </p>
                </div>
              </div>
            </Card>

            {/* AI Analysis Cards */}
            <div className="grid grid-cols-3 gap-4">
              <Card padding="md" className="flex flex-col items-center justify-center">
                <AIScoreBadge
                  score={usingSampleData
                    ? mockProposalDetail.aiScore.overall
                    : selectedProposal?.ai_score_overall || 0}
                  size="md"
                  benchmark={usingSampleData ? mockProposalDetail.aiScore.benchmarkComparison : 0}
                />
              </Card>
              <TokenizationReadinessCard
                status={displayAnalysis?.tokenizationReadiness?.status as "high" | "medium" | "low" || "low"}
                standard={displayAnalysis?.tokenizationReadiness?.standard || "N/A"}
              />
              <ProjectedCAGRCard
                value={displayAnalysis?.projectedCAGR?.value || 0}
                years={displayAnalysis?.projectedCAGR?.years || 5}
                signal={displayAnalysis?.projectedCAGR?.signal as "strong_buy" | "buy" | "hold" | "sell" || "hold"}
              />
            </div>

            {/* Risk Analysis */}
            <Card padding="lg">
              <RiskSummary factors={riskFactors.length > 0 ? riskFactors : [
                { id: "1", category: "Risk Assessment", description: "Full risk analysis available in documentation", severity: "moderate" as const }
              ]} />
            </Card>

            {/* ROI Projection */}
            <Card padding="lg">
              <CardHeader
                title="Projected Impact (ROI)"
                description="5-year comparison vs traditional investment"
              />
              <ROIProjectionChart
                data={displayAnalysis?.roiProjection?.chartData || []}
                height={220}
              />
            </Card>

            {/* AI Executive Summary */}
            <Card padding="lg">
              <CardHeader title="AI Executive Summary" />
              <p className="text-foreground-secondary leading-relaxed">
                {displayAnalysis?.summary || "Analysis pending..."}
              </p>

              <div className="grid grid-cols-2 gap-6 mt-6">
                <div>
                  <h4 className="text-sm font-medium text-success mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">check_circle</span>
                    Strengths
                  </h4>
                  <ul className="space-y-2">
                    {(displayAnalysis?.strengths || []).slice(0, 3).map((strength, i) => (
                      <li key={i} className="text-sm text-foreground-secondary flex items-start gap-2">
                        <span className="text-success mt-1">•</span>
                        {strength}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-warning mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">warning</span>
                    Concerns
                  </h4>
                  <ul className="space-y-2">
                    {(displayAnalysis?.concerns || []).slice(0, 3).map((concern, i) => (
                      <li key={i} className="text-sm text-foreground-secondary flex items-start gap-2">
                        <span className="text-warning mt-1">•</span>
                        {concern}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Card>

            {/* Committee Status & Actions */}
            <Card padding="lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {!usingSampleData && selectedProposal?.votes && selectedProposal.votes.length > 0 ? (
                    <>
                      <div className="flex -space-x-2">
                        {selectedProposal.votes.slice(0, 5).map((vote, i) => (
                          <div
                            key={i}
                            className={cn(
                              "w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium border-2 border-background-secondary",
                              vote.vote === "approve" ? "bg-success text-white" :
                              vote.vote === "reject" ? "bg-danger text-white" :
                              "bg-background-tertiary text-foreground-muted"
                            )}
                            title={`Vote: ${vote.vote}`}
                          >
                            {vote.vote === "approve" ? "✓" : vote.vote === "reject" ? "✗" : "−"}
                          </div>
                        ))}
                      </div>
                      <span className="text-sm text-foreground-secondary">
                        {selectedProposal.votes.filter(v => v.vote === "approve").length} Approvals, {" "}
                        {selectedProposal.votes.filter(v => v.vote === "reject").length} Rejections
                      </span>
                    </>
                  ) : usingSampleData && mockProposalDetail.reviewers ? (
                    <>
                      <div className="flex -space-x-2">
                        {mockProposalDetail.reviewers.slice(0, 5).map((reviewer, i) => (
                          <div
                            key={i}
                            className={cn(
                              "w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium border-2 border-background-secondary",
                              reviewer.status === "reviewed" ? "bg-success text-white" : "bg-background-tertiary text-foreground-muted"
                            )}
                          >
                            {reviewer.user.firstName[0]}{reviewer.user.lastName[0]}
                          </div>
                        ))}
                      </div>
                      <span className="text-sm text-foreground-secondary">
                        {mockProposalDetail.reviewers.filter(r => r.status === "reviewed").length}/{mockProposalDetail.reviewers.length} Committee Members Reviewed
                      </span>
                    </>
                  ) : (
                    <span className="text-sm text-foreground-secondary">No votes yet</span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    variant="secondary"
                    icon="info"
                    onClick={handleRequestInfo}
                    disabled={actionLoading !== null}
                  >
                    {actionLoading === "info" ? "Requesting..." : "Request Info"}
                  </Button>
                  <Button
                    variant="danger"
                    icon="close"
                    onClick={handleReject}
                    disabled={actionLoading !== null}
                  >
                    {actionLoading === "reject" ? "Rejecting..." : "Reject"}
                  </Button>
                  <Button
                    variant="primary"
                    icon="check"
                    onClick={handleApprove}
                    disabled={actionLoading !== null}
                  >
                    {actionLoading === "approve" ? "Approving..." : "Approve"}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={confirmDialog.open}
        onClose={() => setConfirmDialog({ open: false, type: null })}
        onConfirm={handleConfirmedAction}
        title={
          confirmDialog.type === "approve"
            ? "Approve this proposal?"
            : "Reject this proposal?"
        }
        description={
          confirmDialog.type === "approve"
            ? `You are about to vote to approve "${selectedProposal?.investment?.name || "this proposal"}". This action will be recorded on the blockchain and cannot be undone.`
            : `You are about to vote to reject "${selectedProposal?.investment?.name || "this proposal"}". This action will be recorded on the blockchain and cannot be undone.`
        }
        confirmLabel={confirmDialog.type === "approve" ? "Approve" : "Reject"}
        cancelLabel="Cancel"
        variant={confirmDialog.type === "reject" ? "danger" : "default"}
        loading={actionLoading !== null}
      />
    </div>
  );
}
