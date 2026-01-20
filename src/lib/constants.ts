// Design tokens - 2026 Top-Tier Glassmorphism Palette
export const COLORS = {
  // Primary palette - Light mode defaults (adapts via CSS variables)
  background: {
    primary: "#FAFBFD",
    secondary: "#F1F5F9",
    tertiary: "#E8EEF5",
    elevated: "#FFFFFF",
  },
  // Accent colors - Vibrant Indigo/Violet spectrum
  accent: {
    primary: "#6366F1",
    hover: "#4F46E5",
    muted: "rgba(99, 102, 241, 0.08)",
    secondary: "#8B5CF6",
    tertiary: "#A855F7",
  },
  // Text colors
  text: {
    primary: "#0F172A",
    secondary: "#475569",
    muted: "#94A3B8",
  },
  // Border colors
  border: {
    default: "#E2E8F0",
    light: "rgba(148, 163, 184, 0.2)",
    glass: "rgba(255, 255, 255, 0.5)",
  },
  // Risk colors - Vibrant and clear
  risk: {
    low: "#22C55E",
    moderate: "#F59E0B",
    high: "#EF4444",
  },
  // Status colors
  status: {
    success: "#22C55E",
    successMuted: "rgba(34, 197, 94, 0.1)",
    warning: "#F59E0B",
    warningMuted: "rgba(245, 158, 11, 0.1)",
    error: "#EF4444",
    errorMuted: "rgba(239, 68, 68, 0.1)",
    info: "#0EA5E9",
    infoMuted: "rgba(14, 165, 233, 0.1)",
  },
  // Chart colors - Gradient spectrum
  chart: {
    primary: "#6366F1",
    secondary: "#8B5CF6",
    tertiary: "#A855F7",
    quaternary: "#EC4899",
    quinary: "#0EA5E9",
  },
  // Gradient definitions
  gradients: {
    primary: "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
    secondary: "linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%)",
    accent: "linear-gradient(135deg, #6366F1 0%, #EC4899 100%)",
    success: "linear-gradient(135deg, #22C55E 0%, #10B981 100%)",
  },
} as const;

// User roles
export type UserRole = "investor" | "asset_manager" | "committee" | "auditor";

export const USER_ROLES: { value: UserRole; label: string; description: string; icon: string }[] = [
  {
    value: "investor",
    label: "Investor",
    description: "Track performance and ROI in real-time",
    icon: "account_balance_wallet",
  },
  {
    value: "asset_manager",
    label: "Asset Manager",
    description: "Optimize portfolios with AI-driven insights",
    icon: "trending_up",
  },
  {
    value: "committee",
    label: "Committee",
    description: "Streamline evaluation and approval workflows",
    icon: "groups",
  },
  {
    value: "auditor",
    label: "Auditor",
    description: "Access immutable blockchain records",
    icon: "verified_user",
  },
];

// Navigation items by role - labelKey maps to translations in nav namespace
export const NAVIGATION_ITEMS: Record<UserRole, { labelKey: string; href: string; icon: string }[]> = {
  investor: [
    { labelKey: "dashboard", href: "/investor", icon: "dashboard" },
    { labelKey: "portfolio", href: "/investor/portfolio", icon: "account_balance" },
    { labelKey: "marketplace", href: "/marketplace", icon: "storefront" },
    { labelKey: "traceability", href: "/traceability", icon: "verified" },
    { labelKey: "analytics", href: "/investor/analytics", icon: "analytics" },
  ],
  asset_manager: [
    { labelKey: "dashboard", href: "/manager", icon: "dashboard" },
    { labelKey: "newOpportunity", href: "/opportunities/new", icon: "add_circle" },
    { labelKey: "traceability", href: "/traceability", icon: "verified" },
  ],
  committee: [
    { labelKey: "reviewQueue", href: "/committee", icon: "pending_actions" },
    { labelKey: "approved", href: "/committee/approved", icon: "check_circle" },
    { labelKey: "rejected", href: "/committee/rejected", icon: "cancel" },
    { labelKey: "analytics", href: "/committee/analytics", icon: "analytics" },
  ],
  auditor: [
    { labelKey: "auditDashboard", href: "/auditor", icon: "fact_check" },
    { labelKey: "reports", href: "/auditor/reports", icon: "summarize" },
  ],
};

// Secondary navigation - labelKey maps to translations in nav namespace
export const SECONDARY_NAV = [
  { labelKey: "settings", href: "/settings", icon: "settings" },
  { labelKey: "support", href: "/support", icon: "help" },
];

// Asset class options
export const ASSET_CLASSES = [
  { value: "real_estate", label: "Real Estate" },
  { value: "private_equity", label: "Private Equity" },
  { value: "infrastructure", label: "Infrastructure" },
  { value: "venture_capital", label: "Venture Capital" },
  { value: "debt", label: "Debt/Fixed Income" },
  { value: "renewables", label: "Renewable Energy" },
  { value: "tech", label: "Technology" },
] as const;

// Sector options
export const SECTORS = [
  { value: "energy", label: "Energy" },
  { value: "technology", label: "Technology" },
  { value: "healthcare", label: "Healthcare" },
  { value: "financial", label: "Financial Services" },
  { value: "real_estate", label: "Real Estate" },
  { value: "consumer", label: "Consumer Goods" },
  { value: "industrial", label: "Industrial" },
  { value: "materials", label: "Materials" },
  { value: "utilities", label: "Utilities" },
] as const;

// Region options
export const REGIONS = [
  { value: "north_america", label: "North America" },
  { value: "europe", label: "Europe" },
  { value: "asia_pacific", label: "Asia Pacific" },
  { value: "latin_america", label: "Latin America" },
  { value: "middle_east", label: "Middle East" },
  { value: "africa", label: "Africa" },
  { value: "global", label: "Global" },
] as const;

// Investment types
export const INVESTMENT_TYPES = [
  { value: "equity", label: "Equity" },
  { value: "debt", label: "Debt" },
  { value: "token_warrant", label: "Token Warrant" },
  { value: "convertible", label: "Convertible Note" },
  { value: "safe", label: "SAFE" },
] as const;

// Risk levels
export const RISK_LEVELS = [
  { value: "low", label: "Low Risk", color: COLORS.risk.low },
  { value: "moderate", label: "Moderate Risk", color: COLORS.risk.moderate },
  { value: "high", label: "High Risk", color: COLORS.risk.high },
] as const;

// Registration steps
export const REGISTRATION_STEPS = [
  { id: 1, title: "Select Role", description: "Choose your account type" },
  { id: 2, title: "Account Details", description: "Create your account" },
  { id: 3, title: "Verification", description: "Verify your identity" },
] as const;

// OAuth providers
export const OAUTH_PROVIDERS = [
  { id: "google", name: "Google", icon: "google" },
  { id: "linkedin", name: "LinkedIn", icon: "linkedin" },
] as const;

// Proposal statuses
export const PROPOSAL_STATUSES = [
  { value: "pending_review", label: "Pending Review", color: COLORS.text.muted },
  { value: "under_review", label: "Under Review", color: COLORS.status.warning },
  { value: "approved", label: "Approved", color: COLORS.status.success },
  { value: "rejected", label: "Rejected", color: COLORS.status.error },
  { value: "revision_requested", label: "Revision Requested", color: COLORS.status.warning },
] as const;

// Investment statuses
export const INVESTMENT_STATUSES = [
  { value: "active", label: "Active", color: COLORS.status.success },
  { value: "pending", label: "Pending", color: COLORS.text.muted },
  { value: "completed", label: "Completed", color: COLORS.status.success },
  { value: "cancelled", label: "Cancelled", color: COLORS.status.error },
] as const;

// Milestone statuses
export const MILESTONE_STATUSES = [
  { value: "pending", label: "Pending", color: COLORS.text.muted },
  { value: "in_progress", label: "In Progress", color: COLORS.status.warning },
  { value: "completed", label: "Completed", color: COLORS.status.success },
  { value: "delayed", label: "Delayed", color: COLORS.status.error },
] as const;

// Distribution frequencies
export const DISTRIBUTION_FREQUENCIES = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "annually", label: "Annually" },
  { value: "at_exit", label: "At Exit" },
] as const;

// Form validation patterns
export const VALIDATION = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  password: {
    minLength: 8,
    pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
  },
  phone: /^\+?[\d\s-]{10,}$/,
} as const;

// Blockchain networks
export const BLOCKCHAIN_NETWORKS = [
  { id: "ethereum", name: "Ethereum", explorer: "https://etherscan.io" },
  { id: "polygon", name: "Polygon", explorer: "https://polygonscan.com" },
  { id: "arbitrum", name: "Arbitrum", explorer: "https://arbiscan.io" },
] as const;

// Token standards
export const TOKEN_STANDARDS = [
  { value: "ERC-1400", label: "ERC-1400", description: "Security Token Standard" },
  { value: "ERC-1155", label: "ERC-1155", description: "Multi-Token Standard" },
  { value: "ERC-721", label: "ERC-721", description: "Non-Fungible Token" },
  { value: "ERC-20", label: "ERC-20", description: "Fungible Token" },
] as const;

// Chart time ranges
export const TIME_RANGES = [
  { value: "1M", label: "1M" },
  { value: "3M", label: "3M" },
  { value: "6M", label: "6M" },
  { value: "1Y", label: "1Y" },
  { value: "ALL", label: "ALL" },
] as const;

// AI model info
export const AI_MODEL = {
  name: "BLITZS-AI",
  version: "2.0",
  confidence_threshold: 0.7,
} as const;
