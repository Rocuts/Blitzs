"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, Button, Input, useToast } from "@/components/ui";
import { cn } from "@/lib/utils";
import { investmentApi, documentService } from "@/services";
import { useAuth } from "@/components/providers/AuthProvider";
import type { DocumentType } from "@/types/database";

// Asset types for the selector
const ASSET_TYPES = [
  { value: "startup", label: "Startup" },
  { value: "empresa", label: "Empresa" },
  { value: "real_estate", label: "Real Estate" },
  { value: "mercado_capitales", label: "Mercado de capitales" },
  { value: "otro", label: "Otro" },
] as const;

type AssetType = (typeof ASSET_TYPES)[number]["value"];

// Required documents per asset type
const REQUIRED_DOCUMENTS: Record<AssetType, string[]> = {
  startup: [
    "Pitch Deck Corporativo",
    "Cap Table Actualizada",
    "Proyecciones Financieras",
    "Estatutos de Constitución",
    "Identificación de Founders",
  ],
  empresa: [
    "Estados Financieros Auditados",
    "Estructura Corporativa",
    "Contratos Principales",
    "Proyecciones Financieras",
    "Due Diligence Legal",
  ],
  real_estate: [
    "Avalúo del Inmueble",
    "Título de Propiedad",
    "Estudio de Mercado",
    "Proyección de Rentas",
    "Planos y Permisos",
  ],
  mercado_capitales: [
    "Prospecto de Inversión",
    "Estados Financieros",
    "Calificación de Riesgo",
    "Análisis de Mercado",
    "Documentación Regulatoria",
  ],
  otro: [
    "Descripción del Activo",
    "Documentación de Respaldo",
    "Análisis de Riesgo",
    "Proyecciones Financieras",
  ],
};

// Evaluation process steps
const EVALUATION_STEPS = [
  {
    number: 1,
    title: "Análisis de IA",
    description: "Evaluación automática de riesgo y viabilidad técnica.",
  },
  {
    number: 2,
    title: "Revisión del Comité",
    description: "Validación manual por expertos financieros.",
  },
  {
    number: 3,
    title: "Aprobación y Tokenización",
    description: "Registro final en blockchain y emisión de tokens.",
  },
];

// Document upload types
interface DocumentUploadSlot {
  type: DocumentType;
  label: string;
  icon: string;
  file?: File;
  uploaded: boolean;
}

export default function NewOpportunityPage() {
  const router = useRouter();
  const { profile } = useAuth();
  const { success, error: showError, warning } = useToast();
  const pitchDeckInputRef = useRef<HTMLInputElement>(null);
  const capTableInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    assetType: "startup" as AssetType,
  });

  const [documentSlots, setDocumentSlots] = useState<DocumentUploadSlot[]>([
    { type: "pitch_deck", label: "Pitch Deck", icon: "slideshow", uploaded: false },
    { type: "financial_report", label: "Cap Table", icon: "account_balance", uploaded: false },
  ]);

  const [completedDocs, setCompletedDocs] = useState<Set<string>>(new Set(["Pitch Deck Corporativo"]));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  const updateField = <K extends keyof typeof formData>(field: K, value: (typeof formData)[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleDocumentUpload = (slotIndex: number, file: File | undefined) => {
    if (!file) return;

    const maxSize = 25 * 1024 * 1024; // 25MB
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ];

    if (file.size > maxSize) {
      warning("File too large", `"${file.name}" exceeds 25MB limit`);
      return;
    }
    if (!allowedTypes.includes(file.type)) {
      warning("Invalid file type", `"${file.name}" must be PDF, DOC, DOCX, XLS, or XLSX`);
      return;
    }

    setDocumentSlots((prev) =>
      prev.map((slot, i) => (i === slotIndex ? { ...slot, file, uploaded: true } : slot))
    );

    // Mark corresponding required doc as complete
    const slot = documentSlots[slotIndex];
    if (slot.type === "pitch_deck") {
      setCompletedDocs((prev) => new Set([...prev, "Pitch Deck Corporativo"]));
    } else if (slot.type === "financial_report") {
      setCompletedDocs((prev) => new Set([...prev, "Cap Table Actualizada"]));
    }
  };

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
        success("Draft saved", "Your opportunity draft has been saved");
      } else {
        showError("Save failed", result.error?.message || "Unable to save draft");
      }
    } catch {
      showError("Save error", "Failed to save draft");
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      showError("Validation Error", "Please enter an asset name");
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
        showError("Submission failed", result.error?.message || "Unable to submit opportunity");
        return;
      }

      const investmentId = result.data.id;

      // Upload documents
      const filesToUpload = documentSlots
        .filter((slot) => slot.file)
        .map((slot) => ({
          file: slot.file!,
          type: slot.type,
        }));

      if (filesToUpload.length > 0) {
        await documentService.uploadMultiple(investmentId, filesToUpload);
      }

      success("Evaluation initiated", "Your investment opportunity is now under AI analysis");
      router.push("/manager");
    } catch {
      showError("Submission error", "Failed to submit opportunity");
    } finally {
      setIsSubmitting(false);
    }
  };

  const requiredDocs = REQUIRED_DOCUMENTS[formData.assetType];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border-light bg-background-secondary">
        <div className="px-6 py-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">New Investment Opportunity</h1>
              <p className="text-foreground-secondary mt-1">
                Fill in the details to start the evaluation and blockchain traceability process.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="secondary"
                onClick={handleSaveDraft}
                loading={isSavingDraft}
                disabled={isSubmitting}
              >
                Drafts
              </Button>
              <Button
                onClick={handleSubmit}
                loading={isSubmitting}
                disabled={isSavingDraft}
              >
                Initiate Evaluation
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Asset Type */}
            <Card padding="lg">
              <div className="flex items-center gap-2 mb-6">
                <span className="material-symbols-outlined text-accent">category</span>
                <h2 className="text-lg font-semibold text-foreground">Tipo de Activo</h2>
              </div>
              <CardContent>
                <div className="grid grid-cols-3 gap-3">
                  {ASSET_TYPES.slice(0, 3).map((type) => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => updateField("assetType", type.value)}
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
                      onClick={() => updateField("assetType", type.value)}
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
                <h2 className="text-lg font-semibold text-foreground">General Information</h2>
              </div>
              <CardContent className="space-y-6">
                <div>
                  <label className="block text-xs font-medium text-foreground-secondary uppercase tracking-wide mb-2">
                    Asset Name
                  </label>
                  <Input
                    value={formData.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="e.g. Nexus FinTech Series A"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-foreground-secondary uppercase tracking-wide mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    placeholder="Provide a detailed description of the investment opportunity, market position and value proposition..."
                    rows={5}
                    className="w-full px-4 py-3 rounded-lg bg-background-tertiary border border-border-light text-foreground placeholder:text-foreground-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent resize-none"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Dynamic Document Uploads */}
            <Card padding="lg">
              <div className="flex items-center gap-2 mb-6">
                <span className="material-symbols-outlined text-accent">folder_open</span>
                <h2 className="text-lg font-semibold text-foreground">Dynamic Document Uploads</h2>
              </div>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  {/* Pitch Deck Upload */}
                  <input
                    ref={pitchDeckInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx"
                    onChange={(e) => handleDocumentUpload(0, e.target.files?.[0])}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => pitchDeckInputRef.current?.click()}
                    className={cn(
                      "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
                      documentSlots[0].uploaded
                        ? "border-success/50 bg-success/5"
                        : "border-border-light hover:border-accent/50"
                    )}
                  >
                    <span className="material-symbols-outlined text-[32px] text-foreground-muted mb-2 block">
                      {documentSlots[0].uploaded ? "check_circle" : "slideshow"}
                    </span>
                    <p className="text-sm font-medium text-foreground">Pitch Deck</p>
                    {documentSlots[0].file && (
                      <p className="text-xs text-foreground-muted mt-1">{documentSlots[0].file.name}</p>
                    )}
                  </button>

                  {/* Cap Table Upload */}
                  <input
                    ref={capTableInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx"
                    onChange={(e) => handleDocumentUpload(1, e.target.files?.[0])}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => capTableInputRef.current?.click()}
                    className={cn(
                      "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
                      documentSlots[1].uploaded
                        ? "border-success/50 bg-success/5"
                        : "border-border-light hover:border-accent/50"
                    )}
                  >
                    <span className="material-symbols-outlined text-[32px] text-foreground-muted mb-2 block">
                      {documentSlots[1].uploaded ? "check_circle" : "account_balance"}
                    </span>
                    <p className="text-sm font-medium text-foreground">Cap Table</p>
                    {documentSlots[1].file && (
                      <p className="text-xs text-foreground-muted mt-1">{documentSlots[1].file.name}</p>
                    )}
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Evaluation Process */}
            <Card padding="lg">
              <h3 className="text-xs font-semibold text-foreground-secondary uppercase tracking-wide mb-4">
                PROCESO DE EVALUACIÓN
              </h3>
              <div className="space-y-4">
                {EVALUATION_STEPS.map((step, index) => (
                  <div key={step.number} className="flex items-start gap-3">
                    <div
                      className={cn(
                        "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0",
                        index === 0 ? "bg-accent text-white" : "bg-background-tertiary text-foreground-muted"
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
                  DOCUMENTOS REQUERIDOS
                </h3>
                <span className="px-2 py-0.5 text-[10px] font-medium bg-accent/10 text-accent rounded uppercase">
                  {formData.assetType.replace("_", " ")}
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
                  <p className="text-sm font-medium text-accent">Blockchain Traceability Enabled</p>
                  <p className="text-xs text-foreground-muted mt-1">
                    All uploaded documents and evaluation steps are cryptographically hashed and logged on the
                    private ledger for auditable governance.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}