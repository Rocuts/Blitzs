export {
  authApi,
  kycApi,
  investmentApi,
  portfolioApi,
  proposalApi,
  auditApi,
  aiApi,
  searchApi,
  reportsApi,
  type ApiResponse,
  type PaginatedResponse,
  type KYCStatus,
} from "./api";

// Also export the service types
export type {
  KYCStatusResponse,
  AIInsight,
  AIAnalysisResult,
  AIDetailedAnalysis,
  SearchResult,
} from "./types";

// Export portfolio service types
export type {
  PortfolioMetrics,
  PortfolioAllocation,
  PerformanceDataPoint,
} from "./portfolio";

// Export audit service types
export type { InvestmentTraceability } from "./audit";

// Export document service
export { documentService } from "./documents";
export type { UploadedDocument } from "./documents";

// Export investment service
export { investmentService } from "./investments";

// Export manager service
export { managerService } from "./manager";
export type {
  ManagedFund,
  ManagerMetrics,
  ManagerPerformancePoint,
} from "./manager";
