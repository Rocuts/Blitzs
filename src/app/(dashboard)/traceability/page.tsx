"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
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
  investmentId: string;
  name: string;
  currentStage: ProcessStage;
  status: AssetStatus;
  submittedAt: string;
  aiScore: number | null;
  submittedBy: string | null;
  progressStages: {
    aiAnalysis: "completed" | "in_progress" | "pending";
    review: "completed" | "in_progress" | "pending";
    mint: "completed" | "in_progress" | "pending";
  };
}

// Sample data as fallback
function buildSampleAssets(): TrackedAsset[] {
  return [
    {
      id: "1",
      assetId: "SG-2026-X9",
      investmentId: "sample-1",
      name: "Solaris Green Energy Bond",
      currentStage: "committee_review",
      status: "in_progress",
      submittedAt: new Date().toISOString(),
      aiScore: 85,
      submittedBy: null,
      progressStages: { aiAnalysis: "completed", review: "in_progress", mint: "pending" },
    },
    {
      id: "2",
      assetId: "NT-2026-B4",
      investmentId: "sample-2",
      name: "Neo-Tokyo REIT",
      currentStage: "tokenization",
      status: "approved",
      submittedAt: new Date().toISOString(),
      aiScore: 92,
      submittedBy: null,
      progressStages: { aiAnalysis: "completed", review: "completed", mint: "in_progress" },
    },
    {
      id: "3",
      assetId: "AV-2026-K2",
      investmentId: "sample-3",
      name: "AgriTech Venture Fund",
      currentStage: "ai_analysis",
      status: "action_required",
      submittedAt: new Date().toISOString(),
      aiScore: 67,
      submittedBy: null,
      progressStages: { aiAnalysis: "in_progress", review: "pending", mint: "pending" },
    },
  ];
}

// Map proposal status to traceability stages
function mapProposalToTrackedAsset(proposal: ProposalWithDetails): TrackedAsset {
  const status = proposal.status;
  const investmentName = proposal.investment?.name || "Unknown";
  const investmentId = proposal.investment_id;

  let currentStage: ProcessStage;
  let assetStatus: AssetStatus;
  let progressStages: TrackedAsset["progressStages"];

  switch (status) {
    case "pending_review":
      currentStage = "committee_review";
      assetStatus = "in_progress";
      progressStages = { aiAnalysis: "completed", review: "in_progress", mint: "pending" };
      break;
    case "under_review":
      currentStage = "committee_review";
      assetStatus = "in_progress";
      progressStages = { aiAnalysis: "completed", review: "in_progress", mint: "pending" };
      break;
    case "approved":
      currentStage = "tokenization";
      assetStatus = "approved";
      progressStages = { aiAnalysis: "completed", review: "completed", mint: "in_progress" };
      break;
    case "rejected":
      currentStage = "committee_review";
      assetStatus = "rejected";
      progressStages = { aiAnalysis: "completed", review: "completed", mint: "pending" };
      break;
    case "revision_requested":
      currentStage = "committee_review";
      assetStatus = "action_required";
      progressStages = { aiAnalysis: "completed", review: "in_progress", mint: "pending" };
      break;
    default:
      currentStage = "ai_analysis";
      assetStatus = "in_progress";
      progressStages = { aiAnalysis: "in_progress", review: "pending", mint: "pending" };
  }

  const shortId = investmentId.substring(0, 8).toUpperCase();

  return {
    id: proposal.id,
    assetId: shortId,
    investmentId,
    name: investmentName,
    currentStage,
    status: assetStatus,
    submittedAt: proposal.submitted_at,
    aiScore: proposal.ai_score_overall,
    submittedBy: proposal.submitted_by,
    progressStages,
  };
}

export default function TraceabilityPage() {
  const { profile } = useAuth();
  const t = useTranslations("traceability");
  const tCommon = useTranslations("common");
  const searchParams = useSearchParams();
  const highlightId = searchParams.get("highlight");

  const [searchQuery, setSearchQuery] = useState("");
  const [assets, setAssets] = useState<TrackedAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingSampleData, setUsingSampleData] = useState(false);

  const fetchProposals = useCallback(async () => {
    setLoading(true);
    try {
      const result = await proposalApi.getProposals();

      if (result.success && result.data && result.data.length > 0) {
        let trackedAssets = result.data.map(mapProposalToTrackedAsset);

        // For asset_manager role, only show their own proposals
        if (profile?.role === "asset_manager" && profile?.id) {
          trackedAssets = trackedAssets.filter(
            (asset) => asset.submittedBy === profile.id
          );
        }

        if (trackedAssets.length > 0) {
          setAssets(trackedAssets);
          setUsingSampleData(false);
        } else {
          setAssets(buildSampleAssets());
          setUsingSampleData(true);
        }
      } else {
        setAssets(buildSampleAssets());
        setUsingSampleData(true);
      }
    } catch (err) {
      console.error("Failed to fetch proposals for traceability:", err);
      setAssets(buildSampleAssets());
      setUsingSampleData(true);
    } finally {
      setLoading(false);
    }
  }, [profile?.role, profile?.id]);

  useEffect(() => {
    fetchProposals();
  }, [fetchProposals]);

  // Auto-scroll to highlighted row after data loads
  useEffect(() => {
    if (!loading && highlightId) {
      const row = document.getElementById(`asset-row-${highlightId}`);
      if (row) {
        row.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, [loading, highlightId]);

  const filteredAssets = assets.filter(
    (asset) =>
      asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.assetId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Stage labels via i18n
  const stageLabels: Record<ProcessStage, { label: string; icon: string }> = {
    ai_analysis: { label: t("stageAiAnalysis"), icon: "auto_awesome" },
    committee_review: { label: t("stageCommitteeReview"), icon: "groups" },
    tokenization: { label: t("stageTokenization"), icon: "token" },
  };

  const statusLabels: Record<AssetStatus, { label: string; variant: string }> = {
    in_progress: { label: t("inProgress"), variant: "bg-accent/20 text-accent border-accent/30" },
    approved: { label: t("approved"), variant: "bg-success/20 text-success border-success/30" },
    action_required: { label: t("actionRequired"), variant: "bg-warning/20 text-warning border-warning/30" },
    rejected: { label: t("rejected"), variant: "bg-danger/20 text-danger border-danger/30" },
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top Header Bar */}
      <div className="border-b border-border-light bg-background-secondary">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-foreground-muted">{t("breadcrumbAssets")}</span>
            <span className="text-foreground-muted">/</span>
            <span className="text-foreground">{t("breadcrumbTraceability")}</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted text-[18px]">
                search
              </span>
              <input
                type="text"
                placeholder={t("searchPlaceholder")}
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
          <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>
          <p className="text-foreground-secondary mt-1 max-w-3xl">{t("subtitle")}</p>
        </div>

        {/* Sample data notice */}
        {usingSampleData && (
          <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-warning/10 border border-warning/20">
            <span className="material-symbols-outlined text-warning text-[20px]">info</span>
            <p
              className="text-sm text-foreground-secondary"
              dangerouslySetInnerHTML={{ __html: t("sampleDataNotice") }}
            />
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-4">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-accent"></div>
              <p className="text-foreground-secondary">{t("loading")}</p>
            </div>
          </div>
        )}

        {/* Process Tracking Section */}
        {!loading && (
          <Card padding="lg">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-accent">view_list</span>
                <h2 className="text-lg font-semibold text-foreground">{t("processTracking")}</h2>
                <span className="text-sm text-foreground-muted ml-2">
                  ({t("assetsCount", { count: filteredAssets.length })})
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="secondary" size="sm" icon="refresh" onClick={fetchProposals}>
                  {tCommon("refresh")}
                </Button>
                <Button variant="secondary" size="sm" icon="tune">
                  {tCommon("filter")}
                </Button>
                <Button variant="secondary" size="sm" icon="download">
                  {tCommon("export")}
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border-light">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-foreground-muted uppercase tracking-wide">
                      {t("assetName")}
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-foreground-muted uppercase tracking-wide">
                      {t("currentStage")}
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-foreground-muted uppercase tracking-wide">
                      {t("progressJourney")}
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-foreground-muted uppercase tracking-wide">
                      {t("aiScore")}
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-foreground-muted uppercase tracking-wide">
                      {t("status")}
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-foreground-muted uppercase tracking-wide">
                      {t("actions")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAssets.map((asset) => {
                    const isHighlighted = highlightId === asset.investmentId;
                    return (
                      <tr
                        key={asset.id}
                        id={`asset-row-${asset.investmentId}`}
                        className={cn(
                          "border-b border-border-light/50 transition-all",
                          isHighlighted
                            ? "bg-accent/10 ring-1 ring-accent/30 ring-inset"
                            : "hover:bg-background-tertiary/50"
                        )}
                      >
                        <td className="py-4 px-4">
                          <div>
                            <p className="font-medium text-foreground">{asset.name}</p>
                            <p className="text-xs text-foreground-muted mt-0.5">ID: {asset.assetId}</p>
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background-tertiary border border-border-light">
                            <span className="material-symbols-outlined text-[16px] text-foreground-secondary">
                              {stageLabels[asset.currentStage].icon}
                            </span>
                            <span className="text-sm text-foreground">{stageLabels[asset.currentStage].label}</span>
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          <div className="flex items-center gap-1">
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
                              <span className="text-[10px] text-foreground-muted mt-1">{t("aiAnalysis")}</span>
                            </div>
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
                              <span className="text-[10px] text-foreground-muted mt-1">{t("review")}</span>
                            </div>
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
                              <span className="text-[10px] text-foreground-muted mt-1">{t("mint")}</span>
                            </div>
                          </div>
                        </td>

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

                        <td className="py-4 px-4">
                          <span
                            className={cn(
                              "inline-flex px-3 py-1 rounded text-xs font-semibold border",
                              statusLabels[asset.status].variant
                            )}
                          >
                            {statusLabels[asset.status].label}
                          </span>
                        </td>

                        <td className="py-4 px-4">
                          <button className="inline-flex items-center gap-1 text-accent hover:text-accent/80 transition-colors text-sm font-medium">
                            {t("auditTrail")}
                            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredAssets.length === 0 && !loading && (
                <div className="py-12 text-center">
                  <p className="text-foreground-muted">{t("noAssetsFound")}</p>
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
                <p className="font-medium text-foreground">{t("cryptoVerificationActive")}</p>
                <p className="text-sm text-foreground-muted">{t("cryptoVerificationDesc")}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <span className="text-sm font-medium text-success">{t("networkStable")}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
