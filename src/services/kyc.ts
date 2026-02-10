/**
 * KYC Service
 * Real Supabase implementation for KYC document management
 */

import { createClient } from "@/lib/supabase/client";
import type { ApiResponse, KYCStatusResponse } from "./types";
import type { KYCStatus } from "@/types/database";

export const kycService = {
  async getStatus(): Promise<ApiResponse<KYCStatusResponse>> {
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return {
        success: false,
        error: { code: "NOT_AUTHENTICATED", message: "Not authenticated" },
      };
    }

    type ProfileRow = {
      kyc_status: KYCStatus;
      verified: boolean;
    };

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("kyc_status, verified")
      .eq("id", user.id)
      .single<ProfileRow>();

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    type DocRow = {
      document_type: string;
      status: string;
    };

    const { data: docs } = await supabase
      .from("kyc_documents")
      .select("document_type, status")
      .eq("user_id", user.id)
      .returns<DocRow[]>();

    const hasIdDoc =
      docs?.some(
        (d) =>
          ["passport", "national_id", "drivers_license"].includes(
            d.document_type
          ) && d.status === "approved"
      ) || false;

    const hasSelfie =
      docs?.some(
        (d) => d.document_type === "selfie" && d.status === "approved"
      ) || false;

    return {
      success: true,
      data: {
        status: profile?.kyc_status || "pending",
        documentVerified: hasIdDoc,
        biometricVerified: hasSelfie,
        amlScreeningPassed: profile?.verified || false,
      },
    };
  },

  async uploadDocument(
    file: File,
    documentType: string
  ): Promise<ApiResponse<{ documentId: string }>> {
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return {
        success: false,
        error: { code: "NOT_AUTHENTICATED", message: "Not authenticated" },
      };
    }

    // Validate file size
    if (file.size > 5 * 1024 * 1024) {
      return {
        success: false,
        error: { code: "FILE_TOO_LARGE", message: "File must be less than 5MB" },
      };
    }

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
    if (!allowedTypes.includes(file.type)) {
      return {
        success: false,
        error: {
          code: "INVALID_FILE_TYPE",
          message: "File must be JPG, PNG, or PDF",
        },
      };
    }

    // Upload to Supabase Storage
    const fileExt = file.name.split(".").pop();
    const fileName = `${user.id}/${documentType}_${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("kyc-documents")
      .upload(fileName, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      return {
        success: false,
        error: { code: "UPLOAD_ERROR", message: uploadError.message },
      };
    }

    // Create database record
    const insertData = {
      user_id: user.id,
      document_type: documentType,
      file_path: fileName,
      file_name: file.name,
      file_size: file.size,
      mime_type: file.type,
    };

    const { data, error: dbError } = await supabase
      .from("kyc_documents")
      .insert(insertData as never)
      .select("id")
      .single<{ id: string }>();

    if (dbError) {
      return {
        success: false,
        error: { code: "DB_ERROR", message: dbError.message },
      };
    }

    // Update profile KYC status to in_review if first document
    await supabase
      .from("profiles")
      .update({ kyc_status: "in_review" } as never)
      .eq("id", user.id)
      .eq("kyc_status", "pending");

    return {
      success: true,
      data: { documentId: data?.id || "" },
    };
  },

  async submitBiometric(
    selfieFile: File
  ): Promise<ApiResponse<{ verified: boolean; confidence: number }>> {
    // Upload selfie as a KYC document
    const result = await this.uploadDocument(selfieFile, "selfie");

    if (!result.success) {
      return result as unknown as ApiResponse<{
        verified: boolean;
        confidence: number;
      }>;
    }

    // For demo purposes, auto-verify biometric capture
    // In production, this would call a third-party biometric verification API
    return {
      success: true,
      data: {
        verified: true,
        confidence: 0.95,
      },
    };
  },

  async submitForReview(): Promise<ApiResponse<void>> {
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return {
        success: false,
        error: { code: "NOT_AUTHENTICATED", message: "Not authenticated" },
      };
    }

    // Check if user has uploaded required documents
    type DocRow = { document_type: string };
    const { data: docs } = await supabase
      .from("kyc_documents")
      .select("document_type")
      .eq("user_id", user.id)
      .returns<DocRow[]>();

    const hasIdDoc = docs?.some((d) =>
      ["passport", "national_id", "drivers_license"].includes(d.document_type)
    );

    if (!hasIdDoc) {
      return {
        success: false,
        error: {
          code: "MISSING_DOCUMENTS",
          message: "Please upload a valid ID document before submitting",
        },
      };
    }

    const hasSelfie = docs?.some((d) => d.document_type === "selfie");

    if (!hasSelfie) {
      return {
        success: false,
        error: {
          code: "MISSING_BIOMETRIC",
          message: "Please complete biometric verification before submitting",
        },
      };
    }

    const { error } = await supabase
      .from("profiles")
      .update({ kyc_status: "in_review" } as never)
      .eq("id", user.id);

    if (error) {
      return {
        success: false,
        error: { code: "UPDATE_ERROR", message: error.message },
      };
    }

    return { success: true };
  },

  // Admin function: Review KYC document
  async reviewDocument(
    documentId: string,
    approved: boolean,
    rejectionReason?: string
  ): Promise<ApiResponse<void>> {
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return {
        success: false,
        error: { code: "NOT_AUTHENTICATED", message: "Not authenticated" },
      };
    }

    const updateData = {
      status: approved ? "approved" : "rejected",
      rejection_reason: rejectionReason,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("kyc_documents")
      .update(updateData as never)
      .eq("id", documentId);

    if (error) {
      return {
        success: false,
        error: { code: "UPDATE_ERROR", message: error.message },
      };
    }

    return { success: true };
  },
};
