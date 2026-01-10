"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout";
import { Card, CardHeader, CardContent, Button, Input, Select, Badge, Toggle, useToast } from "@/components/ui";
import { AIInsightSidebar } from "@/components/ai";
import { SECTORS, REGIONS } from "@/lib/constants";
import { cn, safeParseNumber } from "@/lib/utils";
import { investmentOpportunitySchema, getFieldError } from "@/lib/validations";
import { investmentApi, aiApi, documentService } from "@/services";
import { useAuth } from "@/components/providers/AuthProvider";
import type { AIInsight } from "@/types";
import type { DocumentType } from "@/types/database";
import type { z } from "zod";

type FormErrors = z.ZodFormattedError<z.infer<typeof investmentOpportunitySchema>>;

// Helper to detect document type from file
function detectDocumentType(fileName: string): DocumentType {
  const lower = fileName.toLowerCase();
  if (lower.includes("pitch") || lower.includes("deck")) return "pitch_deck";
  if (lower.includes("financial") || lower.includes("projection")) return "financial_report";
  if (lower.includes("legal") || lower.includes("contract") || lower.includes("agreement")) return "legal";
  if (lower.includes("audit")) return "audit";
  if (lower.includes("prospectus")) return "prospectus";
  return "other";
}

interface UploadedFileInfo {
  file: File;
  name: string;
  size: string;
  status: "pending" | "uploading" | "uploaded" | "failed";
  error?: string;
}

export default function NewOpportunityPage() {
  const router = useRouter();
  const { profile } = useAuth();
  const { success, error: showError, info, warning } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: "",
    sector: "",
    region: "",
    investmentType: "equity" as "equity" | "debt" | "token_warrant",
    description: "",
    targetAmount: 0,
    valuationCap: 0,
    currentRevenue: 0,
    monthlyBurn: 0,
    expectedROI: 2.5,
    smartContractEnabled: true,
  });

  const [errors, setErrors] = useState<FormErrors | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiConfidence, setAiConfidence] = useState<number | null>(null);
  const [insights, setInsights] = useState<AIInsight[]>([]);

  const [uploadedFiles, setUploadedFiles] = useState<UploadedFileInfo[]>([]);
  const [isUploadingFiles, setIsUploadingFiles] = useState(false);

  type FormData = typeof formData;

  const updateField = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear field error when user types
    if (errors) {
      setErrors(null);
    }
  };

  const validateForm = () => {
    const result = investmentOpportunitySchema.safeParse(formData);
    if (!result.success) {
      setErrors(result.error.format());
      return false;
    }
    setErrors(null);
    return true;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const maxSize = 25 * 1024 * 1024; // 25MB
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ];

    const newFiles: UploadedFileInfo[] = [];

    Array.from(files).forEach(file => {
      if (file.size > maxSize) {
        warning("File too large", `"${file.name}" exceeds 25MB limit`);
        return;
      }
      if (!allowedTypes.includes(file.type)) {
        warning("Invalid file type", `"${file.name}" must be PDF, DOC, DOCX, XLS, or XLSX`);
        return;
      }

      newFiles.push({
        file,
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        status: "pending",
      });
    });

    if (newFiles.length > 0) {
      setUploadedFiles(prev => [...prev, ...newFiles]);
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const runAIAnalysis = async () => {
    if (!formData.name || !formData.sector) {
      info("Please fill in asset name and sector before running AI analysis");
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await aiApi.analyzeOpportunity(formData);
      if (result.success && result.data) {
        setAiConfidence(result.data.score);
        setInsights(result.data.insights.map((insight, i) => ({
          id: String(i),
          type: insight.type,
          message: insight.message,
          action: insight.action
        })));
        success("AI Analysis Complete", `Confidence score: ${result.data.score}%`);
      } else {
        showError("Analysis failed", result.error?.message || "Unable to analyze opportunity");
      }
    } catch {
      showError("Analysis error", "Failed to connect to AI service");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveDraft = async () => {
    setIsSavingDraft(true);
    try {
      const result = await investmentApi.saveDraft(formData);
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
    if (!validateForm()) {
      showError("Validation Error", "Please fix the errors before submitting");
      return;
    }

    setIsSubmitting(true);
    try {
      // First, create the investment
      const result = await investmentApi.submit({ ...formData });
      if (!result.success || !result.data) {
        showError("Submission failed", result.error?.message || "Unable to submit opportunity");
        return;
      }

      const investmentId = result.data.id;

      // Then upload any documents
      if (uploadedFiles.length > 0) {
        setIsUploadingFiles(true);

        // Update all files to uploading status
        setUploadedFiles(prev => prev.map(f => ({ ...f, status: "uploading" as const })));

        const filesToUpload = uploadedFiles.map(f => ({
          file: f.file,
          type: detectDocumentType(f.name),
        }));

        const uploadResult = await documentService.uploadMultiple(investmentId, filesToUpload);

        if (uploadResult.data) {
          const { uploaded, failed } = uploadResult.data;

          // Update file statuses
          setUploadedFiles(prev => prev.map(f => {
            const wasUploaded = uploaded.some(u => u.name === f.name);
            const failInfo = failed.find(fail => fail.name === f.name);
            return {
              ...f,
              status: wasUploaded ? "uploaded" as const : "failed" as const,
              error: failInfo?.error,
            };
          }));

          if (failed.length > 0) {
            warning(
              "Some files failed to upload",
              `${failed.length} of ${uploadedFiles.length} files could not be uploaded. They can be added later.`
            );
          }
        }

        setIsUploadingFiles(false);
      }

      success("Opportunity submitted", "Your investment opportunity is now under review");
      router.push("/opportunities");
    } catch {
      showError("Submission error", "Failed to submit opportunity");
    } finally {
      setIsSubmitting(false);
      setIsUploadingFiles(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header
        title="New Investment Opportunity"
        subtitle="AI-Powered Evaluation Protocol • Draft Mode"
        userName={profile ? `${profile.first_name} ${profile.last_name}` : "User"}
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
                  aiConfidence !== null ? (
                    <Badge variant={aiConfidence >= 70 ? "success" : aiConfidence >= 50 ? "warning" : "danger"} icon="auto_awesome">
                      AI Score: {aiConfidence}%
                    </Badge>
                  ) : null
                }
              />
              <CardContent className="space-y-6 mt-4">
                <div>
                  <Input
                    label="Asset Name"
                    value={formData.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="Enter asset name"
                    error={getFieldError(errors, "name")}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Select
                      label="Sector/Industry"
                      options={[{ value: "", label: "Select sector..." }, ...SECTORS.map(s => ({ value: s.value, label: s.label }))]}
                      value={formData.sector}
                      onChange={(e) => updateField("sector", e.target.value)}
                      error={getFieldError(errors, "sector")}
                    />
                  </div>
                  <div>
                    <Select
                      label="Region"
                      options={[{ value: "", label: "Select region..." }, ...REGIONS.map(r => ({ value: r.value, label: r.label }))]}
                      value={formData.region}
                      onChange={(e) => updateField("region", e.target.value)}
                      error={getFieldError(errors, "region")}
                    />
                  </div>
                </div>

                {/* Investment Type */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-3">
                    Investment Type
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {(["equity", "debt", "token_warrant"] as const).map((type) => (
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
                        aria-pressed={formData.investmentType === type}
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
                      className={cn(
                        "w-full px-4 py-3 rounded-lg bg-background-tertiary border text-foreground placeholder:text-foreground-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent resize-none",
                        getFieldError(errors, "description") ? "border-danger" : "border-border-light"
                      )}
                      aria-describedby={getFieldError(errors, "description") ? "description-error" : undefined}
                    />
                    <button
                      type="button"
                      onClick={() => info("AI Generate", "AI generation feature coming soon")}
                      className="absolute bottom-3 right-3 text-sm text-accent hover:underline flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
                      Generate with AI
                    </button>
                  </div>
                  {getFieldError(errors, "description") && (
                    <p id="description-error" className="mt-1 text-sm text-danger">{getFieldError(errors, "description")}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Financials */}
            <Card padding="lg">
              <CardHeader title="Financials" />
              <CardContent className="space-y-6 mt-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Total Capital Requested"
                    type="number"
                    value={formData.targetAmount || ""}
                    onChange={(e) => updateField("targetAmount", safeParseNumber(e.target.value))}
                    icon="attach_money"
                    placeholder="2,500,000"
                    error={getFieldError(errors, "targetAmount")}
                  />
                  <Input
                    label="Valuation Cap"
                    type="number"
                    value={formData.valuationCap || ""}
                    onChange={(e) => updateField("valuationCap", safeParseNumber(e.target.value))}
                    icon="attach_money"
                    placeholder="15,000,000"
                    error={getFieldError(errors, "valuationCap")}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Current Revenue (ARR)"
                    type="number"
                    value={formData.currentRevenue || ""}
                    onChange={(e) => updateField("currentRevenue", safeParseNumber(e.target.value))}
                    icon="attach_money"
                    placeholder="1,200,000"
                  />
                  <Input
                    label="Monthly Burn Rate"
                    type="number"
                    value={formData.monthlyBurn || ""}
                    onChange={(e) => updateField("monthlyBurn", safeParseNumber(e.target.value))}
                    icon="attach_money"
                    placeholder="85,000"
                  />
                </div>

                {/* ROI Slider */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label id="roi-label" className="text-sm font-medium text-foreground">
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
                    onChange={(e) => updateField("expectedROI", safeParseNumber(e.target.value, 2.5))}
                    className="w-full h-2 bg-background-tertiary rounded-lg appearance-none cursor-pointer accent-accent"
                    aria-labelledby="roi-label"
                    aria-valuemin={1}
                    aria-valuemax={10}
                    aria-valuenow={formData.expectedROI}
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
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.xls,.xlsx"
                  onChange={handleFileUpload}
                  className="hidden"
                  aria-label="Upload documents"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-border-light rounded-lg p-8 text-center hover:border-accent/50 transition-colors cursor-pointer"
                  aria-describedby="upload-help"
                >
                  <span className="material-symbols-outlined text-[40px] text-foreground-muted mb-3 block">
                    cloud_upload
                  </span>
                  <p className="text-foreground mb-1">
                    Drag & drop files here, or click to browse
                  </p>
                  <p id="upload-help" className="text-sm text-foreground-muted">
                    Pitch decks, Financial Audits, Cap Table • Max 25MB
                  </p>
                </button>

                {/* Uploaded Files */}
                {uploadedFiles.length > 0 && (
                  <div className="space-y-2" role="list" aria-label="Uploaded documents">
                    {uploadedFiles.map((file, i) => (
                      <div
                        key={i}
                        role="listitem"
                        className={cn(
                          "flex items-center justify-between p-3 rounded-lg",
                          file.status === "failed" ? "bg-danger/10 border border-danger/20" : "bg-background-tertiary"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={cn(
                              "material-symbols-outlined text-[20px]",
                              file.status === "uploading" && "animate-spin text-accent",
                              file.status === "uploaded" && "text-success",
                              file.status === "failed" && "text-danger",
                              file.status === "pending" && "text-accent"
                            )}
                            aria-hidden="true"
                          >
                            {file.status === "uploading" ? "progress_activity" :
                             file.status === "uploaded" ? "check_circle" :
                             file.status === "failed" ? "error" :
                             "description"}
                          </span>
                          <div>
                            <p className="text-sm font-medium text-foreground">{file.name}</p>
                            <p className="text-xs text-foreground-muted">
                              {file.status === "uploading" ? "Uploading..." :
                               file.status === "uploaded" ? "Uploaded" :
                               file.status === "failed" ? (file.error || "Upload failed") :
                               file.size}
                            </p>
                          </div>
                        </div>
                        {file.status === "pending" && (
                          <button
                            type="button"
                            onClick={() => removeFile(i)}
                            className="text-foreground-muted hover:text-danger transition-colors"
                            aria-label={`Remove ${file.name}`}
                            disabled={isSubmitting}
                          >
                            <span className="material-symbols-outlined text-[20px]">close</span>
                          </button>
                        )}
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
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm text-foreground-muted">
                {isAnalyzing ? (
                  <>
                    <span className="material-symbols-outlined text-[18px] animate-spin text-accent">
                      progress_activity
                    </span>
                    Running AI Analysis...
                  </>
                ) : aiConfidence !== null ? (
                  <>
                    <span className="material-symbols-outlined text-[18px] text-success">
                      check_circle
                    </span>
                    AI Score: {aiConfidence}% confidence
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px] text-foreground-muted">
                      auto_awesome
                    </span>
                    AI PRE-ANALYSIS: Run to get confidence score
                  </>
                )}
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Button
                  variant="ghost"
                  onClick={handleSaveDraft}
                  loading={isSavingDraft}
                  disabled={isSubmitting}
                >
                  Save Draft
                </Button>
                <Button
                  variant="secondary"
                  icon="auto_awesome"
                  onClick={runAIAnalysis}
                  loading={isAnalyzing}
                  disabled={isSubmitting || isSavingDraft}
                >
                  Run AI Analysis
                </Button>
                <Button
                  icon="send"
                  onClick={handleSubmit}
                  loading={isSubmitting}
                  disabled={isSavingDraft || isAnalyzing}
                >
                  Submit for Review
                </Button>
              </div>
            </div>
          </div>

          {/* AI Insight Sidebar */}
          <div className="lg:col-span-1">
            <Card padding="lg" className="sticky top-6">
              <AIInsightSidebar
                insights={insights.length > 0 ? insights : [
                  { id: "placeholder", type: "info", message: "Fill in asset details and run AI analysis to see insights" }
                ]}
                matchPercentage={aiConfidence ?? 0}
              />
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
