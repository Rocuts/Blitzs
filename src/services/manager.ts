/**
 * Manager Service
 * Server-side Supabase implementation for asset manager dashboard
 */

import type { ApiResponse } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Investment, Proposal } from "@/types/database";

export interface ManagedFund {
  id: string;
  name: string;
  description: string;
  assetClass: string;
  sector: string;
  region: string;
  investmentType: string;
  targetAmount: number;
  currentAmount: number;
  expectedROI: number | null;
  actualROI: number | null;
  riskLevel: string | null;
  status: string;
  investorCount: number;
  createdAt: string;
}

export interface ManagerMetrics {
  totalAUM: number;
  activeInvestors: number;
  managedFundsCount: number;
  avgPerformance: number;
  pendingSubmissions: number;
  approvedCount: number;
  rejectedCount: number;
}

export interface ManagerPerformancePoint {
  date: string;
  month: string;
  portfolioValue: number;
  returns: number;
}

export const managerService = {
  /**
   * Resolve the authenticated user ID from the Supabase client.
   * Called once in the server component, then passed to all methods.
   */
  async getUserId(
    supabase: SupabaseClient
  ): Promise<string | null> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user?.id ?? null;
  },

  /**
   * Get all investments managed by the given user
   */
  async getManagedFunds(
    supabase: SupabaseClient,
    userId: string
  ): Promise<ApiResponse<ManagedFund[]>> {
    const { data: investments, error } = await supabase
      .from("investments")
      .select("*")
      .eq("manager_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    if (!investments || investments.length === 0) {
      return { success: true, data: [] };
    }

    // Get investor counts per investment from portfolio_assets
    const investmentIds = investments.map((inv: Investment) => inv.id);

    type InvestorCountRow = {
      investment_id: string;
      user_id: string;
    };

    const { data: portfolioAssets } = await supabase
      .from("portfolio_assets")
      .select("investment_id, user_id")
      .in("investment_id", investmentIds)
      .returns<InvestorCountRow[]>();

    // Count unique investors per investment
    const investorCounts = new Map<string, Set<string>>();
    portfolioAssets?.forEach((asset) => {
      if (!investorCounts.has(asset.investment_id)) {
        investorCounts.set(asset.investment_id, new Set());
      }
      investorCounts.get(asset.investment_id)!.add(asset.user_id);
    });

    const funds: ManagedFund[] = investments.map((inv: Investment) => ({
      id: inv.id,
      name: inv.name,
      description: inv.description,
      assetClass: inv.asset_class,
      sector: inv.sector,
      region: inv.region,
      investmentType: inv.investment_type,
      targetAmount: inv.target_amount,
      currentAmount: inv.current_amount,
      expectedROI: inv.expected_roi,
      actualROI: inv.actual_roi,
      riskLevel: inv.risk_level,
      status: inv.status,
      investorCount: investorCounts.get(inv.id)?.size || 0,
      createdAt: inv.created_at,
    }));

    return { success: true, data: funds };
  },

  /**
   * Get aggregated metrics for the manager dashboard
   */
  async getManagerMetrics(
    supabase: SupabaseClient,
    userId: string
  ): Promise<ApiResponse<ManagerMetrics>> {
    // Get all manager's investments
    const { data: investments, error } = await supabase
      .from("investments")
      .select("id, target_amount, current_amount, expected_roi, actual_roi, status")
      .eq("manager_id", userId);

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    type InvRow = {
      id: string;
      target_amount: number;
      current_amount: number;
      expected_roi: number | null;
      actual_roi: number | null;
      status: string;
    };

    const invList = (investments || []) as InvRow[];

    // Fix #6: Use explicit zero-check instead of falsy || to avoid
    // treating a legitimate current_amount of 0 as "no data"
    const totalAUM = invList.reduce(
      (sum, inv) => sum + (inv.current_amount > 0 ? inv.current_amount : inv.target_amount),
      0
    );

    // Get unique investors across all managed investments
    const investmentIds = invList.map((inv) => inv.id);
    let activeInvestors = 0;
    if (investmentIds.length > 0) {
      type InvestorRow = { user_id: string };
      const { data: portfolioAssets } = await supabase
        .from("portfolio_assets")
        .select("user_id")
        .in("investment_id", investmentIds)
        .returns<InvestorRow[]>();

      const uniqueInvestors = new Set(portfolioAssets?.map((a) => a.user_id) || []);
      activeInvestors = uniqueInvestors.size;
    }

    // Average performance from actual_roi or expected_roi
    const roiValues = invList
      .map((inv) => inv.actual_roi ?? inv.expected_roi)
      .filter((v): v is number => v !== null);
    const avgPerformance =
      roiValues.length > 0
        ? roiValues.reduce((sum, v) => sum + v, 0) / roiValues.length
        : 0;

    // Get proposal statuses for this manager's investments
    let pendingSubmissions = 0;
    let approvedCount = 0;
    let rejectedCount = 0;
    if (investmentIds.length > 0) {
      const { data: proposals } = await supabase
        .from("proposals")
        .select("status")
        .in("investment_id", investmentIds);

      (proposals || []).forEach((p: { status: string }) => {
        if (p.status === "pending_review" || p.status === "under_review") {
          pendingSubmissions++;
        } else if (p.status === "approved") {
          approvedCount++;
        } else if (p.status === "rejected") {
          rejectedCount++;
        }
      });
    }

    return {
      success: true,
      data: {
        totalAUM,
        activeInvestors,
        managedFundsCount: invList.length,
        avgPerformance,
        pendingSubmissions,
        approvedCount,
        rejectedCount,
      },
    };
  },

  /**
   * Get performance history for manager's portfolio.
   * Note: Generates simulated historical data based on current AUM,
   * consistent with portfolioService.getPerformanceHistory.
   * In production, this would use a dedicated historical snapshots table.
   */
  async getPerformanceHistory(
    supabase: SupabaseClient,
    userId: string
  ): Promise<ApiResponse<ManagerPerformancePoint[]>> {
    type InvAmountRow = {
      current_amount: number;
      target_amount: number;
      actual_roi: number | null;
      expected_roi: number | null;
      created_at: string;
    };

    const { data: investments } = await supabase
      .from("investments")
      .select("current_amount, target_amount, actual_roi, expected_roi, created_at")
      .eq("manager_id", userId)
      .returns<InvAmountRow[]>();

    if (!investments || investments.length === 0) {
      return { success: true, data: [] };
    }

    const totalValue = investments.reduce(
      (sum, inv) => sum + (inv.current_amount > 0 ? inv.current_amount : inv.target_amount),
      0
    );

    // Use average ROI to shape the growth curve (instead of a flat 4% per month)
    const roiValues = investments
      .map((inv) => inv.actual_roi ?? inv.expected_roi)
      .filter((v): v is number => v !== null);
    const avgMonthlyGrowth =
      roiValues.length > 0
        ? (roiValues.reduce((s, v) => s + v, 0) / roiValues.length) / 12 / 100
        : 0.03;

    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const history: ManagerPerformancePoint[] = [];

    for (let i = 5; i >= 0; i--) {
      const monthIndex = (currentMonth - i + 12) % 12;
      const year = i > currentMonth ? currentYear - 1 : currentYear;
      const factor = 1 / (1 + avgMonthlyGrowth * i);
      const periodValue = totalValue * factor;
      history.push({
        date: new Date(year, monthIndex, 1).toISOString(),
        month: months[monthIndex],
        portfolioValue: periodValue,
        returns: periodValue * avgMonthlyGrowth,
      });
    }

    return { success: true, data: history };
  },

  /**
   * Get recent proposals for the manager's investments
   */
  async getRecentProposals(
    supabase: SupabaseClient,
    userId: string
  ): Promise<ApiResponse<(Proposal & { investment_name: string })[]>> {
    // Get manager's investment IDs
    type IdRow = { id: string };
    const { data: investments } = await supabase
      .from("investments")
      .select("id")
      .eq("manager_id", userId)
      .returns<IdRow[]>();

    if (!investments || investments.length === 0) {
      return { success: true, data: [] };
    }

    const investmentIds = investments.map((inv) => inv.id);

    type ProposalWithInvestment = Proposal & {
      investment: { name: string } | null;
    };

    const { data: proposals, error } = await supabase
      .from("proposals")
      .select(`*, investment:investments(name)`)
      .in("investment_id", investmentIds)
      .order("submitted_at", { ascending: false })
      .limit(10)
      .returns<ProposalWithInvestment[]>();

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    const result = (proposals || []).map((p) => ({
      ...p,
      investment_name: p.investment?.name || "Unknown",
    }));

    return { success: true, data: result };
  },
};
