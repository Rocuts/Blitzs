"use client";

import { useState } from "react";
import { Header } from "@/components/layout";
import { Card, CardHeader, Button, Badge, Input, Select } from "@/components/ui";
import { AIScoreBadge } from "@/components/ai";
import { currentUser } from "@/data";
import { formatCurrency } from "@/lib/utils";
import { ASSET_CLASSES, SECTORS, RISK_LEVELS } from "@/lib/constants";

const mockOpportunities = [
  {
    id: "1",
    name: "Green Energy Infrastructure Fund",
    sector: "Energy",
    assetClass: "Infrastructure",
    targetAmount: 5000000,
    minInvestment: 25000,
    riskLevel: "moderate",
    aiScore: 85,
    projectedReturn: 14.5,
    tokenStandard: "ERC-1400",
  },
  {
    id: "2",
    name: "Tech Venture Fund III",
    sector: "Technology",
    assetClass: "Venture Capital",
    targetAmount: 10000000,
    minInvestment: 50000,
    riskLevel: "high",
    aiScore: 78,
    projectedReturn: 22.0,
    tokenStandard: "ERC-1400",
  },
  {
    id: "3",
    name: "Commercial Real Estate REIT",
    sector: "Real Estate",
    assetClass: "Real Estate",
    targetAmount: 15000000,
    minInvestment: 10000,
    riskLevel: "low",
    aiScore: 92,
    projectedReturn: 8.5,
    tokenStandard: "ERC-1155",
  },
  {
    id: "4",
    name: "Healthcare Innovation Fund",
    sector: "Healthcare",
    assetClass: "Private Equity",
    targetAmount: 8000000,
    minInvestment: 30000,
    riskLevel: "moderate",
    aiScore: 81,
    projectedReturn: 16.2,
    tokenStandard: "ERC-1400",
  },
];

export default function MarketplacePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSector, setSelectedSector] = useState("");
  const [selectedRisk, setSelectedRisk] = useState("");

  const filteredOpportunities = mockOpportunities.filter((opp) => {
    const matchesSearch = opp.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSector = !selectedSector || opp.sector.toLowerCase() === selectedSector;
    const matchesRisk = !selectedRisk || opp.riskLevel === selectedRisk;
    return matchesSearch && matchesSector && matchesRisk;
  });

  return (
    <div className="min-h-screen">
      <Header
        title="Marketplace"
        subtitle="Discover vetted investment opportunities"
        userName={`${currentUser.firstName} ${currentUser.lastName}`}
        notificationCount={3}
      />

      <div className="p-6 space-y-6">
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
                    {opportunity.sector} • {opportunity.assetClass}
                  </p>
                </div>
                <AIScoreBadge score={opportunity.aiScore} size="sm" />
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foreground-secondary">Target Raise</span>
                  <span className="font-medium text-foreground">
                    {formatCurrency(opportunity.targetAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foreground-secondary">Min Investment</span>
                  <span className="font-medium text-foreground">
                    {formatCurrency(opportunity.minInvestment)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foreground-secondary">Projected Return</span>
                  <span className="font-medium text-success">
                    {opportunity.projectedReturn}% annually
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <Badge
                  variant={
                    opportunity.riskLevel === "low"
                      ? "success"
                      : opportunity.riskLevel === "moderate"
                      ? "warning"
                      : "danger"
                  }
                  size="sm"
                >
                  {opportunity.riskLevel} risk
                </Badge>
                <Badge variant="info" size="sm">
                  {opportunity.tokenStandard}
                </Badge>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" className="flex-1">
                  Learn More
                </Button>
                <Button size="sm" className="flex-1">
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
          </Card>
        )}
      </div>
    </div>
  );
}