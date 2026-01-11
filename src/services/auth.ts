/**
 * Auth Service
 * Real Supabase authentication implementation
 */

import { createClient } from "@/lib/supabase/client";
import type { ApiResponse } from "./types";
import type {
  RegistrationFormData,
  LoginFormData,
} from "@/lib/validations";
import type { User } from "@/types/user";
import type { UserRole } from "@/types/database";

/**
 * Get the site URL for auth redirects.
 * Priority: NEXT_PUBLIC_SITE_URL > Vercel auto-detected URL > window.location.origin > localhost
 */
const getSiteUrl = (): string => {
  // 1. Explicit site URL takes highest priority (manual override)
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL;
  }

  // 2. Vercel deployment URL (automatically set by Vercel on every deployment)
  if (process.env.NEXT_PUBLIC_VERCEL_URL) {
    return `https://${process.env.NEXT_PUBLIC_VERCEL_URL}`;
  }

  // 3. Fallback to window.location.origin for client-side
  if (typeof window !== "undefined") {
    return window.location.origin;
  }

  // 4. Server-side fallback for local development
  return "http://localhost:3000";
};

export const authService = {
  async register(
    data: RegistrationFormData
  ): Promise<ApiResponse<{ user: User; token: string }>> {
    const supabase = createClient();

    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          first_name: data.firstName,
          last_name: data.lastName,
          role: data.role,
          organization: data.organization,
        },
        emailRedirectTo: `${getSiteUrl()}/auth/callback`,
      },
    });

    if (error) {
      // Handle specific error cases
      if (error.message.includes("already registered")) {
        return {
          success: false,
          error: {
            code: "EMAIL_EXISTS",
            message: "An account with this email already exists",
            details: { email: ["This email is already registered"] },
          },
        };
      }

      return {
        success: false,
        error: {
          code: error.code || "REGISTRATION_ERROR",
          message: error.message,
        },
      };
    }

    if (!authData.user) {
      return {
        success: false,
        error: {
          code: "REGISTRATION_ERROR",
          message: "Failed to create user account",
        },
      };
    }

    // Map to User type
    const user: User = {
      id: authData.user.id,
      email: authData.user.email || data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role as User["role"],
      createdAt: authData.user.created_at,
      verified: false,
      organization: data.organization,
    };

    return {
      success: true,
      data: {
        user,
        token: authData.session?.access_token || "",
      },
    };
  },

  async login(
    data: LoginFormData
  ): Promise<ApiResponse<{ user: User; token: string }>> {
    const supabase = createClient();

    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      return {
        success: false,
        error: {
          code: "INVALID_CREDENTIALS",
          message: "Invalid email or password",
        },
      };
    }

    if (!authData.user || !authData.session) {
      return {
        success: false,
        error: {
          code: "LOGIN_ERROR",
          message: "Failed to sign in",
        },
      };
    }

    // Fetch profile to get additional user data
    type ProfileRow = {
      first_name: string;
      last_name: string;
      role: UserRole;
      verified: boolean;
      organization: string | null;
      reputation_score: number;
      reputation_level: string;
    };

    const { data: profile } = await supabase
      .from("profiles")
      .select("first_name, last_name, role, verified, organization, reputation_score, reputation_level")
      .eq("id", authData.user.id)
      .single<ProfileRow>();

    const user: User = {
      id: authData.user.id,
      email: authData.user.email || data.email,
      firstName: profile?.first_name || "",
      lastName: profile?.last_name || "",
      role: profile?.role || "investor",
      createdAt: authData.user.created_at,
      verified: profile?.verified || false,
      organization: profile?.organization || undefined,
      reputationScore: profile?.reputation_score,
      reputationLevel: profile?.reputation_level,
    };

    return {
      success: true,
      data: {
        user,
        token: authData.session.access_token,
      },
    };
  },

  async logout(): Promise<ApiResponse<void>> {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      return {
        success: false,
        error: { code: "LOGOUT_ERROR", message: error.message },
      };
    }

    return { success: true };
  },

  async getCurrentUser(): Promise<ApiResponse<User>> {
    const supabase = createClient();

    const {
      data: { user: authUser },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !authUser) {
      return {
        success: false,
        error: { code: "NOT_AUTHENTICATED", message: "User not authenticated" },
      };
    }

    type ProfileRow = {
      first_name: string;
      last_name: string;
      role: UserRole;
      verified: boolean;
      organization: string | null;
      reputation_score: number;
      reputation_level: string;
    };

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("first_name, last_name, role, verified, organization, reputation_score, reputation_level")
      .eq("id", authUser.id)
      .single<ProfileRow>();

    if (profileError || !profile) {
      return {
        success: false,
        error: { code: "PROFILE_NOT_FOUND", message: "User profile not found" },
      };
    }

    const user: User = {
      id: authUser.id,
      email: authUser.email || "",
      firstName: profile.first_name,
      lastName: profile.last_name,
      role: profile.role,
      createdAt: authUser.created_at,
      verified: profile.verified,
      organization: profile.organization || undefined,
      reputationScore: profile.reputation_score,
      reputationLevel: profile.reputation_level,
    };

    return { success: true, data: user };
  },

  async sendVerificationEmail(email: string): Promise<ApiResponse<void>> {
    const supabase = createClient();

    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
    });

    if (error) {
      return {
        success: false,
        error: { code: "EMAIL_ERROR", message: error.message },
      };
    }

    return { success: true };
  },

  async verifyEmail(_token: string): Promise<ApiResponse<void>> {
    // Email verification is handled by Supabase auth callback
    // This method exists for API compatibility
    return { success: true };
  },

  async requestPasswordReset(email: string): Promise<ApiResponse<void>> {
    const supabase = createClient();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${getSiteUrl()}/auth/reset-password`,
    });

    if (error) {
      return {
        success: false,
        error: { code: "RESET_ERROR", message: error.message },
      };
    }

    return { success: true };
  },

  async resetPassword(
    _token: string,
    newPassword: string
  ): Promise<ApiResponse<void>> {
    const supabase = createClient();

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      return {
        success: false,
        error: { code: "RESET_ERROR", message: error.message },
      };
    }

    return { success: true };
  },
};
