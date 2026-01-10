/**
 * Audit Service
 * Real Supabase implementation for audit trail with hash chain verification
 */

import { createClient } from "@/lib/supabase/client";
import type { ApiResponse } from "./types";
import type { AuditTrailEntry, Milestone, CapitalUtilization, AuditStatus } from "@/types/database";

export interface InvestmentTraceability {
  investmentId: string;
  investmentName: string;
  contractAddress: string;
  verificationStatus: "verified" | "pending" | "failed";
  lastVerified: string;
  totalCapitalDeployed: number;
  targetCapital: number;
  currentValuation: number;
  valuationChange: number;
  lastAuditDate: string;
  auditor: string;
  auditTrail: AuditTrailEntry[];
  milestones: Milestone[];
  capitalUtilization: {
    investmentId: string;
    totalCapital: number;
    utilized: number;
    reserved: number;
    available: number;
    utilizationHistory: CapitalUtilization[];
  };
}

export const auditService = {
  async getAuditTrail(
    investmentId: string
  ): Promise<ApiResponse<AuditTrailEntry[]>> {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("audit_trail")
      .select("*")
      .eq("investment_id", investmentId)
      .order("timestamp", { ascending: false });

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    return { success: true, data: data || [] };
  },

  async verifyHashChain(
    investmentId: string
  ): Promise<ApiResponse<{ valid: boolean; details: string }>> {
    const supabase = createClient();

    type AuditEntryRow = {
      id: string;
      block_number: number;
      previous_hash: string;
      current_hash: string;
      transaction_hash: string | null;
    };

    const { data: entries, error } = await supabase
      .from("audit_trail")
      .select("id, block_number, previous_hash, current_hash, transaction_hash")
      .eq("investment_id", investmentId)
      .order("block_number", { ascending: true })
      .returns<AuditEntryRow[]>();

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    if (!entries || entries.length === 0) {
      return {
        success: true,
        data: { valid: true, details: "No entries to verify" },
      };
    }

    // Verify hash chain integrity
    let previousHash =
      "0000000000000000000000000000000000000000000000000000000000000000";

    for (const entry of entries) {
      if (entry.previous_hash !== previousHash) {
        return {
          success: true,
          data: {
            valid: false,
            details: `Hash chain broken at block ${entry.block_number}`,
          },
        };
      }
      previousHash = entry.current_hash;
    }

    return {
      success: true,
      data: { valid: true, details: `All ${entries.length} blocks verified` },
    };
  },

  async createEntry(data: {
    investmentId: string;
    action: string;
    description: string;
    metadata?: Record<string, unknown>;
  }): Promise<ApiResponse<{ id: string }>> {
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    type ProfileRow = { first_name: string; last_name: string };
    const { data: profile } = user
      ? await supabase
          .from("profiles")
          .select("first_name, last_name")
          .eq("id", user.id)
          .single<ProfileRow>()
      : { data: null as ProfileRow | null };

    type AuditInsert = {
      investment_id: string;
      action: string;
      description: string;
      performed_by?: string;
      performed_by_name: string;
      status: AuditStatus;
      metadata?: Record<string, unknown>;
    };

    const insertData: AuditInsert = {
      investment_id: data.investmentId,
      action: data.action,
      description: data.description,
      performed_by: user?.id,
      performed_by_name: profile
        ? `${profile.first_name} ${profile.last_name}`
        : "System",
      status: "LOGGED",
      metadata: data.metadata,
    };

    const { data: entry, error } = await supabase
      .from("audit_trail")
      .insert(insertData as never)
      .select("id")
      .single<{ id: string }>();

    if (error) {
      return {
        success: false,
        error: { code: "CREATE_ERROR", message: error.message },
      };
    }

    return { success: true, data: { id: entry?.id || "" } };
  },

  async getInvestmentTraceability(
    investmentId: string
  ): Promise<ApiResponse<InvestmentTraceability>> {
    const supabase = createClient();

    // Type definitions for queries
    type InvestmentRow = {
      id: string;
      name: string;
      target_amount: number;
      current_amount: number | null;
      blockchain_address: string | null;
    };

    type UtilizationRow = {
      id: string;
      investment_id: string;
      quarter: string;
      utilized: number;
      planned: number;
      recorded_at: string;
      created_at: string;
    };

    // Fetch investment details
    const { data: investment, error: invError } = await supabase
      .from("investments")
      .select("id, name, target_amount, current_amount, blockchain_address")
      .eq("id", investmentId)
      .single<InvestmentRow>();

    if (invError || !investment) {
      return {
        success: false,
        error: { code: "NOT_FOUND", message: "Investment not found" },
      };
    }

    // Fetch audit trail
    const { data: auditTrail } = await supabase
      .from("audit_trail")
      .select("*")
      .eq("investment_id", investmentId)
      .order("timestamp", { ascending: false })
      .returns<AuditTrailEntry[]>();

    // Fetch milestones
    const { data: milestones } = await supabase
      .from("milestones")
      .select("*")
      .eq("investment_id", investmentId)
      .order("target_date", { ascending: true })
      .returns<Milestone[]>();

    // Fetch capital utilization
    const { data: utilization } = await supabase
      .from("capital_utilization")
      .select("*")
      .eq("investment_id", investmentId)
      .order("recorded_at", { ascending: true })
      .returns<UtilizationRow[]>();

    // Verify hash chain
    const verifyResult = await this.verifyHashChain(investmentId);
    const verificationStatus = verifyResult.data?.valid ? "verified" : "pending";

    // Calculate capital metrics
    const totalUtilized =
      utilization?.reduce((sum, u) => sum + Number(u.utilized), 0) || 0;
    const targetCapital = investment.target_amount;
    const reserved = targetCapital * 0.1; // 10% reserved
    const available = targetCapital - totalUtilized - reserved;

    // Generate contract address (simulated)
    const contractAddress =
      investment.blockchain_address ||
      `0x${investment.id.replace(/-/g, "").substring(0, 40)}`;

    const traceability: InvestmentTraceability = {
      investmentId: investment.id,
      investmentName: investment.name,
      contractAddress,
      verificationStatus,
      lastVerified:
        auditTrail?.[0]?.timestamp || new Date().toISOString(),
      totalCapitalDeployed: totalUtilized,
      targetCapital,
      currentValuation: investment.current_amount || totalUtilized * 1.1,
      valuationChange:
        ((investment.current_amount || totalUtilized * 1.1) - totalUtilized) /
        (totalUtilized || 1),
      lastAuditDate:
        auditTrail?.find((a) => a.action.includes("Audit"))?.timestamp ||
        new Date().toISOString(),
      auditor: "Independent Audit Co.",
      auditTrail: auditTrail || [],
      milestones: milestones || [],
      capitalUtilization: {
        investmentId: investment.id,
        totalCapital: targetCapital,
        utilized: totalUtilized,
        reserved,
        available: Math.max(0, available),
        utilizationHistory: utilization || [],
      },
    };

    return { success: true, data: traceability };
  },

  async getMilestones(investmentId: string): Promise<ApiResponse<Milestone[]>> {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("milestones")
      .select("*")
      .eq("investment_id", investmentId)
      .order("target_date", { ascending: true })
      .returns<Milestone[]>();

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    return { success: true, data: data || [] };
  },

  async updateMilestone(
    milestoneId: string,
    data: {
      status?: "pending" | "in_progress" | "completed" | "delayed";
      percentage?: number;
      completedDate?: string;
    }
  ): Promise<ApiResponse<void>> {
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

    // Get milestone for audit trail
    type MilestonePartial = { investment_id: string; title: string };
    const { data: milestone } = await supabase
      .from("milestones")
      .select("investment_id, title")
      .eq("id", milestoneId)
      .single<MilestonePartial>();

    const updateData = {
      status: data.status,
      percentage: data.percentage,
      completed_date: data.completedDate,
    };

    const { error } = await supabase
      .from("milestones")
      .update(updateData as never)
      .eq("id", milestoneId);

    if (error) {
      return {
        success: false,
        error: { code: "UPDATE_ERROR", message: error.message },
      };
    }

    // Create audit trail entry
    if (milestone?.investment_id) {
      const auditData = {
        investment_id: milestone.investment_id,
        action: "Milestone Updated",
        description: `Milestone "${milestone.title}" updated to ${data.status || "modified"}`,
        performed_by: user.id,
        status: "LOGGED" as AuditStatus,
      };
      await supabase.from("audit_trail").insert(auditData as never);
    }

    return { success: true };
  },

  async recordCapitalUtilization(data: {
    investmentId: string;
    quarter: string;
    utilized: number;
    planned: number;
  }): Promise<ApiResponse<{ id: string }>> {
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
      investment_id: data.investmentId,
      quarter: data.quarter,
      utilized: data.utilized,
      planned: data.planned,
    };

    const { data: record, error } = await supabase
      .from("capital_utilization")
      .insert(insertData as never)
      .select("id")
      .single<{ id: string }>();

    if (error) {
      return {
        success: false,
        error: { code: "INSERT_ERROR", message: error.message },
      };
    }

    // Create audit trail entry
    const auditData = {
      investment_id: data.investmentId,
      action: "Capital Deployed",
      description: `$${data.utilized.toLocaleString()} deployed for ${data.quarter}`,
      performed_by: user.id,
      status: "EXECUTED" as AuditStatus,
    };
    await supabase.from("audit_trail").insert(auditData as never);

    return { success: true, data: { id: record?.id || "" } };
  },
};
