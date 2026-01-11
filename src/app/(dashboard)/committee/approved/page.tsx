"use client";

import { Header } from "@/components/layout";
import { Card, Button, Badge } from "@/components/ui";
import { currentUser } from "@/data";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";

interface ApprovedInvestment {
  id: string;
  name: string;
  tokenId: string;
  capital: number;
  score: number;
  returnPercentage: number;
}

const approvedInvestments: ApprovedInvestment[] = [
  {
    id: "mock_1",
    name: "MinerX Technologies",
    tokenId: "ST-2026-001",
    capital: 8000000,
    score: 92,
    returnPercentage: 50.0,
  },
  {
    id: "mock_2",
    name: "Real Estate con Innovación Modular",
    tokenId: "ST-2026-002",
    capital: 20000000,
    score: 94,
    returnPercentage: 18.5,
  },
  {
    id: "mock_3",
    name: "Startups Innovation Fund",
    tokenId: "ST-2026-003",
    capital: 5000000,
    score: 92,
    returnPercentage: 24.2,
  },
  {
    id: "mock_4",
    name: "Capital Market Fund",
    tokenId: "ST-2026-004",
    capital: 2000000,
    score: 88,
    returnPercentage: 12.8,
  },
];

export default function CommitteeApprovedPage() {
  return (
    <div className="min-h-screen">
      <Header
        title="Approved Proposals"
        subtitle={`${approvedInvestments.length} proposals approved`}
        userName={`${currentUser.firstName} ${currentUser.lastName}`}
      />

      <div className="p-6 space-y-6">
        {/* Section Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-display font-bold text-foreground">
            Portafolio Actual
          </h2>
          <Button variant="primary" size="sm" icon="link">
            Ver Tokenización
          </Button>
        </div>

        {/* Investment Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {approvedInvestments.map((investment) => (
            <Link
              key={investment.id}
              href={`/marketplace/${investment.id}`}
              className="block"
            >
              <Card
                hover
                padding="lg"
                className="cursor-pointer transition-all hover:border-accent/30"
              >
                <div className="flex items-center justify-between">
                  {/* Left Content */}
                  <div className="flex-1 min-w-0 space-y-2">
                    {/* Name and Token Badge */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-foreground truncate">
                        {investment.name}
                      </h3>
                      <Badge variant="info" size="sm">
                        {investment.tokenId}
                      </Badge>
                    </div>

                    {/* Capital */}
                    <p className="text-sm text-foreground-secondary">
                      Capital: {formatCurrency(investment.capital)}
                    </p>
                  </div>

                  {/* Right Content - Score & Return */}
                  <div className="flex items-center gap-6 ml-4">
                    {/* Score */}
                    <div className="text-center">
                      <p className="text-xs text-foreground-muted uppercase tracking-wider">
                        Score
                      </p>
                      <p className="text-xl font-bold text-accent">
                        {investment.score}
                      </p>
                    </div>

                    {/* Return */}
                    <div className="text-center">
                      <p className="text-xs text-foreground-muted uppercase tracking-wider">
                        Retorno
                      </p>
                      <p className="text-xl font-bold text-success">
                        +{investment.returnPercentage}%
                      </p>
                    </div>

                    {/* Arrow */}
                    <span className="material-symbols-outlined text-foreground-muted">
                      chevron_right
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          <Card padding="md">
            <p className="text-sm text-foreground-secondary">Total Approved</p>
            <p className="text-2xl font-bold text-success mt-1">
              {approvedInvestments.length}
            </p>
          </Card>
          <Card padding="md">
            <p className="text-sm text-foreground-secondary">Total Capital</p>
            <p className="text-2xl font-bold text-foreground mt-1">
              {formatCurrency(
                approvedInvestments.reduce((sum, inv) => sum + inv.capital, 0)
              )}
            </p>
          </Card>
          <Card padding="md">
            <p className="text-sm text-foreground-secondary">Avg Score</p>
            <p className="text-2xl font-bold text-accent mt-1">
              {Math.round(
                approvedInvestments.reduce((sum, inv) => sum + inv.score, 0) /
                  approvedInvestments.length
              )}
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
