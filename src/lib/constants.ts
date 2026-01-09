// Design tokens
export const COLORS = {
  // Primary palette
  background: {
    primary: "#111722",
    secondary: "#1a2332",
    tertiary: "#243044",
  },
  accent: {
    primary: "#135bec",
    hover: "#1a6ff7",
    muted: "rgba(19, 91, 236, 0.1)",
  },
  text: {
    primary: "#f1f5f9",
    secondary: "#94a3b8",
    muted: "#64748b",
  },
  border: {
    default: "#334155",
    light: "#1e293b",
  },
  // Risk colors
  risk: {
    low: "#10b981",
    moderate: "#f59e0b",
    high: "#ef4444",
  },
  // Status colors
  status: {
    success: "#10b981",
    warning: "#f59e0b",
    error: "#ef4444",
    info: "#135bec",
  },
  // Chart colors
  chart: {
    primary: "#135bec",
    secondary: "#6366f1",
    tertiary: "#8b5cf6",
    quaternary: "#a855f7",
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

// Navigation items by role
export const NAVIGATION_ITEMS: Record<UserRole, { label: string; href: string; icon: string }[]> = {
  investor: [
    { label: "Dashboard", href: "/investor", icon: "dashboard" },
    { label: "My Portfolio", href: "/investor/portfolio", icon: "account_balance" },
    { label: "Marketplace", href: "/marketplace", icon: "storefront" },
    { label: "Traceability", href: "/traceability", icon: "verified" },
    { label: "Analytics", href: "/investor/analytics", icon: "analytics" },
  ],
  asset_manager: [
    { label: "Dashboard", href: "/manager", icon: "dashboard" },
    { label: "Investments", href: "/manager/investments", icon: "account_balance" },
    { label: "New Opportunity", href: "/opportunities/new", icon: "add_circle" },
    { label: "Traceability", href: "/traceability", icon: "verified" },
  ],
  committee: [
    { label: "Review Queue", href: "/committee", icon: "pending_actions" },
    { label: "Approved", href: "/committee/approved", icon: "check_circle" },
    { label: "Rejected", href: "/committee/rejected", icon: "cancel" },
    { label: "Analytics", href: "/committee/analytics", icon: "analytics" },
  ],
  auditor: [
    { label: "Audit Dashboard", href: "/auditor", icon: "fact_check" },
    { label: "Traceability", href: "/traceability", icon: "verified" },
    { label: "Reports", href: "/auditor/reports", icon: "summarize" },
  ],
};

// Secondary navigation (settings, support)
export const SECONDARY_NAV = [
  { label: "Settings", href: "/settings", icon: "settings" },
  { label: "Support", href: "/support", icon: "help" },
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
  name: "CapitalInvest-AI",
  version: "2.0",
  confidence_threshold: 0.7,
} as const;
