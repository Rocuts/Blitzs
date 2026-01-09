import type { Investment } from "./investment";
import type { User } from "./user";
import type { AIScore, AIAnalysis } from "./ai";

export type ProposalStatus =
  | "pending_review"
  | "under_review"
  | "approved"
  | "rejected"
  | "revision_requested";

export type ProposalPriority = "low" | "medium" | "high" | "urgent";

export interface Proposal {
  id: string;
  investmentId: string;
  investment: Investment;
  submittedBy: User;
  submittedAt: string;
  status: ProposalStatus;
  priority: ProposalPriority;
  aiScore: AIScore;
  aiAnalysis?: AIAnalysis;
  reviewers: ProposalReviewer[];
  comments: ProposalComment[];
  votes: ProposalVote[];
  deadline: string;
  transactionHash?: string;
  tokenStandard?: string;
}

export interface ProposalReviewer {
  userId: string;
  user: User;
  assignedAt: string;
  reviewedAt?: string;
  status: "pending" | "reviewed";
}

export interface ProposalComment {
  id: string;
  userId: string;
  user: User;
  content: string;
  createdAt: string;
  category: "general" | "risk" | "financial" | "legal";
}

export interface ProposalVote {
  userId: string;
  user?: User;
  vote: "approve" | "reject" | "abstain";
  votedAt: string;
  comment?: string;
}

export interface ProposalQueueItem {
  id: string;
  name: string;
  sector: string;
  stage: string;
  score: number;
  priority: ProposalPriority;
  tokenStandard?: string;
  requestedAmount: number;
  submittedAt: string;
}
