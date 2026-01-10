"use client";

import { useState } from "react";
import { Header } from "@/components/layout";
import { Card, CardHeader, Button, Badge } from "@/components/ui";
import { RiskSummary } from "@/components/data-display";
import { AIScoreBadge, TokenizationReadinessCard, ProjectedCAGRCard } from "@/components/ai";
import { ROIProjectionChart } from "@/components/charts";
import { mockProposalQueue, mockProposalDetail, mockAIAnalysis, mockRiskFactors, currentUser } from "@/data";
import { formatCurrency, formatDate, truncateAddress, cn } from "@/lib/utils";

export default function CommitteeReviewPage() {
  const [selectedProposal, setSelectedProposal] = useState(mockProposalQueue[0]);
  const proposal = mockProposalDetail;
  const analysis = mockAIAnalysis;

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return <Badge variant="danger" size="sm">High Priority</Badge>;
      case "medium":
        return <Badge variant="warning" size="sm">Medium</Badge>;
      case "low":
        return <Badge variant="default" size="sm">Low</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen">
      <Header
        title="Investment Committee"
        subtitle={`${formatDate(new Date().toISOString(), "long")} • ${mockProposalQueue.length} Pending Decisions`}
        userName={`${currentUser.firstName} ${currentUser.lastName}`}
      />

      <div className="p-6">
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
              <div className="space-y-2 mt-2">
                {mockProposalQueue.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedProposal(item)}
                    className={cn(
                      "p-4 rounded-lg cursor-pointer transition-all",
                      selectedProposal.id === item.id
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
                      {proposal.investment.name}
                    </h2>
                    <Badge variant="info">{proposal.tokenStandard}</Badge>
                    <Badge variant="warning" dot>Under Review</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-foreground-secondary">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px]">tag</span>
                      {truncateAddress(proposal.transactionHash || "", 6)}
                    </span>
                    <span>•</span>
                    <span>Immutable Record</span>
                    <span>•</span>
                    <span>Timestamped {formatDate(proposal.submittedAt)}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-foreground-secondary">Requested</p>
                  <p className="text-xl font-bold text-foreground">
                    {formatCurrency(proposal.investment.targetAmount)}
                  </p>
                </div>
              </div>
            </Card>

            {/* AI Analysis Cards */}
            <div className="grid grid-cols-3 gap-4">
              <Card padding="md" className="flex flex-col items-center justify-center">
                <AIScoreBadge
                  score={proposal.aiScore.overall}
                  size="md"
                  benchmark={proposal.aiScore.benchmarkComparison}
                />
              </Card>
              <TokenizationReadinessCard
                status={analysis.tokenizationReadiness.status}
                standard={analysis.tokenizationReadiness.standard}
              />
              <ProjectedCAGRCard
                value={analysis.projectedCAGR.value}
                years={analysis.projectedCAGR.years}
                signal={analysis.projectedCAGR.signal}
              />
            </div>

            {/* Risk Analysis */}
            <Card padding="lg">
              <RiskSummary factors={mockRiskFactors} />
            </Card>

            {/* ROI Projection */}
            <Card padding="lg">
              <CardHeader
                title="Projected Impact (ROI)"
                description="5-year comparison vs traditional investment"
              />
              <ROIProjectionChart data={analysis.roiProjection.chartData} height={220} />
            </Card>

            {/* AI Executive Summary */}
            <Card padding="lg">
              <CardHeader title="AI Executive Summary" />
              <p className="text-foreground-secondary leading-relaxed">
                {analysis.summary}
              </p>

              <div className="grid grid-cols-2 gap-6 mt-6">
                <div>
                  <h4 className="text-sm font-medium text-success mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">check_circle</span>
                    Strengths
                  </h4>
                  <ul className="space-y-2">
                    {analysis.strengths.slice(0, 3).map((strength, i) => (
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
                    {analysis.concerns.slice(0, 3).map((concern, i) => (
                      <li key={i} className="text-sm text-foreground-secondary flex items-start gap-2">
                        <span className="text-warning mt-1">•</span>
                        {concern}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Card>

            {/* Committee Status */}
            <Card padding="lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex -space-x-2">
                    {proposal.reviewers.slice(0, 5).map((reviewer, i) => (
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
                    {proposal.reviewers.filter(r => r.status === "reviewed").length}/{proposal.reviewers.length} Committee Members Reviewed
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Button variant="secondary" icon="info">
                    Request Info
                  </Button>
                  <Button variant="danger" icon="close">
                    Reject
                  </Button>
                  <Button variant="primary" icon="check">
                    Approve
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
