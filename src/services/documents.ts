/**
 * Document Service
 * Real Supabase implementation for investment document management
 */

import { createClient } from "@/lib/supabase/client";
import type { ApiResponse } from "./types";
import type { DocumentType, Document } from "@/types/database";

// Valid document types for investments
const validDocumentTypes: DocumentType[] = [
  "prospectus",
  "financial_report",
  "legal",
  "pitch_deck",
  "audit",
  "other",
];

// Allowed MIME types for investment documents
const allowedMimeTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

// Max file size: 25MB
const MAX_FILE_SIZE = 25 * 1024 * 1024;

export interface UploadedDocument {
  id: string;
  name: string;
  type: DocumentType;
  size: number;
  uploadedAt: string;
}

export const documentService = {
  /**
   * Upload a document for an investment opportunity
   */
  async uploadDocument(
    investmentId: string,
    file: File,
    documentType: DocumentType = "other"
  ): Promise<ApiResponse<UploadedDocument>> {
    const supabase = createClient();

    // Check authentication
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return {
        success: false,
        error: { code: "NOT_AUTHENTICATED", message: "Not authenticated" },
      };
    }

    // Validate document type
    if (!validDocumentTypes.includes(documentType)) {
      return {
        success: false,
        error: {
          code: "INVALID_DOCUMENT_TYPE",
          message: `Invalid document type. Allowed: ${validDocumentTypes.join(", ")}`,
        },
      };
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return {
        success: false,
        error: {
          code: "FILE_TOO_LARGE",
          message: "File must be less than 25MB",
        },
      };
    }

    // Validate MIME type
    if (!allowedMimeTypes.includes(file.type)) {
      return {
        success: false,
        error: {
          code: "INVALID_FILE_TYPE",
          message: "File must be PDF, DOC, DOCX, XLS, or XLSX",
        },
      };
    }

    // Generate unique file path
    const fileExt = file.name.split(".").pop()?.toLowerCase() || "pdf";
    const timestamp = Date.now();
    const fileName = `${investmentId}/${documentType}_${timestamp}.${fileExt}`;

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from("investment-documents")
      .upload(fileName, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      // If bucket doesn't exist, provide helpful error
      if (uploadError.message.includes("not found")) {
        return {
          success: false,
          error: {
            code: "BUCKET_NOT_FOUND",
            message:
              "Storage bucket 'investment-documents' not configured. Please create it in Supabase.",
          },
        };
      }
      return {
        success: false,
        error: { code: "UPLOAD_ERROR", message: uploadError.message },
      };
    }

    // Create database record
    const insertData = {
      investment_id: investmentId,
      name: file.name,
      type: documentType,
      file_path: fileName,
      file_size: file.size,
      mime_type: file.type,
      uploaded_by: user.id,
    };

    const { data, error: dbError } = await supabase
      .from("documents")
      .insert(insertData as never)
      .select("id, name, type, file_size, uploaded_at")
      .single<{ id: string; name: string; type: DocumentType; file_size: number; uploaded_at: string }>();

    if (dbError) {
      // Cleanup: remove uploaded file if DB insert fails
      await supabase.storage.from("investment-documents").remove([fileName]);
      return {
        success: false,
        error: { code: "DB_ERROR", message: dbError.message },
      };
    }

    // Create audit trail entry
    const auditData = {
      investment_id: investmentId,
      action: "Document Uploaded",
      description: `${documentType} document "${file.name}" uploaded`,
      performed_by: user.id,
      status: "LOGGED",
    };
    await supabase.from("audit_trail").insert(auditData as never);

    return {
      success: true,
      data: {
        id: data?.id || "",
        name: data?.name || file.name,
        type: data?.type || documentType,
        size: data?.file_size || file.size,
        uploadedAt: data?.uploaded_at || new Date().toISOString(),
      },
    };
  },

  /**
   * Upload multiple documents for an investment
   */
  async uploadMultiple(
    investmentId: string,
    files: { file: File; type: DocumentType }[]
  ): Promise<ApiResponse<{ uploaded: UploadedDocument[]; failed: { name: string; error: string }[] }>> {
    const uploaded: UploadedDocument[] = [];
    const failed: { name: string; error: string }[] = [];

    for (const { file, type } of files) {
      const result = await this.uploadDocument(investmentId, file, type);
      if (result.success && result.data) {
        uploaded.push(result.data);
      } else {
        failed.push({
          name: file.name,
          error: result.error?.message || "Upload failed",
        });
      }
    }

    return {
      success: failed.length === 0,
      data: { uploaded, failed },
    };
  },

  /**
   * Get all documents for an investment
   */
  async getDocuments(investmentId: string): Promise<ApiResponse<Document[]>> {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("documents")
      .select("*")
      .eq("investment_id", investmentId)
      .order("uploaded_at", { ascending: false });

    if (error) {
      return {
        success: false,
        error: { code: "FETCH_ERROR", message: error.message },
      };
    }

    return { success: true, data: data || [] };
  },

  /**
   * Delete a document
   */
  async deleteDocument(documentId: string): Promise<ApiResponse<void>> {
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

    // Get document to find file path
    type DocRow = { file_path: string; investment_id: string; uploaded_by: string };
    const { data: doc, error: fetchError } = await supabase
      .from("documents")
      .select("file_path, investment_id, uploaded_by")
      .eq("id", documentId)
      .single<DocRow>();

    if (fetchError || !doc) {
      return {
        success: false,
        error: { code: "NOT_FOUND", message: "Document not found" },
      };
    }

    // Check permission (only uploader can delete)
    if (doc.uploaded_by !== user.id) {
      return {
        success: false,
        error: { code: "FORBIDDEN", message: "You can only delete your own documents" },
      };
    }

    // Delete from storage
    const { error: storageError } = await supabase.storage
      .from("investment-documents")
      .remove([doc.file_path]);

    if (storageError) {
      console.error("Failed to delete from storage:", storageError);
      // Continue with DB deletion even if storage fails
    }

    // Delete database record
    const { error: dbError } = await supabase
      .from("documents")
      .delete()
      .eq("id", documentId);

    if (dbError) {
      return {
        success: false,
        error: { code: "DELETE_ERROR", message: dbError.message },
      };
    }

    return { success: true };
  },

  /**
   * Get a signed URL for downloading a document
   */
  async getDownloadUrl(documentId: string): Promise<ApiResponse<{ url: string }>> {
    const supabase = createClient();

    // Get document file path
    type DocRow = { file_path: string };
    const { data: doc, error: fetchError } = await supabase
      .from("documents")
      .select("file_path")
      .eq("id", documentId)
      .single<DocRow>();

    if (fetchError || !doc) {
      return {
        success: false,
        error: { code: "NOT_FOUND", message: "Document not found" },
      };
    }

    // Generate signed URL (valid for 1 hour)
    const { data, error } = await supabase.storage
      .from("investment-documents")
      .createSignedUrl(doc.file_path, 3600);

    if (error) {
      return {
        success: false,
        error: { code: "URL_ERROR", message: error.message },
      };
    }

    return {
      success: true,
      data: { url: data.signedUrl },
    };
  },
};
