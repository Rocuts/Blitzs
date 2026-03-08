/**
 * Investment Service
 * Real Supabase implementation for investment management
 */

import { createClient } from "@/lib/supabase/client";
import type { ApiResponse } from "./types";
import type { InvestmentOpportunityFormData } from "@/lib/validations";
import type {
  Investment,
  InvestmentWithManager,
  AssetClass,
} from "@/types/database";

// Map form asset types to valid DB asset_class values
const ASSET_TYPE_TO_CLASS: Record<string, AssetClass> = {
  startup: "venture_capital" as AssetClass,
  industrial: "infrastructure" as AssetClass,
  real_estate: "real_estate" as AssetClass,
  mercado_capitales: "private_equity" as AssetClass,
  otro: "tech" as AssetClass,
};

function mapAssetClass(sector: string | undefined): AssetClass {
  if (!sector) return "tech" as AssetClass;
  const key = sector.toLowerCase().replace(/\s+/g, "_");
  return ASSET_TYPE_TO_CLASS[key] || (key as AssetClass);
}

// Algorithmic scoring (no real AI)
function generateAlgorithmicScore(data: Partial<InvestmentOpportunityFormData>) {
  const financialViability = 70 + Math.floor(Math.random() * 25);
  const marketPotential = 65 + Math.floor(Math.random() * 30);
  const riskAssessment = 60 + Math.floor(Math.random() * 35);
  const teamCredibility = 75 + Math.floor(Math.random() * 20);
  const documentQuality = 70 + Math.floor(Math.random() * 25);

  // Adjust based on input data
  let bonus = 0;
  if (data.description && data.description.length > 200) bonus += 5;
  if (data.targetAmount && data.targetAmount >= 1000000) bonus += 5;
  if (data.expectedROI && data.expectedROI > 2) bonus += 3;

  const overall = Math.min(
    100,
    Math.floor(
      (financialViability +
        marketPotential +
        riskAssessment +
        teamCredibility +
        documentQuality) /
        5 +
        bonus
    )
  );

  return {
    overall,
    breakdown: {
      financialViability,
      marketPotential,
      riskAssessment,
      teamCredibility,
      documentQuality,
    },
    confidence: 0.75 + Math.random() * 0.2,
  };
}

export const investmentService = {
  async createOpportunity(
    data: InvestmentOpportunityFormData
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

    const assetClass = mapAssetClass(data.sector);

    const insertData = {
      name: data.name,
      description: data.description,
      asset_class: assetClass,
      sector: data.sector,
      region: data.region,
      investment_type: data.investmentType,
      target_amount: data.targetAmount,
      currency: "USD",
      expected_roi: data.expectedROI,
      risk_level: data.riskLevel || null,
      smart_contract_enabled: data.smartContractEnabled || false,
      manager_id: user.id,
      status: "pending",
    };

    const { data: investment, error } = await supabase
      .from("investments")
      .insert(insertData as never)
      .select("id")
      .single<{ id: string }>();

    if (error) {
      return {
        success: false,
        error: { code: "CREATE_ERROR", message: error.message },
      };
    }

    // Create audit trail entry
    const auditData = {
      investment_id: investment?.id,
      action: "Investment Created",
      description: `Investment opportunity "${data.name}" created`,
      performed_by: user.id,
      status: "LOGGED",
    };
    await supabase.from("audit_trail").insert(auditData as never);

    return { success: true, data: { id: investment?.id || "" } };
  },

  async saveDraft(
    data: Partial<InvestmentOpportunityFormData>
  ): Promise<ApiResponse<{ id: string; savedAt: string }>> {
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

    // For drafts, we'll create a minimal investment record
    const assetClass = mapAssetClass(data.sector);

    const draftData = {
      name: data.name || "Untitled Draft",
      description: data.description || "",
      asset_class: assetClass,
      sector: data.sector || "",
      region: data.region || "",
      investment_type: data.investmentType || "equity",
      target_amount: data.targetAmount || 0,
      expected_roi: data.expectedROI || null,
      risk_level: data.riskLevel || null,
      smart_contract_enabled: data.smartContractEnabled || false,
      manager_id: user.id,
      status: "pending",
    };

    const { data: investment, error } = await supabase
      .from("investments")
      .insert(draftData as never)
      .select("id, created_at")
      .single<{ id: string; created_at: string }>();

    if (error) {
      return {
        success: false,
        error: { code: "SAVE_ERROR", message: error.message },
      };
    }

    return {
      success: true,
      data: {
        id: investment?.id || "",
        savedAt: investment?.created_at || new Date().toISOString(),
      },
    };
  },

  async runSimulation(
    id: string
  ): Promise<
    ApiResponse<{
      aiScore: number;
      riskAssessment: { market: number; regulatory: number; technical: number };
      projectedROI: number;
      recommendation: string;
    }>
  > {
    const supabase = createClient();

    type InvestmentRow = {
      name: string;
      description: string;
      target_amount: number;
      expected_roi: number | null;
    };

    // Fetch the investment to analyze
    const { data: investment } = await supabase
      .from("investments")
      .select("name, description, target_amount, expected_roi")
      .eq("id", id)
      .single<InvestmentRow>();

    if (!investment) {
      return {
        success: false,
        error: { code: "NOT_FOUND", message: "Investment not found" },
      };
    }

    const score = generateAlgorithmicScore({
      name: investment.name,
      description: investment.description,
      targetAmount: investment.target_amount,
      expectedROI: investment.expected_roi || undefined,
    });

    return {
      success: true,
      data: {
        aiScore: score.overall,
        riskAssessment: {
          market: score.breakdown.marketPotential,
          regulatory: 100 - score.breakdown.riskAssessment,
          technical: score.breakdown.documentQuality,
        },
        projectedROI: (investment.expected_roi || 2) * (1 + Math.random() * 0.3),
        recommendation:
          score.overall >= 75
            ? "This investment shows strong potential with manageable risk factors. Consider a split-tranche funding approach."
            : "This investment requires additional due diligence. Consider requesting more detailed financial projections.",
      },
    };
  },

  async submitForReview(
    id: string
  ): Promise<ApiResponse<{ proposalId: string }>> {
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

    type InvestmentRow = {
      name: string;
      description: string;
      target_amount: number;
      expected_roi: number | null;
    };

    // Fetch investment for scoring
    const { data: investment } = await supabase
      .from("investments")
      .select("name, description, target_amount, expected_roi")
      .eq("id", id)
      .single<InvestmentRow>();

    if (!investment) {
      return {
        success: false,
        error: { code: "NOT_FOUND", message: "Investment not found" },
      };
    }

    // Generate AI score (algorithmic)
    const aiScore = generateAlgorithmicScore({
      name: investment.name,
      description: investment.description,
      targetAmount: investment.target_amount,
      expectedROI: investment.expected_roi || undefined,
    });

    const proposalData = {
      investment_id: id,
      submitted_by: user.id,
      status: "pending_review",
      priority:
        aiScore.overall >= 80
          ? "high"
          : aiScore.overall >= 60
            ? "medium"
            : "low",
      ai_score_overall: aiScore.overall,
      ai_score_breakdown: aiScore.breakdown,
      ai_confidence: aiScore.confidence,
      ai_generated_at: new Date().toISOString(),
    };

    const { data: proposal, error } = await supabase
      .from("proposals")
      .insert(proposalData as never)
      .select("id")
      .single<{ id: string }>();

    if (error) {
      return {
        success: false,
        error: { code: "CREATE_ERROR", message: error.message },
      };
    }

    // Create audit trail
    const auditData = {
      investment_id: id,
      action: "Proposal Submitted",
      description: `Investment submitted for committee review with AI score ${aiScore.overall}`,
      performed_by: user.id,
      status: "LOGGED",
    };
    await supabase.from("audit_trail").insert(auditData as never);

    return { success: true, data: { proposalId: proposal?.id || "" } };
  },

  async submit(
    data: Partial<InvestmentOpportunityFormData> & { documents?: string[] }
  ): Promise<ApiResponse<{ id: string; proposalId: string }>> {
    // Validate required fields
    if (!data.name || !data.sector) {
      return {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Missing required fields",
        },
      };
    }

    // Create the investment
    const createResult = await this.createOpportunity(
      data as InvestmentOpportunityFormData
    );
    if (!createResult.success || !createResult.data) {
      return createResult as ApiResponse<{ id: string; proposalId: string }>;
    }

    // Submit for review
    const submitResult = await this.submitForReview(createResult.data.id);
    if (!submitResult.success || !submitResult.data) {
      return {
        success: false,
        error: submitResult.error || {
          code: "SUBMIT_ERROR",
          message: "Failed to submit for review",
        },
      };
    }

    return {
      success: true,
      data: {
        id: createResult.data.id,
        proposalId: submitResult.data.proposalId,
      },
    };
  },

  // Additional helper methods

  async getInvestments(filters?: {
    status?: string;
    assetClass?: string;
  }): Promise<ApiResponse<Investment[]>> {
    const supabase = createClient();

    let query = supabase.from("investments").select("*");

    if (filters?.status) {
      query = query.eq("status", filters.status);
    }
    if (filters?.assetClass) {
      query = query.eq("asset_class", filters.assetClass);
    }

    const { data, error } = await query.order("created_at", {
      ascending: false,
    });

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    return { success: true, data: data || [] };
  },

  async getInvestmentById(
    id: string
  ): Promise<ApiResponse<InvestmentWithManager>> {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("investments")
      .select(
        `
        *,
        manager:profiles!investments_manager_id_fkey(*)
      `
      )
      .eq("id", id)
      .single();

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    return { success: true, data };
  },

  async getUserInvestments(): Promise<ApiResponse<Investment[]>> {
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
      .from("investments")
      .select("*")
      .eq("manager_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    return { success: true, data: data || [] };
  },

  async getMarketplaceOpportunities(): Promise<ApiResponse<Investment[]>> {
    const supabase = createClient();

    // Get active investments available for investment
    const { data, error } = await supabase
      .from("investments")
      .select("*")
      .eq("status", "active")
      .order("created_at", { ascending: false });

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    return { success: true, data: data || [] };
  },
};
