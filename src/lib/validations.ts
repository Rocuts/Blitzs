import { z } from "zod";

// ============================================
// Registration & Auth Schemas
// ============================================

export const emailSchema = z
  .string()
  .min(1, "Email is required")
  .email("Please enter a valid email address");

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number");

export const registrationSchema = z
  .object({
    role: z.enum(["investor", "asset_manager", "committee", "auditor"], {
      message: "Please select a role",
    }),
    firstName: z
      .string()
      .min(1, "First name is required")
      .min(2, "First name must be at least 2 characters"),
    lastName: z
      .string()
      .min(1, "Last name is required")
      .min(2, "Last name must be at least 2 characters"),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
    organization: z.string().optional(),
    agreedToTerms: z.literal(true, {
      message: "You must agree to the terms of service",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegistrationFormData = z.infer<typeof registrationSchema>;

// Step-specific validation for multi-step form
export const registrationStep1Schema = z.object({
  role: z.enum(["investor", "asset_manager", "committee", "auditor"], {
    message: "Please select a role",
  }),
});

export const registrationStep2Schema = z
  .object({
    firstName: z
      .string()
      .min(1, "First name is required")
      .min(2, "First name must be at least 2 characters"),
    lastName: z
      .string()
      .min(1, "Last name is required")
      .min(2, "Last name must be at least 2 characters"),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
    organization: z.string().optional(),
    agreedToTerms: z.literal(true, {
      message: "You must agree to the terms of service",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

// ============================================
// KYC Verification Schemas
// ============================================

export const kycDocumentSchema = z.object({
  documentType: z.enum(["passport", "national_id", "drivers_license"], {
    message: "Please select a document type",
  }),
  documentNumber: z
    .string()
    .min(1, "Document number is required")
    .min(5, "Document number must be at least 5 characters"),
  issuingCountry: z.string().min(1, "Issuing country is required"),
  expiryDate: z.string().min(1, "Expiry date is required"),
  frontImage: z
    .instanceof(File, { message: "Front image is required" })
    .refine((file) => file.size <= 5 * 1024 * 1024, "File must be less than 5MB")
    .refine(
      (file) => ["image/jpeg", "image/png", "application/pdf"].includes(file.type),
      "Only JPG, PNG, or PDF files are allowed"
    )
    .optional(),
  backImage: z
    .instanceof(File, { message: "Back image is required" })
    .refine((file) => file.size <= 5 * 1024 * 1024, "File must be less than 5MB")
    .refine(
      (file) => ["image/jpeg", "image/png", "application/pdf"].includes(file.type),
      "Only JPG, PNG, or PDF files are allowed"
    )
    .optional(),
});

export type KYCDocumentData = z.infer<typeof kycDocumentSchema>;

export const kycBiometricSchema = z.object({
  selfieImage: z
    .instanceof(File, { message: "Selfie is required" })
    .refine((file) => file.size <= 5 * 1024 * 1024, "File must be less than 5MB")
    .refine(
      (file) => ["image/jpeg", "image/png"].includes(file.type),
      "Only JPG or PNG files are allowed"
    )
    .optional(),
  livenessVerified: z.boolean(),
});

export type KYCBiometricData = z.infer<typeof kycBiometricSchema>;

// ============================================
// Investment Opportunity Schemas
// ============================================

export const investmentOpportunitySchema = z.object({
  name: z
    .string()
    .min(1, "Asset name is required")
    .min(3, "Asset name must be at least 3 characters")
    .max(100, "Asset name must be less than 100 characters"),
  sector: z.string().min(1, "Sector is required"),
  region: z.string().min(1, "Region is required"),
  investmentType: z.enum(["equity", "debt", "token_warrant", "convertible", "safe"], {
    message: "Investment type is required",
  }),
  description: z
    .string()
    .min(1, "Executive summary is required")
    .min(50, "Executive summary must be at least 50 characters")
    .max(2000, "Executive summary must be less than 2000 characters"),
  targetAmount: z
    .number()
    .min(10000, "Minimum capital request is $10,000")
    .max(1000000000, "Maximum capital request is $1B"),
  valuationCap: z
    .number()
    .min(0, "Valuation cap must be positive")
    .optional(),
  currentRevenue: z.number().min(0, "Revenue must be positive").optional(),
  monthlyBurn: z.number().min(0, "Burn rate must be positive").optional(),
  expectedROI: z
    .number()
    .min(0.5, "Expected ROI must be at least 0.5x")
    .max(100, "Expected ROI must be less than 100x"),
  smartContractEnabled: z.boolean().default(false),
  riskLevel: z.enum(["low", "moderate", "high"]).optional(),
});

export type InvestmentOpportunityFormData = z.infer<typeof investmentOpportunitySchema>;

// ============================================
// Search & Filter Schemas
// ============================================

export const searchSchema = z.object({
  query: z.string().max(200, "Search query too long"),
  filters: z
    .object({
      sector: z.array(z.string()).optional(),
      region: z.array(z.string()).optional(),
      riskLevel: z.array(z.enum(["low", "moderate", "high"])).optional(),
      minAmount: z.number().optional(),
      maxAmount: z.number().optional(),
    })
    .optional(),
});

export type SearchFormData = z.infer<typeof searchSchema>;

// ============================================
// Login Schema
// ============================================

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;

// ============================================
// Profile Update Schema
// ============================================

export const profileUpdateSchema = z.object({
  firstName: z
    .string()
    .min(1, "First name is required")
    .min(2, "First name must be at least 2 characters"),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .min(2, "Last name must be at least 2 characters"),
  email: emailSchema,
  organization: z.string().optional(),
  phone: z
    .string()
    .regex(/^\+?[\d\s-]{10,}$/, "Please enter a valid phone number")
    .optional()
    .or(z.literal("")),
  bio: z.string().max(500, "Bio must be less than 500 characters").optional(),
});

export type ProfileUpdateFormData = z.infer<typeof profileUpdateSchema>;

// ============================================
// Password Change Schema
// ============================================

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: passwordSchema,
    confirmNewPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Passwords do not match",
    path: ["confirmNewPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  });

export type PasswordChangeFormData = z.infer<typeof passwordChangeSchema>;

// ============================================
// Utility: Form error helper
// ============================================

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getFieldError(
  errors: any | null | undefined,
  field: string
): string | undefined {
  if (!errors) return undefined;
  const fieldError = errors[field];
  if (fieldError && typeof fieldError === "object" && "_errors" in fieldError) {
    return fieldError._errors?.[0];
  }
  return undefined;
}

export function formatZodErrors(
  error: z.ZodError
): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const path = issue.path.join(".");
    if (!errors[path]) {
      errors[path] = [];
    }
    errors[path].push(issue.message);
  }
  return errors;
}
