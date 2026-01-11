"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Header } from "@/components/layout";
import { Card, CardHeader, Button, Badge, ProgressBar } from "@/components/ui";
import { Timeline, DataTable, type Column } from "@/components/data-display";
import { PerformanceChart } from "@/components/charts";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui";
import { investmentService } from "@/services";
import { formatCurrency, formatDate, truncateAddress } from "@/lib/utils";
import type { Investment } from "@/types/database";

// Tab types
type TabId = "overview" | "performance" | "traceability" | "governance";

interface TabItem {
  id: TabId;
  label: string;
}

// Tabs will be defined inside component to use translations

// Extended investment type with additional detail fields
interface InvestmentDetail extends Partial<Investment> {
  image_url?: string;
  location?: string;
  current_nav?: number;
  nav_change?: number;
  roi_12m?: number;
  roi_change?: number;
  carbon_offsets?: number;
  esg_score?: number;
  esg_certified?: boolean;
  overview?: string;
  lifecycle_phases?: {
    id: string;
    title: string;
    date: string;
    block_number: string;
    description: string;
    status: "completed" | "in_progress" | "pending";
  }[];
  verification_events?: {
    id: string;
    event: string;
    auditor: string;
    timestamp: string;
    status: "passed" | "pending" | "failed";
    tx_hash: string;
  }[];
  performance_history?: {
    date: string;
    roi: number;
    impact: number;
  }[];
}

// Mock detailed investment data
const mockInvestmentDetails: Record<string, InvestmentDetail> = {
  mock_1: {
    id: "mock_1",
    name: "MinerX Technologies",
    description: "AI-powered mining optimization platform",
    sector: "Technology",
    asset_class: "private_equity",
    region: "North America",
    target_amount: 8000000,
    current_amount: 6500000,
    expected_roi: 50,
    risk_level: "high",
    status: "active",
    blockchain_address: "0x71C839...4f2D9e",
    token_standard: "ERC-1400",
    image_url: "/images/mining-tech.jpg",
    location: "Silicon Valley, USA",
    current_nav: 4240000,
    nav_change: 5.2,
    roi_12m: 12.42,
    roi_change: 1.8,
    carbon_offsets: 8500,
    esg_score: 95,
    esg_certified: true,
    overview: "MinerX Technologies is a cutting-edge mining technology company focused on sustainable extraction methods. The company utilizes advanced AI and robotics to maximize efficiency while minimizing environmental impact. Strategically positioned in key mining regions, MinerX has secured long-term contracts with major industrial partners.",
    lifecycle_phases: [
      { id: "1", title: "Phase 4: Revenue Distribution", date: "Oct 2024", block_number: "#184293", description: "Yield payout initiated for Q3-2023 via smart contract.", status: "completed" },
      { id: "2", title: "Phase 3: Operations Launch", date: "Jan 2024", block_number: "#162011", description: "Successful synchronization with production systems.", status: "completed" },
      { id: "3", title: "Phase 2: Infrastructure Setup", date: "May 2023", block_number: "#149922", description: "Infrastructure completion verified by independent inspectors.", status: "completed" },
      { id: "4", title: "Phase 1: Initial Funding", date: "Jan 2023", block_number: "#128001", description: "Seed funding round completed successfully.", status: "completed" },
    ],
    verification_events: [
      { id: "1", event: "Q3 Impact Verification", auditor: "GreenCert Global", timestamp: "2024-10-12", status: "passed", tx_hash: "0x88...f22a" },
      { id: "2", event: "Smart Contract Audit v2.1", auditor: "Quantstamp Inc.", timestamp: "2024-09-04", status: "passed", tx_hash: "0x41...90cc" },
      { id: "3", event: "Financial Audit Q2", auditor: "Deloitte", timestamp: "2024-07-15", status: "passed", tx_hash: "0x23...8a1b" },
    ],
    performance_history: [
      { date: "2022-11-01", roi: 2.1, impact: 15 },
      { date: "2024-01-01", roi: 4.5, impact: 28 },
      { date: "2024-03-01", roi: 5.8, impact: 42 },
      { date: "2024-05-01", roi: 7.2, impact: 55 },
      { date: "2024-07-01", roi: 9.1, impact: 68 },
      { date: "2024-09-01", roi: 11.2, impact: 78 },
      { date: "2024-11-01", roi: 12.42, impact: 85 },
    ],
  },
  mock_2: {
    id: "mock_2",
    name: "Real Estate con Innovación Modular",
    description: "Modular construction real estate development",
    sector: "Real Estate",
    asset_class: "real_estate",
    region: "Latin America",
    target_amount: 20000000,
    current_amount: 15000000,
    expected_roi: 40,
    risk_level: "moderate",
    status: "active",
    blockchain_address: "0x82D941...5e3F8b",
    token_standard: "ERC-1155",
    image_url: "/images/real-estate.jpg",
    location: "Mexico City, Mexico",
    current_nav: 8500000,
    nav_change: 3.8,
    roi_12m: 9.5,
    roi_change: 1.2,
    carbon_offsets: 12000,
    esg_score: 90,
    esg_certified: true,
    overview: "Real Estate con Innovación Modular is pioneering sustainable housing through modular construction techniques. Our projects reduce construction time by 60% and waste by 80% compared to traditional methods. Currently developing 5 major residential complexes across Latin America.",
    lifecycle_phases: [
      { id: "1", title: "Phase 3: Unit Sales", date: "Nov 2024", block_number: "#192001", description: "Pre-sales commenced for Phase 1 units.", status: "in_progress" },
      { id: "2", title: "Phase 2: Construction", date: "Jun 2024", block_number: "#175022", description: "Modular assembly 75% complete.", status: "completed" },
      { id: "3", title: "Phase 1: Land Acquisition", date: "Jan 2024", block_number: "#158001", description: "Strategic land parcels secured.", status: "completed" },
    ],
    verification_events: [
      { id: "1", event: "Construction Milestone Audit", auditor: "KPMG", timestamp: "2024-11-01", status: "passed", tx_hash: "0x92...d41e" },
      { id: "2", event: "ESG Compliance Review", auditor: "Sustainalytics", timestamp: "2024-08-15", status: "passed", tx_hash: "0x55...7b2c" },
    ],
    performance_history: [
      { date: "2024-01-01", roi: 1.2, impact: 20 },
      { date: "2024-03-01", roi: 3.1, impact: 35 },
      { date: "2024-05-01", roi: 5.4, impact: 50 },
      { date: "2024-07-01", roi: 7.2, impact: 65 },
      { date: "2024-09-01", roi: 8.8, impact: 78 },
      { date: "2024-11-01", roi: 9.5, impact: 85 },
    ],
  },
  mock_3: {
    id: "mock_3",
    name: "Startups Innovation Fund",
    description: "Early-stage technology startups portfolio",
    sector: "Technology",
    asset_class: "venture_capital",
    region: "Global",
    target_amount: 5000000,
    current_amount: 4200000,
    expected_roi: 45,
    risk_level: "high",
    status: "active",
    blockchain_address: "0x93E052...6f4A7c",
    token_standard: "ERC-1400",
    image_url: "/images/startups.jpg",
    location: "Global Portfolio",
    current_nav: 2100000,
    nav_change: 8.5,
    roi_12m: 18.3,
    roi_change: 4.2,
    carbon_offsets: 3200,
    esg_score: 85,
    esg_certified: true,
    overview: "Startups Innovation Fund invests in early-stage technology companies with high growth potential. Our portfolio includes 15 startups across AI, fintech, and cleantech sectors. Fund managers have 20+ years combined experience in venture capital.",
    lifecycle_phases: [
      { id: "1", title: "Portfolio Expansion", date: "Oct 2024", block_number: "#188001", description: "3 new portfolio companies added.", status: "in_progress" },
      { id: "2", title: "Fund Deployment", date: "Apr 2024", block_number: "#168001", description: "Initial capital deployed to 12 startups.", status: "completed" },
      { id: "3", title: "Fund Launch", date: "Jan 2024", block_number: "#155001", description: "Fund structure finalized and launched.", status: "completed" },
    ],
    verification_events: [
      { id: "1", event: "Portfolio Valuation", auditor: "EY", timestamp: "2024-10-20", status: "passed", tx_hash: "0x77...a92f" },
      { id: "2", event: "Fund Compliance Audit", auditor: "PwC", timestamp: "2024-06-10", status: "passed", tx_hash: "0x33...c81d" },
    ],
    performance_history: [
      { date: "2024-01-01", roi: 0, impact: 10 },
      { date: "2024-03-01", roi: 5.2, impact: 25 },
      { date: "2024-05-01", roi: 9.8, impact: 40 },
      { date: "2024-07-01", roi: 12.5, impact: 55 },
      { date: "2024-09-01", roi: 15.8, impact: 70 },
      { date: "2024-11-01", roi: 18.3, impact: 82 },
    ],
  },
  mock_4: {
    id: "mock_4",
    name: "Capital Market Fund",
    description: "Diversified fixed-income securities portfolio",
    sector: "Financial Services",
    asset_class: "debt",
    region: "Global",
    target_amount: 2000000,
    current_amount: 1800000,
    expected_roi: 48,
    risk_level: "moderate",
    status: "active",
    blockchain_address: "0xa4F163...7g5B8d",
    token_standard: "ERC-1400",
    image_url: "/images/capital-market.jpg",
    location: "New York, USA",
    current_nav: 950000,
    nav_change: 2.1,
    roi_12m: 6.8,
    roi_change: 0.5,
    carbon_offsets: 1500,
    esg_score: 78,
    esg_certified: false,
    overview: "Capital Market Fund provides stable returns through a diversified portfolio of investment-grade bonds and fixed-income securities. The fund focuses on capital preservation while generating consistent income for investors.",
    lifecycle_phases: [
      { id: "1", title: "Q4 Distributions", date: "Dec 2024", block_number: "#195001", description: "Quarterly dividend distribution scheduled.", status: "pending" },
      { id: "2", title: "Portfolio Rebalancing", date: "Sep 2024", block_number: "#182001", description: "Quarterly rebalancing completed.", status: "completed" },
      { id: "3", title: "Fund Inception", date: "Mar 2024", block_number: "#162001", description: "Fund launched with initial capital.", status: "completed" },
    ],
    verification_events: [
      { id: "1", event: "NAV Verification", auditor: "BDO", timestamp: "2024-09-30", status: "passed", tx_hash: "0x66...b73e" },
      { id: "2", event: "Custody Audit", auditor: "State Street", timestamp: "2024-06-30", status: "passed", tx_hash: "0x44...d62a" },
    ],
    performance_history: [
      { date: "2024-03-01", roi: 0.8, impact: 5 },
      { date: "2024-05-01", roi: 2.4, impact: 12 },
      { date: "2024-07-01", roi: 4.1, impact: 18 },
      { date: "2024-09-01", roi: 5.5, impact: 25 },
      { date: "2024-11-01", roi: 6.8, impact: 30 },
    ],
  },
};

// Verification ledger columns
interface VerificationEvent {
  id: string;
  event: string;
  auditor: string;
  timestamp: string;
  status: "passed" | "pending" | "failed";
  tx_hash: string;
}

export default function InvestmentDetailPage() {
  const params = useParams();
  const { profile } = useAuth();
  const { success, error: showError } = useToast();
  const t = useTranslations("marketplace");

  const tabs: TabItem[] = [
    { id: "overview", label: t("overview") },
    { id: "performance", label: t("performanceMetrics") },
    { id: "traceability", label: t("blockchainTraceability") },
    { id: "governance", label: t("governanceVoting") },
  ];

  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [timeRange, setTimeRange] = useState<"1M" | "6M" | "1Y" | "All">("1Y");
  const [loading, setLoading] = useState(true);
  const [investment, setInvestment] = useState<InvestmentDetail | null>(null);
  const [usingSampleData, setUsingSampleData] = useState(false);

  const investmentId = params.id as string;

  useEffect(() => {
    async function fetchInvestment() {
      setLoading(true);
      try {
        // Try to fetch real investment data
        const result = await investmentService.getInvestmentById(investmentId);

        if (result.success && result.data) {
          // Merge with mock detail data for demo purposes
          const mockDetail = mockInvestmentDetails[investmentId];
          setInvestment({
            ...result.data,
            ...mockDetail,
          });
          setUsingSampleData(false);
        } else {
          // Fall back to mock data
          const mockDetail = mockInvestmentDetails[investmentId];
          if (mockDetail) {
            setInvestment(mockDetail);
            setUsingSampleData(true);
          }
        }
      } catch (err) {
        console.error("Failed to fetch investment:", err);
        const mockDetail = mockInvestmentDetails[investmentId];
        if (mockDetail) {
          setInvestment(mockDetail);
          setUsingSampleData(true);
        }
      } finally {
        setLoading(false);
      }
    }

    if (investmentId) {
      fetchInvestment();
    }
  }, [investmentId]);

  const userName = profile ? `${profile.first_name} ${profile.last_name}` : "User";

  const verificationColumns: Column<VerificationEvent>[] = [
    {
      key: "event",
      header: t("event"),
      render: (value) => <span className="font-medium text-foreground">{String(value)}</span>,
    },
    {
      key: "auditor",
      header: t("auditor"),
      render: (value) => <span className="text-foreground-secondary">{String(value)}</span>,
    },
    {
      key: "timestamp",
      header: t("timestamp"),
      render: (value) => <span className="text-foreground-secondary">{formatDate(String(value), "short")}</span>,
    },
    {
      key: "status",
      header: t("status"),
      render: (value) => (
        <Badge variant={value === "passed" ? "success" : value === "pending" ? "warning" : "danger"} size="sm">
          {String(value)}
        </Badge>
      ),
    },
    {
      key: "tx_hash",
      header: t("txHash"),
      render: (value) => (
        <code className="text-xs text-accent font-mono">{String(value)}</code>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header title={t("investmentDetails")} userName={userName} />
        <div className="p-6 flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-accent"></div>
            <p className="text-foreground-secondary">{t("loadingDetails")}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!investment) {
    return (
      <div className="min-h-screen">
        <Header title={t("investmentNotFound")} userName={userName} />
        <div className="p-6 flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <span className="material-symbols-outlined text-6xl text-foreground-muted mb-4">
              error_outline
            </span>
            <p className="text-foreground-secondary mb-4">{t("investmentNotFound")}</p>
            <Link href="/marketplace">
              <Button>{t("backToMarketplace")}</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const deploymentPercentage = ((investment.current_amount || 0) / (investment.target_amount || 1)) * 100;

  return (
    <div className="min-h-screen">
      <Header
        title=""
        userName={userName}
        breadcrumbs={[
          { label: t("title"), href: "/marketplace" },
          { label: investment.sector || t("investment") },
          { label: investment.name || t("details") },
        ]}
      />

      <div className="p-6 space-y-6">
        {/* Asset Header */}
        <Card padding="lg">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Asset Image */}
            <div className="w-full md:w-40 h-40 rounded-xl bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center overflow-hidden">
              {investment.image_url ? (
                <Image
                  src={investment.image_url}
                  alt={investment.name || ""}
                  width={160}
                  height={160}
                  className="object-cover w-full h-full"
                />
              ) : (
                <span className="material-symbols-outlined text-6xl text-accent/50">
                  {investment.asset_class === "real_estate" ? "apartment" :
                   investment.asset_class === "venture_capital" ? "rocket_launch" :
                   investment.asset_class === "debt" ? "account_balance" : "solar_power"}
                </span>
              )}
            </div>

            {/* Asset Info */}
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-2xl font-display font-bold text-foreground">
                      {investment.name}
                    </h1>
                    <Badge variant="success" size="sm" icon="circle">
                      {t("live")}
                    </Badge>
                  </div>
                  <p className="text-foreground-secondary mb-2">
                    {investment.description} • {investment.location}
                  </p>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-[16px] text-foreground-muted">
                      link
                    </span>
                    <code className="font-mono text-foreground-muted bg-background-tertiary px-2 py-1 rounded">
                      {investment.blockchain_address || "0x0000...0000"}
                    </code>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3">
                  <Button variant="secondary" icon="edit">
                    {t("manage")}
                  </Button>
                  <Button icon="download">
                    {t("downloadReport")}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Tab Navigation */}
        <div className="border-b border-border-light">
          <nav className="flex gap-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-4 text-sm font-medium transition-colors relative ${
                  activeTab === tab.id
                    ? "text-foreground"
                    : "text-foreground-muted hover:text-foreground-secondary"
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card padding="lg">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-foreground-secondary mb-1">{t("investedCapital")}</p>
                    <p className="text-3xl font-display font-bold text-foreground">
                      ${((investment.current_nav || 0) / 1000000).toFixed(2)}M
                    </p>
                  </div>
                  <Badge variant="success" size="sm">
                    +{investment.nav_change || 0}%
                  </Badge>
                </div>
                <ProgressBar value={deploymentPercentage} variant="gradient" size="sm" className="mt-4" />
              </Card>

              <Card padding="lg">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-foreground-secondary mb-1">{t("roi12m")}</p>
                    <p className="text-3xl font-display font-bold text-foreground">
                      {investment.roi_12m || 0}%
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="material-symbols-outlined text-[14px] text-accent">
                        verified
                      </span>
                      <span className="text-xs text-foreground-muted">{t("onChainVerified")}</span>
                    </div>
                  </div>
                  <Badge variant="success" size="sm">
                    +{investment.roi_change || 0}%
                  </Badge>
                </div>
              </Card>

              <Card padding="lg">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-foreground-secondary mb-1">{t("carbonOffsets")}</p>
                    <p className="text-3xl font-display font-bold text-foreground">
                      {((investment.carbon_offsets || 0) / 1000).toFixed(1)}k
                      <span className="text-lg font-normal text-foreground-muted ml-1">tCO2e</span>
                    </p>
                    {investment.esg_certified && (
                      <div className="flex items-center gap-2 mt-2">
                        <span className="w-2 h-2 rounded-full bg-success"></span>
                        <span className="text-xs text-success">{t("esgCertified")}</span>
                      </div>
                    )}
                  </div>
                  <Badge variant="info" size="sm">
                    {t("targetMet")}
                  </Badge>
                </div>
              </Card>

              <Card padding="lg">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-foreground-secondary mb-1">{t("reputationScore")}</p>
                    <div className="flex items-center gap-2">
                      <p className="text-3xl font-display font-bold text-foreground">
                        {investment.esg_score || 85}
                      </p>
                      <span className="material-symbols-outlined text-warning text-[24px]">star</span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="material-symbols-outlined text-[14px] text-success">
                        trending_up
                      </span>
                      <span className="text-xs text-foreground-muted">{t("topPercent", { percent: 15 })}</span>
                    </div>
                  </div>
                  <Badge variant="warning" size="sm">
                    {t("elite")}
                  </Badge>
                </div>
              </Card>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Performance Chart */}
              <Card padding="lg" className="lg:col-span-2">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="font-display font-semibold text-foreground text-lg">
                      {t("performanceImpact")}
                    </h3>
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-accent"></span>
                        <span className="text-xs text-foreground-muted">{t("historicalRoi")}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-success"></span>
                        <span className="text-xs text-foreground-muted">{t("environmentalImpact")}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 bg-background-tertiary rounded-lg p-1">
                    {(["1M", "6M", "1Y", "All"] as const).map((range) => (
                      <button
                        key={range}
                        onClick={() => setTimeRange(range)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                          timeRange === range
                            ? "bg-accent text-white"
                            : "text-foreground-muted hover:text-foreground"
                        }`}
                      >
                        {range}
                      </button>
                    ))}
                  </div>
                </div>
                <PerformanceChart
                  data={(investment.performance_history || []).map((p) => ({
                    month: p.date,
                    value: p.roi,
                    returns: p.impact / 10,
                  }))}
                  height={280}
                  showReturns
                />
              </Card>

              {/* Asset Overview & Lifecycle */}
              <div className="space-y-6">
                {/* Asset Overview */}
                <Card padding="lg">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="material-symbols-outlined text-accent text-[20px]">
                      info
                    </span>
                    <h3 className="font-display font-semibold text-foreground">
                      {t("assetOverview")}
                    </h3>
                  </div>
                  <p className="text-sm text-foreground-secondary leading-relaxed mb-4">
                    {investment.overview}
                  </p>
                  <div className="flex items-center justify-between pt-4 border-t border-border-light">
                    <span className="text-sm text-foreground-muted">{t("esgAlignment")}</span>
                    <span className="text-sm font-semibold text-success">
                      {t("score")}: {investment.esg_score || 0}/100
                    </span>
                  </div>
                </Card>

                {/* Lifecycle Timeline */}
                <Card padding="lg">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display font-semibold text-foreground">
                      {t("lifecycleTimeline")}
                    </h3>
                    <Badge variant="success" size="sm">
                      {t("latestOperational")}
                    </Badge>
                  </div>
                  <div className="space-y-4">
                    {(investment.lifecycle_phases || []).map((phase, index) => (
                      <div key={phase.id} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div className={`w-3 h-3 rounded-full ${
                            phase.status === "completed" ? "bg-accent" :
                            phase.status === "in_progress" ? "bg-warning" : "bg-foreground-muted"
                          }`} />
                          {index < (investment.lifecycle_phases?.length || 0) - 1 && (
                            <div className="w-0.5 h-full bg-border-light mt-1" />
                          )}
                        </div>
                        <div className="pb-4">
                          <p className="font-medium text-foreground text-sm">
                            {phase.title}
                          </p>
                          <p className="text-xs text-foreground-muted mt-0.5">
                            {phase.date} • Block {phase.block_number}
                          </p>
                          <p className="text-xs text-foreground-secondary mt-1">
                            {phase.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </div>

            {/* Verification Ledger */}
            <Card padding="lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-semibold text-foreground text-lg">
                  {t("verificationLedger")}
                </h3>
                <Button variant="ghost" size="sm" icon="open_in_new">
                  {t("viewFullLedger")}
                </Button>
              </div>
              <DataTable
                columns={verificationColumns}
                data={investment.verification_events || []}
                getRowKey={(row) => row.id}
                ariaLabel="Verification ledger"
              />
            </Card>

            {/* Investment Assurance */}
            <Card padding="lg" className="bg-accent/10 border-accent/20">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                  <span className="material-symbols-outlined text-accent">
                    verified_user
                  </span>
                </div>
                <div className="flex-1">
                  <h3 className="font-display font-semibold text-foreground text-lg mb-2">
                    {t("investmentAssurance")}
                  </h3>
                  <p className="text-sm text-foreground-secondary mb-4">
                    {t("assuranceDesc")}
                  </p>
                  <Button variant="secondary" icon="description">
                    {t("legalDocumentation")}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}

        {activeTab === "performance" && (
          <Card padding="lg">
            <CardHeader title={t("performanceMetrics")} description={t("detailedPerformance")} />
            <div className="py-12 text-center text-foreground-muted">
              <span className="material-symbols-outlined text-4xl mb-2">analytics</span>
              <p>{t("performanceComingSoon")}</p>
            </div>
          </Card>
        )}

        {activeTab === "traceability" && (
          <Card padding="lg">
            <CardHeader title={t("blockchainTraceability")} description={t("fullAuditTrail")} />
            <div className="mt-6">
              <Timeline
                entries={(investment.verification_events || []).map((event) => ({
                  id: event.id,
                  date: event.timestamp,
                  title: event.event,
                  description: t("auditedBy", { auditor: event.auditor }),
                  status: event.status === "passed" ? "VERIFIED" : "PENDING",
                  hash: event.tx_hash,
                }))}
              />
            </div>
          </Card>
        )}

        {activeTab === "governance" && (
          <Card padding="lg">
            <CardHeader title={t("governanceVoting")} description={t("participateGovernance")} />
            <div className="py-12 text-center text-foreground-muted">
              <span className="material-symbols-outlined text-4xl mb-2">how_to_vote</span>
              <p>{t("governanceComingSoon")}</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
