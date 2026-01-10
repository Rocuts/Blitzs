/**
 * API Service Layer
 *
 * This module provides a centralized interface for all API calls.
 * Currently uses mock implementations but is structured for easy
 * backend integration.
 */

import { delay } from "@/lib/utils";
import type { User, UserRole } from "@/types/user";
import type { RegistrationFormData, LoginFormData, InvestmentOpportunityFormData } from "@/lib/validations";

// ============================================
// API Configuration
// ============================================

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

// Simulated network delay for realistic UX
const MOCK_DELAY = 800;

// ============================================
// Response Types
// ============================================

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

// ============================================
// Auth API
// ============================================

export const authApi = {
  async register(data: RegistrationFormData): Promise<ApiResponse<{ user: User; token: string }>> {
    await delay(MOCK_DELAY);

    // Simulate email already exists check
    if (data.email === "existing@example.com") {
      return {
        success: false,
        error: {
          code: "EMAIL_EXISTS",
          message: "An account with this email already exists",
          details: { email: ["This email is already registered"] },
        },
      };
    }

    // Mock successful registration
    const user: User = {
      id: `user_${Date.now()}`,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role as UserRole,
      createdAt: new Date().toISOString(),
      verified: false,
      organization: data.organization,
    };

    return {
      success: true,
      data: {
        user,
        token: `mock_token_${Date.now()}`,
      },
    };
  },

  async login(data: LoginFormData): Promise<ApiResponse<{ user: User; token: string }>> {
    await delay(MOCK_DELAY);

    // Mock credentials check
    if (data.email === "demo@capitalinvest.com" && data.password === "Demo123!") {
      return {
        success: true,
        data: {
          user: {
            id: "user_demo",
            email: data.email,
            firstName: "Demo",
            lastName: "User",
            role: "investor",
            createdAt: "2024-01-01T00:00:00Z",
            verified: true,
            reputationScore: 85,
            reputationLevel: "Gold",
          },
          token: `mock_token_${Date.now()}`,
        },
      };
    }

    return {
      success: false,
      error: {
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password",
      },
    };
  },

  async logout(): Promise<ApiResponse<void>> {
    await delay(300);
    return { success: true };
  },

  async getCurrentUser(): Promise<ApiResponse<User>> {
    await delay(MOCK_DELAY);

    // In a real app, this would validate the session token
    return {
      success: true,
      data: {
        id: "user_demo",
        email: "alex@capitalinvest.com",
        firstName: "Alex",
        lastName: "Morgan",
        role: "investor",
        createdAt: "2024-01-01T00:00:00Z",
        verified: true,
        reputationScore: 92,
        reputationLevel: "Gold",
      },
    };
  },

  async sendVerificationEmail(email: string): Promise<ApiResponse<void>> {
    await delay(MOCK_DELAY);
    return { success: true };
  },

  async verifyEmail(token: string): Promise<ApiResponse<void>> {
    await delay(MOCK_DELAY);
    return { success: true };
  },

  async requestPasswordReset(email: string): Promise<ApiResponse<void>> {
    await delay(MOCK_DELAY);
    return { success: true };
  },

  async resetPassword(token: string, newPassword: string): Promise<ApiResponse<void>> {
    await delay(MOCK_DELAY);
    return { success: true };
  },
};

// ============================================
// KYC API
// ============================================

export interface KYCStatus {
  status: "pending" | "in_progress" | "verified" | "rejected";
  documentVerified: boolean;
  biometricVerified: boolean;
  amlScreeningPassed: boolean;
  rejectionReason?: string;
  verifiedAt?: string;
}

export const kycApi = {
  async getStatus(): Promise<ApiResponse<KYCStatus>> {
    await delay(MOCK_DELAY);
    return {
      success: true,
      data: {
        status: "pending",
        documentVerified: false,
        biometricVerified: false,
        amlScreeningPassed: false,
      },
    };
  },

  async uploadDocument(file: File, documentType: string): Promise<ApiResponse<{ documentId: string }>> {
    await delay(MOCK_DELAY * 2);

    // Simulate file validation
    if (file.size > 5 * 1024 * 1024) {
      return {
        success: false,
        error: {
          code: "FILE_TOO_LARGE",
          message: "File must be less than 5MB",
        },
      };
    }

    return {
      success: true,
      data: { documentId: `doc_${Date.now()}` },
    };
  },

  async submitBiometric(selfieFile: File): Promise<ApiResponse<{ verified: boolean; confidence: number }>> {
    await delay(MOCK_DELAY * 3);

    // Simulate biometric verification
    return {
      success: true,
      data: {
        verified: true,
        confidence: 0.94,
      },
    };
  },

  async submitForReview(): Promise<ApiResponse<void>> {
    await delay(MOCK_DELAY);
    return { success: true };
  },
};

// ============================================
// Investment Opportunities API
// ============================================

export const investmentApi = {
  async createOpportunity(
    data: InvestmentOpportunityFormData
  ): Promise<ApiResponse<{ id: string }>> {
    await delay(MOCK_DELAY);

    return {
      success: true,
      data: { id: `inv_${Date.now()}` },
    };
  },

  async saveDraft(
    data: Partial<InvestmentOpportunityFormData>
  ): Promise<ApiResponse<{ id: string; savedAt: string }>> {
    await delay(500);

    return {
      success: true,
      data: {
        id: `draft_${Date.now()}`,
        savedAt: new Date().toISOString(),
      },
    };
  },

  async runSimulation(id: string): Promise<ApiResponse<{
    aiScore: number;
    riskAssessment: { market: number; regulatory: number; technical: number };
    projectedROI: number;
    recommendation: string;
  }>> {
    await delay(MOCK_DELAY * 3);

    return {
      success: true,
      data: {
        aiScore: 84,
        riskAssessment: {
          market: 45,
          regulatory: 20,
          technical: 65,
        },
        projectedROI: 3.2,
        recommendation: "This investment shows strong potential with manageable risk factors. Consider a split-tranche funding approach.",
      },
    };
  },

  async submitForReview(id: string): Promise<ApiResponse<{ proposalId: string }>> {
    await delay(MOCK_DELAY);

    return {
      success: true,
      data: { proposalId: `prop_${Date.now()}` },
    };
  },

  async submit(
    data: Partial<InvestmentOpportunityFormData> & { documents?: string[] }
  ): Promise<ApiResponse<{ id: string; proposalId: string }>> {
    await delay(MOCK_DELAY * 2);

    // Simulate validation
    if (!data.name || !data.sector || !data.region) {
      return {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Missing required fields",
        },
      };
    }

    return {
      success: true,
      data: {
        id: `inv_${Date.now()}`,
        proposalId: `prop_${Date.now()}`,
      },
    };
  },
};

// ============================================
// AI Analysis API
// ============================================

export const aiApi = {
  async analyzeOpportunity(data: {
    name: string;
    sector: string;
    region?: string;
    description?: string;
    targetAmount?: number;
    expectedROI?: number;
  }): Promise<ApiResponse<{
    score: number;
    insights: Array<{
      type: "success" | "warning" | "danger" | "info" | "suggestion";
      message: string;
      action?: string;
    }>;
  }>> {
    await delay(MOCK_DELAY * 2);

    // Generate dynamic insights based on input
    const insights: Array<{ type: "success" | "warning" | "danger" | "info" | "suggestion"; message: string; action?: string }> = [];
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
        message: "Consider adding a more detailed executive summary to increase investor confidence.",
        action: "Expand Summary",
      });
    } else {
      score += 10;
    }

    if (data.targetAmount && data.targetAmount < 1000000) {
      insights.push({
        type: "warning",
        message: "Target amount may be below typical institutional investment thresholds.",
      });
      score -= 5;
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

  async getAnalysis(investmentId: string): Promise<ApiResponse<{
    score: number;
    breakdown: { market: number; team: number; financial: number; technology: number };
    summary: string;
    recommendations: string[];
    similarInvestments: { name: string; outcome: string; roi: number }[];
  }>> {
    await delay(MOCK_DELAY * 2);

    return {
      success: true,
      data: {
        score: 88,
        breakdown: {
          market: 92,
          team: 85,
          financial: 88,
          technology: 87,
        },
        summary: "Strong market positioning with experienced team. Financial projections are conservative and achievable. Technology stack is modern and scalable.",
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
    await delay(MOCK_DELAY * 2);

    return {
      success: true,
      data: "Nexus Energy Solutions is a renewable energy infrastructure company specializing in grid-scale solar installations with proprietary energy storage technology. The company has demonstrated strong unit economics with a 45% gross margin and is positioned to capture significant market share in the rapidly growing clean energy sector.",
    };
  },
};

// ============================================
// Search API
// ============================================

export const searchApi = {
  async search(query: string, filters?: Record<string, unknown>): Promise<ApiResponse<{
    results: Array<{
      id: string;
      type: "investment" | "proposal" | "document";
      title: string;
      description: string;
      url: string;
    }>;
  }>> {
    await delay(MOCK_DELAY);

    if (!query.trim()) {
      return { success: true, data: { results: [] } };
    }

    // Mock search results
    return {
      success: true,
      data: {
        results: [
          {
            id: "1",
            type: "investment",
            title: "Solaris Renewable Grid",
            description: "Energy sector • Series B",
            url: "/committee",
          },
          {
            id: "2",
            type: "investment",
            title: "Urban Housing Beta",
            description: "Real Estate • Active",
            url: "/investor",
          },
        ],
      },
    };
  },
};

// ============================================
// Reports API
// ============================================

export const reportsApi = {
  async generateAuditReport(investmentId: string): Promise<ApiResponse<{ downloadUrl: string }>> {
    await delay(MOCK_DELAY * 3);

    return {
      success: true,
      data: {
        downloadUrl: `/api/reports/${investmentId}/audit.pdf`,
      },
    };
  },

  async exportPortfolio(format: "pdf" | "csv" | "json"): Promise<ApiResponse<{ downloadUrl: string }>> {
    await delay(MOCK_DELAY * 2);

    return {
      success: true,
      data: {
        downloadUrl: `/api/reports/portfolio.${format}`,
      },
    };
  },
};