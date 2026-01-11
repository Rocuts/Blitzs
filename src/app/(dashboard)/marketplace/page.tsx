"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/layout";
import { Card, CardHeader, Button, Badge, Input, Select } from "@/components/ui";
import { AIScoreBadge } from "@/components/ai";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui";
import { investmentService, portfolioApi } from "@/services";
import { formatCurrency } from "@/lib/utils";
import { SECTORS, RISK_LEVELS } from "@/lib/constants";
import type { Investment } from "@/types/database";

// Extended type for marketplace opportunities (includes fields not in DB)
interface MarketplaceOpportunity extends Partial<Investment> {
  min_investment?: number;
  ai_score?: number;
  impact_score?: number;
}

// Fallback mock data when no opportunities exist in database
const mockOpportunities: MarketplaceOpportunity[] = [
  {
    id: "mock_1",
    name: "MinerX Technologies",
    sector: "Technology",
    asset_class: "private_equity",
    target_amount: 8000000,
    min_investment: 50000,
    risk_level: "high",
    expected_roi: 50,
    investment_type: "equity",
    token_standard: "ERC-1400",
    status: "active",
    ai_score: 92,
    impact_score: 95,
  },
  {
    id: "mock_2",
    name: "Real Estate con Innovación Modular",
    sector: "Real Estate",
    asset_class: "real_estate",
    target_amount: 20000000,
    min_investment: 100000,
    risk_level: "moderate",
    expected_roi: 40,
    investment_type: "equity",
    token_standard: "ERC-1155",
    status: "active",
    ai_score: 94,
    impact_score: 90,
  },
  {
    id: "mock_3",
    name: "Startups Innovation Fund",
    sector: "Technology",
    asset_class: "venture_capital",
    target_amount: 5000000,
    min_investment: 25000,
    risk_level: "high",
    expected_roi: 45,
    investment_type: "safe",
    token_standard: "ERC-1400",
    status: "active",
    ai_score: 92,
    impact_score: 85,
  },
  {
    id: "mock_4",
    name: "Capital Market Fund",
    sector: "Financial Services",
    asset_class: "debt",
    target_amount: 2000000,
    min_investment: 10000,
    risk_level: "moderate",
    expected_roi: 48,
    investment_type: "equity",
    token_standard: "ERC-1400",
    status: "active",
    ai_score: 88,
    impact_score: 78,
  },
];

// Get AI score - use predefined score or generate one
function getAIScore(opportunity: MarketplaceOpportunity): number {
  // Use predefined score if available
  if (opportunity.ai_score) {
    return opportunity.ai_score;
  }

  // Generate score algorithmically
  const baseScore = 70;
  let score = baseScore;

  if (opportunity.expected_roi) {
    score += Math.min(15, opportunity.expected_roi * 0.5);
  }
  if (opportunity.risk_level === "low") score += 5;
  if (opportunity.risk_level === "moderate") score += 3;
  if (opportunity.risk_level === "high") score -= 2;
  if (opportunity.token_standard) score += 3;

  return Math.min(100, Math.max(0, Math.round(score)));
}

interface InvestModalProps {
  opportunity: MarketplaceOpportunity;
  onClose: () => void;
  onInvest: (amount: number) => Promise<void>;
  isLoading: boolean;
}

function InvestModal({ opportunity, onClose, onInvest, isLoading }: InvestModalProps) {
  const [amount, setAmount] = useState(opportunity.min_investment || 10000);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-background-secondary rounded-xl border border-border-light p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-display font-semibold text-foreground">
            Invest in {opportunity.name}
          </h3>
          <button
            onClick={onClose}
            className="text-foreground-muted hover:text-foreground"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-background-tertiary">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-foreground-secondary">Target Raise</span>
              <span className="font-medium text-foreground">
                {formatCurrency(opportunity.target_amount || 0)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-foreground-secondary">Min Investment</span>
              <span className="font-medium text-foreground">
                {formatCurrency(opportunity.min_investment || 10000)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-foreground-secondary">Expected Return</span>
              <span className="font-medium text-success">
                {opportunity.expected_roi}% annually
              </span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Investment Amount (USD)
            </label>
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              min={opportunity.min_investment || 10000}
              step={1000}
            />
            <p className="text-xs text-foreground-muted mt-1">
              Minimum: {formatCurrency(opportunity.min_investment || 10000)}
            </p>
          </div>

          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={() => onInvest(amount)}
              disabled={isLoading || amount < (opportunity.min_investment || 10000)}
            >
              {isLoading ? "Processing..." : "Confirm Investment"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface DetailModalProps {
  opportunity: MarketplaceOpportunity;
  onClose: () => void;
  onInvest: () => void;
}

function DetailModal({ opportunity, onClose, onInvest }: DetailModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-background-secondary rounded-xl border border-border-light p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="text-xl font-display font-semibold text-foreground">
              {opportunity.name}
            </h3>
            <p className="text-sm text-foreground-secondary mt-1">
              {opportunity.sector} • {opportunity.asset_class?.replace("_", " ")}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-foreground-muted hover:text-foreground"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          <div className="p-4 rounded-lg bg-background-tertiary">
            <p className="text-sm text-foreground-secondary">Target Raise</p>
            <p className="text-xl font-bold text-foreground mt-1">
              {formatCurrency(opportunity.target_amount || 0)}
            </p>
          </div>
          <div className="p-4 rounded-lg bg-background-tertiary">
            <p className="text-sm text-foreground-secondary">Profitability</p>
            <p className="text-xl font-bold text-success mt-1">
              {opportunity.expected_roi}%
            </p>
          </div>
          <div className="p-4 rounded-lg bg-background-tertiary">
            <p className="text-sm text-foreground-secondary">Impact Score</p>
            <p className="text-xl font-bold text-accent mt-1">
              {opportunity.impact_score || 80}/100
            </p>
          </div>
          <div className="p-4 rounded-lg bg-background-tertiary">
            <p className="text-sm text-foreground-secondary">AI Score</p>
            <p className="text-xl font-bold text-foreground mt-1">
              {getAIScore(opportunity)}
            </p>
          </div>
          <div className="p-4 rounded-lg bg-background-tertiary">
            <p className="text-sm text-foreground-secondary">Investment Modality</p>
            <p className="text-xl font-bold text-foreground mt-1 capitalize">
              {opportunity.investment_type?.replace("_", " ") || "Equity"}
            </p>
          </div>
          <div className="p-4 rounded-lg bg-background-tertiary">
            <p className="text-sm text-foreground-secondary">Min Investment</p>
            <p className="text-xl font-bold text-foreground mt-1">
              {formatCurrency(opportunity.min_investment || 10000)}
            </p>
          </div>
        </div>

        <div className="mb-6">
          <h4 className="font-medium text-foreground mb-2">Description</h4>
          <p className="text-foreground-secondary text-sm">
            {opportunity.description ||
              "This investment opportunity offers exposure to high-quality assets with strong growth potential. The fund is managed by experienced professionals with a proven track record in the sector."}
          </p>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <Badge
            variant={
              opportunity.risk_level === "low"
                ? "success"
                : opportunity.risk_level === "moderate"
                ? "warning"
                : "danger"
            }
          >
            {opportunity.risk_level || "moderate"} risk
          </Badge>
          {opportunity.token_standard && (
            <Badge variant="info">{opportunity.token_standard}</Badge>
          )}
          {opportunity.smart_contract_enabled && (
            <Badge variant="default" icon="verified">
              Smart Contract Enabled
            </Badge>
          )}
        </div>

        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={onClose}>
            Close
          </Button>
          <Button className="flex-1" onClick={onInvest}>
            Invest Now
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function MarketplacePage() {
  const { profile } = useAuth();
  const router = useRouter();
  const { success, error: showError } = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSector, setSelectedSector] = useState("");
  const [selectedRisk, setSelectedRisk] = useState("");
  const [loading, setLoading] = useState(true);
  const [opportunities, setOpportunities] = useState<MarketplaceOpportunity[]>([]);
  const [usingSampleData, setUsingSampleData] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState<MarketplaceOpportunity | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showInvestModal, setShowInvestModal] = useState(false);
  const [isInvesting, setIsInvesting] = useState(false);

  useEffect(() => {
    async function fetchOpportunities() {
      setLoading(true);
      try {
        const result = await investmentService.getMarketplaceOpportunities();

        if (result.success && result.data && result.data.length > 0) {
          setOpportunities(result.data);
          setUsingSampleData(false);
        } else {
          // Use mock data if no opportunities in database
          setOpportunities(mockOpportunities);
          setUsingSampleData(true);
        }
      } catch (err) {
        console.error("Failed to fetch opportunities:", err);
        setOpportunities(mockOpportunities);
        setUsingSampleData(true);
      } finally {
        setLoading(false);
      }
    }

    fetchOpportunities();
  }, []);

  const filteredOpportunities = opportunities.filter((opp) => {
    const matchesSearch = opp.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSector = !selectedSector || opp.sector?.toLowerCase() === selectedSector;
    const matchesRisk = !selectedRisk || opp.risk_level === selectedRisk;
    return matchesSearch && matchesSector && matchesRisk;
  });

  const handleLearnMore = (opportunity: MarketplaceOpportunity) => {
    setSelectedOpportunity(opportunity);
    setShowDetailModal(true);
  };

  const handleInvestClick = (opportunity: MarketplaceOpportunity) => {
    setSelectedOpportunity(opportunity);
    setShowInvestModal(true);
  };

  const handleInvest = async (amount: number) => {
    if (!selectedOpportunity?.id) return;

    setIsInvesting(true);
    try {
      // For mock data, simulate the investment
      if (usingSampleData || selectedOpportunity.id.startsWith("mock_")) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        success("Investment Successful", `You have invested ${formatCurrency(amount)} in ${selectedOpportunity.name}`);
        setShowInvestModal(false);
        setSelectedOpportunity(null);
        router.push("/investor/portfolio");
        return;
      }

      // Real investment via portfolio API
      const result = await portfolioApi.addToPortfolio(selectedOpportunity.id, amount);

      if (result.success) {
        success("Investment Successful", `You have invested ${formatCurrency(amount)} in ${selectedOpportunity.name}`);
        setShowInvestModal(false);
        setSelectedOpportunity(null);
        router.push("/investor/portfolio");
      } else {
        showError("Investment Failed", result.error?.message || "Failed to process investment");
      }
    } catch (err) {
      showError("Investment Failed", "An unexpected error occurred");
      console.error(err);
    } finally {
      setIsInvesting(false);
    }
  };

  const userName = profile ? `${profile.first_name} ${profile.last_name}` : "User";

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header
          title="Marketplace"
          subtitle="Discover vetted investment opportunities"
          userName={userName}
          notificationCount={0}
        />
        <div className="p-6 flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-accent"></div>
            <p className="text-foreground-secondary">Loading opportunities...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header
        title="Marketplace"
        subtitle="Discover vetted investment opportunities"
        userName={userName}
        notificationCount={3}
      />

      <div className="p-6 space-y-6">
        {/* Demo Mode Banner */}
        {usingSampleData && (
          <div className="rounded-lg border border-accent/20 bg-accent/5 p-4">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-accent text-[20px] mt-0.5">
                auto_awesome
              </span>
              <div>
                <p className="text-sm font-medium text-accent">Demo Mode</p>
                <p className="text-xs text-foreground-secondary mt-1">
                  Showing sample investment opportunities. In production, these will be fetched from approved proposals.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <Card padding="md">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px]">
              <Input
                placeholder="Search opportunities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                icon="search"
              />
            </div>
            <Select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              options={[{ value: "", label: "All Sectors" }, ...SECTORS]}
              className="w-[180px]"
            />
            <Select
              value={selectedRisk}
              onChange={(e) => setSelectedRisk(e.target.value)}
              options={[{ value: "", label: "All Risk Levels" }, ...RISK_LEVELS]}
              className="w-[180px]"
            />
            <Button variant="secondary" icon="tune">
              More Filters
            </Button>
          </div>
        </Card>

        {/* Opportunities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOpportunities.map((opportunity) => (
            <Card key={opportunity.id} padding="lg" className="hover:border-accent/50 transition-colors">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-display font-semibold text-foreground text-lg">
                    {opportunity.name}
                  </h3>
                  <p className="text-sm text-foreground-secondary mt-1">
                    {opportunity.sector} • {opportunity.asset_class?.replace("_", " ")}
                  </p>
                </div>
                <AIScoreBadge score={getAIScore(opportunity)} size="sm" />
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foreground-secondary">Target Raise</span>
                  <span className="font-medium text-foreground">
                    {formatCurrency(opportunity.target_amount || 0)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foreground-secondary">Profitability</span>
                  <span className="font-medium text-success">
                    {opportunity.expected_roi}%
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foreground-secondary">Impact Score</span>
                  <span className="font-medium text-accent">
                    {opportunity.impact_score || 80}/100
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foreground-secondary">Modality</span>
                  <span className="font-medium text-foreground capitalize">
                    {opportunity.investment_type?.replace("_", " ") || "Equity"}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <Badge
                  variant={
                    opportunity.risk_level === "low"
                      ? "success"
                      : opportunity.risk_level === "moderate"
                      ? "warning"
                      : "danger"
                  }
                  size="sm"
                >
                  {opportunity.risk_level || "moderate"} risk
                </Badge>
                {opportunity.token_standard && (
                  <Badge variant="info" size="sm">
                    {opportunity.token_standard}
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Link href={`/marketplace/${opportunity.id}`} className="flex-1">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full"
                  >
                    Learn More
                  </Button>
                </Link>
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => handleInvestClick(opportunity)}
                >
                  Invest Now
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {filteredOpportunities.length === 0 && (
          <Card padding="lg" className="text-center">
            <span className="material-symbols-outlined text-4xl text-foreground-muted mb-2">
              search_off
            </span>
            <p className="text-foreground-secondary">No opportunities match your filters</p>
            <Button
              variant="secondary"
              className="mt-4"
              onClick={() => {
                setSearchQuery("");
                setSelectedSector("");
                setSelectedRisk("");
              }}
            >
              Clear Filters
            </Button>
          </Card>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedOpportunity && (
        <DetailModal
          opportunity={selectedOpportunity}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedOpportunity(null);
          }}
          onInvest={() => {
            setShowDetailModal(false);
            setShowInvestModal(true);
          }}
        />
      )}

      {/* Invest Modal */}
      {showInvestModal && selectedOpportunity && (
        <InvestModal
          opportunity={selectedOpportunity}
          onClose={() => {
            setShowInvestModal(false);
            setSelectedOpportunity(null);
          }}
          onInvest={handleInvest}
          isLoading={isInvesting}
        />
      )}
    </div>
  );
}
