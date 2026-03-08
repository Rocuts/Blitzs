"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Card, CardContent, Button, Input, Textarea, Select, useToast } from "@/components/ui";
import { cn } from "@/lib/utils";
import { investmentApi, documentService } from "@/services";
import type { DocumentType } from "@/types/database";

// ─── Asset Types ────────────────────────────────────────────────────────────────

const ASSET_TYPES = [
  { value: "startup", label: "Startup" },
  { value: "industrial", label: "Industrial" },
  { value: "real_estate", label: "Real Estate" },
  { value: "mercado_capitales", label: "Capital Markets" },
  { value: "otro", label: "Other" },
] as const;

type AssetType = (typeof ASSET_TYPES)[number]["value"];

// ─── Dynamic Field Configuration ────────────────────────────────────────────────

interface FieldConfig {
  key: string;
  label: string;
  type: "text" | "textarea" | "number" | "select";
  placeholder?: string;
  options?: { value: string; label: string }[];
}

interface FieldSection {
  title: string;
  icon: string;
  fields: FieldConfig[];
}

const STARTUP_FIELDS: FieldSection[] = [
  {
    title: "Team",
    icon: "group",
    fields: [
      { key: "team_experience", label: "Previous Experience", type: "textarea", placeholder: "Describe the founding team's relevant experience..." },
      { key: "team_complementarity", label: "Complementarity", type: "textarea", placeholder: "How do team members' skills complement each other?" },
      { key: "team_commitment", label: "Commitment (Skin in the Game)", type: "textarea", placeholder: "Describe the team's financial and personal commitment..." },
    ],
  },
  {
    title: "Technology",
    icon: "memory",
    fields: [
      {
        key: "tech_maturity",
        label: "Maturity Level",
        type: "select",
        options: [
          { value: "idea", label: "Idea Stage" },
          { value: "prototype", label: "Prototype" },
          { value: "mvp", label: "MVP" },
          { value: "product", label: "Product" },
          { value: "scaling", label: "Scaling" },
        ],
      },
      { key: "tech_ip", label: "Intellectual Property", type: "textarea", placeholder: "Patents, trademarks, trade secrets..." },
      { key: "tech_differentiation", label: "Differentiation", type: "textarea", placeholder: "What makes the technology unique?" },
      { key: "tech_dependencies", label: "Critical Dependencies", type: "textarea", placeholder: "Key technical dependencies and risks..." },
    ],
  },
  {
    title: "Product",
    icon: "inventory_2",
    fields: [
      { key: "product_market_fit", label: "Product–Market Fit", type: "textarea", placeholder: "Evidence of product-market fit..." },
      { key: "product_roadmap", label: "Roadmap", type: "textarea", placeholder: "Product development roadmap..." },
      { key: "product_retention", label: "Retention", type: "textarea", placeholder: "User retention metrics and strategy..." },
    ],
  },
  {
    title: "Traction",
    icon: "trending_up",
    fields: [
      { key: "traction_users", label: "Users", type: "text", placeholder: "Current user base and growth..." },
      { key: "traction_revenue", label: "Revenue", type: "text", placeholder: "Current revenue figures..." },
      { key: "traction_growth", label: "Growth", type: "textarea", placeholder: "Growth metrics and trajectory..." },
    ],
  },
  {
    title: "Financials",
    icon: "account_balance",
    fields: [
      { key: "finance_burn_rate", label: "Burn Rate", type: "text", placeholder: "Monthly burn rate..." },
      { key: "finance_runway", label: "Runway", type: "text", placeholder: "Months of runway remaining..." },
      { key: "finance_unit_economics", label: "Unit Economics", type: "textarea", placeholder: "CAC, LTV, margins..." },
    ],
  },
  {
    title: "Market",
    icon: "storefront",
    fields: [
      { key: "market_size", label: "Market Size", type: "text", placeholder: "TAM, SAM, SOM..." },
      { key: "market_competition", label: "Competition", type: "textarea", placeholder: "Key competitors and positioning..." },
      { key: "market_barriers", label: "Barriers to Entry", type: "textarea", placeholder: "Competitive moats and barriers..." },
      { key: "market_next_steps", label: "Next Steps", type: "textarea", placeholder: "Strategic next steps..." },
    ],
  },
  {
    title: "Risks",
    icon: "warning",
    fields: [
      { key: "risk_execution", label: "Execution Risk", type: "textarea", placeholder: "Key execution risks and mitigation..." },
      { key: "risk_capital_dependency", label: "Capital Dependency", type: "textarea", placeholder: "Dependency on future funding rounds..." },
    ],
  },
];

const REAL_ESTATE_FIELDS: FieldSection[] = [
  {
    title: "Land & Legal",
    icon: "gavel",
    fields: [
      { key: "land_owner", label: "Land Owner", type: "text", placeholder: "Current land owner..." },
      { key: "land_use", label: "Land Use", type: "text", placeholder: "Zoning and permitted land use..." },
      { key: "land_permits", label: "Permits & Licenses", type: "textarea", placeholder: "Current permits and license status..." },
      { key: "land_regulatory_risk", label: "Local Regulatory Risk", type: "textarea", placeholder: "Regulatory risks and considerations..." },
    ],
  },
  {
    title: "Project",
    icon: "engineering",
    fields: [
      {
        key: "project_type",
        label: "Development Type",
        type: "select",
        options: [
          { value: "residential", label: "Residential" },
          { value: "commercial", label: "Commercial" },
          { value: "mixed_use", label: "Mixed Use" },
          { value: "industrial", label: "Industrial" },
          { value: "hospitality", label: "Hospitality" },
        ],
      },
      { key: "project_phases", label: "Construction Phases", type: "textarea", placeholder: "Describe the construction phases..." },
      { key: "project_timeline", label: "Timeline", type: "text", placeholder: "Expected project timeline..." },
      { key: "project_complexity", label: "Technical Complexity", type: "textarea", placeholder: "Technical complexity assessment..." },
    ],
  },
  {
    title: "Financial",
    icon: "payments",
    fields: [
      { key: "finance_capex", label: "Total CAPEX", type: "text", placeholder: "Total capital expenditure..." },
      { key: "finance_cost_m2", label: "Cost per m²", type: "text", placeholder: "Construction cost per square meter..." },
      { key: "finance_cash_flow", label: "Cash Flow by Stage", type: "textarea", placeholder: "Projected cash flows per construction stage..." },
      { key: "finance_roi", label: "Expected ROI", type: "text", placeholder: "Expected return on investment..." },
      { key: "finance_irr", label: "Project IRR", type: "text", placeholder: "Internal rate of return..." },
    ],
  },
  {
    title: "Operations",
    icon: "construction",
    fields: [
      { key: "ops_constructor", label: "Construction Company", type: "text", placeholder: "Construction company name..." },
      { key: "ops_team_experience", label: "Team Experience", type: "textarea", placeholder: "Relevant experience of the development team..." },
      { key: "ops_execution_risks", label: "Execution Risks", type: "textarea", placeholder: "Key execution risks..." },
      { key: "ops_input_dependency", label: "Input Dependency", type: "textarea", placeholder: "Dependency on materials and suppliers..." },
    ],
  },
  {
    title: "Market",
    icon: "store",
    fields: [
      { key: "market_demand", label: "Projected Demand", type: "textarea", placeholder: "Market demand analysis..." },
      { key: "market_price", label: "Sale / Rent Price", type: "text", placeholder: "Expected sale or rental price..." },
      { key: "market_absorption", label: "Market Absorption", type: "textarea", placeholder: "Market absorption rate..." },
      { key: "market_comparables", label: "Local Comparables", type: "textarea", placeholder: "Comparable properties in the area..." },
    ],
  },
  {
    title: "Risks",
    icon: "warning",
    fields: [
      { key: "risk_delays", label: "Delays", type: "textarea", placeholder: "Risk of construction delays..." },
      { key: "risk_cost_overruns", label: "Cost Overruns", type: "textarea", placeholder: "Risk of budget overruns..." },
      { key: "risk_liquidity", label: "Post-Construction Liquidity", type: "textarea", placeholder: "Liquidity risk after completion..." },
    ],
  },
  {
    title: "Impact / ESG",
    icon: "eco",
    fields: [
      { key: "esg_materials", label: "Materials", type: "textarea", placeholder: "Sustainability of construction materials..." },
      { key: "esg_footprint", label: "Environmental Footprint", type: "textarea", placeholder: "Expected environmental impact..." },
      { key: "esg_certifications", label: "Certifications", type: "text", placeholder: "LEED, BREEAM, or other certifications..." },
    ],
  },
];

const INDUSTRIAL_FIELDS: FieldSection[] = [
  {
    title: "Sector",
    icon: "factory",
    fields: [
      {
        key: "sector",
        label: "Industry Sector",
        type: "select",
        options: [
          { value: "climatech", label: "ClimaTech" },
          { value: "chemical", label: "Chemical" },
          { value: "manufacturing", label: "Manufacturing" },
          { value: "agro", label: "Agro" },
          { value: "sustainable_mining", label: "Sustainable Mining" },
          { value: "energy", label: "Energy" },
        ],
      },
    ],
  },
  {
    title: "Technology",
    icon: "precision_manufacturing",
    fields: [
      { key: "tech_description", label: "Technology Description", type: "textarea", placeholder: "Describe the core technology..." },
      {
        key: "tech_innovation",
        label: "Innovation Level",
        type: "select",
        options: [
          { value: "incremental", label: "Incremental" },
          { value: "disruptive", label: "Disruptive" },
          { value: "breakthrough", label: "Breakthrough" },
        ],
      },
      { key: "tech_advantage", label: "Competitive Advantage", type: "textarea", placeholder: "Key competitive advantages..." },
      { key: "tech_production_chain", label: "Production Chain", type: "textarea", placeholder: "Describe the production chain..." },
    ],
  },
  {
    title: "Industrial Project",
    icon: "domain",
    fields: [
      { key: "project_capacity", label: "Installed Capacity", type: "text", placeholder: "Current and planned capacity..." },
      { key: "project_scalability", label: "Scalability", type: "textarea", placeholder: "Scalability plan and potential..." },
    ],
  },
  {
    title: "Financial",
    icon: "payments",
    fields: [
      { key: "finance_capex", label: "CAPEX", type: "text", placeholder: "Capital expenditure requirements..." },
      { key: "finance_opex", label: "OPEX", type: "text", placeholder: "Operational expenditure..." },
      { key: "finance_use_of_funds", label: "Use of Funds", type: "textarea", placeholder: "Detailed allocation of investment..." },
      { key: "finance_business_model", label: "Business Model", type: "textarea", placeholder: "Revenue model and strategy..." },
      { key: "finance_npv", label: "NPV", type: "text", placeholder: "Net Present Value..." },
      { key: "finance_irr", label: "IRR", type: "text", placeholder: "Internal Rate of Return..." },
    ],
  },
  {
    title: "Operations",
    icon: "settings",
    fields: [
      { key: "ops_team", label: "Team", type: "textarea", placeholder: "Key team members and experience..." },
      { key: "ops_supply_chain", label: "Supply Chain", type: "textarea", placeholder: "Supply chain structure and risks..." },
      { key: "ops_risks", label: "Risks", type: "textarea", placeholder: "Operational risks..." },
      { key: "ops_future_plan", label: "Future Action Plan", type: "textarea", placeholder: "Strategic action plan..." },
    ],
  },
  {
    title: "Compliance",
    icon: "verified_user",
    fields: [
      { key: "compliance_environmental", label: "Environmental Regulations", type: "textarea", placeholder: "Environmental compliance status..." },
      { key: "compliance_safety", label: "Industrial Safety", type: "textarea", placeholder: "Safety standards and compliance..." },
      { key: "compliance_permits", label: "Permits", type: "textarea", placeholder: "Required permits and status..." },
    ],
  },
  {
    title: "Impact",
    icon: "eco",
    fields: [
      { key: "impact_emissions", label: "Emission Reduction", type: "textarea", placeholder: "Expected reduction in emissions..." },
      { key: "impact_sustainability", label: "Real Sustainability", type: "textarea", placeholder: "Sustainability impact assessment..." },
    ],
  },
  {
    title: "Market",
    icon: "storefront",
    fields: [
      { key: "market_opportunity", label: "Business Opportunity", type: "textarea", placeholder: "Market opportunity analysis..." },
      { key: "market_traction", label: "Traction", type: "textarea", placeholder: "Current market traction..." },
      { key: "market_exit_strategy", label: "Exit Strategy", type: "textarea", placeholder: "Planned exit strategy..." },
    ],
  },
];

const DYNAMIC_FIELD_SECTIONS: Record<AssetType, FieldSection[]> = {
  startup: STARTUP_FIELDS,
  industrial: INDUSTRIAL_FIELDS,
  real_estate: REAL_ESTATE_FIELDS,
  mercado_capitales: [], // Placeholder for future key variables
  otro: [],
};

// ─── Document Upload Configuration ──────────────────────────────────────────────

interface DocumentSlotConfig {
  type: DocumentType;
  label: string;
  icon: string;
}

const DOCUMENT_SLOT_CONFIGS: Record<AssetType, DocumentSlotConfig[]> = {
  startup: [
    { type: "pitch_deck", label: "Pitch Deck", icon: "slideshow" },
    { type: "financial_report", label: "Cap Table", icon: "account_balance" },
    { type: "other", label: "Financial Projections", icon: "trending_up" },
    { type: "legal", label: "Articles of Incorporation", icon: "description" },
    { type: "other", label: "Founders ID", icon: "badge" },
  ],
  industrial: [
    { type: "other", label: "Technical Documentation", icon: "precision_manufacturing" },
    { type: "legal", label: "Environmental Permits", icon: "eco" },
    { type: "financial_report", label: "Financial Projections", icon: "trending_up" },
    { type: "audit", label: "Safety Certificates", icon: "verified_user" },
    { type: "prospectus", label: "Business Plan", icon: "business_center" },
  ],
  real_estate: [
    { type: "other", label: "Property Appraisal", icon: "real_estate_agent" },
    { type: "legal", label: "Title Deed", icon: "gavel" },
    { type: "other", label: "Plans & Permits", icon: "engineering" },
    { type: "other", label: "Market Study", icon: "analytics" },
    { type: "financial_report", label: "Financial Projections", icon: "trending_up" },
  ],
  mercado_capitales: [
    { type: "prospectus", label: "Investment Prospectus", icon: "article" },
    { type: "financial_report", label: "Financial Statements", icon: "account_balance" },
    { type: "other", label: "Risk Rating", icon: "shield" },
    { type: "other", label: "Market Analysis", icon: "analytics" },
    { type: "legal", label: "Regulatory Documentation", icon: "policy" },
  ],
  otro: [
    { type: "other", label: "Asset Description", icon: "description" },
    { type: "other", label: "Supporting Documentation", icon: "folder" },
    { type: "other", label: "Risk Analysis", icon: "warning" },
    { type: "financial_report", label: "Financial Projections", icon: "trending_up" },
  ],
};

// ─── Required Documents per Asset Type ──────────────────────────────────────────

const REQUIRED_DOCUMENTS: Record<AssetType, string[]> = {
  startup: [
    "Pitch Deck",
    "Cap Table",
    "Financial Projections",
    "Articles of Incorporation",
    "Founders ID",
  ],
  industrial: [
    "Technical Documentation",
    "Environmental Permits",
    "Financial Projections",
    "Safety Certificates",
    "Business Plan",
  ],
  real_estate: [
    "Property Appraisal",
    "Title Deed",
    "Plans & Permits",
    "Market Study",
    "Financial Projections",
  ],
  mercado_capitales: [
    "Investment Prospectus",
    "Financial Statements",
    "Risk Rating",
    "Market Analysis",
    "Regulatory Documentation",
  ],
  otro: [
    "Asset Description",
    "Supporting Documentation",
    "Risk Analysis",
    "Financial Projections",
  ],
};

// ─── Evaluation Process Steps ───────────────────────────────────────────────────

const EVALUATION_STEPS = [
  {
    number: 1,
    title: "AI Analysis",
    description: "Automatic risk and technical viability assessment.",
  },
  {
    number: 2,
    title: "Committee Review",
    description: "Manual validation by financial experts.",
  },
  {
    number: 3,
    title: "Approval and Tokenization",
    description: "Final blockchain registration and token issuance.",
  },
];

// ─── Document Upload State ──────────────────────────────────────────────────────

interface DocumentSlotState {
  type: DocumentType;
  label: string;
  icon: string;
  file?: File;
  uploaded: boolean;
}

function buildDocumentSlots(assetType: AssetType): DocumentSlotState[] {
  return DOCUMENT_SLOT_CONFIGS[assetType].map((config) => ({
    ...config,
    uploaded: false,
  }));
}

// ─── Component ──────────────────────────────────────────────────────────────────

export default function NewOpportunityPage() {
  const router = useRouter();
  const { success, error: showError, warning } = useToast();
  const t = useTranslations("opportunities");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    assetType: "startup" as AssetType,
  });

  const [dynamicFields, setDynamicFields] = useState<Record<string, string>>({});
  const [documentSlots, setDocumentSlots] = useState<DocumentSlotState[]>(buildDocumentSlots("startup"));
  const [completedDocs, setCompletedDocs] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  // ── Field Helpers ───────────────────────────────────────────

  const updateField = <K extends keyof typeof formData>(field: K, value: (typeof formData)[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const updateDynamicField = (key: string, value: string) => {
    setDynamicFields((prev) => ({ ...prev, [key]: value }));
  };

  const handleAssetTypeChange = (type: AssetType) => {
    updateField("assetType", type);
    setDynamicFields({});
    setDocumentSlots(buildDocumentSlots(type));
    setCompletedDocs(new Set());
  };

  // ── Document Upload ─────────────────────────────────────────

  const handleDocumentClick = (slotIndex: number) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".pdf,.doc,.docx,.xls,.xlsx";
    input.onchange = () => {
      const file = input.files?.[0];
      if (file) handleDocumentUpload(slotIndex, file);
    };
    input.click();
  };

  const handleDocumentUpload = (slotIndex: number, file: File) => {
    const maxSize = 25 * 1024 * 1024;
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ];

    if (file.size > maxSize) {
      warning(t("fileTooLarge"), t("fileTooLargeDesc", { name: file.name }));
      return;
    }
    if (!allowedTypes.includes(file.type)) {
      warning(t("invalidFileType"), t("invalidFileTypeDesc", { name: file.name }));
      return;
    }

    setDocumentSlots((prev) => {
      const slotLabel = prev[slotIndex]?.label;
      if (slotLabel) {
        setCompletedDocs((prevDocs) => new Set([...prevDocs, slotLabel]));
      }
      return prev.map((slot, i) => (i === slotIndex ? { ...slot, file, uploaded: true } : slot));
    });
  };

  // ── Save & Submit ───────────────────────────────────────────

  const handleSaveDraft = async () => {
    setIsSavingDraft(true);
    try {
      const result = await investmentApi.saveDraft({
        name: formData.name,
        description: formData.description,
        sector: formData.assetType,
        region: "",
        investmentType: "equity",
        targetAmount: 0,
        valuationCap: 0,
        currentRevenue: 0,
        monthlyBurn: 0,
        expectedROI: 2.5,
        smartContractEnabled: true,
      });
      if (result.success) {
        success(t("draftSaved"), t("draftSavedDesc"));
      } else {
        showError(t("submissionError"), result.error?.message || t("submissionErrorDesc"));
      }
    } catch {
      showError(t("submissionError"), t("submissionErrorDesc"));
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      showError(t("validationError"), t("pleaseEnterAssetName"));
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await investmentApi.submit({
        name: formData.name,
        description: formData.description,
        sector: formData.assetType,
        region: "",
        investmentType: "equity",
        targetAmount: 0,
        valuationCap: 0,
        currentRevenue: 0,
        monthlyBurn: 0,
        expectedROI: 2.5,
        smartContractEnabled: true,
      });

      if (!result.success || !result.data) {
        showError(t("submissionError"), result.error?.message || t("submissionErrorDesc"));
        return;
      }

      const investmentId = result.data.id;

      const filesToUpload = documentSlots
        .filter((slot) => slot.file)
        .map((slot) => ({ file: slot.file!, type: slot.type }));

      let documentsUploadFailed = false;
      if (filesToUpload.length > 0) {
        try {
          await documentService.uploadMultiple(investmentId, filesToUpload);
        } catch {
          documentsUploadFailed = true;
        }
      }

      if (documentsUploadFailed) {
        warning(t("documentsPartialTitle"), t("documentsPartialDesc"));
      } else {
        success(t("evaluationInitiated"), t("evaluationInitiatedDesc"));
      }
      router.push(`/traceability?highlight=${investmentId}`);
    } catch {
      showError(t("submissionError"), t("submissionErrorDesc"));
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Dynamic Field Renderer ──────────────────────────────────

  const renderField = (field: FieldConfig) => {
    const value = dynamicFields[field.key] || "";

    switch (field.type) {
      case "text":
      case "number":
        return (
          <Input
            type={field.type}
            value={value}
            onChange={(e) => updateDynamicField(field.key, e.target.value)}
            placeholder={field.placeholder}
          />
        );
      case "textarea":
        return (
          <Textarea
            value={value}
            onChange={(e) => updateDynamicField(field.key, e.target.value)}
            placeholder={field.placeholder}
            rows={3}
          />
        );
      case "select":
        return (
          <Select
            value={value}
            onChange={(e) => updateDynamicField(field.key, e.target.value)}
            options={field.options || []}
            placeholder={`Select...`}
          />
        );
      default:
        return null;
    }
  };

  // ── Derived State ───────────────────────────────────────────

  const fieldSections = DYNAMIC_FIELD_SECTIONS[formData.assetType];
  const requiredDocs = REQUIRED_DOCUMENTS[formData.assetType];

  // ── Render ──────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border-light bg-background-secondary">
        <div className="px-6 py-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">{t("newInvestmentOpportunity")}</h1>
              <p className="text-foreground-secondary mt-1">{t("fillDetails")}</p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="secondary"
                onClick={handleSaveDraft}
                loading={isSavingDraft}
                disabled={isSubmitting}
              >
                {t("drafts")}
              </Button>
              <Button onClick={handleSubmit} loading={isSubmitting} disabled={isSavingDraft}>
                {t("initiateEvaluation")}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── Main Form (Left 2 cols) ────────────────────────── */}
          <div className="lg:col-span-2 space-y-6">
            {/* Asset Type Selector */}
            <Card padding="lg">
              <div className="flex items-center gap-2 mb-6">
                <span className="material-symbols-outlined text-accent">category</span>
                <h2 className="text-lg font-semibold text-foreground">{t("assetType")}</h2>
              </div>
              <CardContent>
                <div className="grid grid-cols-3 gap-3">
                  {ASSET_TYPES.slice(0, 3).map((type) => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => handleAssetTypeChange(type.value)}
                      className={cn(
                        "p-4 rounded-lg border text-center transition-all",
                        formData.assetType === type.value
                          ? "border-accent bg-accent/10 text-foreground"
                          : "border-border-light bg-background-tertiary text-foreground-secondary hover:border-border"
                      )}
                    >
                      <span className="text-sm font-medium">{type.label}</span>
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  {ASSET_TYPES.slice(3).map((type) => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => handleAssetTypeChange(type.value)}
                      className={cn(
                        "p-4 rounded-lg border text-center transition-all",
                        formData.assetType === type.value
                          ? "border-accent bg-accent/10 text-foreground"
                          : "border-border-light bg-background-tertiary text-foreground-secondary hover:border-border"
                      )}
                    >
                      <span className="text-sm font-medium">{type.label}</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* General Information */}
            <Card padding="lg">
              <div className="flex items-center gap-2 mb-6">
                <span className="material-symbols-outlined text-accent">description</span>
                <h2 className="text-lg font-semibold text-foreground">{t("generalInfo")}</h2>
              </div>
              <CardContent className="space-y-6">
                <div>
                  <label className="block text-xs font-medium text-foreground-secondary uppercase tracking-wide mb-2">
                    {t("assetName")}
                  </label>
                  <Input
                    value={formData.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder={t("assetNamePlaceholder")}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground-secondary uppercase tracking-wide mb-2">
                    {t("description")}
                  </label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    placeholder={t("descriptionPlaceholder")}
                    rows={5}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Dynamic Field Sections */}
            {fieldSections.length > 0 &&
              fieldSections.map((section) => (
                <Card key={section.title} padding="lg">
                  <div className="flex items-center gap-2 mb-6">
                    <span className="material-symbols-outlined text-accent">{section.icon}</span>
                    <h2 className="text-lg font-semibold text-foreground">{section.title}</h2>
                  </div>
                  <CardContent className="space-y-5">
                    {section.fields.map((field) => (
                      <div key={field.key}>
                        <label className="block text-xs font-medium text-foreground-secondary uppercase tracking-wide mb-2">
                          {field.label}
                        </label>
                        {renderField(field)}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}

            {/* Capital Markets Placeholder */}
            {formData.assetType === "mercado_capitales" && (
              <Card padding="lg" className="border-dashed border-border">
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <span className="material-symbols-outlined text-[48px] text-foreground-muted mb-4">
                    construction
                  </span>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {t("capitalMarketsComingSoon")}
                  </h3>
                  <p className="text-sm text-foreground-muted max-w-md">
                    {t("capitalMarketsComingSoonDesc")}
                  </p>
                </div>
              </Card>
            )}

            {/* Dynamic Document Uploads */}
            <Card padding="lg">
              <div className="flex items-center gap-2 mb-6">
                <span className="material-symbols-outlined text-accent">folder_open</span>
                <h2 className="text-lg font-semibold text-foreground">{t("dynamicDocumentUploads")}</h2>
              </div>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  {documentSlots.map((slot, index) => (
                    <button
                      key={`${formData.assetType}-${slot.label}`}
                      type="button"
                      onClick={() => handleDocumentClick(index)}
                      className={cn(
                        "border-2 border-dashed rounded-lg p-6 text-center transition-colors",
                        slot.uploaded
                          ? "border-success/50 bg-success/5"
                          : "border-border-light hover:border-accent/50"
                      )}
                    >
                      <span className="material-symbols-outlined text-[32px] text-foreground-muted mb-2 block">
                        {slot.uploaded ? "check_circle" : slot.icon}
                      </span>
                      <p className="text-sm font-medium text-foreground">{slot.label}</p>
                      {slot.file && (
                        <p className="text-xs text-foreground-muted mt-1 truncate max-w-[180px] mx-auto">
                          {slot.file.name}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* ── Right Sidebar ──────────────────────────────────── */}
          <div className="lg:col-span-1 space-y-6">
            {/* Evaluation Process */}
            <Card padding="lg">
              <h3 className="text-xs font-semibold text-foreground-secondary uppercase tracking-wide mb-4">
                {t("evaluationProcess")}
              </h3>
              <div className="space-y-4">
                {EVALUATION_STEPS.map((step, index) => (
                  <div key={step.number} className="flex items-start gap-3">
                    <div
                      className={cn(
                        "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0",
                        index === 0
                          ? "bg-accent text-white"
                          : "bg-background-tertiary text-foreground-muted"
                      )}
                    >
                      {step.number}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className={cn(
                          "text-sm font-medium",
                          index === 0 ? "text-accent" : "text-foreground"
                        )}
                      >
                        {step.title}
                      </p>
                      <p className="text-xs text-foreground-muted mt-0.5">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Required Documents */}
            <Card padding="lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-semibold text-foreground-secondary uppercase tracking-wide">
                  {t("requiredDocuments")}
                </h3>
                <span className="px-2 py-0.5 text-[10px] font-medium bg-accent/10 text-accent rounded uppercase">
                  {formData.assetType.replace(/_/g, " ")}
                </span>
              </div>
              <div className="space-y-3">
                {requiredDocs.map((doc) => (
                  <div key={doc} className="flex items-center gap-3">
                    <span
                      className={cn(
                        "material-symbols-outlined text-[18px]",
                        completedDocs.has(doc) ? "text-success" : "text-foreground-muted"
                      )}
                    >
                      {completedDocs.has(doc) ? "check_circle" : "radio_button_unchecked"}
                    </span>
                    <span
                      className={cn(
                        "text-sm",
                        completedDocs.has(doc) ? "text-foreground" : "text-foreground-secondary"
                      )}
                    >
                      {doc}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Blockchain Traceability */}
            <Card padding="lg" className="bg-accent/5 border-accent/20">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-accent text-[20px]">verified</span>
                <div>
                  <p className="text-sm font-medium text-accent">{t("blockchainTraceability")}</p>
                  <p className="text-xs text-foreground-muted mt-1">{t("traceabilityDesc")}</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
