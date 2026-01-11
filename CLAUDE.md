# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development Commands

```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Architecture Overview

This is **BLITZS**, a Next.js 16 (App Router) investment management platform with AI-powered analysis, blockchain traceability, and real Supabase backend integration.

### Tech Stack

| Category | Technologies |
|----------|--------------|
| **Framework** | Next.js 16.1.1 (App Router, React 19.2.3) |
| **Styling** | Tailwind CSS v4, PostCSS |
| **Backend/Auth** | Supabase (PostgreSQL, Auth, Storage, RLS) |
| **Charts** | Recharts 3.6.0 |
| **Forms/Validation** | Zod 4.3.5 |
| **Date Handling** | date-fns 4.1.0 |
| **TypeScript** | TypeScript 5 |

---

## Route Groups

### `(auth)/` - Authentication Flows
- `/login` - Email/password login with role-based redirect
- `/register` - Multi-step registration with role selection
- `/verify` - KYC verification with biometric capture

### `(dashboard)/` - Main Application (Role-Based)

**Investor Role:**
- `/investor` - Portfolio dashboard with metrics, charts, ROI tracking
- `/investor/portfolio` - Detailed portfolio view
- `/investor/analytics` - Performance analytics & trends

**Asset Manager Role:**
- `/manager` - Dashboard for creating/managing opportunities
- `/opportunities/new` - Multi-step form for new investment submissions

**Committee Role:**
- `/committee` - Review queue for proposals with AI scores
- `/committee/approved` - Approved investments with tokenization
- `/committee/rejected` - Rejected proposals with reasons
- `/committee/analytics` - Committee analytics & voting stats

**Auditor Role:**
- `/auditor` - Audit dashboard with on-chain/off-chain records, alerts, access control
- `/auditor/reports` - Generate & export audit reports

**Cross-Role Pages:**
- `/marketplace` - Investment opportunities listing
- `/marketplace/[id]` - Dynamic detail page (Overview, Performance, Traceability, Governance tabs)
- `/traceability` - Blockchain audit trail viewer with process tracking
- `/settings` - Profile, password, notifications, security settings
- `/support` - FAQ, ticket submission, live chat

**API Routes:**
- `/auth/callback` - Supabase OAuth callback handler

---

## User Roles & Permissions

Four distinct user roles defined in [src/lib/constants.ts](src/lib/constants.ts):

| Role | Dashboard | Key Permissions |
|------|-----------|-----------------|
| `investor` | `/investor` | Portfolio, marketplace, opportunities, traceability |
| `asset_manager` | `/manager` | Create/manage opportunities, marketplace, traceability |
| `committee` | `/committee` | Review queue, approve/reject proposals, analytics |
| `auditor` | `/auditor` | Full audit access, reports, on-chain/off-chain records |

Role-based navigation is configured via `NAVIGATION_ITEMS` constant.

---

## Component Organization

### UI Components (`components/ui/`)
Primitive components with TypeScript interfaces:
- `Button` - Variants: primary, secondary, outline, ghost, danger
- `Card` - CardHeader, CardContent, CardFooter subcomponents
- `Input` - Password toggle, validation feedback, labels
- `Textarea` - Resizable with placeholder support
- `Select` - Dropdown with options
- `Checkbox` - Accessible with indeterminate state
- `Badge` - Status badges with color variants
- `Avatar` - Initials/image fallback with status indicator
- `Toggle` - Dark/light mode toggle pattern
- `Tabs` - TabsList, TabsTrigger, TabsContent
- `ProgressBar` - Linear & step progress variants
- `Toast` - Notifications via `useToast` hook
- `Skeleton` - Loading states (SkeletonCard, SkeletonTable, SkeletonMetricCard, SkeletonChart)
- `ConfirmDialog` - Confirmation dialog for destructive actions
- `FileDropzone` - Drag-and-drop file upload with validation
- `DemoBanner` - Demo environment notice

### Layout Components (`components/layout/`)
- `Header` - Top navigation with user menu, notifications
- `Sidebar` - Collapsible role-based navigation (desktop & mobile)
- `AuthHero` - Hero section for auth pages

### Data Display (`components/data-display/`)
- `MetricCard` - Key metric display with trend indicators
- `DataTable` - Sortable/filterable table with columns, pagination
- `Timeline` - Blockchain milestone timeline
- `RiskIndicator` - Risk level visualization with gauge
- `ReputationCard` - User reputation display
- `ImpactCard` - Environmental impact metrics

### Charts (`components/charts/`)
All use Recharts library:
- `PerformanceChart` - Line chart for performance trends
- `ROIProjectionChart` - Area chart for ROI forecasts
- `AllocationChart` - Pie/donut chart for portfolio allocation
- `CapitalUtilizationChart` - Bar chart for capital utilization

### AI Components (`components/ai/`)
- `AIScoreBadge` - AI confidence score badge (0-100 with color gradient)
- `AIAnalysisCard` - Card displaying AI insights & recommendations
- `AIInsightSidebar` - Sidebar with AI-generated insights & suggestions

### Providers (`components/providers/`)
- `AuthProvider` - Supabase auth context with session management
- `Providers` - Root provider wrapper (AuthProvider + ToastProvider)

All component directories have barrel exports via `index.ts`.

---

## Type System

Domain types in `src/types/`:

| File | Key Types |
|------|-----------|
| `user.ts` | User, UserRole, RegistrationData, OAuthProvider |
| `investment.ts` | Investment, InvestmentStatus, AssetClass, RiskLevel, Document |
| `portfolio.ts` | Portfolio, Allocation, PerformanceDataPoint, PortfolioMetrics |
| `proposal.ts` | Proposal, ProposalStatus, Priority, Vote, Comment, QueueItem |
| `ai.ts` | AIScore, AIAnalysis, ROIProjection, RiskFactor, AIInsight |
| `blockchain.ts` | AuditTrailEntry, Milestone, CapitalUtilization, InvestmentTraceability |
| `database.ts` | Supabase schema types, all table Row/Insert/Update types, enums |

---

## Services Layer

Real Supabase implementations in `src/services/`:

| Service | File | Key Methods |
|---------|------|-------------|
| **Auth** | `auth.ts` | register(), login(), resetPassword(), verifyEmail() |
| **KYC** | `kyc.ts` | getStatus(), uploadDocument(), verifyBiometric() |
| **Investments** | `investments.ts` | create(), saveDraft(), submit(), getOpportunities(), getById() |
| **Portfolio** | `portfolio.ts` | getMetrics(), getAllocations(), getPerformanceHistory() |
| **Proposals** | `proposals.ts` | getQueue(), getDetail(), submitVote(), addComment() |
| **Audit** | `audit.ts` | getTraceability(), getAuditTrail(), getMilestones() |
| **Documents** | `documents.ts` | uploadFile(), getDocuments(), deleteDocument() |
| **AI** | `api.ts` | analyzeOpportunity(), getInsights(), generateSummary() |

All methods return `ApiResponse<T>` with consistent error handling.

---

## Data Layer

Mock data for development in `src/data/`:
- `mock-users.ts` - Sample user profiles for all roles
- `mock-portfolio.ts` - Portfolio metrics, allocations, assets, performance
- `mock-proposals.ts` - Proposal queue with AI scores and analysis
- `mock-traceability.ts` - Investment traceability, audit trail, milestones

Import via `@/data`.

---

## Supabase Integration

### Database Schema (Migrations in `supabase/migrations/`)
- `001_initial_schema.sql` - Core tables: profiles, investments, portfolios, proposals, comments, kyc_documents, audit_trails, milestones
- `002_storage_buckets.sql` - Storage bucket configuration for file uploads
- `003_rls_policies.sql` - Row-level security policies
- `004_fix_rls_policies.sql` - RLS policy optimizations

### Profile Table Structure
```sql
profiles {
  id (UUID, auth.users FK)
  email, first_name, last_name
  role (investor|asset_manager|committee|auditor)
  organization, avatar_url
  verified, kyc_status
  reputation_score, reputation_level
  created_at, updated_at
}
```

### Supabase Clients (`lib/supabase/`)
- `client.ts` - Browser client with Database type
- `server.ts` - Server client + service role client

---

## Authentication & Authorization

### Middleware (`src/middleware.ts`)
- Protects all dashboard routes
- Fetches user role from `profiles` table
- Enforces role-based route permissions
- Redirects unauthorized users to their default dashboard
- Handles auth redirects for logged-in users

### AuthProvider (`components/providers/AuthProvider.tsx`)
```tsx
const { user, profile, session, loading, signUp, signIn, signOut, refreshProfile } = useAuth();
```
- Subscribes to Supabase auth state changes
- Auto-fetches user profile on auth change
- Provides authentication methods to components

---

## Form Validation

Zod schemas in `src/lib/validations.ts`:

**Auth:**
- `loginSchema` - Email & password validation
- `registrationSchema` - Full registration with role
- `registrationStep1Schema` / `registrationStep2Schema` - Multi-step registration

**KYC:**
- `kycDocumentSchema` - Document upload validation
- `kycBiometricSchema` - Biometric capture validation

**Investments:**
- `investmentOpportunitySchema` - New investment creation

**Profile:**
- `profileUpdateSchema` - Profile edit validation
- `passwordChangeSchema` - Password change validation

Helper: `getFieldError(errors, fieldName)` extracts first error for a field.

---

## Styling

- **Tailwind CSS v4** with PostCSS
- **Dark theme by default** (`<html className="dark">`)
- **Custom design tokens** in `COLORS` constant
- **Fonts:** Manrope (headings), Noto Sans (body)
- **Icons:** Material Symbols (Google Fonts CDN)

---

## Key Patterns

### Utility Functions (`src/lib/utils.ts`)
- `cn()` - clsx + tailwind-merge for conditional Tailwind classes
- `formatCurrency()` - Format numbers as USD
- `formatDate()` - Format dates with date-fns
- `formatNumber()` - Format large numbers with abbreviations
- `truncateAddress()` - Truncate blockchain addresses
- `formatPercentage()` - Format percentages

### Constants (`src/lib/constants.ts`)
- `ASSET_CLASSES` - 7 options (Real Estate, Private Equity, Infrastructure, etc.)
- `SECTORS` - 9 options (Energy, Technology, Healthcare, etc.)
- `REGIONS` - 7 options (North America, Europe, Asia Pacific, etc.)
- `INVESTMENT_TYPES` - 5 options (Equity, Debt, Token Warrant, Convertible, SAFE)
- `RISK_LEVELS` - Low, Moderate, High with colors
- `PROPOSAL_STATUSES` - 5 statuses with colors
- `BLOCKCHAIN_NETWORKS` - Ethereum, Polygon, Arbitrum
- `TOKEN_STANDARDS` - ERC-1400, ERC-1155, ERC-721, ERC-20
- `AI_MODEL` - BLITZS-AI v2.0 configuration

### Toast Notifications
```tsx
const { success, error, warning, info } = useToast();
success("Title", "Description");
```
Wrapped by `ToastProvider` in `src/components/providers/Providers.tsx`.

### Error Handling
- `error.tsx` and `loading.tsx` files at root and dashboard route levels
- Error boundaries with retry functionality
- Skeleton loading states for dashboard components

---

## Project Structure

```
src/
├── app/
│   ├── (auth)/           # Login, register, verify pages
│   ├── (dashboard)/      # Role-based dashboard pages
│   ├── auth/             # Supabase callback routes
│   ├── layout.tsx        # Root layout with providers
│   ├── page.tsx          # Landing page
│   └── globals.css       # Global styles
├── components/
│   ├── ui/               # 15+ primitive UI components
│   ├── layout/           # Header, Sidebar, AuthHero
│   ├── data-display/     # MetricCard, DataTable, Timeline, etc.
│   ├── charts/           # Recharts visualizations
│   ├── ai/               # AI-specific components
│   └── providers/        # AuthProvider, Providers
├── lib/
│   ├── supabase/         # Supabase client configuration
│   ├── constants.ts      # Design tokens, navigation, enums
│   ├── utils.ts          # Helper functions
│   └── validations.ts    # Zod schemas
├── services/             # API layer (real Supabase)
├── types/                # TypeScript definitions
├── data/                 # Mock data for development
└── middleware.ts         # Auth & RBAC middleware

supabase/
└── migrations/           # Database schema & RLS policies
```
