"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, Button } from "@/components/ui";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/AuthProvider";
import { proposalApi } from "@/services";
import type { ProposalWithDetails } from "@/types/database";

// Process stages
type ProcessStage = "ai_analysis" | "committee_review" | "tokenization";
type AssetStatus = "in_progress" | "approved" | "action_required" | "rejected";

interface TrackedAsset {
  id: string;
  assetId: string;
  name: string;
  currentStage: ProcessStage;
  status: AssetStatus;
  submittedAt: string;
  aiScore: number | null;
  progressStages: {
    aiAnalysis: "completed" | "in_progress" | "pending";
    review: "completed" | "in_progress" | "pending";
    mint: "completed" | "in_progress" | "pending";
  };
}

// Sample data as fallback
const SAMPLE_TRACKED_ASSETS: TrackedAsset[] = [
  {
    id: "1",
    assetId: "SG-2026-X9",
    name: "Solaris Green Energy Bond",
    currentStage: "committee_review",
    status: "in_progress",
    submittedAt: new Date().toISOString(),
    aiScore: 85,
    progressStages: {
      aiAnalysis: "completed",
      review: "in_progress",
      mint: "pending",
    },
  },
  {
    id: "2",
    assetId: "NT-2026-B4",
    name: "Neo-Tokyo REIT",
    currentStage: "tokenization",
    status: "approved",
    submittedAt: new Date().toISOString(),
    aiScore: 92,
    progressStages: {
      aiAnalysis: "completed",
      review: "completed",
      mint: "in_progress",
    },
  },
  {
    id: "3",
    assetId: "AV-2026-K2",
    name: "AgriTech Venture Fund",
    currentStage: "ai_analysis",
    status: "action_required",
    submittedAt: new Date().toISOString(),
    aiScore: 67,
    progressStages: {
      aiAnalysis: "in_progress",
      review: "pending",
      mint: "pending",
    },
  },
];

// Map proposal status to traceability stages
function mapProposalToTrackedAsset(proposal: ProposalWithDetails): TrackedAsset {
  const status = proposal.status;
  const investmentName = proposal.investment?.name || "Unknown";
  const investmentId = proposal.investment_id;

  // Determine process stage and progress based on proposal status
  let currentStage: ProcessStage;
  let assetStatus: AssetStatus;
  let progressStages: TrackedAsset["progressStages"];

  switch (status) {
    case "pending_review":
      // AI analysis done (score generated), waiting for committee
      currentStage = "committee_review";
      assetStatus = "in_progress";
      progressStages = {
        aiAnalysis: "completed",
        review: "in_progress",
        mint: "pending",
      };
      break;
    case "under_review":
      currentStage = "committee_review";
      assetStatus = "in_progress";
      progressStages = {
        aiAnalysis: "completed",
        review: "in_progress",
        mint: "pending",
      };
      break;
    case "approved":
      currentStage = "tokenization";
      assetStatus = "approved";
      progressStages = {
        aiAnalysis: "completed",
        review: "completed",
        mint: "in_progress",
      };
      break;
    case "rejected":
      currentStage = "committee_review";
      assetStatus = "rejected";
      progressStages = {
        aiAnalysis: "completed",
        review: "completed",
        mint: "pending",
      };
      break;
    case "revision_requested":
      currentStage = "committee_review";
      assetStatus = "action_required";
      progressStages = {
        aiAnalysis: "completed",
        review: "in_progress",
        mint: "pending",
      };
      break;
    default:
      currentStage = "ai_analysis";
      assetStatus = "in_progress";
      progressStages = {
        aiAnalysis: "in_progress",
        review: "pending",
        mint: "pending",
      };
  }

  // Generate a short asset ID from the UUID
  const shortId = investmentId.substring(0, 8).toUpperCase();

  return {
    id: proposal.id,
    assetId: shortId,
    name: investmentName,
    currentStage,
    status: assetStatus,
    submittedAt: proposal.submitted_at,
    aiScore: proposal.ai_score_overall,
    progressStages,
  };
}

// Stage configuration
const STAGE_CONFIG: Record<ProcessStage, { label: string; icon: string }> = {
  ai_analysis: { label: "AI Analysis", icon: "auto_awesome" },
  committee_review: { label: "Committee Review", icon: "groups" },
  tokenization: { label: "Tokenization", icon: "token" },
};

// Status configuration
const STATUS_CONFIG: Record<AssetStatus, { label: string; variant: string }> = {
  in_progress: { label: "IN PROGRESS", variant: "bg-accent/20 text-accent border-accent/30" },
  approved: { label: "APPROVED", variant: "bg-success/20 text-success border-success/30" },
  action_required: { label: "ACTION REQUIRED", variant: "bg-warning/20 text-warning border-warning/30" },
  rejected: { label: "REJECTED", variant: "bg-danger/20 text-danger border-danger/30" },
};

export default function TraceabilityPage() {
  const { profile } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [assets, setAssets] = useState<TrackedAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingSampleData, setUsingSampleData] = useState(false);

  const fetchProposals = useCallback(async () => {
    setLoading(true);
    try {
      const result = await proposalApi.getProposals();

      if (result.success && result.data && result.data.length > 0) {
        const trackedAssets = result.data.map(mapProposalToTrackedAsset);
        setAssets(trackedAssets);
        setUsingSampleData(false);
      } else {
        // No data from database, use sample data
        setAssets(SAMPLE_TRACKED_ASSETS);
        setUsingSampleData(true);
      }
    } catch (err) {
      console.error("Failed to fetch proposals for traceability:", err);
      setAssets(SAMPLE_TRACKED_ASSETS);
      setUsingSampleData(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProposals();
  }, [fetchProposals]);

  const filteredAssets = assets.filter(
    (asset) =>
      asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.assetId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const userName = profile ? `${profile.first_name} ${profile.last_name}` : "Alex Sterling";

  return (
    <div className="min-h-screen bg-background">
      {/* Top Header Bar */}
      <div className="border-b border-border-light bg-background-secondary">
        <div className="px-6 py-4 flex items-center justify-between">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm">
            <span className="text-foreground-muted">ASSETS</span>
            <span className="text-foreground-muted">/</span>
            <span className="text-foreground">TRACEABILITY</span>
          </div>

          {/* Search and Actions */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted text-[18px]">
                search
              </span>
              <input
                type="text"
                placeholder="Search proposals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 w-64 rounded-lg bg-background-tertiary border border-border-light text-foreground placeholder:text-foreground-muted focus:outline-none focus:border-accent text-sm"
              />
            </div>
            <button className="p-2 rounded-lg hover:bg-background-tertiary transition-colors">
              <span className="material-symbols-outlined text-foreground-muted">notifications</span>
            </button>
            <button className="p-2 rounded-lg hover:bg-background-tertiary transition-colors">
              <span className="material-symbols-outlined text-foreground-muted">help</span>
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Page Title */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">Traceability Engine</h1>
          <p className="text-foreground-secondary mt-1 max-w-3xl">
            Real-time monitoring of the end-to-end evaluation and blockchain tokenization lifecycle. Each step is
            cryptographically verified for full audit transparency.
          </p>
        </div>

        {/* Sample data notice */}
        {usingSampleData && (
          <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-warning/10 border border-warning/20">
            <span className="material-symbols-outlined text-warning text-[20px]">info</span>
            <p className="text-sm text-foreground-secondary">
              Showing sample data. Submit an investment via <strong>Initiate Evaluation</strong> to see real tracking data.
            </p>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-4">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-accent"></div>
              <p className="text-foreground-secondary">Loading traceability data...</p>
            </div>
          </div>
        )}

        {/* Process Tracking Section */}
        {!loading && (
          <Card padding="lg">
            {/* Section Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-accent">view_list</span>
                <h2 className="text-lg font-semibold text-foreground">Process Tracking</h2>
                <span className="text-sm text-foreground-muted ml-2">({filteredAssets.length} assets)</span>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="secondary" size="sm" icon="refresh" onClick={fetchProposals}>
                  Refresh
                </Button>
                <Button variant="secondary" size="sm" icon="tune">
                  Filter
                </Button>
                <Button variant="secondary" size="sm" icon="download">
                  Export
                </Button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border-light">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-foreground-muted uppercase tracking-wide">
                      Asset Name
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-foreground-muted uppercase tracking-wide">
                      Current Stage
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-foreground-muted uppercase tracking-wide">
                      Progress Journey
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-foreground-muted uppercase tracking-wide">
                      AI Score
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-foreground-muted uppercase tracking-wide">
                      Status
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-foreground-muted uppercase tracking-wide">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAssets.map((asset) => (
                    <tr key={asset.id} className="border-b border-border-light/50 hover:bg-background-tertiary/50">
                      {/* Asset Name */}
                      <td className="py-4 px-4">
                        <div>
                          <p className="font-medium text-foreground">{asset.name}</p>
                          <p className="text-xs text-foreground-muted mt-0.5">ID: {asset.assetId}</p>
                        </div>
                      </td>

                      {/* Current Stage */}
                      <td className="py-4 px-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background-tertiary border border-border-light">
                          <span className="material-symbols-outlined text-[16px] text-foreground-secondary">
                            {STAGE_CONFIG[asset.currentStage].icon}
                          </span>
                          <span className="text-sm text-foreground">{STAGE_CONFIG[asset.currentStage].label}</span>
                        </div>
                      </td>

                      {/* Progress Journey */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-1">
                          {/* AI Analysis */}
                          <div className="flex flex-col items-center">
                            <div
                              className={cn(
                                "h-1.5 w-16 rounded-full",
                                asset.progressStages.aiAnalysis === "completed"
                                  ? "bg-accent"
                                  : asset.progressStages.aiAnalysis === "in_progress"
                                  ? "bg-warning"
                                  : "bg-background-tertiary"
                              )}
                            />
                            <span className="text-[10px] text-foreground-muted mt-1">AI Analysis</span>
                          </div>

                          {/* Review */}
                          <div className="flex flex-col items-center">
                            <div
                              className={cn(
                                "h-1.5 w-16 rounded-full",
                                asset.progressStages.review === "completed"
                                  ? "bg-accent"
                                  : asset.progressStages.review === "in_progress"
                                  ? "bg-warning"
                                  : "bg-background-tertiary"
                              )}
                            />
                            <span className="text-[10px] text-foreground-muted mt-1">Review</span>
                          </div>

                          {/* Mint */}
                          <div className="flex flex-col items-center">
                            <div
                              className={cn(
                                "h-1.5 w-16 rounded-full",
                                asset.progressStages.mint === "completed"
                                  ? "bg-accent"
                                  : asset.progressStages.mint === "in_progress"
                                  ? "bg-warning"
                                  : "bg-background-tertiary"
                              )}
                            />
                            <span className="text-[10px] text-foreground-muted mt-1">Mint</span>
                          </div>
                        </div>
                      </td>

                      {/* AI Score */}
                      <td className="py-4 px-4">
                        {asset.aiScore != null ? (
                          <span
                            className={cn(
                              "text-sm font-bold",
                              asset.aiScore >= 80 ? "text-success" :
                              asset.aiScore >= 60 ? "text-accent" :
                              asset.aiScore >= 40 ? "text-warning" : "text-danger"
                            )}
                          >
                            {asset.aiScore}
                          </span>
                        ) : (
                          <span className="text-sm text-foreground-muted">--</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4">
                        <span
                          className={cn(
                            "inline-flex px-3 py-1 rounded text-xs font-semibold border",
                            STATUS_CONFIG[asset.status].variant
                          )}
                        >
                          {STATUS_CONFIG[asset.status].label}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4">
                        <button className="inline-flex items-center gap-1 text-accent hover:text-accent/80 transition-colors text-sm font-medium">
                          Audit Trail
                          <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredAssets.length === 0 && !loading && (
                <div className="py-12 text-center">
                  <p className="text-foreground-muted">No assets found matching your search.</p>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Cryptographic Verification Footer */}
        <Card padding="md" className="bg-background-tertiary/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-accent text-[24px]">verified_user</span>
              <div>
                <p className="font-medium text-foreground">Cryptographic Verification Active</p>
                <p className="text-sm text-foreground-muted">
                  All process state changes are hashed and recorded on the Private Hyperledger Fabric. Node: [AS-ETH-01]
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <span className="text-sm font-medium text-success">NETWORK STABLE</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
