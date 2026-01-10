export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "investor" | "asset_manager" | "committee" | "auditor";
export type KYCStatus = "pending" | "in_review" | "verified" | "rejected";
export type InvestmentStatus = "active" | "pending" | "completed" | "cancelled";
export type RiskLevel = "low" | "moderate" | "high";
export type AssetClass =
  | "real_estate"
  | "private_equity"
  | "infrastructure"
  | "venture_capital"
  | "debt"
  | "renewables"
  | "tech";
export type InvestmentType =
  | "equity"
  | "debt"
  | "token_warrant"
  | "convertible"
  | "safe";
export type ProposalStatus =
  | "pending_review"
  | "under_review"
  | "approved"
  | "rejected"
  | "revision_requested";
export type ProposalPriority = "low" | "medium" | "high" | "urgent";
export type VoteType = "approve" | "reject" | "abstain";
export type CommentCategory = "general" | "risk" | "financial" | "legal";
export type DocumentType =
  | "prospectus"
  | "financial_report"
  | "legal"
  | "pitch_deck"
  | "audit"
  | "other";
export type KYCDocumentType =
  | "passport"
  | "national_id"
  | "drivers_license"
  | "selfie"
  | "proof_of_address";
export type AuditStatus = "VERIFIED" | "LOGGED" | "EXECUTED" | "PENDING";
export type MilestoneStatus = "pending" | "in_progress" | "completed" | "delayed";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          first_name: string;
          last_name: string;
          role: UserRole;
          organization: string | null;
          avatar_url: string | null;
          verified: boolean;
          kyc_status: KYCStatus;
          reputation_score: number;
          reputation_level: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          first_name: string;
          last_name: string;
          role: UserRole;
          organization?: string | null;
          avatar_url?: string | null;
          verified?: boolean;
          kyc_status?: KYCStatus;
          reputation_score?: number;
          reputation_level?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      investments: {
        Row: {
          id: string;
          name: string;
          description: string;
          asset_class: AssetClass;
          sector: string;
          region: string;
          investment_type: InvestmentType;
          target_amount: number;
          current_amount: number;
          currency: string;
          status: InvestmentStatus;
          risk_level: RiskLevel | null;
          expected_roi: number | null;
          actual_roi: number | null;
          start_date: string | null;
          end_date: string | null;
          manager_id: string | null;
          smart_contract_enabled: boolean;
          blockchain_address: string | null;
          token_standard: string | null;
          impact_metric: string | null;
          impact_value: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description: string;
          asset_class: AssetClass;
          sector: string;
          region: string;
          investment_type: InvestmentType;
          target_amount: number;
          current_amount?: number;
          currency?: string;
          status?: InvestmentStatus;
          risk_level?: RiskLevel | null;
          expected_roi?: number | null;
          actual_roi?: number | null;
          start_date?: string | null;
          end_date?: string | null;
          manager_id?: string | null;
          smart_contract_enabled?: boolean;
          blockchain_address?: string | null;
          token_standard?: string | null;
          impact_metric?: string | null;
          impact_value?: number | null;
        };
        Update: Partial<Database["public"]["Tables"]["investments"]["Insert"]>;
      };
      portfolio_assets: {
        Row: {
          id: string;
          user_id: string;
          investment_id: string;
          invested_amount: number;
          current_value: number;
          return_percentage: number | null;
          invested_at: string;
          token_id: string | null;
          impact_score: string | null;
          impact_metric: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          investment_id: string;
          invested_amount: number;
          current_value: number;
          return_percentage?: number | null;
          invested_at?: string;
          token_id?: string | null;
          impact_score?: string | null;
          impact_metric?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["portfolio_assets"]["Insert"]>;
      };
      proposals: {
        Row: {
          id: string;
          investment_id: string;
          submitted_by: string;
          status: ProposalStatus;
          priority: ProposalPriority;
          deadline: string | null;
          transaction_hash: string | null;
          token_standard: string | null;
          ai_score_overall: number | null;
          ai_score_breakdown: Json | null;
          ai_confidence: number | null;
          ai_generated_at: string | null;
          ai_analysis: Json | null;
          submitted_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          investment_id: string;
          submitted_by: string;
          status?: ProposalStatus;
          priority?: ProposalPriority;
          deadline?: string | null;
          transaction_hash?: string | null;
          token_standard?: string | null;
          ai_score_overall?: number | null;
          ai_score_breakdown?: Json | null;
          ai_confidence?: number | null;
          ai_generated_at?: string | null;
          ai_analysis?: Json | null;
        };
        Update: Partial<Database["public"]["Tables"]["proposals"]["Insert"]>;
      };
      proposal_reviewers: {
        Row: {
          id: string;
          proposal_id: string;
          user_id: string;
          assigned_at: string;
          reviewed_at: string | null;
          status: "pending" | "reviewed";
        };
        Insert: {
          id?: string;
          proposal_id: string;
          user_id: string;
          status?: "pending" | "reviewed";
        };
        Update: Partial<Database["public"]["Tables"]["proposal_reviewers"]["Insert"]>;
      };
      proposal_votes: {
        Row: {
          id: string;
          proposal_id: string;
          user_id: string;
          vote: VoteType;
          comment: string | null;
          voted_at: string;
        };
        Insert: {
          id?: string;
          proposal_id: string;
          user_id: string;
          vote: VoteType;
          comment?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["proposal_votes"]["Insert"]>;
      };
      proposal_comments: {
        Row: {
          id: string;
          proposal_id: string;
          user_id: string;
          content: string;
          category: CommentCategory;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          proposal_id: string;
          user_id: string;
          content: string;
          category?: CommentCategory;
        };
        Update: Partial<Database["public"]["Tables"]["proposal_comments"]["Insert"]>;
      };
      kyc_documents: {
        Row: {
          id: string;
          user_id: string;
          document_type: KYCDocumentType;
          file_path: string;
          file_name: string;
          file_size: number | null;
          mime_type: string | null;
          status: "pending" | "approved" | "rejected";
          rejection_reason: string | null;
          reviewed_by: string | null;
          reviewed_at: string | null;
          uploaded_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          document_type: KYCDocumentType;
          file_path: string;
          file_name: string;
          file_size?: number | null;
          mime_type?: string | null;
          status?: "pending" | "approved" | "rejected";
          rejection_reason?: string | null;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["kyc_documents"]["Insert"]>;
      };
      documents: {
        Row: {
          id: string;
          investment_id: string | null;
          name: string;
          type: DocumentType;
          file_path: string;
          file_size: number | null;
          mime_type: string | null;
          hash: string | null;
          uploaded_by: string | null;
          uploaded_at: string;
        };
        Insert: {
          id?: string;
          investment_id?: string | null;
          name: string;
          type: DocumentType;
          file_path: string;
          file_size?: number | null;
          mime_type?: string | null;
          hash?: string | null;
          uploaded_by?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["documents"]["Insert"]>;
      };
      audit_trail: {
        Row: {
          id: string;
          investment_id: string | null;
          action: string;
          description: string;
          performed_by: string | null;
          performed_by_name: string | null;
          timestamp: string;
          previous_hash: string | null;
          current_hash: string;
          block_number: number | null;
          transaction_hash: string | null;
          verified: boolean;
          status: AuditStatus;
          metadata: Json | null;
        };
        Insert: {
          id?: string;
          investment_id?: string | null;
          action: string;
          description: string;
          performed_by?: string | null;
          performed_by_name?: string | null;
          verified?: boolean;
          status?: AuditStatus;
          metadata?: Json | null;
        };
        Update: Partial<Database["public"]["Tables"]["audit_trail"]["Insert"]>;
      };
      milestones: {
        Row: {
          id: string;
          investment_id: string;
          title: string;
          description: string | null;
          phase: string;
          target_date: string | null;
          completed_date: string | null;
          status: MilestoneStatus;
          percentage: number;
          transaction_hash: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          investment_id: string;
          title: string;
          description?: string | null;
          phase: string;
          target_date?: string | null;
          completed_date?: string | null;
          status?: MilestoneStatus;
          percentage?: number;
          transaction_hash?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["milestones"]["Insert"]>;
      };
      capital_utilization: {
        Row: {
          id: string;
          investment_id: string;
          quarter: string;
          utilized: number;
          planned: number;
          recorded_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          investment_id: string;
          quarter: string;
          utilized: number;
          planned: number;
          recorded_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["capital_utilization"]["Insert"]>;
      };
    };
    Views: Record<string, never>;
    Functions: {
      increment_investment_amount: {
        Args: {
          investment_id: string;
          amount_to_add: number;
        };
        Returns: void;
      };
    };
    Enums: {
      user_role: UserRole;
      kyc_status: KYCStatus;
      investment_status: InvestmentStatus;
      risk_level: RiskLevel;
      asset_class: AssetClass;
      investment_type: InvestmentType;
      proposal_status: ProposalStatus;
      proposal_priority: ProposalPriority;
      vote_type: VoteType;
      comment_category: CommentCategory;
      document_type: DocumentType;
      kyc_document_type: KYCDocumentType;
      audit_status: AuditStatus;
      milestone_status: MilestoneStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}

// Convenience type exports
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type ProfileInsert = Database["public"]["Tables"]["profiles"]["Insert"];
export type Investment = Database["public"]["Tables"]["investments"]["Row"];
export type InvestmentInsert = Database["public"]["Tables"]["investments"]["Insert"];
export type PortfolioAsset = Database["public"]["Tables"]["portfolio_assets"]["Row"];
export type PortfolioAssetInsert = Database["public"]["Tables"]["portfolio_assets"]["Insert"];
export type Proposal = Database["public"]["Tables"]["proposals"]["Row"];
export type ProposalInsert = Database["public"]["Tables"]["proposals"]["Insert"];
export type ProposalVote = Database["public"]["Tables"]["proposal_votes"]["Row"];
export type ProposalComment = Database["public"]["Tables"]["proposal_comments"]["Row"];
export type KYCDocument = Database["public"]["Tables"]["kyc_documents"]["Row"];
export type Document = Database["public"]["Tables"]["documents"]["Row"];
export type AuditTrailEntry = Database["public"]["Tables"]["audit_trail"]["Row"];
export type AuditTrailInsert = Database["public"]["Tables"]["audit_trail"]["Insert"];
export type Milestone = Database["public"]["Tables"]["milestones"]["Row"];
export type CapitalUtilization = Database["public"]["Tables"]["capital_utilization"]["Row"];

// Extended types with relations
export type InvestmentWithManager = Investment & {
  manager: Profile | null;
};

export type ProposalWithDetails = Proposal & {
  investment: Investment;
  submitter: Profile;
  votes: ProposalVote[];
  comments: ProposalComment[];
};

export type PortfolioAssetWithInvestment = PortfolioAsset & {
  investment: Investment;
};
