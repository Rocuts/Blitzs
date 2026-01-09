"use client";

import { useState } from "react";
import { Header } from "@/components/layout";
import { Card, CardHeader, CardContent, Button, Input, Select, Badge, Toggle } from "@/components/ui";
import { AIInsightSidebar } from "@/components/ai";
import { ASSET_CLASSES, SECTORS, REGIONS, INVESTMENT_TYPES, RISK_LEVELS } from "@/lib/constants";
import { formatCurrency, cn } from "@/lib/utils";
import type { AIInsight } from "@/types";

const mockInsights: AIInsight[] = [
  {
    id: "1",
    type: "success",
    message: "Asset name follows best practices for institutional investors.",
  },
  {
    id: "2",
    type: "suggestion",
    message: "Consider adding ESG impact metrics to increase investor appeal.",
    action: "Add ESG Metrics",
  },
  {
    id: "3",
    type: "info",
    message: "Renewable Energy sector is trending with +23% YoY investment growth.",
  },
];

export default function NewOpportunityPage() {
  const [formData, setFormData] = useState({
    name: "Nexus Energy Solutions",
    sector: "energy",
    region: "north_america",
    investmentType: "equity",
    description: "",
    targetAmount: 2500000,
    valuationCap: 15000000,
    currentRevenue: 1200000,
    monthlyBurn: 85000,
    expectedROI: 3.5,
    smartContractEnabled: true,
  });

  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; size: string }[]>([
    { name: "Nexus_Pitch_Deck_v3.pdf", size: "2.4 MB" },
  ]);

  const updateField = (field: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen">
      <Header
        title="New Investment Opportunity"
        subtitle="AI-Powered Evaluation Protocol • Draft Mode"
        userName="James Wilson"
        breadcrumbs={[
          { label: "Opportunities", href: "/opportunities" },
          { label: "New Opportunity" },
        ]}
      />

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Core Details */}
            <Card padding="lg">
              <CardHeader
                title="Core Details"
                action={
                  <Badge variant="success" icon="check_circle">
                    AI Validated
                  </Badge>
                }
              />
              <CardContent className="space-y-6 mt-4">
                <Input
                  label="Asset Name"
                  value={formData.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="Enter asset name"
                />

                <div className="grid grid-cols-2 gap-4">
                  <Select
                    label="Sector/Industry"
                    options={SECTORS.map(s => ({ value: s.value, label: s.label }))}
                    value={formData.sector}
                    onChange={(e) => updateField("sector", e.target.value)}
                  />
                  <Select
                    label="Region"
                    options={REGIONS.map(r => ({ value: r.value, label: r.label }))}
                    value={formData.region}
                    onChange={(e) => updateField("region", e.target.value)}
                  />
                </div>

                {/* Investment Type */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-3">
                    Investment Type
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {["equity", "debt", "token_warrant"].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => updateField("investmentType", type)}
                        className={cn(
                          "p-4 rounded-lg border text-center transition-all",
                          formData.investmentType === type
                            ? "border-accent bg-accent/10 text-foreground"
                            : "border-border-light bg-background-tertiary text-foreground-secondary hover:border-border"
                        )}
                      >
                        <span className="text-sm font-medium capitalize">
                          {type.replace("_", " ")}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Executive Summary
                  </label>
                  <div className="relative">
                    <textarea
                      value={formData.description}
                      onChange={(e) => updateField("description", e.target.value)}
                      placeholder="Describe the investment opportunity..."
                      rows={4}
                      className="w-full px-4 py-3 rounded-lg bg-background-tertiary border border-border-light text-foreground placeholder:text-foreground-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent resize-none"
                    />
                    <button className="absolute bottom-3 right-3 text-sm text-accent hover:underline flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
                      Generate with AI
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Financials */}
            <Card padding="lg">
              <CardHeader title="Financials" />
              <CardContent className="space-y-6 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Total Capital Requested"
                    type="number"
                    value={formData.targetAmount}
                    onChange={(e) => updateField("targetAmount", Number(e.target.value))}
                    icon="attach_money"
                  />
                  <Input
                    label="Valuation Cap"
                    type="number"
                    value={formData.valuationCap}
                    onChange={(e) => updateField("valuationCap", Number(e.target.value))}
                    icon="attach_money"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Current Revenue (ARR)"
                    type="number"
                    value={formData.currentRevenue}
                    onChange={(e) => updateField("currentRevenue", Number(e.target.value))}
                    icon="attach_money"
                  />
                  <Input
                    label="Monthly Burn Rate"
                    type="number"
                    value={formData.monthlyBurn}
                    onChange={(e) => updateField("monthlyBurn", Number(e.target.value))}
                    icon="attach_money"
                  />
                </div>

                {/* ROI Slider */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-foreground">
                      Projected ROI (3yr)
                    </label>
                    <span className="text-lg font-bold text-accent">
                      {formData.expectedROI}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="0.5"
                    value={formData.expectedROI}
                    onChange={(e) => updateField("expectedROI", Number(e.target.value))}
                    className="w-full h-2 bg-background-tertiary rounded-lg appearance-none cursor-pointer accent-accent"
                  />
                  <div className="flex justify-between text-xs text-foreground-muted mt-1">
                    <span>1x</span>
                    <span>10x+</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Documentation */}
            <Card padding="lg">
              <CardHeader title="Documentation & Traceability" />
              <CardContent className="space-y-6 mt-4">
                {/* File Upload */}
                <div
                  className="border-2 border-dashed border-border-light rounded-lg p-8 text-center hover:border-accent/50 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[40px] text-foreground-muted mb-3">
                    cloud_upload
                  </span>
                  <p className="text-foreground mb-1">
                    Drag & drop files here, or click to browse
                  </p>
                  <p className="text-sm text-foreground-muted">
                    Pitch decks, Financial Audits, Cap Table • Max 25MB
                  </p>
                </div>

                {/* Uploaded Files */}
                {uploadedFiles.length > 0 && (
                  <div className="space-y-2">
                    {uploadedFiles.map((file, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-3 rounded-lg bg-background-tertiary"
                      >
                        <div className="flex items-center gap-3">
                          <span className="material-symbols-outlined text-accent text-[20px]">
                            description
                          </span>
                          <div>
                            <p className="text-sm font-medium text-foreground">{file.name}</p>
                            <p className="text-xs text-foreground-muted">{file.size}</p>
                          </div>
                        </div>
                        <button className="text-foreground-muted hover:text-danger transition-colors">
                          <span className="material-symbols-outlined text-[20px]">close</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Smart Contract Toggle */}
                <div className="pt-4 border-t border-border-light">
                  <Toggle
                    label="Enable Smart Contract Audit Trail"
                    description="Deploys an ERC-1155 token to track this investment lifecycle on-chain"
                    checked={formData.smartContractEnabled}
                    onChange={(e) => updateField("smartContractEnabled", e.target.checked)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-foreground-muted">
                <span className="material-symbols-outlined text-[18px] animate-pulse text-accent">
                  auto_awesome
                </span>
                AI PRE-ANALYSIS: Confidence Score Pending...
              </div>
              <div className="flex items-center gap-3">
                <Button variant="ghost">Save Draft</Button>
                <Button variant="secondary" icon="play_arrow">
                  Run Simulation
                </Button>
                <Button icon="send">Submit for Review</Button>
              </div>
            </div>
          </div>

          {/* AI Insight Sidebar */}
          <div className="lg:col-span-1">
            <Card padding="lg" className="sticky top-6">
              <AIInsightSidebar
                insights={mockInsights}
                matchPercentage={84}
              />
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
