export type UserRole = "investor" | "asset_manager" | "committee" | "auditor";

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
  organization?: string;
  verified: boolean;
  reputationScore?: number;
  reputationLevel?: string;
}

export interface RegistrationData {
  role: UserRole | null;
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  organization?: string;
  agreedToTerms: boolean;
}

export interface RegistrationStep {
  id: number;
  title: string;
  description: string;
}

export interface OAuthProvider {
  id: "google" | "linkedin";
  name: string;
  icon: string;
}
