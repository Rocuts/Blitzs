/**
 * Service Layer Types
 * Shared types for all services
 */

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface KYCStatusResponse {
  status: "pending" | "in_review" | "verified" | "rejected";
  documentVerified: boolean;
  biometricVerified: boolean;
  amlScreeningPassed: boolean;
  rejectionReason?: string;
  verifiedAt?: string;
}

export interface AIInsight {
  type: "success" | "warning" | "danger" | "info" | "suggestion";
  message: string;
  action?: string;
}

export interface AIAnalysisResult {
  score: number;
  insights: AIInsight[];
}

export interface AIDetailedAnalysis {
  score: number;
  breakdown: {
    market: number;
    team: number;
    financial: number;
    technology: number;
  };
  summary: string;
  recommendations: string[];
  similarInvestments: {
    name: string;
    outcome: string;
    roi: number;
  }[];
}

export interface SearchResult {
  id: string;
  type: "investment" | "proposal" | "document";
  title: string;
  description: string;
  url: string;
}
