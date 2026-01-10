/**
 * Portfolio Service
 * Real Supabase implementation for portfolio management
 */

import { createClient } from "@/lib/supabase/client";
import type { ApiResponse } from "./types";
import type {
  PortfolioAsset,
  PortfolioAssetWithInvestment,
  Profile,
} from "@/types/database";

export interface PortfolioMetrics {
  totalValue: number;
  totalInvested: number;
  totalReturns: number;
  returnPercentage: number;
  currency: string;
}

export interface PortfolioAllocation {
  assetClass: string;
  label: string;
  percentage: number;
  value: number;
  color: string;
}

export interface PerformanceDataPoint {
  date: string;
  month: string;
  portfolioValue: number;
  invested: number;
  returns: number;
}

const ASSET_CLASS_COLORS: Record<string, string> = {
  real_estate: "#10B981",
  private_equity: "#3B82F6",
  infrastructure: "#6366F1",
  venture_capital: "#F59E0B",
  debt: "#EF4444",
  renewables: "#22C55E",
  tech: "#8B5CF6",
};

const ASSET_CLASS_LABELS: Record<string, string> = {
  real_estate: "Real Estate",
  private_equity: "Private Equity",
  infrastructure: "Infrastructure",
  venture_capital: "Venture Capital",
  debt: "Debt",
  renewables: "Renewables",
  tech: "Technology",
};

export const portfolioService = {
  async getPortfolioAssets(): Promise<
    ApiResponse<PortfolioAssetWithInvestment[]>
  > {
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

    const { data, error } = await supabase
      .from("portfolio_assets")
      .select(
        `
        *,
        investment:investments(*)
      `
      )
      .eq("user_id", user.id)
      .order("invested_at", { ascending: false });

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    return { success: true, data: data || [] };
  },

  async getPortfolioMetrics(): Promise<ApiResponse<PortfolioMetrics>> {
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

    type AssetRow = {
      invested_amount: number;
      current_value: number;
    };

    const { data: assets, error } = await supabase
      .from("portfolio_assets")
      .select("invested_amount, current_value")
      .eq("user_id", user.id)
      .returns<AssetRow[]>();

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    const totalInvested = assets?.reduce(
      (sum, a) => sum + Number(a.invested_amount),
      0
    ) || 0;
    const totalValue = assets?.reduce(
      (sum, a) => sum + Number(a.current_value),
      0
    ) || 0;
    const totalReturns = totalValue - totalInvested;
    const returnPercentage = totalInvested > 0
      ? ((totalReturns / totalInvested) * 100)
      : 0;

    return {
      success: true,
      data: {
        totalValue,
        totalInvested,
        totalReturns,
        returnPercentage,
        currency: "USD",
      },
    };
  },

  async getAllocations(): Promise<ApiResponse<PortfolioAllocation[]>> {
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

    type AllocationRow = {
      current_value: number;
      investment: { asset_class: string } | null;
    };

    const { data: assets, error } = await supabase
      .from("portfolio_assets")
      .select(
        `
        current_value,
        investment:investments(asset_class)
      `
      )
      .eq("user_id", user.id)
      .returns<AllocationRow[]>();

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    // Group by asset class
    const allocationMap = new Map<string, number>();
    let total = 0;

    assets?.forEach((asset) => {
      const value = Number(asset.current_value);
      const assetClass = asset.investment?.asset_class || "other";
      allocationMap.set(assetClass, (allocationMap.get(assetClass) || 0) + value);
      total += value;
    });

    const allocations: PortfolioAllocation[] = Array.from(
      allocationMap.entries()
    ).map(([assetClass, value]) => ({
      assetClass,
      label: ASSET_CLASS_LABELS[assetClass] || assetClass,
      percentage: total > 0 ? (value / total) * 100 : 0,
      value,
      color: ASSET_CLASS_COLORS[assetClass] || "#6B7280",
    }));

    return { success: true, data: allocations };
  },

  async getPerformanceHistory(): Promise<ApiResponse<PerformanceDataPoint[]>> {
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

    // Get current portfolio value
    type HistoryAssetRow = {
      invested_amount: number;
      current_value: number;
      invested_at: string;
    };

    const { data: assets } = await supabase
      .from("portfolio_assets")
      .select("invested_amount, current_value, invested_at")
      .eq("user_id", user.id)
      .returns<HistoryAssetRow[]>();

    if (!assets || assets.length === 0) {
      return { success: true, data: [] };
    }

    // Generate simulated historical data based on current portfolio
    // In production, this would come from a separate historical data table
    const currentTotal = assets.reduce(
      (sum, a) => sum + Number(a.current_value),
      0
    );
    const investedTotal = assets.reduce(
      (sum, a) => sum + Number(a.invested_amount),
      0
    );

    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    const currentMonth = new Date().getMonth();
    const history: PerformanceDataPoint[] = [];

    for (let i = 5; i >= 0; i--) {
      const monthIndex = (currentMonth - i + 12) % 12;
      const factor = 1 - i * 0.03; // Simulate growth
      history.push({
        date: new Date(
          new Date().getFullYear(),
          monthIndex,
          1
        ).toISOString(),
        month: months[monthIndex],
        portfolioValue: currentTotal * factor,
        invested: investedTotal * (1 - i * 0.01),
        returns: (currentTotal - investedTotal) * factor,
      });
    }

    return { success: true, data: history };
  },

  async addToPortfolio(
    investmentId: string,
    amount: number
  ): Promise<ApiResponse<{ id: string }>> {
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

    const insertData = {
      user_id: user.id,
      investment_id: investmentId,
      invested_amount: amount,
      current_value: amount, // Initial value equals invested amount
    };

    const { data, error } = await supabase
      .from("portfolio_assets")
      .insert(insertData as never)
      .select("id")
      .single<{ id: string }>();

    if (error) {
      if (error.code === "23505") {
        // Unique constraint violation
        return {
          success: false,
          error: {
            code: "DUPLICATE",
            message: "You already have this investment in your portfolio",
          },
        };
      }
      return {
        success: false,
        error: { code: "INSERT_ERROR", message: error.message },
      };
    }

    // Update investment current_amount (skip type checking for RPC call)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).rpc("increment_investment_amount", {
      investment_id: investmentId,
      amount_to_add: amount,
    });

    // Create audit trail
    const auditData = {
      investment_id: investmentId,
      action: "Investment Made",
      description: `User invested $${amount.toLocaleString()}`,
      performed_by: user.id,
      status: "LOGGED",
    };
    await supabase.from("audit_trail").insert(auditData as never);

    return { success: true, data: { id: data?.id || "" } };
  },

  async getReputationScore(): Promise<
    ApiResponse<{ level: number; title: string; percentile: number; points: number }>
  > {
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

    type ReputationRow = {
      reputation_score: number;
      reputation_level: string;
    };

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("reputation_score, reputation_level")
      .eq("id", user.id)
      .single<ReputationRow>();

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    // Calculate level based on score
    const score = profile?.reputation_score || 0;
    const level = Math.min(5, Math.floor(score / 20) + 1);
    const percentile = Math.min(99, Math.floor(score * 0.9));

    return {
      success: true,
      data: {
        level,
        title: profile?.reputation_level || "Bronze",
        percentile,
        points: score,
      },
    };
  },
};
