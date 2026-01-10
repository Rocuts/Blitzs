/**
 * Proposals Service
 * Real Supabase implementation for proposal management
 */

import { createClient } from "@/lib/supabase/client";
import type { ApiResponse } from "./types";
import type {
  Proposal,
  ProposalWithDetails,
  ProposalVote,
  ProposalComment,
} from "@/types/database";

export const proposalService = {
  async getProposals(filters?: {
    status?: string;
    priority?: string;
  }): Promise<ApiResponse<ProposalWithDetails[]>> {
    const supabase = createClient();

    let query = supabase.from("proposals").select(`
      *,
      investment:investments(*),
      submitter:profiles!proposals_submitted_by_fkey(*),
      votes:proposal_votes(*),
      comments:proposal_comments(*)
    `);

    if (filters?.status) {
      query = query.eq("status", filters.status);
    }
    if (filters?.priority) {
      query = query.eq("priority", filters.priority);
    }

    const { data, error } = await query.order("submitted_at", {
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

  async getProposalById(id: string): Promise<ApiResponse<ProposalWithDetails>> {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("proposals")
      .select(
        `
        *,
        investment:investments(*),
        submitter:profiles!proposals_submitted_by_fkey(*),
        votes:proposal_votes(
          *,
          user:profiles(*)
        ),
        comments:proposal_comments(
          *,
          user:profiles(*)
        )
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

  async getUserProposals(): Promise<ApiResponse<Proposal[]>> {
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
      .from("proposals")
      .select("*")
      .eq("submitted_by", user.id)
      .order("submitted_at", { ascending: false });

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    return { success: true, data: data || [] };
  },

  async updateStatus(
    proposalId: string,
    status: Proposal["status"]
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

    // Get proposal for audit trail
    type ProposalPartial = { investment_id: string };
    const { data: proposal } = await supabase
      .from("proposals")
      .select("investment_id")
      .eq("id", proposalId)
      .single<ProposalPartial>();

    const { error } = await supabase
      .from("proposals")
      .update({ status } as never)
      .eq("id", proposalId);

    if (error) {
      return {
        success: false,
        error: { code: "UPDATE_ERROR", message: error.message },
      };
    }

    // Create audit trail
    if (proposal?.investment_id) {
      const auditData = {
        investment_id: proposal.investment_id,
        action: `Proposal ${status.replace("_", " ")}`,
        description: `Proposal status changed to ${status}`,
        performed_by: user.id,
        status: "LOGGED",
      };
      await supabase.from("audit_trail").insert(auditData as never);
    }

    return { success: true };
  },

  async vote(
    proposalId: string,
    vote: "approve" | "reject" | "abstain",
    comment?: string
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

    // Check if user has already voted
    type VoteId = { id: string };
    const { data: existingVote } = await supabase
      .from("proposal_votes")
      .select("id")
      .eq("proposal_id", proposalId)
      .eq("user_id", user.id)
      .single<VoteId>();

    if (existingVote) {
      // Update existing vote
      const updateData = { vote, comment, voted_at: new Date().toISOString() };
      const { error } = await supabase
        .from("proposal_votes")
        .update(updateData as never)
        .eq("id", existingVote.id);

      if (error) {
        return {
          success: false,
          error: { code: "UPDATE_ERROR", message: error.message },
        };
      }
    } else {
      // Insert new vote
      const voteData = {
        proposal_id: proposalId,
        user_id: user.id,
        vote,
        comment,
      };
      const { error } = await supabase.from("proposal_votes").insert(voteData as never);

      if (error) {
        return {
          success: false,
          error: { code: "INSERT_ERROR", message: error.message },
        };
      }
    }

    // Check if we have enough votes to auto-update status
    type VoteRow = { vote: string };
    const { data: votes } = await supabase
      .from("proposal_votes")
      .select("vote")
      .eq("proposal_id", proposalId)
      .returns<VoteRow[]>();

    if (votes && votes.length >= 3) {
      const approves = votes.filter((v) => v.vote === "approve").length;
      const rejects = votes.filter((v) => v.vote === "reject").length;

      if (approves >= 2) {
        await this.updateStatus(proposalId, "approved");
      } else if (rejects >= 2) {
        await this.updateStatus(proposalId, "rejected");
      }
    }

    return { success: true };
  },

  async addComment(
    proposalId: string,
    content: string,
    category: "general" | "risk" | "financial" | "legal" = "general"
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

    const commentData = {
      proposal_id: proposalId,
      user_id: user.id,
      content,
      category,
    };
    const { data, error } = await supabase
      .from("proposal_comments")
      .insert(commentData as never)
      .select("id")
      .single<{ id: string }>();

    if (error) {
      return {
        success: false,
        error: { code: "INSERT_ERROR", message: error.message },
      };
    }

    return { success: true, data: { id: data.id } };
  },

  async getComments(proposalId: string): Promise<
    ApiResponse<
      (ProposalComment & {
        user: { first_name: string; last_name: string; avatar_url: string | null };
      })[]
    >
  > {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("proposal_comments")
      .select(
        `
        *,
        user:profiles(first_name, last_name, avatar_url)
      `
      )
      .eq("proposal_id", proposalId)
      .order("created_at", { ascending: true });

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    return { success: true, data: data || [] };
  },

  async getVotes(proposalId: string): Promise<
    ApiResponse<
      (ProposalVote & {
        user: { first_name: string; last_name: string; avatar_url: string | null };
      })[]
    >
  > {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("proposal_votes")
      .select(
        `
        *,
        user:profiles(first_name, last_name, avatar_url)
      `
      )
      .eq("proposal_id", proposalId)
      .order("voted_at", { ascending: true });

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    return { success: true, data: data || [] };
  },

  async assignReviewer(
    proposalId: string,
    reviewerId: string
  ): Promise<ApiResponse<void>> {
    const supabase = createClient();

    const reviewerData = {
      proposal_id: proposalId,
      user_id: reviewerId,
    };
    const { error } = await supabase.from("proposal_reviewers").insert(reviewerData as never);

    if (error) {
      if (error.code === "23505") {
        return {
          success: false,
          error: {
            code: "DUPLICATE",
            message: "Reviewer already assigned",
          },
        };
      }
      return {
        success: false,
        error: { code: "INSERT_ERROR", message: error.message },
      };
    }

    // Update proposal status to under_review
    await supabase
      .from("proposals")
      .update({ status: "under_review" } as never)
      .eq("id", proposalId)
      .eq("status", "pending_review");

    return { success: true };
  },
};
