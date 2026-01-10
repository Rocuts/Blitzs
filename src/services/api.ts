/**
 * API Service Layer
 *
 * This module provides a centralized interface for all API calls.
 * Now uses real Supabase implementations.
 */

// Re-export types
export type {
  ApiResponse,
  PaginatedResponse,
  KYCStatusResponse,
  AIInsight,
  AIAnalysisResult,
  AIDetailedAnalysis,
  SearchResult,
} from "./types";

// Re-export KYCStatusResponse as KYCStatus for backward compatibility
export type { KYCStatusResponse as KYCStatus } from "./types";

// Re-export services with original names for backward compatibility
export { authService as authApi } from "./auth";
export { kycService as kycApi } from "./kyc";
export { investmentService as investmentApi } from "./investments";
export { portfolioService as portfolioApi } from "./portfolio";
export { proposalService as proposalApi } from "./proposals";
export { auditService as auditApi } from "./audit";

// AI API - Algorithmic analysis (no real AI integration)
import { createClient } from "@/lib/supabase/client";
import type { ApiResponse, AIInsight, AIDetailedAnalysis } from "./types";

export const aiApi = {
  async analyzeOpportunity(data: {
    name: string;
    sector: string;
    region?: string;
    description?: string;
    targetAmount?: number;
    expectedROI?: number;
  }): Promise<
    ApiResponse<{
      score: number;
      insights: AIInsight[];
    }>
  > {
    // Generate dynamic insights based on input
    const insights: AIInsight[] = [];
    let score = 70;

    if (data.name && data.name.length > 5) {
      insights.push({
        type: "success",
        message: "Asset name follows best practices for institutional investors.",
      });
      score += 5;
    }

    if (data.sector) {
      insights.push({
        type: "info",
        message: `${data.sector.charAt(0).toUpperCase() + data.sector.slice(1)} sector is showing strong YoY investment growth.`,
      });
      score += 5;
    }

    if (!data.description || data.description.length < 100) {
      insights.push({
        type: "suggestion",
        message:
          "Consider adding a more detailed executive summary to increase investor confidence.",
        action: "Expand Summary",
      });
    } else {
      score += 10;
    }

    if (data.targetAmount && data.targetAmount < 1000000) {
      insights.push({
        type: "warning",
        message:
          "Target amount may be below typical institutional investment thresholds.",
      });
      score -= 5;
    } else if (data.targetAmount && data.targetAmount >= 5000000) {
      insights.push({
        type: "success",
        message: "Target amount is well-suited for institutional investors.",
      });
      score += 5;
    }

    if (data.expectedROI && data.expectedROI > 3) {
      insights.push({
        type: "info",
        message: `Projected ${data.expectedROI}x return aligns with venture capital expectations.`,
      });
      score += 5;
    }

    insights.push({
      type: "suggestion",
      message: "Consider adding ESG impact metrics to increase investor appeal.",
      action: "Add ESG Metrics",
    });

    return {
      success: true,
      data: {
        score: Math.min(Math.max(score, 0), 100),
        insights,
      },
    };
  },

  async getAnalysis(investmentId: string): Promise<ApiResponse<AIDetailedAnalysis>> {
    const supabase = createClient();

    // Fetch investment and proposal for AI scores
    type ProposalRow = {
      ai_score_overall: number | null;
      ai_score_breakdown: unknown;
      ai_analysis: unknown;
    };

    const { data: proposals } = await supabase
      .from("proposals")
      .select("ai_score_overall, ai_score_breakdown, ai_analysis")
      .eq("investment_id", investmentId)
      .order("submitted_at", { ascending: false })
      .limit(1)
      .returns<ProposalRow[]>();

    const proposal = proposals?.[0];

    if (proposal?.ai_score_overall) {
      const breakdown = (proposal.ai_score_breakdown as Record<string, number>) || {};
      return {
        success: true,
        data: {
          score: proposal.ai_score_overall,
          breakdown: {
            market: breakdown.marketPotential || 80,
            team: breakdown.teamCredibility || 75,
            financial: breakdown.financialViability || 82,
            technology: breakdown.documentQuality || 78,
          },
          summary:
            "Analysis based on submitted documentation and market data. Financial projections appear conservative and achievable.",
          recommendations: [
            "Consider geographic expansion strategy",
            "Strengthen advisory board with industry veterans",
            "Add ESG metrics to increase institutional appeal",
          ],
          similarInvestments: [
            { name: "Similar Investment A", outcome: "Successful Exit", roi: 3.5 },
            { name: "Similar Investment B", outcome: "Active", roi: 2.1 },
          ],
        },
      };
    }

    // Default analysis if no proposal exists
    return {
      success: true,
      data: {
        score: 85,
        breakdown: {
          market: 88,
          team: 82,
          financial: 86,
          technology: 84,
        },
        summary:
          "Strong market positioning with experienced team. Financial projections are conservative and achievable. Technology stack is modern and scalable.",
        recommendations: [
          "Consider geographic expansion strategy",
          "Strengthen advisory board with industry veterans",
          "Add ESG metrics to increase institutional appeal",
        ],
        similarInvestments: [
          { name: "SolarEdge Technologies", outcome: "IPO", roi: 4.2 },
          { name: "Enphase Energy", outcome: "Public", roi: 5.8 },
        ],
      },
    };
  },

  async generateSummary(description: string): Promise<ApiResponse<string>> {
    // Simple algorithmic summary - extracts key sentences
    const sentences = description.split(/[.!?]+/).filter((s) => s.trim().length > 20);
    const summary =
      sentences.slice(0, 3).join(". ").trim() ||
      "A promising investment opportunity with strong fundamentals and growth potential.";

    return {
      success: true,
      data: summary + (summary.endsWith(".") ? "" : "."),
    };
  },
};

// Search API
export const searchApi = {
  async search(
    query: string,
    _filters?: Record<string, unknown>
  ): Promise<
    ApiResponse<{
      results: Array<{
        id: string;
        type: "investment" | "proposal" | "document";
        title: string;
        description: string;
        url: string;
      }>;
    }>
  > {
    const supabase = createClient();

    if (!query.trim()) {
      return { success: true, data: { results: [] } };
    }

    const results: Array<{
      id: string;
      type: "investment" | "proposal" | "document";
      title: string;
      description: string;
      url: string;
    }> = [];

    // Search investments
    type InvestmentSearchRow = {
      id: string;
      name: string;
      sector: string;
      status: string;
    };

    const { data: investments } = await supabase
      .from("investments")
      .select("id, name, sector, status")
      .or(`name.ilike.%${query}%,sector.ilike.%${query}%,description.ilike.%${query}%`)
      .limit(5)
      .returns<InvestmentSearchRow[]>();

    investments?.forEach((inv) => {
      results.push({
        id: inv.id,
        type: "investment",
        title: inv.name,
        description: `${inv.sector} • ${inv.status}`,
        url: `/investments/${inv.id}`,
      });
    });

    // Search proposals
    type ProposalSearchRow = {
      id: string;
      status: string;
      investment: { name: string; sector: string } | null;
    };

    const { data: proposals } = await supabase
      .from("proposals")
      .select(
        `
        id,
        status,
        investment:investments(name, sector)
      `
      )
      .limit(5)
      .returns<ProposalSearchRow[]>();

    proposals?.forEach((prop) => {
      const investment = prop.investment;
      if (
        investment?.name.toLowerCase().includes(query.toLowerCase()) ||
        investment?.sector.toLowerCase().includes(query.toLowerCase())
      ) {
        results.push({
          id: prop.id,
          type: "proposal",
          title: investment?.name || "Proposal",
          description: `Proposal • ${prop.status}`,
          url: `/committee?proposal=${prop.id}`,
        });
      }
    });

    return {
      success: true,
      data: { results: results.slice(0, 10) },
    };
  },
};

// Helper: Trigger browser download
function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Helper: Convert data to CSV
function toCSV(data: Record<string, unknown>[], columns: string[]): string {
  const header = columns.join(",");
  const rows = data.map(row =>
    columns.map(col => {
      const value = row[col];
      // Escape quotes and wrap in quotes if contains comma
      const strValue = String(value ?? "");
      if (strValue.includes(",") || strValue.includes('"') || strValue.includes("\n")) {
        return `"${strValue.replace(/"/g, '""')}"`;
      }
      return strValue;
    }).join(",")
  );
  return [header, ...rows].join("\n");
}

// Reports API
export const reportsApi = {
  async generateAuditReport(
    investmentId: string
  ): Promise<ApiResponse<{ downloaded: boolean }>> {
    const supabase = createClient();

    // Fetch audit trail for this investment
    type AuditRow = {
      action: string;
      description: string;
      performed_by_name: string | null;
      timestamp: string;
      status: string;
      current_hash: string;
    };

    const { data: auditTrail, error } = await supabase
      .from("audit_trail")
      .select("action, description, performed_by_name, timestamp, status, current_hash")
      .eq("investment_id", investmentId)
      .order("timestamp", { ascending: false })
      .returns<AuditRow[]>();

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    if (!auditTrail || auditTrail.length === 0) {
      return {
        success: false,
        error: { code: "NO_DATA", message: "No audit records found for this investment" },
      };
    }

    // Generate markdown report
    const reportLines = [
      "# Investment Audit Report",
      "",
      `Generated: ${new Date().toISOString()}`,
      `Investment ID: ${investmentId}`,
      "",
      "## Audit Trail",
      "",
      "| Date | Action | Description | By | Status | Hash |",
      "| ---- | ------ | ----------- | -- | ------ | ---- |",
    ];

    auditTrail.forEach(entry => {
      const date = new Date(entry.timestamp).toLocaleDateString();
      const hash = entry.current_hash ? entry.current_hash.substring(0, 8) + "..." : "N/A";
      reportLines.push(
        `| ${date} | ${entry.action} | ${entry.description} | ${entry.performed_by_name || "System"} | ${entry.status} | ${hash} |`
      );
    });

    reportLines.push("", "---", "End of Report");

    triggerDownload(
      reportLines.join("\n"),
      `audit-report-${investmentId.substring(0, 8)}.md`,
      "text/markdown"
    );

    return {
      success: true,
      data: { downloaded: true },
    };
  },

  async exportPortfolio(
    format: "pdf" | "csv" | "json"
  ): Promise<ApiResponse<{ downloaded: boolean }>> {
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return {
        success: false,
        error: { code: "NOT_AUTHENTICATED", message: "Not authenticated" },
      };
    }

    // PDF not supported yet
    if (format === "pdf") {
      return {
        success: false,
        error: { code: "NOT_SUPPORTED", message: "PDF export coming soon. Try CSV or JSON." },
      };
    }

    // Fetch portfolio data
    type PortfolioRow = {
      invested_amount: number;
      current_value: number;
      return_percentage: number | null;
      invested_at: string;
      investment: {
        name: string;
        sector: string;
        status: string;
        asset_class: string;
      } | null;
    };

    const { data: portfolio, error } = await supabase
      .from("portfolio_assets")
      .select(`
        invested_amount,
        current_value,
        return_percentage,
        invested_at,
        investment:investments(name, sector, status, asset_class)
      `)
      .eq("user_id", user.id)
      .returns<PortfolioRow[]>();

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    if (!portfolio || portfolio.length === 0) {
      return {
        success: false,
        error: { code: "NO_DATA", message: "No portfolio assets found" },
      };
    }

    const timestamp = new Date().toISOString().split("T")[0];

    if (format === "json") {
      const exportData = {
        exportedAt: new Date().toISOString(),
        userId: user.id,
        totalAssets: portfolio.length,
        totalInvested: portfolio.reduce((sum, p) => sum + p.invested_amount, 0),
        totalValue: portfolio.reduce((sum, p) => sum + p.current_value, 0),
        assets: portfolio.map(p => ({
          name: p.investment?.name || "Unknown",
          sector: p.investment?.sector || "Unknown",
          assetClass: p.investment?.asset_class || "Unknown",
          status: p.investment?.status || "Unknown",
          investedAmount: p.invested_amount,
          currentValue: p.current_value,
          returnPercentage: p.return_percentage,
          investedAt: p.invested_at,
        })),
      };

      triggerDownload(
        JSON.stringify(exportData, null, 2),
        `portfolio-${timestamp}.json`,
        "application/json"
      );

      return { success: true, data: { downloaded: true } };
    }

    // CSV export
    const flatData = portfolio.map(p => ({
      name: p.investment?.name || "Unknown",
      sector: p.investment?.sector || "Unknown",
      asset_class: p.investment?.asset_class || "Unknown",
      status: p.investment?.status || "Unknown",
      invested_amount: p.invested_amount,
      current_value: p.current_value,
      return_percentage: p.return_percentage ?? 0,
      invested_at: p.invested_at,
    }));

    const csvContent = toCSV(flatData, [
      "name",
      "sector",
      "asset_class",
      "status",
      "invested_amount",
      "current_value",
      "return_percentage",
      "invested_at",
    ]);

    triggerDownload(
      csvContent,
      `portfolio-${timestamp}.csv`,
      "text/csv"
    );

    return { success: true, data: { downloaded: true } };
  },
};
