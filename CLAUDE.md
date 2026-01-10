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

This is **CapitalInvest**, a Next.js 16 (App Router) investment management platform with AI-powered analysis and blockchain traceability features.

### Route Groups

- `(auth)/` - Authentication flows
  - `/register` - Multi-step registration with Zod validation
  - `/verify` - KYC verification with biometric capture
- `(dashboard)/` - Main application with role-based navigation
  - `/investor` - Investor dashboard (portfolio tracking, ROI)
  - `/committee` - Investment committee review queue
  - `/traceability` - Blockchain audit trail viewer
  - `/opportunities/new` - New investment submission form with AI analysis
  - `/settings` - User profile, password, notifications, security settings
  - `/support` - FAQ, ticket submission, live chat

### User Roles

Four distinct user roles defined in [src/lib/constants.ts](src/lib/constants.ts): `investor`, `asset_manager`, `committee`, `auditor`. Each role has its own navigation structure via `NAVIGATION_ITEMS`.

### Component Organization

- `components/ui/` - Primitive UI components (Button, Card, Input, Badge, Select, etc.)
- `components/layout/` - Page structure (Sidebar, Header, AuthHero)
- `components/data-display/` - Data visualization (MetricCard, DataTable, Timeline, RiskIndicator)
- `components/charts/` - Recharts-based visualizations (PerformanceChart, ROIProjectionChart, AllocationChart)
- `components/ai/` - AI-specific components (AIScoreBadge, AIAnalysisCard, AIInsightSidebar)

All component directories have barrel exports via `index.ts`.

### Type System

Domain types in `src/types/`:
- `user.ts` - User roles, registration
- `investment.ts` - Investment opportunities, asset classes, risk levels
- `portfolio.ts` - Portfolio metrics, allocations, performance
- `proposal.ts` - Committee review workflow
- `ai.ts` - AI scoring, analysis, insights, ROI projections
- `blockchain.ts` - Transaction tracking, audit trails, milestones

### Data Layer

Currently uses mock data in `src/data/` (no backend integration). Import via `@/data`.

### Services Layer

API service modules in `src/services/`:
- `api.ts` - Centralized API client with mock implementations
  - `authApi` - Registration, login, password reset, email verification
  - `kycApi` - Document upload, biometric verification, status checks
  - `investmentApi` - Create, save draft, submit opportunities
  - `aiApi` - Analyze opportunities, get insights, generate summaries
  - `searchApi` - Global search with filters
  - `reportsApi` - Generate audit reports, export portfolio

All API methods return `ApiResponse<T>` with consistent error handling.

### Form Validation

Zod schemas in `src/lib/validations.ts`:
- `registrationSchema` / `registrationStep1Schema` / `registrationStep2Schema`
- `kycDocumentSchema` / `kycBiometricSchema`
- `investmentOpportunitySchema`
- `loginSchema` / `profileUpdateSchema` / `passwordChangeSchema`

Helper: `getFieldError(errors, fieldName)` extracts first error for a field.

### Styling

- Tailwind CSS v4 with custom design tokens in [src/lib/constants.ts](src/lib/constants.ts) (`COLORS`)
- Dark theme by default (`<html className="dark">`)
- Fonts: Manrope (headings) and Noto Sans (body)
- Material Symbols icons loaded via Google Fonts CDN

### Key Patterns

- Utility function `cn()` from `@/lib/utils` for conditional class merging (clsx + tailwind-merge)
- Dashboard layout uses collapsible sidebar with role-based navigation
- Forms use constants for dropdown options (ASSET_CLASSES, SECTORS, REGIONS, etc.)
- Mobile-responsive sidebar with slide-out menu (controlled via `mobileOpen` state)

### Toast Notifications

Use the `useToast` hook from `@/components/ui`:
```tsx
const { success, error, warning, info } = useToast();
success("Title", "Description");
```

Wrapped by `ToastProvider` in `src/components/providers/Providers.tsx`.

### Error Handling

- `error.tsx` and `loading.tsx` files at root and dashboard route levels
- Error boundaries with retry functionality
- Skeleton loading states for dashboard components